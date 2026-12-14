export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxt/eslint', '@pinia/nuxt'],

  css: ['~/assets/styles/main.scss'],

  runtimeConfig: {
    openLibraryContact: '',
  },

  app: {
    head: {
      title: 'BookSpace',
      htmlAttrs: {
        lang: 'ru',
      },
      meta: [
        {
          name: 'description',
          content: 'BookSpace — твоя персональная книжная библиотека.',
        },
      ],
    },
  },
})