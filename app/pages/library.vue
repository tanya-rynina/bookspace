
<script setup lang="ts">
import type { BookStatus } from '#shared/types/library'
import { useLibraryStore } from '~/stores/library'
import LibraryBookCard from '~/components/books/LibraryBookCard.vue'

type LibraryFilter = 'all' | BookStatus
type SortMode = 'newest' | 'title' | 'rating'

const library = useLibraryStore()

const selectedStatus = ref<LibraryFilter>('all')
const sortMode = ref<SortMode>('newest')
const search = ref('')

const filters: { label: string; value: LibraryFilter }[] = [
  { label: 'Все книги', value: 'all' },
  { label: 'В планах', value: 'planned' },
  { label: 'Читаю', value: 'reading' },
  { label: 'Прочитано', value: 'completed' },
]

const filteredBooks = computed(() => {
  const query = search.value.trim().toLowerCase()

  const books = library.books.filter((book) => {
    const matchesStatus =
      selectedStatus.value === 'all' ||
      book.status === selectedStatus.value

    const matchesSearch =
      book.title.toLowerCase().includes(query) ||
      book.authors.join(' ').toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  return books.sort((a, b) => {
    if (sortMode.value === 'title') {
      return a.title.localeCompare(b.title, 'ru')
    }

    if (sortMode.value === 'rating') {
      return (b.rating ?? 0) - (a.rating ?? 0)
    }

    return (
      new Date(b.addedAt).getTime() -
      new Date(a.addedAt).getTime()
    )
  })
})

function handleRemove(id: string): void {
  if (window.confirm('Удалить книгу из библиотеки?')) {
    library.removeBook(id)
  }
}

useSeoMeta({
  title: 'Моя библиотека — BookSpace',
  description: 'Твоя персональная коллекция книг.',
})
</script>

<template>
  <section class="container library">
    <div class="library__heading">
      <span>ТВОЯ ЛИЧНАЯ КОЛЛЕКЦИЯ</span>

      <h1>Моя библиотека</h1>

      <p>У каждой истории своё место.</p>
    </div>

    <p v-if="!library.ready" role="status">
      Загружаем твою библиотеку...
    </p>

    <template v-else>
      <div class="library__stats">
        <article>
          <span>В планах</span>
          <strong>{{ library.plannedBooks.length }}</strong>
        </article>

        <article>
          <span>Читаю</span>
          <strong>{{ library.readingBooks.length }}</strong>
        </article>

        <article>
          <span>Прочитано</span>
          <strong>{{ library.completedBooks.length }}</strong>
        </article>
      </div>

      <div v-if="library.totalBooks === 0" class="library__empty">
        <h2>Твоя библиотека пока пуста</h2>

        <p>Найди книгу, с которой начнётся твоя коллекция.</p>

        <NuxtLink to="/catalog">
          Перейти в каталог →
        </NuxtLink>
      </div>

      <template v-else>
        <div
          class="library__filters"
          role="group"
          aria-label="Фильтр по статусу"
        >
          <button
            v-for="filter in filters"
            :key="filter.value"
            type="button"
            :aria-pressed="selectedStatus === filter.value"
            :class="{
              active: selectedStatus === filter.value,
            }"
            @click="selectedStatus = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>

        <div class="library__controls">
          <div>
            <label for="library-search">Поиск по библиотеке</label>

            <input
              id="library-search"
              v-model="search"
              type="search"
              placeholder="Название или автор"
            />
          </div>

          <div>
            <label for="library-sort">Сортировка</label>

            <select id="library-sort" v-model="sortMode">
              <option value="newest">Сначала новые</option>
              <option value="title">По названию</option>
              <option value="rating">По оценке</option>
            </select>
          </div>
        </div>

        <p role="status" class="library__count">
          Показано книг: {{ filteredBooks.length }}
        </p>

        <div v-if="filteredBooks.length" class="library__grid">
          <LibraryBookCard
            v-for="book in filteredBooks"
            :key="book.id"
            :book="book"
            @remove="handleRemove"
          />
        </div>

        <div v-else class="library__empty">
          <h2>Книги не найдены</h2>
          <p>Попробуй изменить фильтр или поисковый запрос.</p>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped lang="scss">
.library {
  display: flex;
  flex-direction: column;
  gap: 28px;

  &__heading {
    span {
      font-size: 11px;
      letter-spacing: 3px;
      color: var(--color-text-secondary);
    }

    h1 {
      margin-block: 8px 12px;
      font-size: clamp(32px, 5vw, 56px);
      color: var(--color-primary);
    }

    p {
      color: var(--color-text-secondary);
    }
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;

    article {
      display: flex;
      flex-direction: column;
      padding: 20px;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
      background: var(--color-surface);
    }

    strong {
      font-family: var(--font-heading);
      color: var(--color-primary);
      font-size: 40px;
    }
  }

  &__filters {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    button {
      padding: 10px 18px;
      border: 1px solid var(--color-border);
      border-radius: 24px;
      background: var(--color-surface);
      color: var(--color-primary);

      &.active {
        background: var(--color-primary);
        color: white;
      }
    }
  }

  &__controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 220px;
    gap: 16px;

    div {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    label {
      font-size: 13px;
      font-weight: 600;
    }

    input,
    select {
      width: 100%;
      min-height: 44px;
      padding: 10px 14px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
      background: var(--color-surface);
      color: var(--color-text);
    }
  }

  &__count {
    color: var(--color-text-secondary);
    font-size: 13px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 48px 24px;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-md);
    text-align: center;

    a {
      color: var(--color-primary);
      font-weight: 600;
    }
  }
}

@media (max-width: 900px) {
  .library__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .library__stats,
  .library__controls {
    grid-template-columns: 1fr;
  }
}
</style>
