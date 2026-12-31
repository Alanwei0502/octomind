import { WebsiteSteps } from './WebsiteSteps'

export function WebsiteSection() {
  return (
    <section id="web">
      <div className="stage stage-right">
        <article className="plate panel" data-panel>
          <h2>網站也是這樣蓋的</h2>
          <p>往下捲，看一個網站從空地長出來。</p>
          <WebsiteSteps />
        </article>
      </div>
    </section>
  )
}
