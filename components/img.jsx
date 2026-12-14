"use client"

import Image from "next/image"
import imageLoader from "@/lib/image-loader"

// Use this instead of next/image so every photo is requested at the right size.
export default function Img(props) {
  return <Image loader={imageLoader} {...props} />
}
