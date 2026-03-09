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
  metadataBase: new URL("https://autobiography-maker.vercel.app"),
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "自伝メーカー — BIOGRAPHY MAKER",
    description: "あなたの人生を、偉人伝のように綴る自伝生成サービス",
    images: [{ url: "/ogp.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "自伝メーカー — BIOGRAPHY MAKER",
    description: "あなたの人生を、偉人伝のように綴る自伝生成サービス",
    images: ["/ogp.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FF9966" />
      </head>
      <body
        className={`${notoSerifJP.variable} ${manrope.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
