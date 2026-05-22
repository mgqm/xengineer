import { memo } from 'react'

interface RecordButtonProps {
  isListening: boolean
  isSupported: boolean
  onStart: () => void
  onStop: () => void
}

function RecordButtonComponent({ isListening, isSupported, onStart, onStop }: RecordButtonProps) {
  if (!isSupported) {
    return (
      <div className="record-area">
        <p className="unsupported-hint">
          您的浏览器不支持语音识别，请使用 <strong>Chrome</strong> 或 <strong>Edge</strong> 浏览器打开。
        </p>
      </div>
    )
  }

  return (
    <div className="record-area">
      <button
        className={`record-btn ${isListening ? 'recording' : ''}`}
        onClick={isListening ? onStop : onStart}
        aria-label={isListening ? '停止录音' : '开始录音'}
        title={isListening ? '点击停止' : '点击开始语音输入'}
      >
        <span className="record-icon">{isListening ? '⏹' : '🎤'}</span>
      </button>
      <p className="record-hint">
        {isListening ? (
          <span className="recording-hint">
            <span className="pulse" />
            正在聆听...
          </span>
        ) : (
          '点击麦克风开始语音输入'
        )}
      </p>
    </div>
  )
}

export const RecordButton = memo(RecordButtonComponent)
