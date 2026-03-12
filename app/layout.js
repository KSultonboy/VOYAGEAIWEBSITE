import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SITE_COPY } from "@/lib/site-copy";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata = {
  title: SITE_COPY.en.metadata.title,
  description: SITE_COPY.en.metadata.description,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${spaceGrotesk.variable}`}>{children}</body>
    </html>
  );
}
