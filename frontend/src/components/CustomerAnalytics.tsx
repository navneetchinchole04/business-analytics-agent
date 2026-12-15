
import { useEffect, useState } from 'react'
import { Users, UserCheck, IndianRupee } from 'lucide-react'
import api from '../services/api'

interface Customer {
  customer_id: number
  customer_name: string
  total_orders: number
  total_spending: number
  average_order_value: number
}

interface CustomerAnalyticsResponse {
  total_customers: number
  customers: Customer[]
}

function CustomerAnalytics() {
  const [data, setData] = useState<CustomerAnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await api.get<CustomerAnalyticsResponse>(
          '/analytics/customers'
        )
        setData(response.data)
      } catch (err) {
        console.error('Customer analytics error:', err)
        setError('Unable to load customer analytics.')
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  if (loading) {
    return <p className="text-slate-500">Loading customer analytics...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  if (!data) {
    return <p className="text-slate-500">No customer data available.</p>
  }

  const activeCustomers = data.customers.filter(
    (customer) => customer.total_orders > 0
  ).length

  const totalSpending = data.customers.reduce(
    (total, customer) => total + customer.total_spending,
    0
  )

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`

  const summaryCards = [
    {
      title: 'Total Customers',
      value: data.total_customers,
      icon: Users,
    },
    {
      title: 'Customers with Orders',
      value: activeCustomers,
      icon: UserCheck,
    },
    {
      title: 'Total Customer Spending',
      value: formatCurrency(totalSpending),
      icon: IndianRupee,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Customer Analytics
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Understand customer activity and spending patterns.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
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
            Customer Spending Details
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Spending and order activity for each customer.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Total Orders</th>
                <th className="px-5 py-4 font-medium">Total Spending</th>
                <th className="px-5 py-4 font-medium">Average Order Value</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.customers.map((customer) => (
                <tr key={customer.customer_id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {customer.customer_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {customer.total_orders}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(customer.total_spending)}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(customer.average_order_value)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        customer.total_orders > 0
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {customer.total_orders > 0 ? 'Active' : 'No Orders'}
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

export default CustomerAnalytics
