export interface ChatApiMessage {
  role: 'user' | 'assistant'
  content: string
}

/**
 * 流式对话：后端返回 SSE，每段格式为 `data: {"content":"..."}`，结束为 `data: [DONE]`
 * 浏览器端无法用 axios 消费流，所以这里直接用 fetch + ReadableStream
 */
export async function sendChatMessageStream(
  sessionId: number,
  messages: ChatApiMessage[],
  onContent: (answer: string) => void
): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, messages }),
  })

  // 会话不存在等错误返回的是普通 JSON，不是流
  if (!res.ok || !res.body) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.error || `请求失败: ${res.status}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let answer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n\n')
    buffer = parts.pop() ?? '' // 不完整的半段留到下次

    for (const part of parts) {
      const text = part.trim()
      if (!text.startsWith('data:')) continue

      const data = text.slice(5).trim()
      if (data === '[DONE]') return answer

      const content = JSON.parse(data).content
      if (content) {
        answer += content
        onContent(answer)
      }
    }
  }

  return answer
}
