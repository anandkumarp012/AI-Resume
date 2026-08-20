import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs"
import { dark } from "@clerk/themes";
import {Toaster} from "sonner"

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "AI Ready Doc",
  description: "",
};

export default function RootLayout({
  children,
}) {
  return (
    <ClerkProvider appearance={{
      baseTheme: dark,
    }}>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${inter.className} dark`}
      >
        <body className="min-h-full flex flex-col">
          <Header />
          <main className="min-h-screen flex-1">{children}</main>
          <Toaster richColors/>

          <footer className="bg-muted/50 py-12">
            <div className="container mx-auto px-4 text-center text-gray-200">
              <p>AI Resume</p>
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
