export type Role = 'USER' | 'ADMIN'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  avatarUrl: string | null
  createdAt: string
}

export type AuthResponse = {
  token: string
  user: User
}

export type Book = {
  id: string
  title: string
  author: string
  imageUrl: string | null
  createdAt: string
  ownerId: string
}

export type BookOwner = {
  id: string
  name: string
}

export type CatalogBook = Book & { owner: BookOwner }

export type BooksPage = {
  items: CatalogBook[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type AdminUser = User & { booksCount: number }

export type IncomingRequest = {
  id: string
  createdAt: string
  book: Pick<Book, 'id' | 'title' | 'author'>
  requester: { id: string; name: string; email: string }
}

export type Profile = {
  user: User
  booksCount: number
  incomingRequests: IncomingRequest[]
}
