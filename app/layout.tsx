import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoodScape",
  description: "AI 情緒陪伴與氛圍療癒系統",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body>{children}</body>
    </html>
  );
}
