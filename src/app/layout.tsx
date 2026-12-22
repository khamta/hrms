import type { Metadata, Viewport } from "next";
import { withBasePath } from "@/config/base-path";
import { siteConfig } from "@/config/site";
import { getServerLocale } from "@/i18n/server";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.title.lo,
  description: siteConfig.title.en,
  applicationName: "HRMS",
  manifest: withBasePath("/manifest.webmanifest"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "HRMS",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: withBasePath("/icons/favicon-32x32.png"), sizes: "32x32", type: "image/png" },
      { url: withBasePath("/icons/icon-192x192.png"), sizes: "192x192", type: "image/png" },
      { url: withBasePath("/icons/icon-512x512.png"), sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: withBasePath("/icons/apple-touch-icon.png"), sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#172554",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased overflow-x-hidden">
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
