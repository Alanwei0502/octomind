'use client'

import { useState, type SubmitEvent } from 'react'
import { CONTACT_TOPICS } from '@/content/contact'

export function ContactForm() {
  const [message, setMessage] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('表單還在準備中，這次的資料沒有送出。')
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <p className="form-notice">線上表單準備中，目前還不能送出資料。</p>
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
        <legend>想了解的服務</legend>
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
        目前的狀況與需求
        <textarea name="message" rows={3} />
      </label>
      <button className="plate button button-red" type="submit">
        送出
      </button>
      <p role="status">{message}</p>
    </form>
  )
}
