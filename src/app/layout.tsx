import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Home Garden" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-stone-100 text-stone-900">{children}</body>
    </html>
  );
}
