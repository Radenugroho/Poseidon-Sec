import type { Metadata } from "next";
import { DM_Mono, DM_Sans, Syne } from "next/font/google";
import "./globals.css";
import Providers from "@/app/providers";
import { AppShell } from "@/components/AppShell";
import { SiteFooter } from "@/components/SiteFooter";
import { siteConfig } from "@/lib/site-config";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.productName} | Free AI smart contract assessment`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.tagline,
  icons: {
    icon: "/poseidon-trident.png",
    shortcut: "/poseidon-trident.png",
    apple: "/poseidon-trident.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${syne.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body className="poseidon-noise flex min-h-full flex-col font-sans">
        <div className="poseidon-app-layer flex min-h-full flex-col">
          <Providers>
            <AppShell>
              <main className="flex min-h-0 flex-1 flex-col">{children}</main>
              <SiteFooter />
            </AppShell>
          </Providers>
        </div>
      </body>
    </html>
  );
}
