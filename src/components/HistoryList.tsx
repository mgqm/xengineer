import { useState, useEffect, memo } from 'react'
import type { HistoryItem } from '../types'
import { loadHistory, clearHistory } from '../utils/storage'
import { formatDuration } from '../utils/asr'

function HistoryListComponent() {
  const [items, setItems] = useState<HistoryItem[]>([])

  const refresh = () => setItems(loadHistory())

  useEffect(() => {
    refresh()
    const handler = () => refresh()
    window.addEventListener('history-updated', handler)
    return () => window.removeEventListener('history-updated', handler)
  }, [])

  const handleClear = () => {
    if (confirm('确定要清空所有历史记录吗？')) {
      clearHistory()
      refresh()
    }
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // fallback
    }
  }

  if (items.length === 0) {
    return (
      <div className="history-panel">
        <h3 className="history-title">历史记录</h3>
        <p className="history-empty">暂无历史记录，开始语音输入吧</p>
      </div>
    )
  }

  return (
    <div className="history-panel">
      <div className="history-header">
        <h3 className="history-title">历史记录 ({items.length})</h3>
        <button className="action-btn sm" onClick={handleClear}>
          清空全部
        </button>
      </div>
      <div className="history-list">
        {items.slice(0, 20).map((item) => (
          <div key={item.id} className="history-item">
            <div className="history-meta">
              <span className="history-time">
                {new Date(item.timestamp).toLocaleString('zh-CN')}
              </span>
              <span className="history-duration">
                {formatDuration(item.duration)}
              </span>
            </div>
            <p className="history-text">{item.text}</p>
            <button
              className="action-btn sm"
              onClick={() => handleCopy(item.text)}
            >
              📋 复制
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export const HistoryList = memo(HistoryListComponent)
