import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "미즈메디 - 아이드림센터",
  description: "MizMedi iDreamCenter Homepage",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
