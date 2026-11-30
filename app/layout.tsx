import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diona Digital Labs | Mentor-Based Project Development",
  description: "Explore software development through industry mentorship. Choose a 4-week or 8-week orientation and project development program with Diona Digital Labs.",
  openGraph: {
    title: "Diona Digital Labs | Mentor-Based Project Development",
    description: "A 4-week or 8-week orientation and project development program led by working IT professionals.",
    type: "website",
    siteName: "Diona Digital Labs",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export const viewport: Viewport = { themeColor: "#09091b" };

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
