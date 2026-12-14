import type { Book } from './book'

export type BookStatus = 'planned' | 'reading' | 'completed'

export interface ReadingDetails {
  status: BookStatus
  totalPages: number | null
  currentPage: number
  rating: number | null
  notes: string
}

export interface LibraryBook extends Book, ReadingDetails {
  addedAt: string
  finishedAt: string | null
}

export interface ReadingDay {
  date: string
  pages: number
}

export interface LibrarySnapshot {
  version: 2
  books: LibraryBook[]
  readingHistory: ReadingDay[]
}
