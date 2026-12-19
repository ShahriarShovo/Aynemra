import type { Metadata } from "next";
import Script from "next/script";
import {
  Inter,
  Rubik,
  Roboto,
  Volkhov,
  Merriweather,
  Open_Sans,
  Lora,
  Dancing_Script,
  Pacifico,
  Caveat,
  Satisfy,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-rubik",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
});

const volkhov = Volkhov({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-volkhov",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-open-sans",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-dancing-script",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-pacifico",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const satisfy = Satisfy({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-satisfy",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aynemra — AI-Powered Resume Builder | Land More Interviews",
  description:
    "Build professional, ATS-friendly resumes with AI assistance. Choose from premium templates, get real-time feedback, and tailor your resume to every job in minutes.",
  keywords:
    "resume builder, AI resume, ATS-friendly, resume templates, cover letter",
  openGraph: {
    title: "Aynemra — AI-Powered Resume Builder",
    description:
      "Build professional, ATS-friendly resumes with AI assistance.",
    type: "website",
  },
  icons: {
    icon: "/aynemra-meta.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`
          antialiased
          ${inter.variable}
          ${rubik.variable}
          ${roboto.variable}
          ${volkhov.variable}
          ${merriweather.variable}
          ${openSans.variable}
          ${lora.variable}
          ${dancingScript.variable}
          ${pacifico.variable}
          ${caveat.variable}
          ${satisfy.variable}
        `}
        suppressHydrationWarning
      >
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
