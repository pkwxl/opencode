// The run-events journal's surviving constant (plans/0061 R4/F1 named
// `.auto/run-events.jsonl`). The journal's writer half — the RunEvent
// vocabulary, FX_SINK_MEMBERS, encodeRunValue/decodeRunValue and the
// start/stop/record machinery — retired with plans/0317: its writers (the
// turn spine and the production fx) died with plans/0316 and nothing has
// appended since; inlining the contract types the vocabulary referenced
// would have dragged dying shapes into a survivor (P21). The path constant
// stays: auto-server's observe channel imports it (the tail of a file
// nothing writes anymore — the journals' shared-or-push-only census, 0256
// stage 6, owns its retirement).
import { join } from "node:path"

// The journal's file, relative to the target directory (beside stats.json
// and the run lock, inside the gitignored `.auto/`).
export const RUN_EVENTS_FILE = join(".auto", "run-events.jsonl")
