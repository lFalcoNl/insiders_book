import { BOOK_SORTS, type BookSort } from '../../api/books'

type BookSortSelectProps = {
  value: BookSort
  onChange: (sort: BookSort) => void
}

export const BookSortSelect = ({ value, onChange }: BookSortSelectProps) => (
  <label className="flex items-center gap-2 rounded-full bg-surface pr-3 pl-4 transition focus-within:ring-2 focus-within:ring-accent/40">
    <span className="text-subhead whitespace-nowrap text-muted">Sort by</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as BookSort)}
      className="min-h-control-md bg-transparent text-body font-medium text-label outline-none"
    >
      {Object.entries(BOOK_SORTS).map(([sort, label]) => (
        <option key={sort} value={sort}>
          {label}
        </option>
      ))}
    </select>
  </label>
)
