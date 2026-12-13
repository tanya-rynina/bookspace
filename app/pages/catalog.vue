
<script setup lang="ts">
import type {
  BooksResponse,
  SearchMode,
} from '#shared/types/book'

import BookCard from '~/components/books/BookCard.vue'
import BookCardSkeleton from '~/components/books/BookCardSkeleton.vue'

const searchInput = ref('')
const searchMode = ref<SearchMode>('all')

const request = ref({
  q: '',
  mode: 'all' as SearchMode,
  page: 1,
})

const {
  data,
  status,
  execute,
} = useFetch<BooksResponse>('/api/books', {
  key: 'bookspace-catalog',
  query: request,
  immediate: false,
  watch: false,
  retry: 0,
})

const books = computed(() => data.value?.books ?? [])
const total = computed(() => data.value?.total ?? 0)

const isLoading = computed(() => status.value === 'pending')

const hasSearched = computed(() => request.value.q.length >= 2)

const totalPages = computed(() => {
  const limit = data.value?.limit ?? 12

  return Math.min(100, Math.ceil(total.value / limit))
})

const isSearchValid = computed(() => {
  const length = searchInput.value.trim().length

  return length >= 2 && length <= 100
})

async function handleSearch(): Promise<void> {
  if (!isSearchValid.value || isLoading.value) return

  request.value = {
    q: searchInput.value.trim(),
    mode: searchMode.value,
    page: 1,
  }

  await execute()
}

async function changePage(page: number): Promise<void> {
  if (
    isLoading.value ||
    page < 1 ||
    page > totalPages.value ||
    page === request.value.page
  ) {
    return
  }

  request.value = {
    ...request.value,
    page,
  }

  await execute()
}

useSeoMeta({
  title: 'Каталог книг — BookSpace',
  description: 'Находи книги по названию и автору.',
})
</script>

<template>
  <section class="container catalog">
    <div class="catalog__heading">
      <span class="catalog__label">
        ОТКРОЙ НОВУЮ ИСТОРИЮ
      </span>

      <h1>Каталог книг</h1>

      <p>
        Твоя следующая любимая книга уже ждёт тебя.
      </p>
    </div>

    <form class="search-form" @submit.prevent="handleSearch">
      <div class="search-form__field">
        <label for="book-search">Поисковый запрос</label>

        <input
          id="book-search"
          v-model="searchInput"
          type="search"
          placeholder="Например, Harry Potter"
          minlength="2"
          maxlength="100"
          required
          :disabled="isLoading"
        />
      </div>

      <div class="search-form__field">
        <label for="search-mode">Искать по</label>

        <select
          id="search-mode"
          v-model="searchMode"
          :disabled="isLoading"
        >
          <option value="all">Всем полям</option>
          <option value="title">Названию</option>
          <option value="author">Автору</option>
        </select>
      </div>

      <button
        type="submit"
        class="catalog__button"
        :disabled="!isSearchValid || isLoading"
      >
        {{ isLoading ? 'Загрузка...' : 'Найти' }}
      </button>
    </form>

    <div
      v-if="isLoading"
      class="catalog__results"
      aria-busy="true"
    >
      <p role="status">Ищем книги...</p>

      <div class="catalog__grid">
        <BookCardSkeleton
          v-for="index in 12"
          :key="index"
        />
      </div>
    </div>

    <div
      v-else-if="hasSearched && status === 'error'"
      class="catalog__state"
      role="alert"
    >
      <h2>Не удалось загрузить книги</h2>

      <p>Проверь подключение к интернету и попробуй снова.</p>

      <button
        type="button"
        class="catalog__button"
        @click="execute()"
      >
        Повторить запрос
      </button>
    </div>

    <div
      v-else-if="!hasSearched || status === 'idle'"
      class="catalog__state"
    >
      <h2>С какой истории начнём?</h2>

      <p>
        Введи название книги или имя любимого автора.
      </p>
    </div>

    <div
      v-else-if="status === 'success'"
      class="catalog__results"
    >
      <div v-if="books.length === 0" class="catalog__state">
        <h2>Книги не найдены</h2>

        <p>Попробуй изменить поисковый запрос.</p>
      </div>

      <template v-else>
        <div class="catalog__summary">
          <h2>Результаты поиска</h2>

          <p role="status">
            Найдено: {{ total.toLocaleString('ru-RU') }}
          </p>
        </div>

        <div class="catalog__grid">
          <BookCard
            v-for="book in books"
            :key="book.id"
            :book="book"
          />
        </div>
      </template>

      <nav
        v-if="totalPages > 1"
        class="pagination"
        aria-label="Страницы каталога"
      >
        <button
          type="button"
          :disabled="request.page <= 1"
          @click="changePage(request.page - 1)"
        >
          ← Назад
        </button>

        <span aria-live="polite">
          {{ request.page }} из {{ totalPages }}
        </span>

        <button
          type="button"
          :disabled="request.page >= totalPages"
          @click="changePage(request.page + 1)"
        >
          Далее →
        </button>
      </nav>
    </div>

    <p class="catalog__source">
      Источник данных:
      <a
        href="https://openlibrary.org"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open Library
      </a>
    </p>
  </section>
</template>

<style scoped lang="scss">
.catalog {
  display: flex;
  flex-direction: column;
  gap: 32px;

  &__heading {
    h1 {
      margin-block: 8px 12px;
      color: var(--color-primary);
      font-size: clamp(32px, 5vw, 56px);
    }

    p {
      color: var(--color-text-secondary);
    }
  }

  &__label {
    font-size: 11px;
    letter-spacing: 3px;
    color: var(--color-text-secondary);
  }

  &__button {
    min-height: 48px;
    padding: 12px 24px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--color-primary);
    color: white;
    transition: opacity 0.2s ease;

    &:hover:not(:disabled) {
      opacity: 0.85;
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  &__results {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
  }

  &__summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;

    p {
      color: var(--color-text-secondary);
      font-size: 14px;
    }
  }

  &__state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 48px 24px;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-md);
    text-align: center;

    p {
      color: var(--color-text-secondary);
    }
  }

  &__source {
    font-size: 13px;
    color: var(--color-text-secondary);

    a {
      text-decoration: underline;
    }
  }
}

.search-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 180px auto;
  align-items: end;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);

  &__field {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  label {
    font-size: 13px;
    font-weight: 600;
  }

  input,
  select {
    width: 100%;
    min-height: 48px;
    padding: 10px 14px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-background);
    color: var(--color-text);
  }
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;

  button {
    min-height: 44px;
    padding: 8px 16px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-primary);

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }

  span {
    font-size: 14px;
    color: var(--color-text-secondary);
  }
}

@media (max-width: 1024px) {
  .catalog__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .search-form {
    grid-template-columns: 1fr;
  }

  .catalog__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (max-width: 360px) {
  .catalog__grid {
    grid-template-columns: 1fr;
  }
}
</style>
