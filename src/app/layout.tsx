import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ToastProvider";
import Navbar from "@/components/Navbar";
import NotificationSetup from "@/components/NotificationSetup";
import InstallPrompt from "@/components/InstallPrompt";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Inkognito — Say it unsigned.",
    template: "%s | Inkognito",
  },
  description:
    "Create a link to receive anonymous notes, confessions, and honest answers from your friends.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  manifest: "/manifest.json",
  verification: {
    google: "F3WW92_FNlQviz77sKTnTL-EnbLbWuh0P1snZC5e72o",
  },
  openGraph: {
    title: "Inkognito — Say it unsigned.",
    description:
      "Share a prompt and receive anonymous notes from your friends.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-background antialiased">
        <AuthProvider>
          <Navbar />
          <ToastProvider>
            {children}
            <NotificationSetup />
            <InstallPrompt />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
