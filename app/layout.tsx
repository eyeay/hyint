import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import GridLights from "./components/GridLights";

export const metadata: Metadata = {
  title: "Hyper Intelligence",
  description: "Track Bitcoin and other cryptocurrencies in real-time",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Use the exact same favicon as favicon-test.html */}
        <link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxjbGlwUGF0aCBpZD0iY3V0Q29ybmVycyI+CiAgICAgIDxwb2x5Z29uIHBvaW50cz0iMjQsMCA4LDAgMCw4IDAsMjQgOCwzMiAyNCwzMiAzMiwyNCAzMiw4IiAvPgogICAgPC9jbGlwUGF0aD4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjQUZGOUU2IiBjbGlwLXBhdGg9InVybCgjY3V0Q29ybmVycykiIC8+CiAgPHBvbHlnb24gcG9pbnRzPSIyNCwwIDgsMCAwLDggMCwyNCA4LDMyIDI0LDMyIDMyLDI0IDMyLDgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI0FGRjlFNiIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2Utb3BhY2l0eT0iMC44IiAvPgo8L3N2Zz4K" type="image/svg+xml" />
      </head>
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
