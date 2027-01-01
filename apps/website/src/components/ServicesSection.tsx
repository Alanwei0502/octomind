import { OFFERINGS } from '@/content/offerings'
import { PixelIcon } from './PixelIcon'

export function ServicesSection() {
  return (
    <section id="services" className="band">
      <div className="band-heading">
        <h2>從被看見，到願意買單</h2>
        <p>可以單獨合作一項，也可以把廣告、社群、口碑和網站放在一起規劃，讓每一步接得起來。</p>
      </div>
      <div className="offerings">
        {OFFERINGS.map(({ name, color, description, includes, link, icon }) => (
          <article key={name}>
            <PixelIcon icon={icon} color={color} />
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
              <a href={link.href}>{link.label}</a>
            </div>
            <ul aria-label={`${name}包含的工作`}>
              {includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
