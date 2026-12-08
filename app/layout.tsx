import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Saydaliti — Le bon médicament, dans la bonne pharmacie",
  description:
    "Saydaliti trouve la pharmacie de garde la plus proche qui a votre médicament en stock, et le réserve pour vous avec un QR code.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body style={{ fontFamily: "var(--font-jakarta), system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
