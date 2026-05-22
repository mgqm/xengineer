import { useCallback } from 'react'
import { RecordButton } from './components/RecordButton'
import { TextDisplay } from './components/TextDisplay'
import { HistoryList } from './components/HistoryList'
import { SettingsPanel } from './components/SettingsPanel'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { loadSettings, addHistoryItem } from './utils/storage'
import type { HistoryItem } from './types'
import './App.css'

let idCounter = 0
function genId(): string {
  return `${Date.now()}-${++idCounter}`
}

export default function App() {
  const settings = loadSettings()

  const handleFinalResult = useCallback(
    (text: string, duration: number) => {
      if (!text.trim()) return
      const item: HistoryItem = {
        id: genId(),
        text,
        timestamp: Date.now(),
        duration,
      }
      if (settings.saveHistory) {
        addHistoryItem(item)
        window.dispatchEvent(new CustomEvent('history-updated'))
      }
    },
    [settings.saveHistory]
  )

  const {
    isListening,
    isSupported,
    interimText,
    finalText,
    start,
    stop,
    clear: clearText,
    error: recogError,
  } = useSpeechRecognition({
    language: settings.language,
    enablePunctuation: settings.punctuation,
    hotwords: settings.hotwords,
    onFinalResult: handleFinalResult,
    continuous: true,
    interimResults: true,
  })

  const handleStart = useCallback(() => {
    start()
  }, [start])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">语音输入法</h1>
        <span className="app-subtitle">VoiceInput — 高效的语音转文字工具</span>
      </header>

      <main className="app-main">
        {recogError && (
          <div className="error-banner">
            <span>{recogError}</span>
          </div>
        )}

        <RecordButton
          isListening={isListening}
          isSupported={isSupported}
          onStart={handleStart}
          onStop={stop}
        />

        <TextDisplay
          interimText={interimText}
          finalText={finalText}
          onClear={clearText}
        />
      </main>

      <aside className="app-sidebar">
        <SettingsPanel />
        <HistoryList />
      </aside>

      <footer className="app-footer">
        <p>基于 Web Speech API 构建 · 所有数据保存在本地 · 不上传任何语音数据</p>
      </footer>
    </div>
  )
}
