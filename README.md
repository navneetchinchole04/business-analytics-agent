# AI Business Analytics & Decision Support Agent

An analytics platform built with Python, FastAPI and PostgreSQL to help businesses understand sales performance, customer behaviour, product revenue and inventory levels through REST APIs.

## Features

- **Business KPIs:** Total revenue, total orders, customers with orders and average order value.
- **Customer Analytics:** Customer-wise spending, order count and average order value.
- **Product Analytics:** Units sold and product-wise revenue.
- **Monthly Sales Analytics:** Monthly revenue and order trends.
- **Inventory Analytics:** Total stock, low-stock and out-of-stock summaries.
- **Detailed Inventory Report:** Product-wise stock status and availability.

## Technology Stack

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Psycopg
- Pydantic Settings
- Uvicorn

## Project Structure

```text
business-analytics-agent/
├── app/
│   ├── agents/
│   ├── api/
│   ├── core/
│   │   └── config.py
│   ├── db/
│   │   └── database.py
│   ├── services/
│   │   └── analytics_service.py
│   └── main.py
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Setup and Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd business-analytics-agent
```

2. Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Configure environment variables using `.env.example` as a reference. Add your own PostgreSQL connection details to `.env`.

5. Start the application:

```bash
uvicorn app.main:app --reload
```

6. Open the interactive API documentation:

`http://127.0.0.1:8000/docs`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Application status |
| GET | `/health` | Health check |
| GET | `/health/database` | Database connectivity |
| GET | `/analytics/kpis` | Business KPIs |
| GET | `/analytics/customers` | Customer analytics |
| GET | `/analytics/products` | Product analytics |
| GET | `/analytics/monthly-sales` | Monthly sales |
| GET | `/analytics/inventory` | Inventory summary |
| GET | `/analytics/inventory/details` | Detailed inventory |

## Current Development Status

The PostgreSQL database integration and core analytics REST APIs are implemented and tested.

Planned enhancements:
- AI-powered business assistant
- Agentic workflows using LangGraph
- Interactive frontend dashboard with charts
- Application deployment

## Author

Developed as a personal software engineering project.