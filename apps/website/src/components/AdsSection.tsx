import { ServicePicker } from './ServicePicker'

export function AdsSection() {
  return (
    <section id="ads">
      <div className="stage">
        <article className="plate panel" data-panel>
          <h2>廣告與社群，一個團隊顧到</h2>
          <p>每個平台的客人和用法都不同。點選項目，看看它適合做什麼。</p>
          <ServicePicker />
        </article>
      </div>
    </section>
  )
}
