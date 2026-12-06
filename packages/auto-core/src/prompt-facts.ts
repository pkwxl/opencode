// The render facts' composition helper (E2, plans/0061 §6.3): the PromptFacts
// value the prompt renderers draw everything run-level from — the prompt
// globals that were prompt.ts's module state before E2 (the active intent
// pack, the humanQuestions flag), the template library handle, the
// switch-derived ask tier, and the phase registry's implement entry the
// phase-less renders fall back to. The callers build the facts where they
// render (one build per render call); the pack loads with the target
// directory's overlay, the same load the run's preflight validated, so an
// invalid pack still throws there through its own facts build.
import { loadIntents, resolveIntent } from "./intent/load"
import { phaseType, REQUIRED_TYPE } from "./phases/registry"
import type { PromptFacts } from "./prompt"
import { autoSwitches } from "./switches"
import { loadPromptLibrary } from "./template"

// dir selects the target directory's intent and prompt overlays. Omit it
// to use registered and built-in content. The intent key selects one
// active pack, defaulting to the built-in pack (plans/0079 §2).
// humanQuestions enables the question-rule partial's human-answer branch.
// The structural input lets a caller pass its Opts directly.
export function promptFacts(input: { dir?: string; humanQuestions?: boolean; intent?: string } = {}): PromptFacts {
  return {
    pack: resolveIntent(loadIntents(input.dir), input.intent),
    humanQuestions: Boolean(input.humanQuestions),
    library: loadPromptLibrary(input.dir),
    ask: autoSwitches().ask,
    implementPhase: phaseType(REQUIRED_TYPE)!,
  }
}
