import React from 'react'
import Input from '@components/Input'
import ChatBubble from '@components/ChatBubble'
import Spinner from '@components/Spinner'
import ThemeToggle from '@components/ThemeToggle'
import type { Profile, ChatMessage, Mode } from './types'
import { callHoroscopeAPI } from './api'

export default function App(){
  const [profile, setProfile] = React.useState<Profile>({ name:'', birthDate:'', birthTime:'', gender: undefined })
  const [onboarded, setOnboarded] = React.useState(false)
  const [mode, setMode] = React.useState<Mode>('daily')
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [input, setInput] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  React.useEffect(()=>{
    const s = localStorage.getItem('horo:profile')
    if (s) try{ setProfile(JSON.parse(s)) }catch{}
  },[])

  function saveProfile(p: Profile){
    setProfile(p)
    localStorage.setItem('horo:profile', JSON.stringify(p))
  }

  async function submitOnboarding(e: React.FormEvent){
    e.preventDefault()
    if(!profile.birthDate){ alert('กรุณาเลือกวันเกิด'); return }
    setOnboarded(true)
    setMessages([])
    await fetchMode('daily')
  }

  async function fetchMode(m: Mode){
    if(loading) return
    setLoading(true)
    try{
      setMode(m)
      const resp = await callHoroscopeAPI({ mode: m, profile, history: messages })
      setMessages(prev=> [...prev, { role:'assistant', content: resp.content, ts: Date.now() } ])
    }catch(err:any){
      alert(err.message)
    }finally{ setLoading(false) }
  }

  async function sendQuestion(q?: string){
    if(loading) return
    const question = (q ?? input).trim()
    if(!question) return
    const userMsg: ChatMessage = { role:'user', content: question, ts: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try{
      const resp = await callHoroscopeAPI({ mode:'chat', profile, question, history: [...messages, userMsg] })
      setMessages(prev => [...prev, { role:'assistant', content: resp.content, ts: Date.now() }])
    }catch(err:any){
      alert(err.message)
    }finally{ setLoading(false) }
  }

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <img className="logo" src="/favicon.svg" alt="logo" />
          <div>
            <h1 className="title">Orphic</h1>
            <p className="sub">AI Horoscope • Gemini เท่านั้น</p>
          </div>
        </div>
        <div className="spacer" />
        <ThemeToggle />
      </div>

      <main className="main">
        {!onboarded ? (
          <section className="panel">
            <h2 className="section-title">เริ่มต้นใช้งาน</h2>
            <form onSubmit={submitOnboarding}>
              <Input label="ชื่อ (ไม่บังคับ)" placeholder="ชื่อเรียก" value={profile.name||''} onChange={e=>saveProfile({...profile, name: e.target.value})} />
              <div className="row">
                <div className="col">
                  <Input label="วันเกิด*" type="date" value={profile.birthDate} onChange={e=>saveProfile({...profile, birthDate: e.target.value})} required />
                </div>
                <div className="col">
                  <Input label="เวลาเกิด (ไม่บังคับ)" type="time" value={profile.birthTime||''} onChange={e=>saveProfile({...profile, birthTime: e.target.value})} />
                </div>
              </div>
              <label>เพศ (ไม่บังคับ)</label>
              <select value={profile.gender||''} onChange={e=>saveProfile({...profile, gender: e.target.value as any})}>
                <option value="">ไม่ระบุ</option>
                <option value="male">ชาย</option>
                <option value="female">หญิง</option>
                <option value="other">อื่นๆ</option>
              </select>
              <div className="row" style={{marginTop:12}}>
                <button type="submit" className="primary">เริ่มดูดวง</button>
                <button type="button" className="secondary" onClick={()=>{ setOnboarded(true); fetchMode('daily') }}>ข้าม (ดูตัวอย่าง)</button>
              </div>
              <p className="small" style={{marginTop:8}}>ข้อมูลจะถูกส่งไปยังเซิร์ฟเวอร์ของคุณเพื่อเรียก Gemini</p>
            </form>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="segment">
                <button className={mode==='daily'?'active':''} onClick={()=>fetchMode('daily')}>รายวัน</button>
                <button className={mode==='weekly'?'active':''} onClick={()=>fetchMode('weekly')}>รายสัปดาห์</button>
                <button className={mode==='monthly'?'active':''} onClick={()=>fetchMode('monthly')}>รายเดือน</button>
                <button className="secondary" onClick={()=>setOnboarded(false)}>แก้ข้อมูลวัน/เวลาเกิด</button>
              </div>
            </section>

            <section className="chat">
              <div className="messages">
                {messages.map((m,i)=> <ChatBubble key={i} role={m.role} content={m.content} ts={m.ts} />)}
                {loading && <div style={{padding:'0 16px'}}><Spinner/></div>}
              </div>
            </section>

            <section className="controls">
              <input className="input" placeholder="พิมพ์คำถามเกี่ยวกับดวงของคุณ..." value={input} onChange={e=>setInput(e.target.value)} onKeyDown={(e)=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendQuestion(); } }} />
              <button className="primary" onClick={()=>sendQuestion()} disabled={loading}>ส่ง</button>
            </section>
          </>
        )}
      </main>

      <div className="footer">© Orphic — Mystic Aurora theme · Gemini-powered · ใช้เพื่อความบันเทิง</div>
    </div>
  )
}
