import './ChatBox.css'
import type { Session } from '../../api/sessions'

interface ChatBoxProps {
  sessions: Session[]
  currentId: number | null
  onSelect: (id: number) => void
  onNewChat: () => void
}

function ChatBox({ sessions, currentId, onSelect, onNewChat }: ChatBoxProps) {
  return (
    <div className='colomns'>
      <span className='title'>自制超简易版deepseak～</span>
      <button className='btn' onClick={onNewChat}>开启新对话</button>

      <div className='chatList'>
        {sessions.map(item => (
          <div
            className={`chatItem${item.id === currentId ? ' active' : ''}`}
            key={item.id}
            onClick={() => onSelect(item.id)}
          >
            {item.title}
          </div>
        ))}
      </div>
    </div>
  )
}
export default ChatBox
