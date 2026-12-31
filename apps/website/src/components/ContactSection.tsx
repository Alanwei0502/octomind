import { ContactForm } from './ContactForm'

export function ContactSection() {
  return (
    <section id="contact">
      <div className="stage">
        <article className="plate panel" data-panel>
          <h2>天黑了，燈還亮著</h2>
          <p>留下聯絡方式，告訴我們你想蓋什麼。</p>
          <ContactForm />
        </article>
      </div>
    </section>
  )
}
