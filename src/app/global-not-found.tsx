import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import NotFoundPage from "@/components/site/NotFoundPage";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found | NexGenix",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Header />
        <NotFoundPage />
      </body>
    </html>
  );
}
