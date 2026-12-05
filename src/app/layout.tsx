import type { Metadata } from "next";
import { Cairo, Silkscreen } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { PeekingBunnies } from "@/components/PeekingBunnies";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-silkscreen",
});

export const metadata: Metadata = {
  title: "Bunny To Learn | منصة التعلم التفاعلية",
  description:
    "منصة Bunny To Learn التعليمية التفاعلية بأسلوب البيكسل - فيديوهات محمية، كويزات، مشاريع، وامتحانات مباشرة.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${silkscreen.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-pixel-paper text-pixel-black antialiased">
        <LanguageProvider>
          <AuthProvider>
            {children}
            <PeekingBunnies />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
