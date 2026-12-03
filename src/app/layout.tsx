import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Para Danna, el amor de mi vida",
  description:
    "Un jardín digital que nunca se marchita, compilado con todo mi amor para ti.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-webtui-theme="dark"
      className={`${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full min-w-full flex-col">{children}</body>
    </html>
  );
}
