<script setup lang="ts">
import { useLibraryStore } from '~/stores/library'
import ReadingActions from '~/components/books/ReadingActions.vue'

const library = useLibraryStore()

const stats = computed(() => [
  {
    label: 'Читаю',
    value: library.readingBooks.length,
    description: 'Книги в процессе',
  },
  {
    label: 'Прочитано',
    value: library.completedBooks.length,
    description: 'Завершённые истории',
  },
  {
    label: 'В планах',
    value: library.plannedBooks.length,
    description: 'Будущие открытия',
  },
])

useSeoMeta({
  title: 'BookSpace — твоё книжное пространство',
  description: 'Находи книги и отслеживай прогресс чтения.',
})
</script>

<template>
  <div class="container home">
    <section class="hero">
      <span class="hero__label">ТВОЁ КНИЖНОЕ ПРОСТРАНСТВО</span>
      <h1 class="hero__title">Между страницами — целый мир.</h1>
      <p class="hero__description">
        Находи новые истории, собирай любимые книги и наслаждайся каждым моментом чтения.
      </p>
      <NuxtLink to="/catalog" class="hero__button">Найти книгу →</NuxtLink>
    </section>

    <section class="overview">
      <h2>Твоя библиотека</h2>
      <div class="overview__grid">
        <article v-for="stat in stats" :key="stat.label" class="stat-card">
          <p class="stat-card__label">{{ stat.label }}</p>
          <p class="stat-card__value">{{ library.ready ? stat.value : '—' }}</p>
          <p class="stat-card__description">{{ stat.description }}</p>
        </article>
      </div>
    </section>

    <section class="reading">
      <h2>Продолжить чтение</h2>

      <p v-if="!library.ready" role="status">Загружаем книги...</p>

      <div v-else-if="library.readingBooks.length" class="reading__list">
        <article
          v-for="book in library.readingBooks.slice(0, 3)"
          :key="book.id"
          class="reading__item"
        >
          <h3>{{ book.title }}</h3>
          <p>{{ book.authors.join(', ') || 'Автор неизвестен' }}</p>
          <progress
            v-if="book.totalPages"
            :value="book.currentPage"
            :max="book.totalPages"
            :aria-label="`Прогресс: ${book.title}`"
          />
          <p>{{ book.currentPage }} из {{ book.totalPages ?? '?' }} страниц</p>
          <ReadingActions :book="book" />
          <NuxtLink :to="`/books/${book.id}`">Продолжить →</NuxtLink>
        </article>
      </div>

      <div v-else class="reading__empty">
        <h3>Время начать новую историю</h3>
        <p>Выбери книгу и установи статус «Читаю».</p>
        <NuxtLink to="/library">Перейти в библиотеку →</NuxtLink>
      </div>
    </section>

    <section class="history">
      <h2>Дневник чтения</h2>
      <p v-if="!library.ready" role="status">Загружаем историю...</p>
      <template v-else>
        <p>Всего записано страниц: <strong>{{ library.loggedPages }}</strong></p>
        <p v-if="!library.recentReadingDays.length" class="history__empty">
          Пока нет записей. Добавь прочитанные страницы, чтобы начать дневник.
        </p>
        <template v-else>
          <p>Последние 7 дней с активностью</p>
          <ul class="history__list">
            <li v-for="day in library.recentReadingDays" :key="day.date">
              <time :datetime="day.date">{{ day.date.split('-').reverse().join('.') }}</time>
              <strong>+{{ day.pages }} стр.</strong>
            </li>
          </ul>
        </template>
      </template>
    </section>
  </div>
</template>

<style scoped lang="scss">
.home {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.hero {
  padding: clamp(24px, 6vw, 64px);
  border-radius: var(--radius-lg);
  background-color: var(--color-primary-light);

  &__label {
    font-size: 11px;
    letter-spacing: 3px;
    color: var(--color-text-secondary);
  }

  &__title {
    max-width: 650px;
    margin-top: 16px;
    font-size: clamp(32px, 5vw, 64px);
    line-height: 1.15;
    color: var(--color-primary);
  }

  &__description {
    max-width: 480px;
    margin-top: 20px;
    color: var(--color-text-secondary);
  }

  &__button {
    display: inline-flex;
    margin-top: 28px;
    padding: 14px 24px;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary);
    color: white;
    transition: opacity 0.2s ease;

    &:hover {
      opacity: 0.85;
    }
  }
}

.overview {
  &__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    margin-top: 20px;
  }
}

.stat-card {
  padding: 24px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  &__label {
    color: var(--color-text-secondary);
  }

  &__value {
    font-family: var(--font-heading);
    font-size: 42px;
    color: var(--color-primary);
  }

  &__description {
    font-size: 13px;
    color: var(--color-text-secondary);
  }
}

.reading {
  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 20px;
    padding: 40px 24px;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-md);
    text-align: center;

    p {
      color: var(--color-text-secondary);
    }

    a {
      color: var(--color-primary);
      font-weight: 600;
    }
  }

  &__list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    margin-top: 20px;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 24px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    overflow-wrap: anywhere;

    p {
      color: var(--color-text-secondary);
      font-size: 13px;
    }

    progress {
      width: 100%;
      accent-color: var(--color-primary);
    }

    a {
      margin-top: auto;
      color: var(--color-primary);
      font-weight: 600;
    }
  }
}

.history {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__empty, &__list {
    padding: 20px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  &__list {
    display: grid;
    gap: 12px;
    margin: 0;
    list-style: none;

    li {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
  }
}

@media (max-width: 768px) {
  .reading__list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .overview__grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .home {
    gap: 28px;
  }
}
</style>
