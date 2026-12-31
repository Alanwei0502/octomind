import Image from 'next/image'
import { site } from '@/config/site'
import { MotionToggle } from './MotionToggle'

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="plate logo" href="#home" aria-label={`${site.brand} 首頁`}>
        <Image src="/logo.png" alt={site.brand} width={640} height={148} preload unoptimized />
      </a>
      <MotionToggle />
    </header>
  )
}
