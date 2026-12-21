import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { RegisterSW } from "@/components/register-sw";
import { withBase } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hearth Home",
  description:
    "Home & family execution — one live system across webpage, iPhone app, and iOS 27 widgets.",
  applicationName: "Hearth Home",
  manifest: withBase("/manifest.json"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hearth Home",
  },
  icons: {
    icon: withBase("/icons/icon.svg"),
    apple: withBase("/icons/icon.svg"),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#C45C3E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${fraunces.variable} antialiased`}>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
