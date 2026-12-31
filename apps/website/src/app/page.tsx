import { AdsSection } from '@/components/AdsSection'
import { BlockNav } from '@/components/BlockNav'
import { ContactSection } from '@/components/ContactSection'
import { HeroSection } from '@/components/HeroSection'
import { PosSection } from '@/components/PosSection'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { WebsiteSection } from '@/components/WebsiteSection'
import { WorldProvider } from '@/components/WorldProvider'

export default function HomePage() {
  return (
    <WorldProvider>
      <SiteHeader />
      <main>
        <HeroSection />
        <AdsSection />
        <WebsiteSection />
        <PosSection />
        <ContactSection />
      </main>
      <SiteFooter />
      <BlockNav />
    </WorldProvider>
  )
}
