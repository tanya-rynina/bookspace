
<script setup lang="ts">
const appName: string = 'BookSpace'
const booksRead = ref<number>(0)

function incrementBooks(): void {
  booksRead.value++
}
</script>

<template>
  <main class="welcome">
    <span class="label">YOUR PERSONAL READING SPACE</span>

    <h1>{{ appName }}</h1>

    <p>A little space for big stories.</p>

    <p>Прочитано книг: {{ booksRead }}</p>

    <button type="button" @click="incrementBooks">
      Добавить прочитанную книгу
    </button>
  </main>
</template>

<style scoped>
.welcome {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  box-sizing: border-box;
  background-color: #f7f5ef;
  color: #354938;
  font-family: Georgia, serif;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: clamp(40px, 8vw, 72px);
}

p {
  margin: 0;
}

.label {
  font-size: 12px;
  letter-spacing: 3px;
}

button {
  padding: 14px 24px;
  border: none;
  border-radius: 8px;
  background-color: #354938;
  color: white;
  font-size: 16px;
  cursor: pointer;
}

button:hover {
  background-color: #4c6350;
}
</style>
