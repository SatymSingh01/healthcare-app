export function createId(prefix: string) {
  const rand = Math.random().toString(16).slice(2, 10)
  const ts = Date.now().toString(16)
  return `${prefix}_${ts}_${rand}`
}

