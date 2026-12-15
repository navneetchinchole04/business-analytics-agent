
import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  ClipboardList,
} from 'lucide-react'

import api from '../services/api'

interface QualityRecord {
  order_id: number
  order_total: number
  product_subtotal: number
  data_quality_status: string
}

interface DataQualityResponse {
  total_orders_checked: number
  matched_orders: number
  mismatched_orders: number
  records: QualityRecord[]
}

function DataQualityAnalytics() {
  const [data, setData] = useState<DataQualityResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDataQuality = async () => {
      try {
        const response = await api.get<DataQualityResponse>(
          '/analytics/data-quality/summary'
        )
        setData(response.data)
      } catch (err) {
        console.error('Data quality error:', err)
        setError('Unable to load data quality information.')
      } finally {
        setLoading(false)
      }
    }

    fetchDataQuality()
  }, [])

  if (loading) {
    return <p className="text-slate-500">Loading data quality...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  if (!data) {
    return <p className="text-slate-500">No data quality information available.</p>
  }

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`

  const cards = [
    {
      title: 'Orders Checked',
      value: data.total_orders_checked,
      icon: ClipboardList,
    },
    {
      title: 'Matched Orders',
      value: data.matched_orders,
      icon: CheckCircle,
    },
    {
      title: 'Mismatched Orders',
      value: data.mismatched_orders,
      icon: AlertTriangle,
    },
    {
      title: 'Match Rate',
      value: `${
        data.total_orders_checked > 0
          ? ((data.matched_orders / data.total_orders_checked) * 100).toFixed(1)
          : '0.0'
      }%`,
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Data Quality Analytics
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Check consistency between order totals and product subtotals.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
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

      {data.mismatched_orders > 0 && (
        <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-5">
          <AlertTriangle className="text-amber-600 shrink-0" size={22} />

          <div>
            <h3 className="font-semibold text-amber-800">
              Data inconsistencies detected
            </h3>
            <p className="text-sm text-amber-700 mt-1">
              {data.mismatched_orders} orders have differences between
              their recorded order totals and product subtotals.
              Review the records before relying on these figures.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">
            Order Data Quality Details
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Comparison of recorded order totals and product subtotals.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Order ID</th>
                <th className="px-5 py-4 font-medium">Order Total</th>
                <th className="px-5 py-4 font-medium">Product Subtotal</th>
                <th className="px-5 py-4 font-medium">Difference</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.records.map((record) => {
                const difference =
                  record.product_subtotal - record.order_total

                return (
                  <tr key={record.order_id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      #{record.order_id}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {formatCurrency(record.order_total)}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {formatCurrency(record.product_subtotal)}
                    </td>

                    <td className={`px-5 py-4 font-medium ${
                      difference !== 0
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}>
                      {formatCurrency(difference)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          record.data_quality_status === 'Matched'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {record.data_quality_status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DataQualityAnalytics
