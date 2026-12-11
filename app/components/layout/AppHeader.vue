<script setup lang="ts">
interface NavLink {
  label: string
  to: string
}

const navLinks: NavLink[] = [
  { label: 'Главная', to: '/' },
  { label: 'Каталог', to: '/catalog' },
  { label: 'Моя библиотека', to: '/library' },
  { label: 'Статистика', to: '/statistics' },
]
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <NuxtLink to="/" class="header__logo">
        BookSpace<span>.</span>
      </NuxtLink>

      <nav class="header__nav" aria-label="Основная навигация">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="header__link"
          exact-active-class="header__link--active"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);

  &__inner {
    min-height: 80px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  &__logo {
    font-family: var(--font-heading);
    font-size: 30px;
    font-weight: 700;
    color: var(--color-primary);
    white-space: nowrap;

    span {
      color: var(--color-accent);
    }
  }

  &__nav {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 24px;
  }

  &__link {
    padding-block: 8px;
    font-size: 14px;
    color: var(--color-text-secondary);
    transition: color 0.2s ease;

    &:hover,
    &--active {
      color: var(--color-primary);
      text-decoration: underline;
      text-underline-offset: 6px;
    }
  }
}

@media (max-width: 768px) {
  .header {
    &__inner {
      flex-direction: column;
      justify-content: center;
      padding-block: 16px;
      gap: 12px;
    }

    &__nav {
      justify-content: center;
      gap: 8px 16px;
    }
  }
}
</style>