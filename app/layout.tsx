import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/caveat/wght.css";
import "./globals.css";
import "../public/entrance/garden-handoff.css";

export const metadata: Metadata = {
  title: "North Star",
  description: "A little world to wander through.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <noscript><p className="no-script">Enable JavaScript to explore North Star.</p></noscript>
        {children}
      </body>
    </html>
  );
}
