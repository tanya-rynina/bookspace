
<template>
  <div class="skeleton" aria-hidden="true">
    <div class="skeleton__cover" />

    <div class="skeleton__body">
      <div class="skeleton__line" />
      <div class="skeleton__line skeleton__line--medium" />
      <div class="skeleton__line skeleton__line--small" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.skeleton {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);

  &__cover {
    aspect-ratio: 3 / 4;
    background: var(--color-primary-light);
    animation: pulse 1.5s ease-in-out infinite;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }

  &__line {
    height: 14px;
    width: 90%;
    border-radius: 4px;
    background: var(--color-border);
    animation: pulse 1.5s ease-in-out infinite;

    &--medium {
      width: 65%;
    }

    &--small {
      width: 40%;
    }
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.45;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton__cover,
  .skeleton__line {
    animation: none;
  }
}
</style>
