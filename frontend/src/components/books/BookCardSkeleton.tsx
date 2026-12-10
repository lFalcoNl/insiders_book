const SKELETON_COUNT = 8

export const BookGridSkeleton = () => (
  <div aria-hidden className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {Array.from({ length: SKELETON_COUNT }, (_, index) => (
      <div key={index} className="animate-pulse overflow-hidden rounded-group bg-surface">
        <div className="aspect-3/4 bg-fill" />
        <div className="space-y-2 p-4">
          <div className="h-4 w-3/4 rounded-full bg-fill" />
          <div className="h-3 w-1/2 rounded-full bg-fill" />
        </div>
      </div>
    ))}
  </div>
)
