import type { Metadata, Viewport } from "next";
import { Anek_Latin, Sometype_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Header } from "@/components/shell/Header";
import { Thread } from "@/components/shell/Thread";
import { Analytics } from "@vercel/analytics/next";
import { LAMP_BOOT } from "@/lib/lamp";
import { preview } from "@/lib/preview";
import { site } from "@/data/site";

const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

const code = Sometype_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const title = `${site.name}, ${site.role}`;
const images = [preview("home", `${site.name}, software and AI engineer`)];

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  openGraph: {
    title,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    images,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images,
  },
};

export const viewport: Viewport = {
  themeColor: "#dfe8df",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${anek.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LAMP_BOOT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <Thread />
        <SmoothScroll>{children}</SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
