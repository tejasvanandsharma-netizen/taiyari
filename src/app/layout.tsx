import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import { APP_NAME } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — Free Exam Preparation (Hindi & English)`,
  description:
    "Completely free, ad-free exam preparation platform for Indian government and private-track aspirants.",
  // Tells Dark Reader extension not to mutate <svg>/DOM since the app has its own native Dark Mode
  other: {
    "darkreader-lock": "true",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('taiyari_theme_v1')||'indigo';document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t==='dark'?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="indigo" suppressHydrationWarning className={`${inter.variable} ${devanagari.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased bg-[var(--canvas)] text-[var(--text)] min-h-screen">
        <Script id="taiyari-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        {children}
      </body>
    </html>
  );
}
