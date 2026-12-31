import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ChessBox",
    template: "%s | ChessBox",
  },
  description: "A free, open-source place to play, study and enjoy chess.",
  icons: {
    icon: "/brand/chessbox-mark.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
