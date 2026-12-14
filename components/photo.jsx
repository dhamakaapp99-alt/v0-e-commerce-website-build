"use client"

import Image from "@/components/img"
import { useState } from "react"

// A product photo that falls back to a plain brand tile if the file is missing or broken.
export default function Photo({ src, alt, className = "", ...rest }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span className="absolute inset-0 grid place-items-center bg-linen">
        <img src="/logo-mark.png" alt={alt} className="w-1/2 opacity-40" />
      </span>
    )
  }
  return <Image src={src} alt={alt} fill className={`object-cover ${className}`} onError={() => setFailed(true)} {...rest} />
}
