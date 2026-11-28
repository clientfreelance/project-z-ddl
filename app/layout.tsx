import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diona Digital Labs | Mentor-Based Project Development",
  description: "Explore software development through industry mentorship. Choose a 4-week or 8-week orientation and project development program with Diona Digital Labs.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
