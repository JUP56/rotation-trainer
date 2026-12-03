/** Matches a slot marker: a line holding only `<!--@name-->`. */
const SLOT = /^<!--@(\w+)-->\r?\n/gm;

/**
 * Fills a shared page template with one spec's text. The template marks each spot
 * that differs between specs with a `<!--@name-->` line; the content file lists the
 * same markers, each followed by the lines that go there (none leaves the spot empty).
 * Anything before the content file's first marker is a note for readers and is dropped.
 */
export function fillTemplate(template: string, content: string): string {
  const parts = content.split(SLOT);
  const slots = new Map<string, string>();
  for (let i = 1; i < parts.length; i += 2) slots.set(parts[i], parts[i + 1]);
  return template.replace(SLOT, (_, name: string) => {
    const text = slots.get(name);
    if (text === undefined) throw new Error(`Page content has no slot "${name}"`);
    return text;
  });
}
