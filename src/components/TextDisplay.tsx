import { useRef, useEffect } from 'react'

interface TextDisplayProps {
  interimText: string
  finalText: string
  onClear: () => void
}

export function TextDisplay({ interimText, finalText, onClear }: TextDisplayProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const displayText = finalText + interimText

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight
    }
  }, [displayText])

  const handleCopy = async () => {
    const text = finalText || interimText
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      textareaRef.current?.select()
      document.execCommand('copy')
    }
  }

  const handleClear = () => {
    onClear()
  }

  return (
    <div className="text-display">
      <textarea
        ref={textareaRef}
        className="text-area"
        value={displayText}
        readOnly
        placeholder="语音转写内容将在这里实时显示..."
        rows={10}
      />
      <div className="text-actions">
        <button
          className="action-btn"
          onClick={handleCopy}
          disabled={!displayText}
          title="复制全文"
        >
          📋 复制
        </button>
        <button
          className="action-btn"
          onClick={handleClear}
          disabled={!displayText}
          title="清空文本"
        >
          🗑 清空
        </button>
        <span className="char-count">
          {displayText.length} 字
        </span>
      </div>
    </div>
  )
}
