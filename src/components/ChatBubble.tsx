import React from 'react'
import { marked } from 'marked'
import dayjs from 'dayjs'

interface Props { role: 'user'|'assistant'; content: string; ts?: number }

export default function ChatBubble({ role, content, ts }: Props) {
  return (
    <div className={'msg ' + role}>
      <div className={'avatar ' + role} aria-hidden>{role==='user'?'U':'A'}</div>
      <div>
        <div className="bubble" dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }} />
        <div className="meta">{role==='assistant'?'Assistant':'You'} • {dayjs(ts||Date.now()).format('HH:mm')}</div>
      </div>
    </div>
  )
}
