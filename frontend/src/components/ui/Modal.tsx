import { useEffect, useRef, type ReactNode } from 'react'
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
            label="Close"
            variant="secondary"
            onClick={onClose}
            className="-mt-2 -mr-2"
            icon={
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            }
          />
        </div>
        {children}
      </div>
    </dialog>
  )
}
