import type { Metadata } from 'next'
import { Noto_Sans_TC } from 'next/font/google'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { site } from '@/config/site'
import './globals.css'

const pixelFont = localFont({ src: '../generated/cubic-11.woff2', variable: '--font-pixel' })
const bodyFont = Noto_Sans_TC({ weight: ['400', '500'], preload: false, variable: '--font-body' })

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant" className={`${pixelFont.variable} ${bodyFont.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
