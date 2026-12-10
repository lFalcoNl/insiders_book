import type { Book, BooksPage, CatalogBook } from '../types'
import { apiClient } from './client'

export type CreateBookPayload = {
  title: string
  author: string
  imageUrl?: string
  image?: File
}

export const getMyBooks = async (): Promise<Book[]> =>
  (await apiClient.get<Book[]>('/me/books')).data

const toFormData = ({ image, imageUrl, ...fields }: CreateBookPayload): FormData => {
  const formData = new FormData()
  Object.entries(fields).forEach(([key, value]) => formData.append(key, value))
  if (image) {
    formData.append('image', image)
  } else if (imageUrl) {
    formData.append('imageUrl', imageUrl)
  }
  return formData
}

export const createBook = async (payload: CreateBookPayload): Promise<Book> =>
  (await apiClient.post<Book>('/me/books', toFormData(payload))).data

export const updateBook = async (id: string, payload: CreateBookPayload): Promise<Book> =>
  (await apiClient.patch<Book>(`/me/books/${id}`, toFormData(payload))).data

export const deleteBook = async (id: string): Promise<void> => {
  await apiClient.delete(`/books/${id}`)
}

export const BOOK_SORTS = {
  title: 'Title A to Z',
  'title-desc': 'Title Z to A',
  author: 'Author A to Z',
  newest: 'Newest first',
  oldest: 'Oldest first',
} as const

export type BookSort = keyof typeof BOOK_SORTS

export const isBookSort = (value: string | null): value is BookSort =>
  value !== null && value in BOOK_SORTS

export type BooksQuery = {
  search: string
  sort: BookSort
  page: number
}

export const getBooks = async ({ search, sort, page }: BooksQuery): Promise<BooksPage> =>
  (
    await apiClient.get<BooksPage>('/books', {
      params: { search: search || undefined, sort, page },
    })
  ).data

export const getBook = async (id: string): Promise<CatalogBook> =>
  (await apiClient.get<CatalogBook>(`/books/${id}`)).data

export const requestExchange = async (bookId: string): Promise<void> => {
  await apiClient.post(`/books/${bookId}/exchange-requests`)
}
