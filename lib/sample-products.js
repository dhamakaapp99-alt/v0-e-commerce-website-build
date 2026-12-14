// Shown only on a developer's machine when no database is connected.
const photo = (id) => `https://images.unsplash.com/photo-${id}`
const ALL = ["S", "M", "L", "XL", "XXL"]
const WAIST = ["30", "32", "34", "36"]

const rows = [
  ["Sky blue formal shirt", "Shirts", 999, 1499, ["1620012253295-c15cc3e65df4"], ALL, ["Blue"], 22],
  ["Washed ripped jeans", "Jeans & Trousers", 1299, 1799, ["1582552938357-32b906df40cb", "1516826957135-700dedea698c"], WAIST, ["Blue"], 25],
  ["Tan leather-look jacket", "Jackets", 2499, 3499, ["1614252369475-531eba835eb1"], ALL, ["Brown"], 9],
  ["Plain white tee", "T-Shirts", 399, 0, ["1622445275463-afa2ab738c34", "1521572163474-6864f9cf17ab"], ALL, ["White"], 40],
  ["Yellow check shirt", "Shirts", 899, 1199, ["1607345366928-199ea26cfe3e"], ALL, ["Yellow"], 14],
  ["Navy two-piece suit", "Suits & Blazers", 4999, 6999, ["1617137984095-74e4e5e3613f", "1617137968427-85924c800a22"], ALL, ["Navy"], 6],
  ["Khaki joggers", "Jeans & Trousers", 799, 0, ["1473966968600-fa801b869a1a"], WAIST, ["Green"], 18],
  ["Rust bomber jacket", "Jackets", 1899, 0, ["1591047139829-d91aecb6caea"], ALL, ["Brown"], 4],
  ["Olive crew tee", "T-Shirts", 449, 599, ["1519058082700-08a0b56da9b4"], ALL, ["Green"], 30],
  ["Cotton shirt", "Shirts", 849, 0, ["1602810318383-e386cc2a3ccf", "1603252109303-2751441dd157"], ALL, ["Gray", "White", "Maroon"], 20],
  ["Dark straight jeans", "Jeans & Trousers", 1199, 0, ["1624378439575-d8705ad7ae80"], WAIST, ["Navy"], 12],
  ["Denim trucker jacket", "Jackets", 1999, 2599, ["1611312449408-fcece27cdbb7"], ALL, ["Blue"], 0],
  ["Brown leather wallet", "Accessories", 499, 0, ["1627123424574-724758594e93"], [], ["Brown"], 16],
]

export const SAMPLE_PRODUCTS = rows.map(([name, category, price, originalPrice, images, sizes, colors, stock], i) => ({
  _id: `sample-${i + 1}`,
  name,
  category,
  price,
  originalPrice,
  images: images.map(photo),
  sizes,
  colors,
  stock,
  description: "This is a sample product. Connect your database to show your own products here.",
}))
