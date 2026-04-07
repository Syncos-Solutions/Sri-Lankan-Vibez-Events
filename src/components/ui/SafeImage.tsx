'use client'
// src/components/ui/SafeImage.tsx
// A drop-in replacement for next/image that works with ANY external URL.
// next/image requires every hostname to be listed in next.config.js.
// With our wildcard config that's already handled, but this component
// also adds an onError fallback so broken images never crash the UI.

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

interface Props extends Omit<ImageProps, 'onError'> {
  fallbackSrc?: string
}

export default function SafeImage({ fallbackSrc, src, alt, ...props }: Props) {
  const [errored, setErrored] = useState(false)

  const finalSrc = errored
    ? (fallbackSrc ?? `https://placehold.co/600x400/1a1a1a/555?text=Image+unavailable`)
    : src

  return (
    <Image
      {...props}
      src={finalSrc}
      alt={alt}
      onError={() => setErrored(true)}
    />
  )
}