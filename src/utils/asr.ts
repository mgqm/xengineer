const PUNCTUATION_MAP: Record<string, string> = {
  '逗号': '，',
  '句号': '。',
  '问号': '？',
  '感叹号': '！',
  '冒号': '：',
  '分号': '；',
  '顿号': '、',
  '逗点': '，',
  '点点': '，',
}

export function insertPunctuation(text: string): string {
  let result = text.trim()
  if (!result) return result

  for (const [word, punct] of Object.entries(PUNCTUATION_MAP)) {
    result = result.replace(new RegExp(word, 'g'), punct)
  }

  if (!/[，。！？；：、\n]$/.test(result)) {
    result += '。'
  }

  return result
}

export function capitalizeSentences(text: string): string {
  if (!text) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function deduplicateText(text: string): string {
  return text.replace(/(.+?)\1{3,}/g, '$1')
}

export function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m > 0 ? `${m}分${sec}秒` : `${sec}秒`
}
