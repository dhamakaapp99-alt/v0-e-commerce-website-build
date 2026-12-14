"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ImagePlus, X } from "lucide-react"
import { CATEGORIES, COLORS, SIZES, findCategory } from "@/lib/store"
import Field from "@/components/field"
import Photo from "@/components/photo"

const UPLOAD_URL = "https://api.cloudinary.com/v1_1/dewcuqgbd/image/upload"
const UPLOAD_PRESET = "mayra_collection"

async function upload(file) {
  const body = new FormData()
  body.append("file", file)
  body.append("upload_preset", UPLOAD_PRESET)
  const data = await (await fetch(UPLOAD_URL, { method: "POST", body })).json()
  if (!data.secure_url) throw new Error(data.error?.message || "Upload failed")
  return data.secure_url
}

function Choices({ label, options, values, onChange }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={values.includes(option)}
            onClick={() => onChange(values.includes(option) ? values.filter((v) => v !== option) : options.filter((o) => o === option || values.includes(o)))}
            className="h-11 min-w-11 border border-[#b9b5ac] px-3 font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ProductForm({ product }) {
  const router = useRouter()
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price ?? "",
    originalPrice: product?.originalPrice || "",
    stock: product?.stock ?? "",
    category: findCategory(product?.category)?.name || "",
    images: product?.images || [],
    sizes: product?.sizes || [],
    colors: product?.colors || [],
  })
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const set = (name) => (value) => setForm((f) => ({ ...f, [name]: value }))
  const bind = (name) => ({ value: form[name], onChange: (e) => set(name)(e.target.value) })

  const addPhotos = async (event) => {
    const files = [...event.target.files]
    event.target.value = ""
    setUploading(true)
    setError("")
    const results = await Promise.allSettled(files.map(upload))
    const added = results.filter((r) => r.status === "fulfilled").map((r) => r.value)
    const failed = results.find((r) => r.status === "rejected")
    setForm((f) => ({ ...f, images: [...f.images, ...added] }))
    if (failed) setError(`A photo did not upload: ${failed.reason.message}`)
    setUploading(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      const response = await fetch("/api/admin/products", {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: product?._id }),
      })
      const data = await response.json()
      if (data.success) return router.push("/admin")
      setError(data.error)
    } catch {
      setError("Could not save. Check your connection and try again.")
    }
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-7">
      <h1 className="sign text-5xl">{product ? "Edit product" : "Add product"}</h1>

      <div>
        <p className="font-semibold">Photos</p>
        <p className="mb-3 text-sm text-muted-foreground">The first photo is the cover. The second shows when someone points at the product. Tall photos (3:4) look best.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {form.images.map((src, i) => (
            <div key={src} className="relative aspect-[3/4] overflow-hidden bg-linen">
              <Photo src={src} alt={`Photo ${i + 1}`} sizes="140px" />
              <button type="button" onClick={() => set("images")(form.images.filter((s) => s !== src))} aria-label={`Remove photo ${i + 1}`} className="absolute right-0 top-0 grid size-11 place-items-center bg-white/90">
                <X size={18} />
              </button>
            </div>
          ))}
          <label className="grid aspect-[3/4] cursor-pointer place-items-center border border-dashed border-ink bg-white text-center text-sm font-semibold focus-within:outline-2 hover:bg-linen">
            <input type="file" accept="image/*" multiple onChange={addPhotos} disabled={uploading} className="sr-only" />
            <span className="flex flex-col items-center gap-2"><ImagePlus /> {uploading ? "Uploading" : "Add photos"}</span>
          </label>
        </div>
      </div>

      <Field label="Name" {...bind("name")} />
      <div>
        <label htmlFor="description" className="mb-1.5 block font-semibold">Description</label>
        <textarea id="description" className="field h-auto min-h-32 py-3" placeholder="Fabric, fit, work and how to wash it" {...bind("description")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Selling price (₹)" type="number" min="1" step="0.01" {...bind("price")} />
        <Field label="MRP (₹), if on sale" type="number" min="0" step="0.01" required={false} {...bind("originalPrice")} />
        <Field label="Stock" type="number" min="0" step="1" {...bind("stock")} />
      </div>
      <div>
        <label htmlFor="category" className="mb-1.5 block font-semibold">Category</label>
        <select id="category" className="field" required {...bind("category")}>
          <option value="" disabled>Choose a category</option>
          {CATEGORIES.map((c) => <option key={c.slug}>{c.name}</option>)}
        </select>
      </div>
      <Choices label="Sizes" options={SIZES} values={form.sizes} onChange={set("sizes")} />
      <Choices label="Colours" options={Object.keys(COLORS)} values={form.colors} onChange={set("colors")} />

      {error && <p role="alert" className="font-semibold text-signal">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving || uploading} className="btn-ink">{saving ? "Saving" : "Save product"}</button>
        <button type="button" onClick={() => router.push("/admin")} className="btn-line">Cancel</button>
      </div>
    </form>
  )
}
