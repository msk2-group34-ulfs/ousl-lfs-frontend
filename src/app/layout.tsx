
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/providers/ThemeProvider";
import LanguageProvider from "@/components/providers/LanguageProvider";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OUSL Lost & Found System",
  description:
    "The official platform for reuniting lost items with their owners at The Open University of Sri Lanka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen antialiased`}>
        <ThemeProvider>
           <LanguageProvider>
              {children}
         </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
