import { ServicePicker } from './ServicePicker'

export function AdsSection() {
  return (
    <section id="ads">
      <div className="stage">
        <article className="plate panel" data-panel>
          <h2>八隻手，各顧一件事</h2>
          <p>六個廣告平台，加上社群與口碑，由同一個團隊一起看。</p>
          <ServicePicker />
        </article>
      </div>
    </section>
  )
}
