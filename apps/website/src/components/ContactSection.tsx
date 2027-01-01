import { ContactForm } from './ContactForm'

export function ContactSection() {
  return (
    <section id="contact">
      <div className="stage">
        <article className="plate panel" data-panel>
          <h2>聊聊你的下一步</h2>
          <p>告訴我們你的產品、目標和目前遇到的問題，從最需要的地方開始。</p>
          <ContactForm />
        </article>
      </div>
    </section>
  )
}
