import type { ReadingDay } from '#shared/types/library'

// Используем календарную дату пользователя, а не дату UTC.
export function getLocalDateKey(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isReadingDay(value: unknown): value is ReadingDay {
  if (!value || typeof value !== 'object') return false
  const day = value as Partial<ReadingDay>

  if (
    typeof day.date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day.date) ||
    typeof day.pages !== 'number' ||
    !Number.isSafeInteger(day.pages) ||
    day.pages <= 0
  ) {
    return false
  }

  const parsed = new Date(`${day.date}T00:00:00.000Z`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === day.date
  )
}

export function recordReading(
  history: ReadingDay[],
  pages: number,
  date = new Date(),
): ReadingDay[] {
  if (!Number.isSafeInteger(pages) || pages <= 0) return history

  const key = getLocalDateKey(date)
  if (!isReadingDay({ date: key, pages })) return history

  const existing = history.find((day) => day.date === key)

  if (!existing) return [...history, { date: key, pages }]

  const total = existing.pages + pages
  if (!Number.isSafeInteger(total)) return history

  return history.map((day) => (day.date === key ? { ...day, pages: total } : day))
}
