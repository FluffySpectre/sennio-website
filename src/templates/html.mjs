// A tiny template helper.
//
//   html`<p>${text}</p>`
//
// Inserted values are escaped automatically, so text can safely contain
// characters like < or &. Results of other html`...` calls are inserted as they
// are, and lists are joined.

class SafeHtml {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

/** Marks text as finished HTML that must not be escaped. */
export const raw = (text) => new SafeHtml(text);

export function html(strings, ...values) {
  const text = strings.reduce(
    (result, part, i) => result + insert(values[i - 1], strings[i - 1]) + part
  );
  return raw(text);
}

function insert(value, before) {
  if (value === undefined) {
    // Usually a typo or a missing translation: stop the build and say where.
    throw new Error(`Undefined value in a template, after: ${before.slice(-60)}`);
  }
  if (Array.isArray(value)) return value.map((v) => insert(v, before)).join("");
  if (value instanceof SafeHtml) return value.text;
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
