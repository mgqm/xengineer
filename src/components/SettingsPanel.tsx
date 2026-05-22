import { useState, memo } from 'react'
import type { AppSettings, ASREngineType } from '../types'
import { loadSettings, saveSettings } from '../utils/storage'

const LANGUAGES = [
  { code: 'zh-CN', label: '中文（普通话）' },
  { code: 'cmn-Hans-CN', label: '中文（普通话-增强）' },
  { code: 'yue-Hant-HK', label: '粤语' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'ja-JP', label: '日本語' },
  { code: 'ko-KR', label: '한국어' },
]

function SettingsPanelComponent() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings)
  const [hotwordInput, setHotwordInput] = useState('')

  const update = (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial }
    setSettings(next)
    saveSettings(next)
  }

  const addHotword = () => {
    const word = hotwordInput.trim()
    if (!word || settings.hotwords.includes(word)) return
    update({ hotwords: [...settings.hotwords, word] })
    setHotwordInput('')
  }

  const removeHotword = (word: string) => {
    update({ hotwords: settings.hotwords.filter((w) => w !== word) })
  }

  return (
    <div className="settings-panel">
      <h3 className="settings-title">设置</h3>

      <div className="setting-row">
        <label>识别引擎</label>
        <select
          className="setting-select"
          value={settings.engine}
          onChange={(e) => update({ engine: e.target.value as ASREngineType })}
        >
          <option value="web-speech">Web Speech API（免费，推荐）</option>
        </select>
      </div>

      <div className="setting-row">
        <label>识别语言</label>
        <select
          className="setting-select"
          value={settings.language}
          onChange={(e) => update({ language: e.target.value })}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <div className="setting-row">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.punctuation}
            onChange={(e) => update({ punctuation: e.target.checked })}
          />
          智能标点（自动添加句号/逗号）
        </label>
      </div>

      <div className="setting-row">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.saveHistory}
            onChange={(e) => update({ saveHistory: e.target.checked })}
          />
          保存历史记录
        </label>
      </div>

      <div className="setting-row">
        <label>热词（提高专有名词识别率）</label>
        <div className="hotword-input-row">
          <input
            type="text"
            className="hotword-input"
            value={hotwordInput}
            onChange={(e) => setHotwordInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addHotword()}
            placeholder="输入热词后按回车添加"
          />
          <button className="action-btn sm" onClick={addHotword}>
            添加
          </button>
        </div>
        {settings.hotwords.length > 0 && (
          <div className="hotword-tags">
            {settings.hotwords.map((w) => (
              <span key={w} className="hotword-tag" onClick={() => removeHotword(w)}>
                {w} ✕
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export const SettingsPanel = memo(SettingsPanelComponent)
