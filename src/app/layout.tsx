import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/ui/Navigation";

export const metadata: Metadata = {
  title: "AI Diary — Your Reflective Companion",
  description: "A personal journal app with AI personality profiling and an evolving AI companion that adapts to your writing over time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[var(--bg)] text-[var(--text-primary)]">
        <div className="flex flex-col md:flex-row min-h-screen">
          <Navigation />
          <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8 max-w-3xl mx-auto w-full">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
