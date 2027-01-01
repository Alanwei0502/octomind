import type { Metadata } from 'next'
import { Noto_Sans_TC } from 'next/font/google'
import type { ReactNode } from 'react'
import { site } from '@/config/site'
import './globals.css'

const bodyFont = Noto_Sans_TC({ weight: ['400', '500', '700'], preload: false, variable: '--font-body' })

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant" className={bodyFont.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
