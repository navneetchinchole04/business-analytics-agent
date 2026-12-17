
import json
import os

from langchain_ollama import ChatOllama
from langchain_openai import ChatOpenAI
from sqlalchemy.orm import Session

from app.services.analytics_service import (
    get_business_kpis,
    get_customer_analytics,
    get_product_analytics,
    get_monthly_sales_analytics,
    get_inventory_analytics,
    get_inventory_details,
    get_order_data_quality_summary
)


if os.getenv("GROQ_API_KEY"):
    llm = ChatOpenAI(
        model="openai/gpt-oss-20b",
        temperature=0,
        api_key=os.getenv("GROQ_API_KEY"),
        base_url="https://api.groq.com/openai/v1"
    )
    print("Using Groq Cloud LLM")

else:
    llm = ChatOllama(
        model="phi4-mini",
        temperature=0
    )
    print("Using local Ollama LLM")


def classify_question_with_ai(question: str):

    q = question.lower()

    # Data quality
    if any(word in q for word in [
        "data quality", "mismatch", "mismatched",
        "incorrect order", "order totals matching",
        "product subtotal", "inconsistent records"
    ]):
        return "data_quality"

    # Inventory
    if any(word in q for word in [
        "inventory", "stock", "restock", "restocking",
        "out of stock", "running out", "replenish"
    ]):
        return "inventory"

    # Customer analytics
    if any(word in q for word in [
        "customer", "customers", "buyer", "buyers",
        "spending", "spent", "valuable buyers"
    ]):
        return "customer"

    # Product analytics
    if any(word in q for word in [
        "product", "products", "items", "best selling",
        "top selling", "highest revenue product"
    ]):
        return "product"

    # Monthly sales
    if any(word in q for word in [
        "monthly", "month", "sales trend",
        "sales over time", "revenue trend"
    ]):
        return "monthly_sales"

    # Overall business KPIs and summaries
    if any(word in q for word in [
        "revenue", "overall", "business summary",
        "business performance", "business kpi",
        "total orders", "average order value",
        "how much money", "business health"
    ]):
        return "business_kpis"

    return "unknown"





def get_analytics_data(db: Session, question: str):

    category = classify_question_with_ai(question)
    print("QUESTION:", question)
    print("CATEGORY:", category)

    if category == "customer":
        return {
            "tool": "customer_analytics_tool",
            "data": get_customer_analytics(db)
        }

    elif category == "product":
        return {
            "tool": "product_analytics_tool",
            "data": get_product_analytics(db)
        }

    
    elif category == "inventory":

        q = question.lower()

        inventory_detail_keywords = [
            "restock",
            "restocking",
            "low stock",
            "low on stock",
            "out of stock",
            "which products",
            "which product",
            "running out",
            "need more stock",
            "stock details",
            "current stock",
            "stock quantities",
            "stock quantity",
            "remaining units"
        ]

        if any(keyword in q for keyword in inventory_detail_keywords):
            print("ROUTING TO: inventory_details_tool")

            return {
                "tool": "inventory_details_tool",
                "data": get_inventory_details(db)
            }

        print("ROUTING TO: inventory_analytics_tool")

        return {
            "tool": "inventory_analytics_tool",
            "data": get_inventory_analytics(db)
        }


    elif category == "monthly_sales":
        return {
            "tool": "monthly_sales_tool",
            "data": get_monthly_sales_analytics(db)
        }

    elif category == "business_kpis":
        return {
            "tool": "business_kpis_tool",
            "data": get_business_kpis(db)
        }

    elif category == "data_quality":
        return {
            "tool": "data_quality_tool",
            "data": get_order_data_quality_summary(db)
        }

    return None


