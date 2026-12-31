'use client'

import { WEBSITE_STEPS } from '@/content/website'
import { useWorld } from './WorldProvider'

export function WebsiteSteps() {
  const { finishedSteps } = useWorld()
  return (
    <ol className="website-steps">
      {WEBSITE_STEPS.map(({ title, description }, index) => (
        <li key={title} data-finished={index < finishedSteps}>
          <h3>{title}</h3>
          <p>{description}</p>
        </li>
      ))}
    </ol>
  )
}
