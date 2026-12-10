import { useAuthStore } from '../store/auth'

export const BooksPage = () => {
  const { user, clearSession } = useAuthStore()

  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-semibold text-stone-900">Books</h1>
      <p className="mt-2 text-stone-600">{user ? `Signed in as ${user.name}` : 'Browsing as guest'}</p>
      {user && (
        <button onClick={clearSession} className="mt-6 text-sm text-emerald-800 underline">
          Log out
        </button>
      )}
    </main>
  )
}
