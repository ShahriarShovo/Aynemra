import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aynemra — AI-Powered Resume Builder | Land More Interviews",
  description:
    "Build professional, ATS-friendly resumes with AI assistance. Choose from premium templates, get real-time feedback, and tailor your resume to every job in minutes.",
  keywords: "resume builder, AI resume, ATS-friendly, resume templates, cover letter",
  openGraph: {
    title: "Aynemra — AI-Powered Resume Builder",
    description: "Build professional, ATS-friendly resumes with AI assistance.",
    type: "website",
  },
  icons: {
    icon: "/aynemra-meta.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Rubik:wght@400;500;600;700;800&family=Roboto:wght@300;400;500;700;900&family=Volkhov:ital,wght@0,400;0,700;1,400&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300;1,400&family=Open+Sans:wght@300;400;500;600;700;800&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Dancing+Script:wght@400;700&family=Pacifico&family=Caveat:wght@400;700&family=Satisfy&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
