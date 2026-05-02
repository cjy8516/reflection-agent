import type { Metadata } from 'next'
import { Cormorant_Garamond, IBM_Plex_Mono, Manrope } from 'next/font/google'
import './globals.css'

const bodySans = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

const displaySerif = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700'],
})

const detailMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'Reflection Agent',
  description: 'A white, editorial research workspace for reflective AI analysis.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${bodySans.variable} ${displaySerif.variable} ${detailMono.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
