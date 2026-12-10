import { useState } from 'react'
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'
import { Input } from './Input'

export type ImageSource = 'url' | 'file'

type ImageSourceFieldProps = {
  label: string
  urlRegistration: UseFormRegisterReturn
  urlError?: FieldError
  onSourceChange: (source: ImageSource) => void
  onFileChange: (file: File | null) => void
}

const OPTIONS: { value: ImageSource; label: string }[] = [
  { value: 'url', label: 'Link' },
  { value: 'file', label: 'Upload' },
]

export const ImageSourceField = ({
  label,
  urlRegistration,
  urlError,
  onSourceChange,
  onFileChange,
}: ImageSourceFieldProps) => {
  const [source, setSource] = useState<ImageSource>('url')

  const selectSource = (next: ImageSource) => {
    setSource(next)
    onSourceChange(next)
  }

  return (
    <div className="space-y-2">
      <span className="block px-1 text-[13px] text-muted">{label}</span>
      <div className="inline-flex rounded-full bg-fill p-1 text-[15px]">
        {OPTIONS.map(({ value, label: optionLabel }) => (
          <button
            key={value}
            type="button"
            onClick={() => selectSource(value)}
            className={`rounded-full px-4 py-1 font-medium transition ${
              source === value ? 'bg-surface text-label shadow-sm' : 'text-muted hover:text-label'
            }`}
          >
            {optionLabel}
          </button>
        ))}
      </div>
      {source === 'url' ? (
        <Input
          label="Image URL"
          placeholder="https://"
          error={urlError?.message}
          {...urlRegistration}
        />
      ) : (
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          className="block w-full text-[15px] text-muted file:mr-3 file:rounded-full file:border-0 file:bg-fill file:px-4 file:py-2 file:text-[15px] file:font-semibold file:text-accent"
        />
      )}
    </div>
  )
}
