import { WebsiteSteps } from './WebsiteSteps'

export function WebsiteSection() {
  return (
    <section id="web">
      <div className="stage stage-right">
        <article className="plate panel" data-panel>
          <h2>網站，從地基開始蓋</h2>
          <p>好看之外，更要讓客人找得到資訊、完成動作。往下捲，看一個網站怎麼完成。</p>
          <WebsiteSteps />
        </article>
      </div>
    </section>
  )
}
