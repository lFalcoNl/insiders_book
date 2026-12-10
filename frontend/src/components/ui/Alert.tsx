export const Alert = ({ message }: { message: string }) => (
  <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
    {message}
  </div>
)
