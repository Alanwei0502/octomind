import Image from 'next/image'
import logo from '@/assets/logo.png'
import { site } from '@/config/site'
import { MotionToggle } from './MotionToggle'

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="plate logo" href="#home" aria-label={`${site.brand} 首頁`}>
        <Image src={logo} alt={site.brand} preload unoptimized />
      </a>
      <MotionToggle />
    </header>
  )
}
