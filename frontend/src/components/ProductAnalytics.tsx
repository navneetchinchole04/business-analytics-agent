
import { useEffect, useState } from 'react'
import { Package, ShoppingBag, TrendingUp, IndianRupee } from 'lucide-react'
import api from '../services/api'

interface Product {
  product_id: number
  product_name: string
  category: string
  total_units_sold: number
  total_revenue: number
}

interface ProductAnalyticsResponse {
  total_products: number
  products: Product[]
}

function ProductAnalytics() {
  const [data, setData] = useState<ProductAnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get<ProductAnalyticsResponse>(
          '/analytics/products'
        )
        setData(response.data)
      } catch (err) {
        console.error('Product analytics error:', err)
        setError('Unable to load product analytics.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return <p className="text-slate-500">Loading product analytics...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  if (!data || data.products.length === 0) {
    return <p className="text-slate-500">No product data available.</p>
  }

  const totalUnits = data.products.reduce(
    (total, product) => total + product.total_units_sold,
    0
  )

  const totalRevenue = data.products.reduce(
    (total, product) => total + product.total_revenue,
    0
  )

  const topSellingProduct = [...data.products].sort(
    (a, b) => b.total_units_sold - a.total_units_sold
  )[0]

  const highestRevenueProduct = [...data.products].sort(
    (a, b) => b.total_revenue - a.total_revenue
  )[0]

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`

  const summaryCards = [
    {
      title: 'Total Products',
      value: data.total_products.toLocaleString('en-IN'),
      icon: Package,
    },
    {
      title: 'Total Units Sold',
      value: totalUnits.toLocaleString('en-IN'),
      icon: ShoppingBag,
    },
    {
      title: 'Product Revenue',
      value: formatCurrency(totalRevenue),
      icon: IndianRupee,
    },
    {
      title: 'Top Selling Product',
      value: topSellingProduct.product_name,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Product Analytics
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Track product sales, revenue, and performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">{card.title}</p>
                <Icon size={22} className="text-blue-600" />
              </div>

              <p className="text-2xl font-bold text-slate-800 mt-4">
                {card.value}
              </p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">Highest Revenue Product</p>
          <h3 className="text-xl font-bold text-slate-800 mt-2">
            {highestRevenueProduct.product_name}
          </h3>
          <p className="text-blue-600 font-semibold mt-1">
            {formatCurrency(highestRevenueProduct.total_revenue)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">Top Selling Product</p>
          <h3 className="text-xl font-bold text-slate-800 mt-2">
            {topSellingProduct.product_name}
          </h3>
          <p className="text-teal-600 font-semibold mt-1">
            {topSellingProduct.total_units_sold} units sold
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">
            Product Performance Details
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Revenue and sales volume for each product.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Units Sold</th>
                <th className="px-5 py-4 font-medium">Revenue</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.products.map((product) => (
                <tr key={product.product_id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800 capitalize">
                    {product.product_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {product.category}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {product.total_units_sold}
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-700">
                    {formatCurrency(product.total_revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ProductAnalytics
