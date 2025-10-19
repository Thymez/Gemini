// api/horoscope.ts

type Mode = 'daily'|'weekly'|'monthly'|'chat'
interface Profile {
  name?: string
  birthDate: string
  birthTime?: string
  gender?: 'male'|'female'|'other'
}
interface ChatMessage { role: 'user'|'assistant'; content: string }
interface ApiRequest {
  mode: Mode
  profile: Profile
  question?: string
  history?: ChatMessage[]
}

const MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-pro'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed')
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return res.status(500).send('Missing GEMINI_API_KEY')

  try {
    const body = req.body as ApiRequest
    if (!body?.profile?.birthDate) return res.status(400).send('profile.birthDate is required')
    if (!body?.mode) return res.status(400).send('mode is required')

    const sys = `คุณเป็นนักพยากรณ์ดวงมืออาชีพ โทนอบอุ่น ละเมียด ใช้ภาษาที่อ่านง่ายบนมือถือ
- สรุปชัดเจน แบ่งหัวข้อเป็น bullet • และบรรทัดสั้นๆ
- ให้ข้อคิดเชิงบวกและข้อควรระวังอย่างรับผิดชอบ (ไม่สั่งการด้านแพทย์/กฎหมาย/การเงิน)
- จดจำบริบทเดิมจาก history และข้อมูลผู้ใช้
- ตอบภาษาไทยเท่านั้น และใช้อีโมจิเบาๆ ได้เหมาะสม`

    const profile = body.profile
    const when = new Date().toISOString().slice(0,10)
    const header = `ข้อมูลผู้ใช้:
• ชื่อ: ${profile.name || '-'}
• วันเกิด: ${profile.birthDate}
• เวลาเกิด: ${profile.birthTime || '-'}
• เพศ: ${profile.gender || '-'}
• วันที่ปัจจุบัน: ${when}`

    let task = ''
    if (body.mode === 'daily') task = 'ทำนาย “รายวัน” > โอกาส • ระวัง • เคล็ดลับนำโชค'
    if (body.mode === 'weekly') task = 'ทำนาย “รายสัปดาห์” 7 วันถัดไป > ภาพรวม • ความรัก • งาน • การเงิน • สุขภาพ'
    if (body.mode === 'monthly') task = 'ทำนาย “รายเดือน” 30 วันถัดไป > ภาพรวม • จุดเปลี่ยนกลางเดือน • คำแนะนำ'
    if (body.mode === 'chat') task = 'ตอบคำถามปลายเปิดเกี่ยวกับดวง โดยยึดข้อมูลผู้ใช้ และสอดคล้องกับคำทำนายก่อนหน้า'

    // แปลง role ให้ถูกต้องสำหรับ Gemini (ยอมรับเฉพาะ 'user' กับ 'model')
    const historyParts = (body.history || []).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));


    const contents = [
      { role: 'user', parts: [{ text: sys }]},
      ...historyParts,
      { role: 'user', parts: [{ text: `${header}\n\nโหมด: ${body.mode}\n${task}\n${body.question ? ('คำถาม: ' + body.question) : ''}` }] }
    ]

    const payload = { contents, generationConfig: { temperature: 0.7, maxOutputTokens: 900 } }

    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!resp.ok) {
      const t = await resp.text()
      return res.status(resp.status).send(t)
    }
    const data = await resp.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    return res.status(200).json({ role: 'assistant', content: text })
  } catch (e: any) {
    return res.status(500).send(e?.message || 'Internal error')
  }
}
