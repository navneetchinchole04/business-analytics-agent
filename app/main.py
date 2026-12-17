
from fastapi import FastAPI, HTTPException

from app.db.database import test_database_connection
from sqlalchemy.orm import Session
from fastapi import Depends
from app.schemas.agent_schema import AgentQuestion
from app.agents.analytics_agent import create_analytics_agent
from app.db.database import get_db
from app.schemas.agent_response import AgentResponse
from fastapi.middleware.cors import CORSMiddleware

from app.services.analytics_service import (
    get_business_kpis,
    get_customer_analytics,
    get_product_analytics,
    get_monthly_sales_analytics,
    get_inventory_analytics,
    get_inventory_details,
    get_order_data_quality,
    get_order_data_quality_summary
)

app = FastAPI(
    title="AI Business Analytics & Decision Support Agent",
    description="An intelligent business analytics and decision support platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://business-analytics-agent-seven.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "AI Business Analytics Agent is running",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/health/database")
def database_health():
    try:
        version = test_database_connection()

        return {
            "status": "connected",
            "database": "business_analytics",
            "postgresql_version": version
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Database connection failed. Check server logs and configuration."
        )

# KPIs endpoint to retrieve business KPIs
@app.get("/analytics/kpis")
def business_kpis(db: Session = Depends(get_db)):
    return get_business_kpis(db)

#Customer analytics endpoint to retrieve customer analytics
@app.get("/analytics/customers")
def customer_analytics(db: Session = Depends(get_db)):
    return get_customer_analytics(db)

#Product analytics endpoint to retrieve product analytics
@app.get("/analytics/products")
def product_analytics(db: Session = Depends(get_db)):
    return get_product_analytics(db)

#Sales analytics endpoint to retrieve monthly sales analytics
@app.get("/analytics/monthly-sales")
def monthly_sales_analytics(db: Session = Depends(get_db)):
    return get_monthly_sales_analytics(db)

#Inventory analytics endpoint to retrieve inventory analytics
@app.get("/analytics/inventory")
def inventory_analytics(db: Session = Depends(get_db)):
    return get_inventory_analytics(db)

#Inventory details endpoint to retrieve detailed inventory report
@app.get("/analytics/inventory/details")
def inventory_details(db: Session = Depends(get_db)):
    return get_inventory_details(db)

#Agent endpoint to handle analytics questions and provide answers
@app.post("/agent/ask", response_model=AgentResponse)
def ask_analytics_question(
    request: AgentQuestion,
    db: Session = Depends(get_db)
):
    return create_analytics_agent(
        db,
        request.question
    )

#Data quality endpoint to retrieve order data quality metrics
@app.get("/analytics/data-quality")
def order_data_quality(db: Session = Depends(get_db)):
    return get_order_data_quality(db)

#Summary endpoint to retrieve order data quality summary
@app.get("/analytics/data-quality/summary")
def order_data_quality_summary(db: Session = Depends(get_db)):
    return get_order_data_quality_summary(db)
