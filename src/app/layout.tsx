import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "AI Notes App",
  description: "A sophisticated AI-powered note-taking application with smart features",
  keywords: ["notes", "AI", "productivity", "writing", "organization"],
  authors: [{ name: "AI Notes App" }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider defaultTheme="dark" storageKey="ai-notes-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
