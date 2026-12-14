import { notFound } from "next/navigation"
import ProductForm from "@/components/product-form"
import { getProduct } from "@/lib/products"

export default async function EditProduct({ params }) {
  const product = await getProduct((await params).id)
  if (!product) notFound()
  return <ProductForm product={product} />
}
