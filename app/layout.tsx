import type { Metadata } from "next";
import { ClerkProvider} from "@clerk/nextjs";
import Navbar from "./components/navigation/Navbar";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "LapTrack | Laptop inventory management",
  description: "Manage laptop products, specifications, prices, and stock in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ClerkProvider>
          <Navbar />
          <main className="content">{children}</main>
          <Toaster position="bottom-right" richColors />
        </ClerkProvider>
      </body>
    </html>
  );
}
