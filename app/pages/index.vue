<script setup lang="ts">
interface ReadingStat {
  label: string
  value: number
  description: string
}

const stats: ReadingStat[] = [
  {
    label: 'Читаю',
    value: 0,
    description: 'Книги в процессе',
  },
  {
    label: 'Прочитано',
    value: 0,
    description: 'Завершённые истории',
  },
  {
    label: 'В планах',
    value: 0,
    description: 'Будущие открытия',
  },
]

useSeoMeta({
  title: 'BookSpace — твоё книжное пространство',
  description: 'Находи книги и отслеживай прогресс чтения.',
})
</script>

<template>
  <div class="container home">
    <section class="hero">
      <span class="hero__label">
        ТВОЁ КНИЖНОЕ ПРОСТРАНСТВО
      </span>

      <h1 class="hero__title">
        Между страницами — целый мир.
      </h1>

      <p class="hero__description">
        Находи новые истории, собирай любимые книги
        и наслаждайся каждым моментом чтения.
      </p>

      <NuxtLink to="/catalog" class="hero__button">
        Найти книгу →
      </NuxtLink>
    </section>

    <section class="overview">
      <h2>Твоя библиотека</h2>

      <div class="overview__grid">
        <article
          v-for="stat in stats"
          :key="stat.label"
          class="stat-card"
        >
          <p class="stat-card__label">
            {{ stat.label }}
          </p>

          <p class="stat-card__value">
            {{ stat.value }}
          </p>

          <p class="stat-card__description">
            {{ stat.description }}
          </p>
        </article>
      </div>
    </section>

    <section class="reading">
      <h2>Продолжить чтение</h2>

      <div class="reading__empty">
        <h3>Здесь появятся твои книги</h3>

        <p>Добавь первую книгу в свою библиотеку.</p>

        <NuxtLink to="/catalog">
          Перейти в каталог →
        </NuxtLink>
      </div>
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