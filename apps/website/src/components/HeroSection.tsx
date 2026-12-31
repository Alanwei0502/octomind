import { site } from '@/config/site'
import { BlockTip } from './BlockTip'

export function HeroSection() {
  return (
    <section id="home">
      <div className="stage">
        <div className="hero">
          <h1>
            <span>一塊一塊，</span>
            <span>把生意蓋起來</span>
          </h1>
          <p>{site.description}</p>
          <div className="hero-actions">
            <a className="plate button button-red" href="#contact">
              聯絡我們
            </a>
            <a className="plate button" href="#ads">
              看看服務
            </a>
          </div>
          <BlockTip />
        </div>
      </div>
    </section>
  )
}
