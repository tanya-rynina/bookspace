<script setup lang="ts">
import type { LibraryBook, LibrarySnapshot, ReadingDay } from '#shared/types/library'
import { useLibraryStore } from '~/stores/library'
import { isLibraryBook } from '~/utils/reading'
import { isReadingDay } from '~/utils/reading-history'

const library = useLibraryStore()
const STORAGE_KEY = 'bookspace-library-v2'
const LEGACY_KEY = 'bookspace-library-v1'
let canPersist = false

function validBooks(value: unknown): value is LibraryBook[] {
  return Array.isArray(value) && value.every(isLibraryBook) &&
    new Set(value.map((book) => book.id)).size === value.length
}

function validHistory(value: unknown): value is ReadingDay[] {
  return Array.isArray(value) && value.every(isReadingDay) &&
    new Set(value.map((day) => day.date)).size === value.length
}

function isSnapshot(value: unknown): value is LibrarySnapshot {
  if (!value || typeof value !== 'object') return false
  const snapshot = value as Partial<LibrarySnapshot>
  return snapshot.version === 2 && validBooks(snapshot.books) && validHistory(snapshot.readingHistory)
}

function persist(): void {
  if (!library.ready || !canPersist) return
  try {
    const snapshot: LibrarySnapshot = {
      version: 2,
      books: library.books,
      readingHistory: library.readingHistory,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    library.storageError = ''
  } catch {
    library.storageError = 'Не удалось сохранить изменения в браузере.'
  }
}

onMounted(() => {
  let migrated = false
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null) {
      const parsed: unknown = JSON.parse(saved)
      if (!isSnapshot(parsed)) throw new Error('Invalid library snapshot')
      library.$patch({ books: parsed.books, readingHistory: parsed.readingHistory })
    } else {
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (legacy !== null) {
        const parsed: unknown = JSON.parse(legacy)
        if (!validBooks(parsed)) throw new Error('Invalid legacy library')
        library.$patch({ books: parsed, readingHistory: [] })
        migrated = true
      }
    }
    canPersist = true
  } catch {
    library.storageError = 'Не удалось восстановить библиотеку. Изменения не будут сохранены после перезагрузки.'
  } finally {
    library.ready = true
  }
  // Старый ключ оставляем как резервную копию.
  if (migrated) persist()
})

watch(
  () => [library.books, library.readingHistory],
  persist,
  { deep: true, flush: 'post' },
)
</script>

<template>
  <div>
    <p v-if="library.storageError" class="storage-warning" role="alert">
      {{ library.storageError }}
    </p>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style scoped>
.storage-warning {
  padding: 12px 24px;
  background: #f9e4e4;
  color: #842525;
  text-align: center;
}
</style>
