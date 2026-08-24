import type { Metadata } from "next";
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Rubik:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
