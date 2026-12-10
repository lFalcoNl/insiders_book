import { t } from '../../i18n'
import { useState } from 'react'
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'
import { checkImage, IMAGE_TYPES, shrinkImage } from '../../lib/image'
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
  const [fileError, setFileError] = useState<string | null>(null)

  const pickFile = async (picked: File | null) => {
    if (!picked) {
      setFileError(null)
      onFileChange(null)
      return
    }
    const problem = checkImage(picked)
    setFileError(problem)
    if (problem) {
      onFileChange(null)
      return
    }
    onFileChange(await shrinkImage(picked).catch(() => picked))
  }

  const selectSource = (next: ImageSource) => {
    setSource(next)
    onSourceChange(next)
  }

  return (
    <div className="space-y-2">
      <span className="block px-1 text-footnote text-muted">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="inline-flex rounded-full bg-fill p-1 text-subhead"
      >
        {OPTIONS.map(({ value, label: optionLabel }) => (
          <button
            key={value}
            type="button"
            aria-pressed={source === value}
            onClick={() => selectSource(value)}
            className={`rounded-full px-4 py-1 font-medium transition ${
              source === value ? 'bg-surface text-label shadow-sm' : 'text-muted hover:text-label'
            }`}
          >
            {t(optionLabel)}
          </button>
        ))}
      </div>
      {source === 'url' ? (
        <Input
          label={t('Image URL')}
          placeholder="https://"
          error={urlError?.message}
          {...urlRegistration}
        />
      ) : (
        <div className="space-y-1">
          <input
            type="file"
            accept={IMAGE_TYPES.join(',')}
            aria-invalid={fileError ? true : undefined}
            onChange={(event) => pickFile(event.target.files?.[0] ?? null)}
            className="block w-full text-subhead text-muted file:mr-3 file:rounded-full file:border-0 file:bg-fill file:px-4 file:py-2 file:text-subhead file:font-semibold file:text-accent"
          />
          <p className={`px-1 text-footnote ${fileError ? 'text-danger' : 'text-muted'}`}>
            {fileError ?? t('JPEG, PNG or WebP, up to 5 MB')}
          </p>
        </div>
      )}
    </div>
  )
}
