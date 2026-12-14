import { Anton, Hanken_Grotesk } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import BottomNav from "@/components/bottom-nav"
import ClientProviders from "@/components/client-providers"
import FloatingButtons from "@/components/floating-buttons"

const sign = Anton({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-sign" })
const body = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-body" })

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Mayra Collection | Men's shirts, tees, jeans and jackets", template: "%s | Mayra Collection" },
  description: "Shop men's shirts, t-shirts, jeans, jackets and suits from Mayra Collection, with stores in Tijara, Nuh and Punhana.",
  openGraph: { siteName: "Mayra Collection", type: "website", images: ["/mayra-logo.png"] },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
}

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" }

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${sign.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="font-sans">
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <ClientProviders>
          {children}
          <BottomNav />
          <FloatingButtons />
        </ClientProviders>
        <Analytics />
      </body>
    </html>
  )
}
