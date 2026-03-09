import type { Metadata } from "next";
import { Noto_Serif_JP, Manrope } from "next/font/google";
import "./globals.css";

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "自伝メーカー — BIOGRAPHY MAKER",
  description: "あなたの人生を、偉人伝のように綴る自伝生成サービス",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${notoSerifJP.variable} ${manrope.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
