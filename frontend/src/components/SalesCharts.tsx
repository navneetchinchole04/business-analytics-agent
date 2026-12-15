
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import api from '../services/api'
import type { MonthlySalesResponse } from '../types/analytics'

interface SalesChartsProps {
  refreshKey?: number
}

function SalesCharts({ refreshKey = 0 }: SalesChartsProps) {
  const [sales, setSales] = useState<MonthlySalesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMonthlySales = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get<MonthlySalesResponse>(
          '/analytics/monthly-sales'
        )
        setSales(response.data)
      } catch (err) {
        console.error('Monthly sales error:', err)
        setError('Unable to load monthly sales data.')
      } finally {
        setLoading(false)
      }
    }

    fetchMonthlySales()
  }, [refreshKey])

  if (loading) {
    return <p className="text-slate-500">Loading sales charts...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  if (!sales || sales.monthly_sales.length === 0) {
    return <p className="text-slate-500">No monthly sales data available.</p>
  }

  const chartData = sales.monthly_sales.map((item) => ({
    ...item,
    month: new Date(`${item.month}-01T00:00:00`).toLocaleDateString(
      'en-IN',
      { month: 'short', year: 'numeric' }
    ),
  }))

  const formatCurrency = (value: number) =>
    `₹${Number(value).toLocaleString('en-IN')}`

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-2">
            Monthly Revenue
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Revenue across months with recorded sales.
          </p>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `₹${value / 1000}k`} />
              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value)),
                  'Revenue',
                ]}
              />
              <Line
                type="monotone"
                dataKey="total_revenue"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-2">
            Monthly Orders
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Number of orders recorded in each month.
          </p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="total_orders"
                name="Orders"
                fill="#0d9488"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default SalesCharts