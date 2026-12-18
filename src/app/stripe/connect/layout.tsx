import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Configuración de pagos',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
}

export default function StripeConnectLayout({ children }: { children: React.ReactNode }) {
  return children
}
