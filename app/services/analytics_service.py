
from sqlalchemy import text
from sqlalchemy.orm import Session


def get_business_kpis(db: Session):

    query = text("""
        SELECT
            COALESCE(SUM(total_amount), 0) AS total_revenue,
            COUNT(order_id) AS total_orders,
            COUNT(DISTINCT customer_id) AS customers_with_orders,
            COALESCE(AVG(total_amount), 0) AS average_order_value
        FROM orders;
    """)

    result = db.execute(query).mappings().one()

    return {
        "total_revenue": float(result["total_revenue"]),
        "total_orders": result["total_orders"],
        "customers_with_orders": result["customers_with_orders"],
        "average_order_value": float(result["average_order_value"])
    }

# Customer analytics function to retrieve customer analytics
def get_customer_analytics(db: Session):

    query = text("""
        SELECT
            c.customer_id,
            c.customer_name,
            COUNT(o.order_id) AS total_orders,
            COALESCE(SUM(o.total_amount), 0) AS total_spending,
            COALESCE(AVG(o.total_amount), 0) AS average_order_value

        FROM customers c

        LEFT JOIN orders o
            ON c.customer_id = o.customer_id

        GROUP BY
            c.customer_id,
            c.customer_name

        ORDER BY total_spending DESC;
    """)

    results = db.execute(query).mappings().all()

    customers = []

    for row in results:
        customers.append({
            "customer_id": row["customer_id"],
            "customer_name": row["customer_name"],
            "total_orders": row["total_orders"],
            "total_spending": float(row["total_spending"]),
            "average_order_value": float(row["average_order_value"])
        })

    return {
        "total_customers": len(customers),
        "customers": customers
    }

#product analytics function to retrieve product analytics
def get_product_analytics(db: Session):

    query = text("""
        SELECT
            p.product_id,
            p.product_name,
            p.category,

            COALESCE(SUM(oi.quantity), 0) AS total_units_sold,

            COALESCE(
                SUM(oi.quantity * oi.unit_price), 0
            ) AS total_revenue

        FROM products p

        LEFT JOIN order_items oi
            ON p.product_id = oi.product_id

        GROUP BY
            p.product_id,
            p.product_name,
            p.category

        ORDER BY total_revenue DESC;
    """)

    results = db.execute(query).mappings().all()

    products = []

    for row in results:
        products.append({
            "product_id": row["product_id"],
            "product_name": row["product_name"],
            "category": row["category"],
            "total_units_sold": row["total_units_sold"],
            "total_revenue": float(row["total_revenue"])
        })

    return {
        "total_products": len(products),
        "products": products
    }
    

#Sales analytics function to retrieve monthly sales analytics
def get_monthly_sales_analytics(db: Session):

    query = text("""
        SELECT
            TO_CHAR(DATE_TRUNC('month', order_date), 'YYYY-MM') AS month,
            COUNT(order_id) AS total_orders,
            COALESCE(SUM(total_amount), 0) AS total_revenue

        FROM orders

        GROUP BY DATE_TRUNC('month', order_date)

        ORDER BY DATE_TRUNC('month', order_date);
    """)

    results = db.execute(query).mappings().all()

    monthly_sales = []

    for row in results:
        monthly_sales.append({
            "month": row["month"],
            "total_orders": row["total_orders"],
            "total_revenue": float(row["total_revenue"])
        })

    return {
        "total_months": len(monthly_sales),
        "monthly_sales": monthly_sales
    }

#Inventory analytics function to retrieve inventory analytics
def get_inventory_analytics(db: Session):

    query = text("""
        SELECT
            COUNT(product_id) AS total_products,

            COALESCE(SUM(stock_quantity), 0) AS total_stock,

            COUNT(*) FILTER (
                WHERE stock_quantity <= 10
                AND stock_quantity > 0
            ) AS low_stock_products,

            COUNT(*) FILTER (
                WHERE stock_quantity = 0
            ) AS out_of_stock_products

        FROM products;
    """)

    result = db.execute(query).mappings().one()

    return {
        "total_products": result["total_products"],
        "total_stock": result["total_stock"],
        "low_stock_products": result["low_stock_products"],
        "out_of_stock_products": result["out_of_stock_products"]
    }

#Detailed inventory report
def get_inventory_details(db: Session):

    query = text("""
        SELECT
            product_id,
            product_name,
            category,
            stock_quantity,

            CASE
                WHEN stock_quantity = 0 THEN 'Out of Stock'
                WHEN stock_quantity <= 10 THEN 'Low Stock'
                ELSE 'In Stock'
            END AS stock_status

        FROM products

        ORDER BY stock_quantity ASC;
    """)

    results = db.execute(query).mappings().all()

    products = []

    for row in results:
        products.append({
            "product_id": row["product_id"],
            "product_name": row["product_name"],
            "category": row["category"],
            "stock_quantity": row["stock_quantity"],
            "stock_status": row["stock_status"]
        })

    return {
        "total_products": len(products),
        "products": products
    }


def get_order_data_quality(db):
    query = text("""
        SELECT
            o.order_id,
            o.total_amount AS order_total,
            COALESCE(
                SUM(oi.quantity * oi.unit_price),
                0
            ) AS product_subtotal,
            CASE
                WHEN o.total_amount = COALESCE(
                    SUM(oi.quantity * oi.unit_price), 0
                )
                THEN 'Matched'
                ELSE 'Mismatch'
            END AS data_quality_status
        FROM orders o
        LEFT JOIN order_items oi
            ON o.order_id = oi.order_id
        GROUP BY o.order_id, o.total_amount
        ORDER BY o.order_id;
    """)

    result = db.execute(query)

    return [dict(row) for row in result.mappings().all()]


def get_order_data_quality_summary(db):
    records = get_order_data_quality(db)

    total_orders = len(records)

    matched_orders = sum(
        1 for row in records
        if row["data_quality_status"] == "Matched"
    )

    mismatched_orders = sum(
        1 for row in records
        if row["data_quality_status"] == "Mismatch"
    )

    return {
        "total_orders_checked": total_orders,
        "matched_orders": matched_orders,
        "mismatched_orders": mismatched_orders,
        "records": records
    }