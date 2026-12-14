// Asks the photo host for the right size so phones do not download huge files.
export default function imageLoader({ src, width, quality }) {
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    return src.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`)
  }
  if (src.startsWith("https://images.unsplash.com/")) return `${src}?w=${width}&q=${quality || 75}&auto=format`
  if (src.startsWith("/")) return `${src}?w=${width}`
  return src
}
