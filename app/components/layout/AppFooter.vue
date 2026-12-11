<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <span class="footer__logo">BookSpace.</span>

      <p>A little space for big stories.</p>

      <p>© {{ year }} BookSpace</p>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.footer {
  padding-block: 24px;
  border-top: 1px solid var(--color-border);

  &__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 13px;
    color: var(--color-text-secondary);
  }

  &__logo {
    font-family: var(--font-heading);
    font-size: 22px;
    color: var(--color-primary);
  }
}

@media (max-width: 600px) {
  .footer__inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>