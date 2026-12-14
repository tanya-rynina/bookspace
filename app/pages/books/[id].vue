<script setup lang="ts">
import type { BookStatus } from '#shared/types/library'
import { useLibraryStore } from '~/stores/library'
import { getReadingProgress } from '~/utils/reading'

const route = useRoute()
const library = useLibraryStore()

const book = computed(() =>
  library.books.find((item) => item.id === route.params.id),
)

const progress = computed(() =>
  book.value ? getReadingProgress(book.value) : null,
)

const status = ref<BookStatus>('planned')
const currentPage = ref<number | ''>(0)
const totalPages = ref<number | ''>('')
const rating = ref<number | null>(null)
const notes = ref('')
const message = ref('')
const logProgress = ref(false)

watch(
  book,
  (value) => {
    if (!value) return

    status.value = value.status
    currentPage.value = value.currentPage
    totalPages.value = value.totalPages ?? ''
    rating.value = value.rating
    notes.value = value.notes
    message.value = ''
    logProgress.value = false
  },
  { immediate: true, flush: 'sync' },
)

function saveChanges(): void {
  if (!book.value) return

  const shouldLog = logProgress.value
  const success = library.updateBook(book.value.id, {
    status: status.value,
    currentPage: currentPage.value === '' ? 0 : currentPage.value,
    totalPages: totalPages.value === '' ? null : totalPages.value,
    rating: rating.value,
    notes: notes.value.trim(),
  }, shouldLog)

  message.value = success
    ? 'Изменения применены.'
    : 'Проверь количество страниц и остальные поля.'
}

useSeoMeta({
  title: () => book.value ? `${book.value.title} — BookSpace` : 'Моя книга — BookSpace',
})
</script>

<template>
  <section class="container book-page">
    <NuxtLink to="/library" class="book-page__back">
      ← Вернуться в библиотеку
    </NuxtLink>

    <p v-if="!library.ready" role="status">Загружаем книгу...</p>

    <div v-else-if="!book">
      <h1>Книга не найдена в библиотеке</h1>
      <p>Возможно, она была удалена или ещё не добавлена.</p>
    </div>

    <template v-else>
      <header class="book-page__heading">
        <h1>{{ book.title }}</h1>
        <p>{{ book.authors.join(', ') || 'Автор неизвестен' }}</p>
        <a
          :href="`https://openlibrary.org/works/${book.id}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          Информация о произведении ↗
        </a>
      </header>

      <section class="book-page__progress">
        <h2>Мой прогресс</h2>
        <strong v-if="progress !== null">{{ progress }}%</strong>
        <progress
          v-if="progress !== null"
          :value="progress"
          max="100"
          aria-label="Прогресс чтения"
        />
        <p>{{ book.currentPage }} из {{ book.totalPages ?? '?' }} страниц</p>
      </section>

      <form class="book-form" @submit.prevent="saveChanges" @input="message = ''">
        <h2>Данные о чтении</h2>

        <div class="book-form__field">
          <label for="book-status">Статус</label>
          <select id="book-status" v-model="status">
            <option value="planned">В планах</option>
            <option value="reading">Читаю</option>
            <option value="completed">Прочитано</option>
          </select>
        </div>

        <div class="book-form__field">
          <label for="total-pages">Всего страниц в твоём издании</label>
          <input
            id="total-pages"
            v-model.number="totalPages"
            type="number"
            min="1"
            step="1"
            placeholder="Количество неизвестно"
          />
          <small>Данные API могут отличаться от твоего издания.</small>
        </div>

        <div
          v-if="status === 'reading' || (status === 'completed' && totalPages === '')"
          class="book-form__field"
        >
          <label for="current-page">Прочитано страниц</label>
          <input
            id="current-page"
            v-model.number="currentPage"
            type="number"
            min="0"
            :max="totalPages === '' ? undefined : totalPages"
            step="1"
            required
          />
        </div>

        <p v-else-if="status === 'planned'" class="book-form__hint">
          При сохранении прогресс будет обнулён.
        </p>
        <p v-else class="book-form__hint">
          Книга будет отмечена как полностью прочитанная.
        </p>

        <div class="book-form__field">
          <label for="book-rating">Моя оценка</label>
          <select id="book-rating" v-model="rating">
            <option :value="null">Без оценки</option>
            <option v-for="value in 5" :key="value" :value="value">
              {{ value }} из 5
            </option>
          </select>
        </div>

        <div class="book-form__field">
          <label for="book-notes">Мои заметки</label>
          <textarea
            id="book-notes"
            v-model="notes"
            rows="6"
            maxlength="2000"
            placeholder="Мысли, любимые цитаты, впечатления..."
          />
          <small>{{ notes.length }} / 2000</small>
        </div>

        <label v-if="status !== 'planned'" class="book-form__checkbox">
          <input v-model="logProgress" type="checkbox" />
          <span>Записать прибавленные страницы в дневник за сегодня</span>
        </label>
        <p class="book-form__hint">
          Оставь галочку снятой, если исправляешь старый прогресс. Уменьшение прогресса не удаляет прежние записи.
        </p>
        <button type="submit">Сохранить изменения</button>
        <p role="status">{{ message }}</p>
      </form>
    </template>
  </section>
</template>

<style scoped lang="scss">
.book-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 800px;

  &__back {
    color: var(--color-primary);
    font-size: 14px;
  }

  &__heading {
    h1 {
      font-size: clamp(30px, 5vw, 48px);
      line-height: 1.2;
      color: var(--color-primary);
      overflow-wrap: anywhere;
    }

    p {
      margin-top: 12px;
      color: var(--color-text-secondary);
    }

    a {
      display: inline-block;
      margin-top: 12px;
      font-size: 13px;
      text-decoration: underline;
    }
  }

  &__progress {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 24px;
    border-radius: var(--radius-md);
    background: var(--color-primary-light);

    strong {
      color: var(--color-primary);
      font-family: var(--font-heading);
      font-size: 40px;
    }

    progress {
      width: 100%;
      height: 16px;
      accent-color: var(--color-primary);
    }
  }
}

.book-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: clamp(16px, 4vw, 28px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);

  &__field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  label {
    font-size: 14px;
    font-weight: 600;
  }

  input,
  select,
  textarea {
    width: 100%;
    min-height: 44px;
    padding: 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-background);
    color: var(--color-text);
  }

  textarea {
    resize: vertical;
  }

  &__checkbox {
    display: flex;
    align-items: center;
    gap: 10px;

    input {
      width: 20px;
      height: 20px;
      min-height: 0;
      flex-shrink: 0;
      accent-color: var(--color-primary);
    }
  }

  small,
  &__hint {
    color: var(--color-text-secondary);
    font-size: 12px;
  }

  button {
    padding: 14px 20px;
    border: none;
    border-radius: var(--radius-sm);
    background: var(--color-primary);
    color: white;
  }
}
</style>
