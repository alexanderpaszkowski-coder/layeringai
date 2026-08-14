import taxonomyEntries from "./notes-taxonomy.json";

interface NoteTaxonomyEntry {
  canonicalId: string;
  aliases: string[];
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const aliasMap: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const entry of taxonomyEntries as NoteTaxonomyEntry[]) {
    map.set(normalize(entry.canonicalId), entry.canonicalId);
    for (const alias of entry.aliases) {
      map.set(normalize(alias), entry.canonicalId);
    }
  }
  return map;
})();

/**
 * Normalizes free-form fragrance note text (as written by a source) to a
 * canonical note id, so e.g. "Calabrian bergamot", "Italian bergamot", and
 * "bergamot orange" all resolve to the same `"bergamot"` id for matching,
 * while the original text is still preserved for display (see `NoteReference`).
 *
 * Falls back to a slugified version of the input for notes not yet in the
 * seed taxonomy, so normalizing an unfamiliar note never throws or drops data.
 */
export function canonicalNoteId(rawNote: string): string {
  const normalized = normalize(rawNote);
  if (!normalized) return normalized;
  return aliasMap.get(normalized) ?? slugify(rawNote);
}

export function aliasesFor(canonicalId: string): string[] {
  return [...aliasMap.entries()].filter(([, id]) => id === canonicalId).map(([alias]) => alias);
}