def generate_key_findings(result):

    data = result["data"]
    tool = result["tool"]

    findings = []

    if tool == "business_kpis_tool":
        findings.append(
            f"Total business revenue: ₹{data['total_revenue']:,.2f}"
        )
        findings.append(
            f"Total orders: {data['total_orders']}"
        )
        findings.append(
            f"Customers with orders: {data['customers_with_orders']}"
        )
        findings.append(
            f"Average order value: ₹{data['average_order_value']:,.2f}"
        )

    elif tool == "customer_analytics_tool":
        customers = data["customers"]

        if customers:
            top_customer = max(
                customers,
                key=lambda customer: customer["total_spending"]
            )

            findings.append(
                f"Highest-spending customer: {top_customer['customer_name']}"
            )
            findings.append(
                f"Total spending: ₹{top_customer['total_spending']:,.2f}"
            )
            findings.append(
                f"Orders placed: {top_customer['total_orders']}"
            )
            findings.append(
                f"Average order value: ₹{top_customer['average_order_value']:,.2f}"
            )

    elif tool == "product_analytics_tool":
        products = data["products"]

        if products:
            top_product = max(
                products,
                key=lambda product: product["total_revenue"]
            )

            findings.append(
                f"Highest-revenue product: {top_product['product_name']}"
            )
            findings.append(
                f"Product revenue: ₹{top_product['total_revenue']:,.2f}"
            )
            findings.append(
                f"Units sold: {top_product['total_units_sold']}"
            )

    elif tool == "inventory_details_tool":
        products = data["products"]

        low_stock = [
            product for product in products
            if product["stock_status"] == "Low Stock"
        ]

        out_of_stock = [
            product for product in products
            if product["stock_status"] == "Out of Stock"
        ]

        findings.append(
            f"Products requiring restocking: {len(low_stock)}"
        )
        findings.append(
            f"Out-of-stock products: {len(out_of_stock)}"
        )

        for product in low_stock:
            findings.append(
                f"{product['product_name']}: "
                f"{product['stock_quantity']} units remaining"
            )

    elif tool == "inventory_analytics_tool":
        findings.append(
            f"Total products: {data['total_products']}"
        )
        findings.append(
            f"Total stock: {data['total_stock']} units"
        )
        findings.append(
            f"Low-stock products: {data['low_stock_products']}"
        )
        findings.append(
            f"Out-of-stock products: {data['out_of_stock_products']}"
        )

    elif tool == "monthly_sales_tool":
        monthly_sales = data["monthly_sales"]

        for month in monthly_sales:
            findings.append(
                f"{month['month']}: "
                f"₹{month['total_revenue']:,.2f} revenue, "
                f"{month['total_orders']} orders"
            )

    elif tool == "data_quality_tool":
        findings.append(
            f"Total orders checked: {data['total_orders_checked']}"
        )
        findings.append(
            f"Orders with matching totals: {data['matched_orders']}"
        )
        findings.append(
            f"Orders with mismatched totals: {data['mismatched_orders']}"
        )

        for record in data["records"]:
            if record["data_quality_status"] == "Mismatch":
                difference = (
                    record["product_subtotal"] - record["order_total"]
                )

                findings.append(
                    f"Order {record['order_id']}: "
                    f"Order total ₹{record['order_total']:,.2f}, "
                    f"product subtotal ₹{record['product_subtotal']:,.2f}, "
                    f"difference ₹{difference:,.2f}"
                )

    return findings


def assess_business_health(data):

    assessment = {
        "status": "Insufficient data",
        "observations": [],
        "missing_information": [
            "Operating expenses",
            "Profit margins",
            "Business targets",
            "Historical performance"
        ]
    }

    total_revenue = data.get("total_revenue", 0)
    total_orders = data.get("total_orders", 0)
    customers_with_orders = data.get("customers_with_orders", 0)

    assessment["observations"].append(
        f"Total revenue: ₹{total_revenue:,.2f}"
    )

    assessment["observations"].append(
        f"Total orders: {total_orders}"
    )

    assessment["observations"].append(
        f"Customers with orders: {customers_with_orders}"
    )

    return assessment



def generate_answer(result, findings):

    tool = result["tool"]
    data = result["data"]

    if tool == "inventory_details_tool":

        low_stock = [
            product for product in data["products"]
            if product["stock_status"] == "Low Stock"
        ]

        out_of_stock = [
            product for product in data["products"]
            if product["stock_status"] == "Out of Stock"
        ]

        if low_stock:
            product_details = ", ".join(
                f"{product['product_name']} "
                f"({product['stock_quantity']} units)"
                for product in low_stock
            )

            answer = (
                f"{len(low_stock)} products are currently marked "
                f"as low stock: {product_details}."
            )
        else:
            answer = "No products are currently marked as low stock."

        if out_of_stock:
            names = ", ".join(
                product["product_name"]
                for product in out_of_stock
            )
            answer += f" Out-of-stock products: {names}."
        else:
            answer += " No products are currently out of stock."

        return answer

    elif tool == "data_quality_tool":

        matched = data["matched_orders"]
        mismatched = data["mismatched_orders"]
        total = data["total_orders_checked"]

        if mismatched == 0:
            return (
                f"All {total} orders have matching order totals "
                "and product subtotals. No mismatches were detected."
            )

        return (
            f"Data quality check completed for {total} orders. "
            f"{matched} orders have matching totals, while "
            f"{mismatched} orders have mismatched totals. "
            "The mismatched orders require investigation before "
            "their financial records are corrected."
        )

    return (
        "Here are the verified business insights based on your data: "
        + "; ".join(findings)
    )


