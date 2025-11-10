

import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ToastProvider } from "@/components/ui/toast-context"; // ✅ import the provider

export const metadata = {
  title: "Office Asset Management",
  description: "Manage office assets, assignments, and users efficiently.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-50">
        <ToastProvider> {/* ✅ provides toast context for the whole app */}
          {children}
          <Toaster /> {/* ✅ renders all toast messages */}
        </ToastProvider>
      </body>
    </html>
  );
}
