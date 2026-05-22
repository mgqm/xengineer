export interface TranscriptionResult {
  id: string
  text: string
  timestamp: number
  duration: number
  isFinal: boolean
}

export interface HistoryItem {
  id: string
  text: string
  timestamp: number
  duration: number
}

export interface ASREngineConfig {
  language: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
}

export type ASREngineType = 'web-speech' | 'qiniu' | 'auto'

export interface AppSettings {
  engine: ASREngineType
  language: string
  punctuation: boolean
  hotwords: string[]
  autoCopy: boolean
  saveHistory: boolean
}
