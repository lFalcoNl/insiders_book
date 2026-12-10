import { t } from '../../i18n'
import { useEffect, useRef, type ReactNode } from 'react'
import { CloseIcon } from './Icons'
import { IconButton } from './IconButton'

type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

export const Modal = ({ title, onClose, children }: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="modal m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-canvas p-0 text-label shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-title font-bold tracking-tight">{title}</h2>
          <IconButton
            label={t('Close')}
            variant="secondary"
            onClick={onClose}
            className="-mt-2 -mr-2"
            icon={<CloseIcon className="size-4" />}
          />
        </div>
        {children}
      </div>
    </dialog>
  )
}
