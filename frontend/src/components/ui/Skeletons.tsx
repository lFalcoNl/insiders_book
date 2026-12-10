import { t } from '../../i18n'
const Bar = ({ className }: { className: string }) => (
  <div className={`rounded-full bg-fill ${className}`} />
)

export const ProfileSkeleton = () => (
  <section
    aria-busy="true"
    aria-label={t('Loading your profile')}
    className="animate-pulse space-y-10"
  >
    <div className="flex items-center gap-4">
      <div className="size-16 rounded-full bg-fill" />
      <div className="space-y-2">
        <Bar className="h-9 w-48" />
        <Bar className="h-4 w-56" />
      </div>
    </div>
    <div className="grid max-w-md grid-cols-2 gap-4">
      <div className="h-24 rounded-md bg-surface" />
      <div className="h-24 rounded-md bg-surface" />
    </div>
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-3">
        <Bar className="mb-4 h-7 w-36" />
        <div className="h-16 rounded-md bg-surface" />
        <div className="h-16 rounded-md bg-surface" />
        <div className="h-16 rounded-md bg-surface" />
      </div>
      <div className="space-y-3">
        <Bar className="mb-4 h-7 w-64" />
        <div className="h-28 rounded-md bg-surface" />
      </div>
    </div>
  </section>
)

export const UserListSkeleton = () => (
  <ul
    aria-busy="true"
    aria-label={t('Loading users')}
    className="animate-pulse divide-y divide-separator overflow-hidden rounded-md bg-surface"
  >
    {Array.from({ length: 5 }, (_, index) => (
      <li key={index} className="flex items-center justify-between gap-6 px-4 py-3.5">
        <div className="space-y-2">
          <Bar className="h-4 w-40" />
          <Bar className="h-3 w-56" />
        </div>
        <Bar className="h-9 w-32" />
      </li>
    ))}
  </ul>
)
