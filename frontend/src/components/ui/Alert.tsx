export const Alert = ({ message }: { message: string }) => (
  <div role="alert" className="rounded-group bg-danger/10 px-4 py-3 text-[15px] text-danger">
    {message}
  </div>
)
