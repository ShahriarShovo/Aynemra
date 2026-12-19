"use client";

import React, { useEffect, useRef, useState } from "react";

interface GoogleSignInButtonProps {
    onCredential: (credential: string) => void | Promise<void>;
    onError?: (message: string) => void;
    text?: "signin_with" | "signup_with" | "continue_with";
    disabled?: boolean;
    children: React.ReactNode;
}

export default function GoogleSignInButton({
    onCredential,
    onError,
    text = "continue_with",
    disabled = false,
    children,
}: GoogleSignInButtonProps) {
    const overlayRef = useRef<HTMLDivElement>(null);
    const callbackRef = useRef(onCredential);
    const errorRef = useRef(onError);

    const initializedRef = useRef(false);
    const renderedRef = useRef(false);
    const [ready, setReady] = useState(false);

    // Keep latest callbacks without re-initializing Google
    useEffect(() => {
        callbackRef.current = onCredential;
        errorRef.current = onError;
    }, [onCredential, onError]);

    useEffect(() => {
        const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

        if (!clientId) {
            errorRef.current?.(
                "Google login is not configured (missing Client ID)."
            );
            return;
        }

        let interval: ReturnType<typeof setInterval> | null = null;
        let cancelled = false;

        const setup = (): boolean => {
            const gis = window.google;

            if (!gis?.accounts?.id) return false;

            if (interval) {
                clearInterval(interval);
                interval = null;
            }

            if (!initializedRef.current) {
                gis.accounts.id.initialize({
                    client_id: clientId,
                    auto_select: false,
                    cancel_on_tap_outside: true,
                    ux_mode: "popup",
                    callback: (response: { credential?: string }) => {
                        if (!response?.credential) {
                            errorRef.current?.(
                                "Google sign-in was cancelled."
                            );
                            return;
                        }

                        Promise.resolve(
                            callbackRef.current(response.credential)
                        ).catch((err: unknown) => {
                            const message =
                                err instanceof Error
                                    ? err.message
                                    : "Google login failed.";

                            errorRef.current?.(message);
                        });
                    },
                });

                initializedRef.current = true;
            }

            if (
                overlayRef.current &&
                !renderedRef.current &&
                !cancelled
            ) {
                gis.accounts.id.renderButton(overlayRef.current, {
                    type: "standard",
                    theme: "outline",
                    size: "large",
                    text,
                    width: 400,
                });

                renderedRef.current = true;
                setReady(true);
            }

            return true;
        };

        if (!setup()) {
            interval = setInterval(() => {
                if (setup() && interval) {
                    clearInterval(interval);
                    interval = null;
                }
            }, 200);
        }

        return () => {
            cancelled = true;

            if (interval) {
                clearInterval(interval);
            }
        };
    }, [text]);

    const interactive = ready && !disabled;

    return (
        <div className={`relative w-full ${disabled ? "opacity-60" : ""}`}>
            {/* Your beautiful custom button */}
            <button
                type="button"
                disabled={disabled}
                className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
            >
                {children}
            </button>

            {/* Google's invisible iframe overlaid perfectly on top */}
            <div
                ref={overlayRef}
                className="absolute inset-0 z-10 overflow-hidden flex items-center justify-center [&>div]:!w-full [&>div]:!h-full [&_iframe]:!w-full [&_iframe]:!h-full"
                style={{
                    opacity: interactive ? 0.001 : 0,
                    pointerEvents: interactive ? "auto" : "none",
                }}
            />
        </div>
    );
}
