// Language for /ask. English stays the default. German is the only other option.

export function normalizeLang(value) {
  const s = String(value ?? '').trim().toLowerCase()
  if (s === 'de' || s === 'deu' || s === 'ger' || s === 'german' || s === 'deutsch') return 'de'
  return 'en'
}

export function pick(lang, en, de) {
  return normalizeLang(lang) === 'de' ? de : en
}

// Gate sentences are produced in English by the rule engine. Translate the
// known templates so a German answer does not mix in those lines. Numbers,
// route keys and NCR ids stay as they are.
export function translateReason(text, lang) {
  if (normalizeLang(lang) !== 'de' || text == null) return text
  const s = String(text)
  if (/^warning:\s*/i.test(s)) {
    return `Hinweis: ${translateReason(s.replace(/^warning:\s*/i, ''), 'de')}`
  }
  const rules = [
    [/^mean ductility (.+) % is below (.+) %$/, 'mittlere Duktilität $1 % liegt unter $2 %'],
    [/^mean HV10 (.+) is below (.+)$/, 'mittlerer HV10 $1 liegt unter $2'],
    [/^(.+) % of tests are below 23 % ductility \(limit (.+) %\)$/, '$1 % der Prüfungen liegen unter 23 % Duktilität (Grenze $2 %)'],
    [/^the tempering temperature is not recorded, so the process cannot be audited$/, 'die Anlasstemperatur ist nicht erfasst, daher ist der Prozess nicht auditierbar'],
    [/^the extra temper step adds no measurable ductility \((.+) % against (.+) % without it\)$/, 'der zusätzliche Anlassschritt bringt keine messbare Duktilität ($1 % gegenüber $2 % ohne ihn)'],
    [/^mean ductility (.+) % is within 0.5 points of the (.+) % limit, so there is little margin$/, 'mittlere Duktilität $1 % liegt innerhalb von 0.5 Punkten an der Grenze von $2 %, der Abstand ist gering'],
    [/^open nonconformance ([^:]+): (.+)$/, 'offene Abweichung $1: $2'],
  ]
  for (const [re, to] of rules) {
    if (re.test(s)) return s.replace(re, to)
  }
  return s
}
