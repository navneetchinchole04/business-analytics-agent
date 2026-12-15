
import { useEffect, useState } from 'react'
import {
  IndianRupee,
  ShoppingCart,
  Users,
  TrendingUp,
  LoaderCircle,
  AlertCircle,
  Bot,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import api from '../services/api'
import type { BusinessKPIs } from '../types/analytics'

import SalesCharts from '../components/SalesCharts'
import DashboardInsights from '../components/DashboardInsights'

function Dashboard() {
  const [kpis, setKpis] = useState<BusinessKPIs | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchKPIs = async () => {
      setError('')

      if (kpis) {
        setRefreshing(true)
      }

      try {
        const response = await api.get<BusinessKPIs>('/analytics/kpis')
        const data = response.data

        setKpis({
          total_revenue: Number(data.total_revenue),
          total_orders: Number(data.total_orders),
          customers_with_orders: Number(data.customers_with_orders),
          average_order_value: Number(data.average_order_value),
        })
      } catch (err) {
        console.error('Failed to fetch KPIs:', err)
        setError('Unable to load business metrics. Please try again later.')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    }

    fetchKPIs()
  }, [refreshKey])

  const handleRefresh = () => {
    setRefreshKey((previousKey) => previousKey + 1)
  }

  const cards = kpis ? [
    {
      title: 'Total Revenue',
      value: `₹${kpis.total_revenue.toLocaleString('en-IN')}`,
      description: 'Revenue recorded from orders',
      icon: IndianRupee,
      style: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Total Orders',
      value: kpis.total_orders.toLocaleString('en-IN'),
      description: 'Orders recorded in the system',
      icon: ShoppingCart,
      style: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Active Customers',
      value: kpis.customers_with_orders.toLocaleString('en-IN'),
      description: 'Customers who placed orders',
      icon: Users,
      style: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Average Order Value',
      value: `₹${kpis.average_order_value.toLocaleString('en-IN', {
        maximumFractionDigits: 2,
      })}`,
      description: 'Average revenue per order',
      icon: TrendingUp,
      style: 'bg-orange-50 text-orange-600',
    },
  ] : []

  if (loading) {
    return (
      <div className="min-h-60 flex flex-col items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
        <p className="text-sm text-slate-500">Loading business overview...</p>
      </div>
    )
  }

  if (error && !kpis) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AlertCircle className="text-red-500 shrink-0" size={24} />
          <p className="text-sm text-red-600">{error}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="text-sm text-blue-600 font-medium hover:underline"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Business Overview
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Here's a snapshot of your business performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            <RefreshCw
              size={17}
              className={refreshing ? 'animate-spin' : ''}
            />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>

          <Link
            to="/ai-assistant"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
          >
            <Bot size={18} />
            Ask AI Assistant
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {error && (
        <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
          Dashboard metrics could not be refreshed. Showing the last available data.
        </p>
      )}

      {/* KPI Cards */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div className={`p-2.5 rounded-lg ${card.style}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-5 break-words">
                  {card.value}
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  {card.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Sales Overview */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Sales Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Explore revenue and order performance by month.
          </p>
        </div>

        <SalesCharts refreshKey={refreshKey} />
      </section>

      {/* Business Insights */}
      <DashboardInsights refreshKey={refreshKey} />

      {/* Quick Navigation */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Explore Your Business
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Open a detailed view of any business area.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Customer Analytics', description: 'Understand customer activity and spending.', path: '/customers' },
            { label: 'Product Analytics', description: 'Explore product sales and revenue.', path: '/products' },
            { label: 'Inventory Management', description: 'Review available stock and alerts.', path: '/inventory' },
            { label: 'Data Quality', description: 'Investigate order data inconsistencies.', path: '/data-quality' },
            { label: 'Sales Analytics', description: 'Explore monthly business performance.', path: '/sales' },
            { label: 'AI Assistant', description: 'Ask questions about your business data.', path: '/ai-assistant' },
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition group"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  {item.label}
                </h3>
                <ArrowRight
                  size={18}
                  className="text-slate-400 group-hover:text-blue-600 transition"
                />
              </div>

              <p className="text-sm text-slate-500 mt-2">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Dashboard