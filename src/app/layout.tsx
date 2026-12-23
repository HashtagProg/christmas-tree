import type { Metadata } from "next";
import { Gowun_Dodum, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const gowunDodum = Gowun_Dodum({
  variable: "--font-gowun-dodum",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "몽피아와 함께 키우는 크리스마스 트리",
  description:
    "따뜻한 글을 남기면 양말, 별, 지팡이 사탕 장식이 달리고, 글이 쌓일수록 끝없이 커지는 공용 크리스마스 트리입니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${gowunDodum.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col selection:bg-amber-300/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
