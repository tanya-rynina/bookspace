// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/styles/main.scss'],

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
runtimeConfig: {
  openLibraryContact: '',
},
})
