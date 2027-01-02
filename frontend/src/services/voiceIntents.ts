import type { CriticalVoiceIntent, VoiceIntentResult } from '@/types/domain'

export function classifyVoiceIntent(transcript: string): VoiceIntentResult {
  const text = transcript.trim()
  const lower = text.toLowerCase()

  const isEmergency = /haraka|dharura|emergency|urgent|now|sasa|leo|immediately/.test(lower)
  const isElectrician = /umeme|electric|breaker|socket|wiring|spi/.test(lower)
  const isPlumbing = /maji|bomba|pipe|leak|plumb|tap/.test(lower)
  const isAC = /ac|friji|fridge|baridi|air condition/.test(lower)

  const wantsBooking = /book|weka nafasi|nafasi|schedule|ratiba|kuja|arrange/.test(lower)
  const wantsRequest = /request|omba|nahitaji|nataka|tafuta|find|need|hitaji|karabu|repair|fix|tengeneza/.test(lower)
  const wantsAccept = /kubali|accept|agree|sawa niko/.test(lower)
  const wantsCancel = /ghairi|cancel|futa nafasi/.test(lower)
  const wantsStatus = /status|hali|progress|inaendelea|track|fuatilia/.test(lower)

  let intent: VoiceIntentResult['intent'] = 'UNKNOWN'
  let critical = false
  let responseText = ''
  let suggestedServiceId: string | undefined

  if (wantsAccept) {
    intent = 'ACCEPT_QUOTE'
    critical = true
    responseText = text
  } else if (wantsCancel) {
    intent = 'CANCEL_BOOKING'
    critical = true
    responseText = text
  } else if (wantsBooking) {
    intent = 'CREATE_BOOKING'
    critical = true
    responseText = text
  } else if (wantsRequest && (isEmergency || isElectrician || isPlumbing || isAC)) {
    intent = 'CREATE_SERVICE_REQUEST'
    critical = true
    responseText = text
  } else if (wantsRequest) {
    intent = 'SEARCH_SERVICES'
    suggestedServiceId = 'srv-electrical-01'
    responseText = ''
  } else if (wantsStatus) {
    intent = 'GET_STATUS'
    responseText = ''
  }

  if (isElectrician || isEmergency) suggestedServiceId = 'srv-electrical-01'
  else if (isPlumbing) suggestedServiceId = 'srv-plumbing-01'
  else if (isAC) suggestedServiceId = 'srv-ac-01'

  return {
    intent,
    critical,
    transcript: text,
    responseText,
    suggestedServiceId,
    payload: { priority: isEmergency ? 'EMERGENCY' : 'STANDARD' },
  }
}

export const criticalIntents: CriticalVoiceIntent[] = [
  'CREATE_SERVICE_REQUEST',
  'CREATE_BOOKING',
  'ACCEPT_QUOTE',
  'CANCEL_BOOKING',
]