def generate_inventory_recommendations(data):

    products = data["products"]

    low_stock_products = [
        product for product in products
        if product["stock_status"] == "Low Stock"
    ]

    out_of_stock_products = [
        product for product in products
        if product["stock_status"] == "Out of Stock"
    ]

    recommendations = []

    # Recommendation 1: Handle out-of-stock products
    if out_of_stock_products:
        names = ", ".join(
            product["product_name"]
            for product in out_of_stock_products
        )

        recommendations.append(
            f"Prioritize replenishment planning for out-of-stock products: {names}."
        )

    # Recommendation 2: Review low-stock products
    if low_stock_products:
        lowest_stock = min(
            low_stock_products,
            key=lambda product: product["stock_quantity"]
        )

        recommendations.append(
            f"Prioritize reviewing {lowest_stock['product_name']}, "
            f"which has only {lowest_stock['stock_quantity']} units remaining."
        )

    # Recommendation 3: Monitor all low-stock products
    if low_stock_products:
        product_details = ", ".join(
            f"{product['product_name']} ({product['stock_quantity']} units)"
            for product in low_stock_products
        )

        recommendations.append(
            f"Monitor stock levels and review supplier lead times for: {product_details}."
        )

    return recommendations


def generate_data_quality_recommendations(data):

    mismatched_records = [
        record for record in data["records"]
        if record["data_quality_status"] == "Mismatch"
    ]

    if not mismatched_records:
        return [
            "Continue validating order totals against product subtotals.",
            "Monitor new orders for discrepancies.",
            "Maintain regular data quality checks."
        ]

    order_ids = ", ".join(
        str(record["order_id"])
        for record in mismatched_records
    )

    return [
        f"Investigate orders {order_ids} by comparing their records with the original invoices.",
        "Verify product quantities, unit prices, discounts, taxes, and any additional charges.",
        "Correct discrepancies only after confirming the accurate values from the original source documents."
    ]


def generate_kpi_recommendations(data):

    return [
        "Monitor total revenue, order count, and average order value regularly to establish a business performance baseline.",
        "Review individual order records to understand how each order contributes to total business revenue.",
        "Track the number of customers placing orders over time to understand changes in customer activity."
    ]



def generate_monthly_sales_recommendations(data):

    monthly_sales = data["monthly_sales"]

    if not monthly_sales:
        return [
            "No monthly sales records are available for analysis."
        ]

    recommendations = [
        "Compare revenue and order counts across the available months "
        "to understand differences in business activity.",
        "Collect data for consecutive months before drawing conclusions "
        "about long-term sales trends.",
        "Review individual orders to understand how order values "
        "contribute to monthly revenue."
    ]

    return recommendations[:3]


