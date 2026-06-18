import type { Metadata, Viewport } from "next";
import "./globals.css";
import CommonHeader from "@/components/CommonHeader";
import CommonFooter from "@/components/CommonFooter";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://today-kkultem.example.com"),
  title: {
    default: "에딧 이든 (Edit Ethan) | AI 가성비 상품 큐레이션 블로그",
    template: "%s | 에딧 이든 (Edit Ethan)",
  },
  description: "에딧 이든(Edit Ethan)은 쿠팡 파트너스, 알리익스프레스의 역대급 가성비 할인 상품을 AI가 엄선하고 분석하여 장단점을 명확하게 큐레이션해 드립니다.",
  keywords: [
    "에딧 이든",
    "edit-ethan",
    "쿠팡 파트너스",
    "알리익스프레스",
    "가성비 꿀템",
    "특가 상품 추천",
    "가전제품 추천",
    "AI 제품 리뷰",
    "스마트 기기 추천",
  ],
  authors: [{ name: "에딧 이든 에디터" }],
  creator: "에딧 이든",
  publisher: "에딧 이든",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://today-kkultem.example.com",
    siteName: "에딧 이든 (Edit Ethan)",
    title: "에딧 이든 (Edit Ethan) | AI 가성비 상품 큐레이션 블로그",
    description: "쿠팡 파트너스, 알리익스프레스의 실시간 가성비 할인 상품을 AI가 엄선하여 장단점을 파헤쳐 드립니다.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&h=630&q=80",
        width: 1200,
        height: 630,
        alt: "에딧 이든 (Edit Ethan) TOP 10",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google-site-verification-code-example",
    other: {
      "naver-site-verification": ["naver-site-verification-code-example"],
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="flex min-h-screen flex-col bg-white">
        <CommonHeader />
        <main className="flex-1 w-full">{children}</main>
        <CommonFooter />
      </body>
    </html>
  );
}
