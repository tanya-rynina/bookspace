<script setup lang="ts">
import type { LibraryBook } from '#shared/types/library'
import { useLibraryStore } from '~/stores/library'

const props = defineProps<{ book: LibraryBook }>()
const library = useLibraryStore()
const increments = [1, 5, 10, 20]
const message = ref('')

function start(): void {
  message.value = library.startReading(props.book.id) ? '' : 'Не удалось начать чтение.'
}

function add(amount: number): void {
  const before = props.book.currentPage
  const id = props.book.id
  if (!library.addPages(id, amount)) {
    message.value = 'Не удалось обновить прогресс.'
    return
  }
  const updated = library.books.find((book) => book.id === id)
  const added = (updated?.currentPage ?? before) - before
  message.value = updated?.status === 'completed'
    ? `Добавлено страниц: ${added}. Книга прочитана!`
    : `Добавлено страниц: ${added}.`
}

function finish(): void {
  const remaining = props.book.totalPages === null
    ? 0
    : Math.max(0, props.book.totalPages - props.book.currentPage)
  if (remaining > 0 && !window.confirm(`Отметить оставшиеся ${remaining} стр. как прочитанные сегодня?`)) return
  message.value = library.finishReading(props.book.id)
    ? 'Книга прочитана!'
    : 'Не удалось завершить чтение.'
}
</script>

<template>
  <div class="reading-actions">
    <button v-if="book.status === 'planned'" type="button" class="reading-actions__primary" :disabled="!library.ready" @click="start">
      Начать чтение
    </button>
    <template v-else-if="book.status === 'reading'">
      <div class="reading-actions__increments" role="group" :aria-label="`Добавить страницы: ${book.title}`">
        <button v-for="amount in increments" :key="amount" type="button" :disabled="!library.ready" @click="add(amount)">
          +{{ amount }} стр.
        </button>
      </div>
      <button type="button" class="reading-actions__primary" :disabled="!library.ready" @click="finish">
        Завершить чтение
      </button>
    </template>
    <p v-else class="reading-actions__done">✓ Книга прочитана</p>
    <p v-if="message" class="reading-actions__message" role="status">{{ message }}</p>
  </div>
</template>

<style scoped lang="scss">
.reading-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;

  &__increments {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(64px, 1fr));
    gap: 6px;
  }

  button {
    min-height: 44px;
    padding: 6px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-primary);
    font-size: 13px;

    &:hover:not(:disabled) { background: var(--color-primary-light); }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }

  button.reading-actions__primary {
    background: var(--color-primary);
    color: white;

    &:hover:not(:disabled) { opacity: 0.85; }
  }

  &__done, &__message {
    font-size: 13px;
    color: var(--color-primary);
  }
}
</style>
