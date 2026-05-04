import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FLOW INSPECTION - Paint Monitoring",
  description: "Advanced industrial paint flow monitoring and analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
