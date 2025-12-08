'use client'

import { useTransition } from 'react'
import { savePin, unsavePin } from '@/actions/pins'

export function SaveButton({
  pinId,
  saved,
  disabled,
}: {
  pinId: string
  saved: boolean
  disabled?: boolean
}) {
  const [isPending, startTransition] = useTransition()

  const onClick = () => {
    if (disabled) return
    startTransition(async () => {
      if (saved) {
        await unsavePin(pinId)
      } else {
        await savePin(pinId)
      }
    })
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled || isPending}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        saved ? 'bg-gray-900 text-white hover:bg-black' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
