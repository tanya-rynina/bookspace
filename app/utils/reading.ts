import type { BookStatus, LibraryBook } from '#shared/types/library'

export const statusLabels: Record<BookStatus, string> = {
  planned: 'В планах',
  reading: 'Читаю',
  completed: 'Прочитано',
}

export function getReadingProgress(book: LibraryBook): number | null {
  if (!book.totalPages || book.totalPages <= 0) return null
  if (book.currentPage >= book.totalPages) return 100
  return Math.min(99, Math.max(0, Math.round((book.currentPage / book.totalPages) * 100)))
}

export function isLibraryBook(value: unknown): value is LibraryBook {
  if (!value || typeof value !== 'object') return false
  const book = value as Partial<LibraryBook>
  return (
    typeof book.id === 'string' &&
    /^OL\d+W$/.test(book.id) &&
    typeof book.title === 'string' &&
    Array.isArray(book.authors) &&
    book.authors.every((author) => typeof author === 'string') &&
    (book.year === null || typeof book.year === 'number') &&
    (book.coverUrl === null || typeof book.coverUrl === 'string') &&
    (book.status === 'planned' || book.status === 'reading' || book.status === 'completed') &&
    (book.totalPages === null || (typeof book.totalPages === 'number' && Number.isInteger(book.totalPages) && book.totalPages > 0)) &&
    typeof book.currentPage === 'number' &&
    Number.isInteger(book.currentPage) &&
    book.currentPage >= 0 &&
    (book.totalPages === null || book.currentPage <= book.totalPages) &&
    (book.rating === null || (typeof book.rating === 'number' && Number.isInteger(book.rating) && book.rating >= 1 && book.rating <= 5)) &&
    typeof book.notes === 'string' && book.notes.length <= 2000 &&
    typeof book.addedAt === 'string' && !Number.isNaN(Date.parse(book.addedAt)) &&
    (book.finishedAt === null || (typeof book.finishedAt === 'string' && !Number.isNaN(Date.parse(book.finishedAt))))
  )
}
