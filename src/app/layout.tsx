import type { Metadata } from "next";
import {
  Caveat,
  DM_Sans,
  Iosevka_Charon_Mono,
  Playfair_Display,
  Special_Elite,
} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const specialElite = Special_Elite({
  variable: "--font-special-elite",
  weight: "400",
  subsets: ["latin"],
});

const iosevkaCharonMono = Iosevka_Charon_Mono({
  variable: "--font-iosevka-charon-mono",
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Photo Album",
  description: "Interactive Digital Photo Album",
  icons: {
    icon: [
      {
        media: "(prefers-color-scheme: light)",
        url: "/favicon-light.ico",
        href: "/favicon-light.ico",
      },
      {
        media: "(prefers-color-scheme: dark)",
        url: "/favicon-dark.ico",
        href: "/favicon-dark.ico",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        "h-full",
        "antialiased",
        specialElite.variable,
        iosevkaCharonMono.variable,
        caveat.variable,
        playfairDisplay.variable,
        dmSans.variable,
        "font-body",
      )}
    >
      <body className="h-full flex flex-col">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
