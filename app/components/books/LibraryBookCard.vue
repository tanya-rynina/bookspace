<script setup lang="ts">
import type { LibraryBook } from '#shared/types/library'
import { getReadingProgress, statusLabels } from '~/utils/reading'
import ReadingActions from '~/components/books/ReadingActions.vue'

const props = defineProps<{ book: LibraryBook }>()
const emit = defineEmits<{ remove: [id: string] }>()
const progress = computed(() => getReadingProgress(props.book))
const imageFailed = ref(false)
watch(() => props.book.coverUrl, () => { imageFailed.value = false })
</script>

<template>
  <article class="library-card">
    <div class="library-card__cover">
      <img v-if="book.coverUrl && !imageFailed" :src="book.coverUrl" :alt="`Обложка книги ${book.title}`" loading="lazy" @error="imageFailed = true" />
      <span v-else>BOOKSPACE</span>
    </div>
    <div class="library-card__body">
      <span class="library-card__status">{{ statusLabels[book.status] }}</span>
      <h3>{{ book.title }}</h3>
      <p class="library-card__author">{{ book.authors.join(', ') || 'Автор неизвестен' }}</p>
      <div class="library-card__progress">
        <progress v-if="progress !== null" :value="progress" max="100" :aria-label="`Прогресс чтения: ${book.title}`" />
        <p>{{ book.currentPage }} из {{ book.totalPages ?? '?' }} стр. <span v-if="progress !== null">· {{ progress }}%</span></p>
      </div>
      <p v-if="book.rating !== null" class="library-card__rating">★ {{ book.rating }} из 5</p>
      <ReadingActions :book="book" />
      <div class="library-card__actions">
        <NuxtLink :to="`/books/${book.id}`">Открыть книгу →</NuxtLink>
        <button type="button" :aria-label="`Удалить книгу ${book.title}`" @click="emit('remove', book.id)">Удалить</button>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.library-card {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 20px;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);

  &__cover {
    aspect-ratio: 2 / 3;
    align-self: start;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: var(--color-primary-light);
    color: var(--color-primary);
    font-size: 10px;
    img { width: 100%; height: 100%; object-fit: contain; }
  }
  &__body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    overflow-wrap: anywhere;
  }
  &__status {
    padding: 4px 10px;
    border-radius: 20px;
    background: var(--color-primary-light);
    color: var(--color-primary);
    font-size: 12px;
  }
  &__author, &__progress { color: var(--color-text-secondary); font-size: 13px; }
  &__progress { width: 100%; }
  &__rating { color: var(--color-primary); font-size: 14px; }
  progress { width: 100%; height: 12px; accent-color: var(--color-primary); }
  &__actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: auto;
    font-size: 13px;
    a { color: var(--color-primary); font-weight: 600; }
    button { padding: 8px 0; border: none; background: transparent; color: var(--color-error); }
  }
}
@media (max-width: 480px) {
  .library-card { grid-template-columns: 76px minmax(0, 1fr); gap: 12px; padding: 12px; }
}
</style>
