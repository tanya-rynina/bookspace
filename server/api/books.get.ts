
import type { Book, BooksResponse } from '#shared/types/book'
import type { OpenLibraryResponse } from '../types/open-library'

export default defineEventHandler(async (event): Promise<BooksResponse> => {
  const query = getQuery(event)

  const search = typeof query.q === 'string'
    ? query.q.trim()
    : ''

  const mode = query.mode ?? 'all'
  const page = Number(query.page ?? 1)
  const limit = 12

  if (search.length < 2 || search.length > 100) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Search must contain 2–100 characters',
    })
  }

  if (mode !== 'all' && mode !== 'title' && mode !== 'author') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid search mode',
    })
  }

  if (!Number.isInteger(page) || page < 1 || page > 100) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid page number',
    })
  }

  const searchField = mode === 'all' ? 'q' : mode
  const config = useRuntimeConfig(event)

  let response: OpenLibraryResponse

  try {
    response = await $fetch<OpenLibraryResponse>(
      'https://openlibrary.org/search.json',
      {
        query: {
          [searchField]: search,
          page,
          limit,
          fields: [
            'key',
            'title',
            'author_name',
            'first_publish_year',
            'cover_i',
            'number_of_pages_median',
          ].join(','),
        },
        headers: {
          'User-Agent': config.openLibraryContact
            ? `BookSpace/1.0 (${config.openLibraryContact})`
            : 'BookSpace/1.0',
        },
        timeout: 10000,
        retry: 0,
      },
    )
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'Unable to load books from Open Library',
    })
  }

  if (!Array.isArray(response.docs)) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Invalid Open Library response',
    })
  }

  const books: Book[] = response.docs
    .filter((item) => /^(\/works\/)?OL\d+W$/.test(item.key))
    .map((item) => ({
      id: item.key.replace('/works/', ''),
      title: item.title,
      authors: item.author_name ?? [],
      year: item.first_publish_year ?? null,
      coverUrl: item.cover_i
        ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg?default=false`
        : null,
      totalPages: item.number_of_pages_median ?? null,
    }))

  return {
    books,
    total: response.numFound ?? response.num_found ?? 0,
    page,
    limit,
  }
})
