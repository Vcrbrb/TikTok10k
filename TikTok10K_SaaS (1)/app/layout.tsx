import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "TikTok10K — Ton plan de croissance TikTok",
  description: "Un programme guidé de 30 jours pour développer ton audience TikTok."
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}