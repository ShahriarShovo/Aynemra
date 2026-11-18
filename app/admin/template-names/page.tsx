"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminTemplateNamesRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin");
  }, [router]);

  return (
    <div className="py-24 text-center text-slate-400">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-purple mb-4"></div>
      <p className="text-sm font-semibold">Redirecting to unified Admin Dashboard...</p>
    </div>
  );
}
