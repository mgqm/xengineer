import type { HistoryItem, AppSettings } from '../types'

const HISTORY_KEY = 'voice-input-history'
const SETTINGS_KEY = 'voice-input-settings'
const MAX_HISTORY = 100

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveHistory(items: HistoryItem[]): void {
  const trimmed = items.slice(0, MAX_HISTORY)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed))
}

export function addHistoryItem(item: HistoryItem): HistoryItem[] {
  const history = loadHistory()
  history.unshift(item)
  saveHistory(history)
  return history
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY)
}

const defaultSettings: AppSettings = {
  engine: 'web-speech',
  language: 'zh-CN',
  punctuation: true,
  hotwords: [],
  autoCopy: false,
  saveHistory: true,
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}
