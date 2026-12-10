import Owl from '../components/mascot/Owl'
import { LinkButton } from '../components/ui/LinkButton'
import { usePageTitle } from '../hooks/usePageTitle'

export const NotFoundPage = () => {
  usePageTitle('Page not found')

  return (
    <section className="flex flex-col items-center py-8 text-center">
      <Owl mode="idle" progress={0} />
      <h1 className="mt-2 text-large-title font-bold tracking-tight">Page not found</h1>
      <p className="mt-1 mb-6 text-subhead text-muted">
        The link may be broken or the page was removed
      </p>
      <LinkButton to="/books">Browse books</LinkButton>
    </section>
  )
}
