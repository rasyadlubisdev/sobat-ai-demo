import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/app/globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sobat AI - Instagram Image Generator',
  description: 'Create stunning Instagram posts with AI-powered image generation',
  keywords: ['AI', 'Instagram', 'Image Generation', 'Social Media', 'Content Creation'],
  authors: [{ name: 'Sobat AI Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}