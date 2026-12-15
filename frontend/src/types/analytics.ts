
export interface BusinessKPIs {
  total_revenue: number
  total_orders: number
  customers_with_orders: number
  average_order_value: number
}

export interface MonthlySale {
  month: string
  total_orders: number
  total_revenue: number
}

export interface MonthlySalesResponse {
  total_months: number
  monthly_sales: MonthlySale[]
}
