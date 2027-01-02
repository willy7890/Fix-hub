export interface SpeechRecognitionAlternativeLike {
  transcript: string
}

export interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>
}

export interface SpeechRecognitionInstance {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

export function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null
  const candidate =
    (window as unknown as Record<string, unknown>)['SpeechRecognition'] ??
    (window as unknown as Record<string, unknown>)['webkitSpeechRecognition']
  return typeof candidate === 'function' ? (candidate as SpeechRecognitionConstructor) : null
}
