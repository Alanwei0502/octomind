import { FUNNEL_STAGES, PROCESS_STEPS } from '@/content/process'

export function ProcessSection() {
  return (
    <section id="process">
      <div className="band">
        <div className="band-heading">
          <h2>每一步，你都知道在做什麼</h2>
          <p>開始前先說清楚目標與做法，執行中看得到進度，結束後知道錢花在哪裡。</p>
        </div>
        <ol className="process-steps">
          {PROCESS_STEPS.map(({ title, description, outcome }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <p className="outcome">
                <strong>你會拿到</strong>
                {outcome}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <div className="band band-dark">
        <div className="band-heading">
          <h2>成效看這四件事</h2>
          <p>數字很多，重點是每個數字能回答什麼問題。</p>
        </div>
        <ol className="funnel">
          {FUNNEL_STAGES.map(({ question, metrics, description, blocks }) => (
            <li key={question}>
              <div className="funnel-blocks" aria-hidden="true">
                {Array.from({ length: blocks }, (_, index) => (
                  <i key={index} />
                ))}
              </div>
              <div>
                <h3>{question}</h3>
                <p className="metrics">{metrics}</p>
              </div>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
