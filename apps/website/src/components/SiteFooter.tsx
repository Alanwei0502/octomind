import { site } from '@/config/site'
import { NAV_LINKS } from '@/content/navigation'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-company">
        <strong>{site.name}</strong>
        <span>{site.brand}</span>
        <span>統一編號 {site.taxId}</span>
      </div>
      <nav aria-label="頁尾選單">
        {NAV_LINKS.map(({ id, label }) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>
    </footer>
  )
}
