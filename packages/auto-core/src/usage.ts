// The usage module's surviving member: the conservative token estimate.
// The MA.2 usage matrix (plans/0038) — the tier table and its decision
// rules (usageSource/sessionHandoverDue/splitUsageReached/forkBaseAllowed) —
// retired with plans/0317: their readers were the push-era drivers and the
// session layer plans/0316 demolished. estimateTokens stays: knowledge.ts
// and formulate-parts.ts measure prompt and digest text with it.
//
// Conservative by contract: overestimating only makes a handover come
// earlier (cost), underestimating lets a session run into the wall
// (failure). ASCII at 3 chars per token (English prose runs ~4, code
// ~3.5); every other code point counts as a whole token (CJK prompts and
// documents are the common case here). MA.5 calibrates against claude's
// reported figures.
export function estimateTokens(text: string): number {
  let ascii = 0
  let other = 0
  for (const ch of text) {
    if (ch.charCodeAt(0) < 0x80) ascii++
    else other++
  }
  return Math.ceil(ascii / 3) + other
}
