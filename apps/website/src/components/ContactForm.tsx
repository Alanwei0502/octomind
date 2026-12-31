'use client'

import { useState, type SubmitEvent } from 'react'
import { CONTACT_TOPICS } from '@/content/contact'

export function ContactForm() {
  const [message, setMessage] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('表單還沒接上後端，這次的資料沒有送出。')
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="field-row">
        <label>
          怎麼稱呼
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          電話或信箱
          <input name="contact" required />
        </label>
      </div>
      <fieldset>
        <legend>想聊的項目</legend>
        <div className="topics">
          {CONTACT_TOPICS.map((topic) => (
            <label key={topic}>
              <input type="checkbox" name="topics" value={topic} />
              <span>{topic}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        想說的話
        <textarea name="message" rows={3} />
      </label>
      <button className="plate button button-red" type="submit">
        送出
      </button>
      <p role="status">{message}</p>
    </form>
  )
}
