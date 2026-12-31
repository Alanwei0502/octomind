import { site } from '@/config/site'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <strong>{site.name}</strong>
        <span>{site.brand}</span>
      </div>
      <p>
        <span>統一編號 {site.taxId}</span>
        <span>{site.pendingContact}</span>
      </p>
    </footer>
  )
}
