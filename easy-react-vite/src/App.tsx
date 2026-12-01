import { useEffect, useState } from 'react'
import ChatBox from './components/ChatBox/ChatBox'
import InputArea from './components/InputArea/InputArea'
import { createSession, getSession, listSessions, resetSessions, type Session } from './api/sessions'
import { sendChatMessageStream, type ChatApiMessage } from './api/chat'
import './App.css'

function App() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [currentId, setCurrentId] = useState<number | null>(null)
  const [messages, setMessages] = useState<ChatApiMessage[]>([])
  const [streaming, setStreaming] = useState(false)
  const [loading, setLoading] = useState(false)

  async function loadSessions() {
    try {
      setSessions(await listSessions())
    } catch (err) {
      console.error('加载会话列表失败:', err)
    }
  }

  useEffect(() => {
    void loadSessions()

    // 关闭页面时清掉本次产生的会话和消息，恢复到初始数据
    const handleUnload = () => {
      void resetSessions()
    }
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [])

  async function selectSession(id: number) {
    if (streaming || id === currentId) return
    setLoading(true)
    try {
      const detail = await getSession(id)
      setCurrentId(id)
      setMessages(detail.messages.map(m => ({ role: m.role, content: m.content })))
    } catch (err) {
      console.error('加载会话失败:', err)
    } finally {
      setLoading(false)
    }
  }

  async function newChat() {
    if (streaming) return
    try {
      const session = await createSession()
      setCurrentId(session.id)
      setMessages([])
      void loadSessions()
    } catch (err) {
      console.error('新建会话失败:', err)
    }
  }

  async function send(question: string) {
    if (!currentId || streaming) return

    // 本次请求要带上完整历史（含刚输入的这条）
    const history: ChatApiMessage[] = [...messages, { role: 'user', content: question }]
    setMessages([...history, { role: 'assistant', content: '' }])
    setStreaming(true)

    try {
      await sendChatMessageStream(currentId, history, (answer) => {
        setMessages(prev => {
          const next = [...prev]
          next[next.length - 1] = { role: 'assistant', content: answer }
          return next
        })
      })
    } catch (err) {
      console.error('提问失败:', err)
      const message = err instanceof Error ? err.message : '请求失败，请稍后重试。'
      setMessages(prev => {
        const next = [...prev]
        const last = next[next.length - 1]
        next[next.length - 1] = { role: 'assistant', content: last.content || message }
        return next
      })
    } finally {
      setStreaming(false)
    }

    // 后端在流结束后才落库并更新会话时间，稍等一下再刷新排序
    setTimeout(() => { void loadSessions() }, 300)
  }

  return (
    <div className='main'>
      <ChatBox
        sessions={sessions}
        currentId={currentId}
        onSelect={selectSession}
        onNewChat={newChat}
      />
      <InputArea
        messages={messages}
        loading={loading}
        streaming={streaming}
        disabled={!currentId || streaming}
        onSend={send}
      />
    </div>
  )
}

export default App
