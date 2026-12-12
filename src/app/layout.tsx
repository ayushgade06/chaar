import type { Metadata, Viewport } from "next";
import { Archivo, Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const deva = Noto_Sans_Devanagari({ variable: "--font-noto-deva", subsets: ["devanagari"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Chaar — Four streams. One photo. Proof at every doorstep.", template: "%s · Chaar" },
  description:
    "Chaar lets a waste collector photograph a household's bag at the door and instantly see, on-device, whether it follows India's 2026 four-stream segregation rules — and what's at stake.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "Chaar", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#f7f5ef", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable} ${deva.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {process.env.VLM_MODE === "fixture" && (
          <div role="status" className="hazard-soft border-b border-ink bg-special px-4 py-1.5 text-center text-xs font-bold text-ink">
            TEST MODE — AI verification is a fixture that echoes the detector. Results are not real.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
