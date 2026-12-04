import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { getProducts } from "@/lib/actions"
import AdminBrandBarChart from "./AdminBrandBarChart"
import AdminBrandLineChart from "./AdminBrandLineChart"
import { aggregateBrandStock } from "@/lib/admin-stats"

export default async function AdminPage() {
  const user = await currentUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (user.publicMetadata.role !== "admin") {
    redirect("/")
  }

  const products = await getProducts()
  const brandStock = aggregateBrandStock(products)

  return (
    <main className="page adminPage">
      <p className="eyebrow">ADMIN</p>
      <h1>Inventory statistics</h1>
      <p className="description">
        Brand quantities from {products.length} laptop{products.length === 1 ? "" : "s"} in the product catalogue.
      </p>

      <div className="adminCharts">
        <section className="adminChartCard" aria-labelledby="brand-bar-title">
          <div className="adminChartHeading">
            <h2 id="brand-bar-title">Stock by brand</h2>
            <p>Bar chart · Recharts</p>
          </div>
          <AdminBrandBarChart data={brandStock} />
          <p className="adminChartCaption">
            Bars make it easy to compare the number of laptops across brands.
          </p>
        </section>

        <section className="adminChartCard" aria-labelledby="brand-line-title">
          <div className="adminChartHeading">
            <h2 id="brand-line-title">Brand quantity profile</h2>
            <p>Line chart · Chart.js</p>
          </div>
          <AdminBrandLineChart data={brandStock} />
          <p className="adminChartCaption">
            The line chart plots the same brand totals as connected points, using Chart.js.
          </p>
        </section>
      </div>
    </main>
  )
}
