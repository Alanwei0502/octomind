import { site } from '@/config/site'

export function PosSection() {
  return (
    <section id="pos">
      <div className="stage">
        <article className="plate panel" data-panel>
          <h2>餐飲系統，{site.restaurantSystem.name}</h2>
          <p>
            我們自己開發，從訂位到結帳都在同一套系統。客人線上訂位、入座後掃碼點餐、用手機付款，門市的畫面同步更新。
          </p>
          <a className="plate button button-dark" href={site.restaurantSystem.url} target="_blank" rel="noopener">
            認識{site.restaurantSystem.name}
          </a>
        </article>
      </div>
    </section>
  )
}
