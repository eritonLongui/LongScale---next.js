import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LongScale — Financial Consulting Assistant",
  description: "Internal financial consulting assistant for SMEs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
