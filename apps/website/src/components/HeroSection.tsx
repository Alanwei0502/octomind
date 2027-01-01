import { AD_PLATFORMS } from '@/content/services'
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
          <p>廣告投放、社群口碑與網站製作，從規劃、執行到成效追蹤，都由同一個團隊負責。</p>
          <div className="hero-actions">
            <a className="plate button button-red" href="#contact">
              聯絡我們
            </a>
            <a className="plate button" href="#services">
              了解服務
            </a>
          </div>
          <BlockTip />
        </div>
        <div className="platforms">
          <strong>廣告投放平台</strong>
          <ul>
            {AD_PLATFORMS.map((platform) => (
              <li key={platform}>{platform}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
