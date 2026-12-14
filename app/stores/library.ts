import { defineStore } from 'pinia'
import type { Book } from '#shared/types/book'
import type { LibraryBook, ReadingDay, ReadingDetails } from '#shared/types/library'
import { recordReading } from '~/utils/reading-history'

export const useLibraryStore = defineStore('library', {
  state: () => ({
    books: [] as LibraryBook[],
    readingHistory: [] as ReadingDay[],
    ready: false,
    storageError: '',
  }),

  getters: {
    plannedBooks: (state) => state.books.filter((book) => book.status === 'planned'),
    readingBooks: (state) => state.books.filter((book) => book.status === 'reading'),
    completedBooks: (state) => state.books.filter((book) => book.status === 'completed'),
    totalBooks: (state) => state.books.length,
    // Текущий прогресс только сохранённых книг — не история активности.
    totalPagesRead: (state) => state.books.reduce((sum, book) => sum + book.currentPage, 0),
    loggedPages: (state) => state.readingHistory.reduce((sum, day) => sum + day.pages, 0),
    recentReadingDays: (state) =>
      [...state.readingHistory].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7),
  },

  actions: {
    hasBook(id: string): boolean {
      return this.books.some((book) => book.id === id)
    },

    addBook(book: Book): void {
      if (!this.ready || this.hasBook(book.id)) return

      this.books.push({
        ...book,
        authors: [...book.authors],
        status: 'planned',
        totalPages:
          book.totalPages !== null && Number.isSafeInteger(book.totalPages) && book.totalPages > 0
            ? book.totalPages
            : null,
        currentPage: 0,
        rating: null,
        notes: '',
        addedAt: new Date().toISOString(),
        finishedAt: null,
      })
    },

    removeBook(id: string): void {
      if (!this.ready) return
      this.books = this.books.filter((book) => book.id !== id)
      // История активности не удаляется вместе с книгой.
    },

    updateBook(id: string, details: ReadingDetails, logProgress = false): boolean {
      if (!this.ready) return false

      const index = this.books.findIndex((book) => book.id === id)
      const book = this.books[index]
      if (!book) return false

      const { totalPages, rating, notes } = details
      let { status, currentPage } = details

      if (status !== 'planned' && status !== 'reading' && status !== 'completed') return false
      if (totalPages !== null && (!Number.isSafeInteger(totalPages) || totalPages < 1)) return false
      if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) return false
      if (notes.length > 2000) return false

      if (status === 'planned') currentPage = 0
      if (status === 'completed' && totalPages !== null) currentPage = totalPages

      if (
        !Number.isSafeInteger(currentPage) ||
        currentPage < 0 ||
        (totalPages !== null && currentPage > totalPages)
      ) return false

      if (status === 'reading' && totalPages !== null && currentPage === totalPages) {
        status = 'completed'
      }

      const now = new Date()
      const finishedAt = status === 'completed' ? book.finishedAt ?? now.toISOString() : null
      const addedPages = currentPage - book.currentPage
      const nextHistory = logProgress && addedPages > 0
        ? recordReading(this.readingHistory, addedPages, now)
        : this.readingHistory

      // Объединяем связанные изменения в одну операцию Pinia.
      this.$patch((state) => {
        state.books[index] = {
          ...book,
          status,
          totalPages,
          currentPage,
          rating,
          notes,
          finishedAt,
        }
        state.readingHistory = nextHistory
      })
      return true
    },

    startReading(id: string): boolean {
      const book = this.books.find((item) => item.id === id)
      if (!book || book.status !== 'planned') return false
      return this.updateBook(id, { ...book, status: 'reading' })
    },

    addPages(id: string, amount: number): boolean {
      if (!Number.isSafeInteger(amount) || amount <= 0) return false
      const book = this.books.find((item) => item.id === id)
      if (!book || book.status !== 'reading') return false

      const added = book.totalPages === null
        ? amount
        : Math.min(amount, book.totalPages - book.currentPage)

      if (added <= 0) return false
      return this.updateBook(id, { ...book, currentPage: book.currentPage + added }, true)
    },

    finishReading(id: string): boolean {
      const book = this.books.find((item) => item.id === id)
      if (!book || book.status !== 'reading') return false
      // При неизвестном объёме не придумываем количество оставшихся страниц.
      return this.updateBook(id, { ...book, status: 'completed' }, true)
    },
  },
})