def generate_recommendations(question, findings, data):

    prompt = f"""
You are a careful business intelligence consultant.

Your job is to suggest practical actions using verified business data.

USER QUESTION:
{question}

VERIFIED KEY FINDINGS:
{json.dumps(findings, indent=2, ensure_ascii=False)}

VERIFIED DATABASE DATA:
{json.dumps(data, indent=2, ensure_ascii=False, default=str)}

RULES:

1. Generate up to 3 useful recommendations.
2. Every recommendation must relate directly to the supplied findings.
3. Never invent facts, causes, trends, names, or numerical values.
4. Never assume why revenue or sales increased or decreased.
5. When the reason behind a business result is unknown, recommend investigating it.
6. Do not suggest marketing, discounts, loyalty programs, or expansion
   unless the supplied data gives a relevant reason.
7. Do not claim profitability because expenses and profit margins
   may not be available.
8. Do not recommend actions based on information missing from the data.
9. Use simple, professional language.
10. Avoid repeating the same recommendation.
11. If no meaningful recommendation can be supported, return
    "No data-backed recommendation available."

MONTHLY SALES ANALYSIS RULES:

12. Check the number and continuity of available monthly records
    before making statements about sales trends.
13. When months are non-consecutive, do not describe differences
    as a continuous increase, decrease, rise, or drop.
14. Use neutral wording such as "revenue was higher in February
    than May" and recommend comparing available months.
15. Never predict future revenue using limited historical records.

OUTPUT FORMAT:
Return only a numbered list.
Do not include an introduction or conclusion.
"""

    try:
        response = llm.invoke(prompt)

        recommendations = [
            line.strip()
            for line in response.content.splitlines()
            if line.strip()
            and line.strip()[0].isdigit()
        ]

        recommendations = [
            line.split(".", 1)[-1].strip()
            for line in recommendations
        ]

        recommendations = [
            item for item in recommendations if item
        ]

        return recommendations[:3]

    except Exception:
        return [
            "Recommendations could not be generated. "
            "Please review the verified analytics findings."
        ]



def check_recommendation_relevance(recommendation, findings):

    recommendation_lower = recommendation.lower()

    # Combine verified findings into searchable text
    evidence = " ".join(findings).lower()

    # Reject recommendations containing unsupported assumptions
    unsupported_phrases = [
        "increase marketing",
        "launch a campaign",
        "offer discounts",
        "introduce loyalty programs",
        "expand the business",
        "increase advertising",
        "profit margin is high",
        "sales are growing",
        "demand is increasing"
    ]

    for phrase in unsupported_phrases:
        if phrase in recommendation_lower:
            return False

    # Require at least one meaningful connection to the findings
    evidence_keywords = [
        "revenue",
        "sales",
        "order",
        "customer",
        "product",
        "stock",
        "inventory",
        "units",
        "spending",
        "month",
        "mismatch",
        "mismatched",
        "purchase",
        "purchasing",
        "total",
        "average",
        "highest"
    ]

    if any(
        keyword in recommendation_lower
        and keyword in evidence
        for keyword in evidence_keywords
    ):
        return True

    return False


def validate_recommendations(recommendations, findings):

    validated = []
    seen = set()

    for recommendation in recommendations:

        recommendation = recommendation.strip()

        # Ignore empty recommendations
        if not recommendation:
            continue

        if not check_recommendation_relevance(
            recommendation,
            findings
        ):
            continue

        # Remove duplicate recommendations
        normalized = recommendation.lower()

        if normalized in seen:
            continue

        seen.add(normalized)
        validated.append(recommendation)

        # Maximum 3 recommendations
        if len(validated) == 3:
            break

    # Safe fallback
    if not validated:
        return [
            "No reliable recommendations could be generated "
            "from the available business data."
        ]

    return validated


def create_analytics_agent(db: Session, question: str):

    result = get_analytics_data(db, question)

    if result is None:
        return {
            "question": question,
            "answer": (
                "I could not identify the relevant analytics category. "
                "Please ask about revenue, customers, products, "
                "monthly sales, inventory, or data quality."
            ),
            "key_findings": [],
            "recommendations": [],
            "data": {}
        }

    findings = generate_key_findings(result)

    business_health = None

    if result["tool"] == "business_kpis_tool":
        business_health = assess_business_health(result["data"])
    
    
    if result["tool"] == "inventory_details_tool":
        recommendations = generate_inventory_recommendations(
            result["data"]
        )

    elif result["tool"] == "data_quality_tool":
        recommendations = generate_data_quality_recommendations(
            result["data"]
        )

    elif result["tool"] == "business_kpis_tool":
        recommendations = generate_kpi_recommendations(
            result["data"]
        )
        
    elif result["tool"] == "monthly_sales_tool":
       recommendations = generate_monthly_sales_recommendations(
            result["data"]
       )

    else:
        recommendations = generate_recommendations(
            question,
            findings,
            result["data"]
        )

        recommendations = validate_recommendations(
            recommendations,
            findings
        )



    answer = generate_answer(result, findings)

    return {
        "question": question,
        "answer": answer,
        "key_findings": findings,
        "recommendations": recommendations,
        "data": result["data"],
        "business_health": business_health
    }
