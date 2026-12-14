<script setup lang="ts">
import type { Book } from '#shared/types/book'

const props = defineProps<{
  book: Book
  saved: boolean
  ready: boolean
}>()

const emit = defineEmits<{
  add: [book: Book]
}>()

const imageFailed = ref(false)

const authors = computed(() => {
  return props.book.authors.length
    ? props.book.authors.join(', ')
    : 'Автор неизвестен'
})

watch(
  () => props.book.coverUrl,
  () => {
    imageFailed.value = false
  },
)
</script>

<template>
  <article class="book-card">
    <div class="book-card__cover">
      <img
        v-if="book.coverUrl && !imageFailed"
        :src="book.coverUrl"
        :alt="`Обложка книги ${book.title}`"
        loading="lazy"
        @error="imageFailed = true"
      />

      <div v-else class="book-card__placeholder">
        <span>{{ book.title }}</span>
        <small>Нет обложки</small>
      </div>
    </div>

    <div class="book-card__body">
      <h3 class="book-card__title">{{ book.title }}</h3>
      <p class="book-card__author">{{ authors }}</p>
      <p class="book-card__year">{{ book.year ?? 'Год неизвестен' }}</p>
      <p class="book-card__pages">
        {{ book.totalPages === null ? 'Количество страниц неизвестно' : `${book.totalPages} стр.` }}
      </p>

      <button
        type="button"
        class="book-card__add"
        :disabled="!ready || saved"
        @click="emit('add', book)"
      >
        {{ saved ? '✓ В библиотеке' : '+ В библиотеку' }}
      </button>

      <NuxtLink
        v-if="saved"
        :to="`/books/${book.id}`"
        class="book-card__link"
      >
        Мой прогресс →
      </NuxtLink>

      <a
        v-else
        :href="`https://openlibrary.org/works/${book.id}`"
        target="_blank"
        rel="noopener noreferrer"
        class="book-card__link"
      >
        Подробнее ↗
      </a>
    </div>
  </article>
</template>

<style scoped lang="scss">
.book-card {
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgb(38 53 43 / 8%);
  }

  &__cover {
    aspect-ratio: 3 / 4;
    padding: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-primary-light);

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  &__placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 16px;
    overflow: hidden;
    border-radius: 4px;
    background: var(--color-primary);
    color: white;
    text-align: center;
    overflow-wrap: anywhere;

    span {
      font-family: var(--font-heading);
      display: -webkit-box;
      -webkit-line-clamp: 4;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 8px;
    padding: 16px;
  }

  &__title {
    font-size: 19px;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  &__author,
  &__year,
  &__pages {
    color: var(--color-text-secondary);
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  &__add {
    margin-top: 12px;
    padding: 10px 12px;
    min-height: 44px;
    border: none;
    border-radius: var(--radius-sm);
    background: var(--color-primary);
    color: white;
    font-size: 13px;

    &:hover:not(:disabled) {
      opacity: 0.85;
    }

    &:disabled {
      background: var(--color-primary-light);
      color: var(--color-primary);
      cursor: not-allowed;
    }
  }

  &__link {
    margin-top: auto;
    padding-top: 12px;
    color: var(--color-primary);
    font-size: 13px;
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .book-card {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}
</style>
