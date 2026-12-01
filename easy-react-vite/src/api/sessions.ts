import request from './request'

export interface Session {
  id: number
  title: string
  created_at: string
  updated_at: string
}

export interface SessionMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface SessionDetail extends Session {
  messages: SessionMessage[]
}

// 后端普通接口统一返回 { code, message, data }，拦截器已把整个 body 返回
interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export async function listSessions(): Promise<Session[]> {
  const res = await request.get<ApiResult<Session[]>, ApiResult<Session[]>>('/sessions')
  return res.data
}

export async function getSession(id: number): Promise<SessionDetail> {
  const res = await request.get<ApiResult<SessionDetail>, ApiResult<SessionDetail>>(`/sessions/${id}`)
  return res.data
}

export async function createSession(title = '新会话'): Promise<Session> {
  const res = await request.post<ApiResult<Session>, ApiResult<Session>>('/sessions', { title })
  return res.data
}

// 页面关闭时调用：用 keepalive 保证请求能发出去
export async function resetSessions(): Promise<void> {
  await fetch('/api/sessions/reset', { method: 'DELETE', keepalive: true })
}
