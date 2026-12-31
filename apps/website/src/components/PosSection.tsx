import { site } from '@/config/site'

export function PosSection() {
  return (
    <section id="pos">
      <div className="stage">
        <article className="plate panel panel-small" data-panel>
          <h2>店裡用的 Point Pro</h2>
          <p>除了把客人帶進門，我們也開發自己的 POS 系統，給店家在現場使用。</p>
          <a className="plate button button-dark" href={site.pointProUrl} target="_blank" rel="noopener">
            前往 Point Pro
          </a>
        </article>
      </div>
    </section>
  )
}
