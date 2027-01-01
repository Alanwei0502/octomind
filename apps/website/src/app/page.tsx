import { AdsSection } from '@/components/AdsSection'
import { ContactSection } from '@/components/ContactSection'
import { FaqSection } from '@/components/FaqSection'
import { HeroSection } from '@/components/HeroSection'
import { PosSection } from '@/components/PosSection'
import { ProcessSection } from '@/components/ProcessSection'
import { ServicesSection } from '@/components/ServicesSection'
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
        <ServicesSection />
        <AdsSection />
        <ProcessSection />
        <WebsiteSection />
        <PosSection />
        <FaqSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </WorldProvider>
  )
}
