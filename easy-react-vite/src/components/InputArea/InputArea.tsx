import './InputArea.css'
import { useEffect, useRef, useState } from 'react'
import type { ChatApiMessage } from '../../api/chat'

interface InputAreaProps {
  messages: ChatApiMessage[]
  loading: boolean
  streaming: boolean
  disabled: boolean
  onSend: (question: string) => void
}

function InputArea({ messages, loading, streaming, disabled, onSend }: InputAreaProps) {
  const [inputValue, setInputValue] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  // 新消息/流式更新时自动滚到底部
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  function sendMsg() {
    const question = inputValue.trim()
    if (question === '' || disabled) return
    setInputValue('')
    onSend(question)
  }

  return (
    <div className='inputArea'>
      <div className='chatItemList' ref={listRef}>
        {loading && <div className='chatHint'>加载中...</div>}
        {!loading && messages.length === 0 && (
          <div className='chatHint'>点击左侧会话查看历史问答，或点击「开启新对话」开始提问</div>
        )}
        {messages.map((item, index) => (
          <div className={`chatMessage ${item.role}`} key={index}>
            <div className='bubble'>
              {item.content}
              {streaming && item.role === 'assistant' && index === messages.length - 1 && '▍'}
            </div>
          </div>
        ))}
      </div>
      <div className='inputBox'>
        <textarea
          className='input'
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          rows={1}
        />
        <button className='sendBtn' onClick={sendMsg} disabled={disabled}>发送</button>
      </div>
    </div>
  )
}
export default InputArea
