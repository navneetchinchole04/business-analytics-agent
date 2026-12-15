
import { useEffect, useState } from 'react'
import {
  Package,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'

interface Product {
  product_id: number
  product_name: string
  total_units_sold: number
  total_revenue: number
}

interface ProductResponse {
  total_products: number
  products: Product[]
}

interface InventoryResponse {
  total_products: number
  total_stock: number
  low_stock_products: number
  out_of_stock_products: number
}

interface DataQualityResponse {
  total_orders_checked: number
  matched_orders: number
  mismatched_orders: number
}

interface DashboardInsightsProps {
  refreshKey?: number
}

function DashboardInsights({ refreshKey = 0 }: DashboardInsightsProps) {
  const [product, setProduct] = useState<Product | null>(null)
  const [inventory, setInventory] = useState<InventoryResponse | null>(null)
  const [quality, setQuality] = useState<DataQualityResponse | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchInsights = async () => {
      setError(false)

      try {
        const [productResponse, inventoryResponse, qualityResponse] =
          await Promise.all([
            api.get<ProductResponse>('/analytics/products'),
            api.get<InventoryResponse>('/analytics/inventory'),
            api.get<DataQualityResponse>('/analytics/data-quality/summary'),
          ])

        const products = productResponse.data.products

        const topProduct = [...products].sort(
          (a, b) => b.total_revenue - a.total_revenue
        )[0]

        setProduct(topProduct ?? null)
        setInventory(inventoryResponse.data)
        setQuality(qualityResponse.data)
      } catch (err) {
        console.error('Dashboard insights error:', err)
        setError(true)
      }
    }

    fetchInsights()
    }, [refreshKey])

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Business Insights
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Important updates that may need your attention.
        </p>
      </div>

      {error && (
        <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
          Some business insights could not be loaded.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Top Product */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <TrendingUp size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Highest Product Revenue
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {product?.product_name ?? 'No data available'}
              </p>
            </div>
          </div>

          {product && (
            <p className="text-sm text-slate-600 mt-4">
              ₹{product.total_revenue.toLocaleString('en-IN')} product revenue
            </p>
          )}

          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium mt-4 hover:underline"
          >
            View products <ArrowRight size={16} />
          </Link>
        </div>

        {/* Inventory Alert */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <Package size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Inventory Attention</p>
              <p className="font-semibold text-slate-800 mt-1">
                {inventory
                  ? `${inventory.low_stock_products} low-stock products`
                  : 'Loading inventory...'}
              </p>
            </div>
          </div>

          {inventory && (
            <p className="text-sm text-slate-600 mt-4">
              {inventory.out_of_stock_products} products out of stock
            </p>
          )}

          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium mt-4 hover:underline"
          >
            Review inventory <ArrowRight size={16} />
          </Link>
        </div>

        {/* Data Quality */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
              <ShieldAlert size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Data Quality</p>
              <p className="font-semibold text-slate-800 mt-1">
                {quality
                  ? `${quality.mismatched_orders} mismatched orders`
                  : 'Loading data quality...'}
              </p>
            </div>
          </div>

          {quality && (
            <p className="text-sm text-slate-600 mt-4">
              {quality.matched_orders} of {quality.total_orders_checked} orders matched
            </p>
          )}

          <Link
            to="/data-quality"
            className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium mt-4 hover:underline"
          >
            Review data quality <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {inventory && inventory.low_stock_products > 0 && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-amber-800">
              Inventory needs attention
            </p>
            <p className="text-sm text-amber-700 mt-1">
              {inventory.low_stock_products} products have low stock.
              Review inventory before planning your next orders.
            </p>
          </div>
        </div>
      )}

      {quality && quality.mismatched_orders > 0 && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <ShieldAlert className="text-red-600 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-red-800">
              Order records need review
            </p>
            <p className="text-sm text-red-700 mt-1">
              {quality.mismatched_orders} orders have differences between
              order totals and product subtotals. Verify the underlying
              records and any applicable taxes, discounts or charges.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

export default DashboardInsights