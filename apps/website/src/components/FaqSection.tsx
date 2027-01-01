import { QUESTIONS } from '@/content/faq'

export function FaqSection() {
  return (
    <section id="faq" className="band">
      <div className="band-heading">
        <h2>合作前常見的問題</h2>
      </div>
      <dl className="questions">
        {QUESTIONS.map(({ question, answer }) => (
          <div key={question}>
            <dt>{question}</dt>
            <dd>{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
