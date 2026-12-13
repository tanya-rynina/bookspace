export interface Book {
  id: string
  title: string
  authors: string[]
  year: number | null
  coverUrl: string | null
  totalPages: number | null
}

export type SearchMode = 'all' | 'title' | 'author'

export interface BooksResponse {
  books: Book[]
  total: number
  page: number
  limit: number
}