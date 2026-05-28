import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/context/AuthContext'
// import { FloatingChat } from '@/components/FloatingChat'  // ← Eliminado
import { Footer } from '@/components/Footer'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"] })
const dmSans = DM_Sans({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: 'MediLink - Plataforma de Telemedicina',
  description: 'Conecta con doctores especializados en línea. MediLink es tu plataforma de telemedicina confiable.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-background">
      <body className="font-sans antialiased bg-background text-foreground" style={{ fontFamily: dmSans.style.fontFamily }}>
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <div className="flex-grow">
              {children}
            </div>
            {/* <FloatingChat /> */}  {/* ← Eliminado */}
            <Footer />
          </div>
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}