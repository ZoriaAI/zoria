import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZoriaAI — Build and Create with AI",
  description: "An AI workspace for vibe coders and content creators.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}