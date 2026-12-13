export interface OpenLibraryBook {
  key: string
  title: string
  author_name?: string[]
  first_publish_year?: number
  cover_i?: number
  number_of_pages_median?: number
}

export interface OpenLibraryResponse {
  numFound?: number
  num_found?: number
  docs: OpenLibraryBook[]
}