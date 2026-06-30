import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GRS — All Locations",
  description:
    "Geo Ranking System — Authority Solutions local-SEO platform. All Locations dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
