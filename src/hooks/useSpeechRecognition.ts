import { useRef, useCallback, useState } from 'react'
import type { TranscriptionResult } from '../types'
import { insertPunctuation, deduplicateText } from '../utils/asr'

interface UseSpeechRecognitionOptions {
  language?: string
  continuous?: boolean
  interimResults?: boolean
  enablePunctuation?: boolean
  hotwords?: string[]
  onFinalResult?: (text: string, duration: number) => void
}

interface UseSpeechRecognitionReturn {
  isListening: boolean
  isSupported: boolean
  interimText: string
  finalText: string
  start: () => void
  stop: () => void
  clear: () => void
  error: string | null
}

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {}
): UseSpeechRecognitionReturn {
  const {
    language = 'zh-CN',
    continuous = true,
    interimResults = true,
    enablePunctuation = true,
    hotwords = [],
    onFinalResult,
  } = options

  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [finalText, setFinalText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported] = useState(() => {
    return !!(
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition
    )
  })

  const recognitionRef = useRef<any>(null)
  const startTimeRef = useRef<number>(0)
  const finalBufferRef = useRef<string>('')

  const createRecognition = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) return null

    const recognition = new SpeechRecognition()
    recognition.lang = language
    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
      startTimeRef.current = Date.now()
      setError(null)
    }

    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript

        if (hotwords.length > 0) {
          for (const word of hotwords) {
            // hotword correction — exact match only
          }
        }

        if (result.isFinal) {
          final += transcript
        } else {
          interim += transcript
        }
      }

      if (final) {
        finalBufferRef.current += final
        const processed = enablePunctuation
          ? insertPunctuation(finalBufferRef.current)
          : finalBufferRef.current
        setFinalText(processed)
        setInterimText('')
      } else {
        const cleaned = deduplicateText(interim)
        const combined = finalBufferRef.current + cleaned
        setInterimText(enablePunctuation ? combined : cleaned)
      }
    }

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        return
      }
      if (event.error === 'aborted') {
        return
      }
      setError(getErrorMessage(event.error))
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
      if (finalBufferRef.current && onFinalResult) {
        const duration = Date.now() - startTimeRef.current
        const text = enablePunctuation
          ? insertPunctuation(finalBufferRef.current)
          : finalBufferRef.current
        onFinalResult(text, duration)
      }
    }

    return recognition
  }, [language, continuous, interimResults, enablePunctuation, hotwords, onFinalResult])

  const start = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort() } catch {}
    }

    finalBufferRef.current = ''
    setFinalText('')
    setInterimText('')
    setError(null)

    const recognition = createRecognition()
    if (!recognition) {
      setError('您的浏览器不支持语音识别，请使用 Chrome 或 Edge 浏览器')
      return
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch (err: any) {
      setError(`启动录音失败: ${err.message}`)
    }
  }, [createRecognition])

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
    }
    setIsListening(false)
  }, [])

  const clear = useCallback(() => {
    finalBufferRef.current = ''
    setFinalText('')
    setInterimText('')
  }, [])

  return {
    isListening,
    isSupported,
    interimText,
    finalText,
    start,
    stop,
    clear,
    error,
  }
}

function getErrorMessage(error: string): string {
  const map: Record<string, string> = {
    'network': '网络连接失败，请检查网络',
    'audio-capture': '无法访问麦克风，请检查权限设置',
    'not-allowed': '麦克风权限被拒绝，请在浏览器设置中允许',
    'service-not-allowed': '语音识别服务不可用，请使用 HTTPS 访问',
    'bad-grammar': '语音识别语法错误',
    'language-not-supported': '不支持该语言设置',
  }
  return map[error] || `识别错误: ${error}`
}
