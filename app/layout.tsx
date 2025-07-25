import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import GridLights from "./components/GridLights";

export const metadata: Metadata = {
  title: "Crypto Dashboard",
  description: "Track Bitcoin and other cryptocurrencies in real-time",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-helvetica min-h-screen">
        <Providers>
          <GridLights />
          <main className="container mx-auto px-4 py-8">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
