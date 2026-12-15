
import { useEffect, useState } from 'react'
import {
  Boxes,
  Package,
  AlertTriangle,
  CircleCheck,
} from 'lucide-react'

import api from '../services/api'

interface InventorySummary {
  total_products: number
  total_stock: number
  low_stock_products: number
  out_of_stock_products: number
}

interface InventoryProduct {
  product_id: number
  product_name: string
  category: string
  stock_quantity: number
  stock_status: string
}

interface InventoryDetailsResponse {
  total_products: number
  products: InventoryProduct[]
}

function InventoryAnalytics() {
  const [summary, setSummary] = useState<InventorySummary | null>(null)
  const [products, setProducts] = useState<InventoryProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const [summaryResponse, detailsResponse] = await Promise.all([
          api.get<InventorySummary>('/analytics/inventory'),
          api.get<InventoryDetailsResponse>('/analytics/inventory/details'),
        ])

        setSummary(summaryResponse.data)
        setProducts(detailsResponse.data.products)
      } catch (err) {
        console.error('Inventory analytics error:', err)
        setError('Unable to load inventory data.')
      } finally {
        setLoading(false)
      }
    }

    fetchInventory()
  }, [])

  if (loading) {
    return <p className="text-slate-500">Loading inventory analytics...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  if (!summary) {
    return <p className="text-slate-500">No inventory data available.</p>
  }

  const summaryCards = [
    {
      title: 'Total Products',
      value: summary.total_products,
      icon: Package,
    },
    {
      title: 'Total Stock Units',
      value: summary.total_stock,
      icon: Boxes,
    },
    {
      title: 'Low Stock Products',
      value: summary.low_stock_products,
      icon: AlertTriangle,
    },
    {
      title: 'Out of Stock',
      value: summary.out_of_stock_products,
      icon: CircleCheck,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Inventory Analytics
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Monitor stock levels and identify products requiring attention.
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

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">
            Product Stock Details
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Current inventory quantity and stock status.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Available Stock</th>
                <th className="px-5 py-4 font-medium">Stock Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.product_id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800 capitalize">
                    {product.product_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {product.category}
                  </td>

                  <td className="px-5 py-4 text-slate-700 font-medium">
                    {product.stock_quantity} units
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        product.stock_status === 'Low Stock'
                          ? 'bg-amber-100 text-amber-700'
                          : product.stock_status === 'Out of Stock'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {product.stock_status}
                    </span>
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

export default InventoryAnalytics
