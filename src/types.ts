export type Mode = 'daily' | 'weekly' | 'monthly' | 'chat'

export interface Profile {
  name?: string
  birthDate: string
  birthTime?: string
  gender?: 'male'|'female'|'other'
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  ts?: number
}

export interface ApiRequest {
  mode: Mode
  profile: Profile
  question?: string
  history?: ChatMessage[]
}

export interface ApiResponse {
  role: 'assistant'
  content: string
}
