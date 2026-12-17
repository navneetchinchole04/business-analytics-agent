# AI Business Analytics & Decision Support Agent

<p align="center">
  <strong>An AI-powered platform that transforms business data into actionable insights and data-driven recommendations.</strong>
</p>

<p align="center">
  🌐 <a href="https://business-analytics-agent-seven.vercel.app"><strong>LIVE WEBSITE — TRY THE PROJECT</strong></a>
  &nbsp; | &nbsp;
  📚 <a href="https://business-analytics-agent-uwmv.onrender.com/docs">API Documentation</a>
  &nbsp; | &nbsp;
  💻 <a href="https://github.com/navneetchinchole04/business-analytics-agent">GitHub Repository</a>
</p>

---

## Overview

The **AI Business Analytics & Decision Support Agent** is a full-stack application designed to help businesses understand their performance through interactive dashboards and natural-language AI assistance.

It analyzes business data stored in PostgreSQL and provides insights into revenue, customers, products, monthly sales, inventory, and data quality.

Users can explore analytics through a React dashboard or ask questions using the AI Business Assistant to receive verified business metrics, key findings, and practical recommendations.

## Live Demo

<https://business-analytics-agent-seven.vercel.app>

**Try asking the AI Assistant:**

- Give me an overall business summary.
- Which products need restocking?
- Which customers spend the most?
- Which products generate the highest revenue?
- Analyze the monthly sales data.
- Are there any data quality issues?

---

## Features

### 1. Business Dashboard
- Total business revenue
- Total orders
- Customers with orders
- Average order value (AOV)
- Monthly revenue visualization
- Monthly order statistics
- Product and inventory summaries

### 2. Customer Analytics
- Customer-wise spending analysis
- Number of orders per customer
- Average order value per customer
- Identification of highest-spending customers

### 3. Product Analytics
- Product-wise revenue analysis
- Total units sold
- Highest-revenue product identification
- Product performance insights

### 4. Sales Analytics
- Monthly revenue analysis
- Monthly order counts
- Revenue comparisons across available months
- Interactive sales charts

### 5. Inventory Management
- Total available stock
- Low-stock product identification
- Out-of-stock product identification
- Product-wise stock details
- Data-backed restocking recommendations

### 6. Data Quality Monitoring
- Comparison of order totals against product subtotals
- Identification of mismatched records
- Order-level discrepancy details
- Recommendations for investigating data inconsistencies

### 7. AI Business Assistant
- Natural-language business queries
- Automatic question classification
- Database-backed analytics retrieval
- Verified key findings
- AI-generated business recommendations
- Structured responses with supporting data

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Neon |
| ORM | SQLAlchemy |
| Database Driver | Psycopg |
| AI Framework | LangChain |
| Cloud LLM | Groq – `openai/gpt-oss-20b` |
| Local LLM | Ollama – `phi4-mini` |
| API Testing | Swagger UI |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

---

## System Architecture

The application follows a frontend–backend–database architecture with an AI-assisted analytics layer.

```mermaid
flowchart TD
    A["User"] --> B["React + TypeScript Frontend"]
    B --> C["FastAPI Backend"]
    C --> D["Question Classification"]
    D --> E["Analytics Services"]
    E --> F[("PostgreSQL / Neon")]
    F --> E
    E --> G["Verified Analytics Data"]
    G --> H["AI Recommendation Layer"]
    H --> I["Groq Cloud LLM"]
    H --> J["Ollama Local LLM"]
    I --> K["Structured Agent Response"]
    J --> K
    K --> B
```

### Application Workflow

1. The user asks a question through the React frontend.
2. FastAPI receives the request.
3. The analytics agent classifies the question into a relevant category.
4. Analytics services retrieve and calculate information from PostgreSQL using SQLAlchemy.
5. Verified findings are generated using backend logic.
6. The AI recommendation layer generates relevant business recommendations where appropriate.
7. The backend returns a structured JSON response.
8. The frontend displays the answer, findings, recommendations, and supporting data.

**Key design principle:** Business metrics and financial calculations are retrieved or calculated through backend logic and database queries. The LLM is used to assist with interpreting results and generating recommendations rather than acting as the source of financial figures.

---

## AI Agent Architecture

The AI Business Analytics Agent supports six analytics categories:

| Category | Example Question |
|---|---|
| Business KPIs | Give me an overall business summary. |
| Customer Analytics | Which customers spend the most? |
| Product Analytics | Which products generate the highest revenue? |
| Monthly Sales | Analyze the monthly sales data. |
| Inventory | Which products need restocking? |
| Data Quality | Are there any data quality issues? |

### LLM Integration

The application supports two LLM configurations:

- **Groq Cloud:** Uses `openai/gpt-oss-20b` for the deployed application.
- **Ollama:** Supports the local `phi4-mini` model as a fallback when the Groq API key is not configured.

The agent also uses deterministic recommendation functions for selected analytics categories, including business KPIs, inventory, data quality, and monthly sales.

Recommendations are validated against available findings to reduce unsupported suggestions.

---

## Database Design

The application uses PostgreSQL with the following core tables:

| Table | Description |
|---|---|
| `customers` | Stores customer information |
| `products` | Stores product details and stock quantities |
| `orders` | Stores customer order information |
| `order_items` | Stores individual products and quantities within orders |

These relational tables support customer analytics, product performance, sales calculations, inventory monitoring, and data quality validation.

---

## API Documentation

The backend exposes REST APIs through FastAPI.

**Live Swagger Documentation:**

<https://business-analytics-agent-uwmv.onrender.com/docs>

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Application status |
| GET | `/health` | Application health check |
| GET | `/health/database` | Database connectivity |
| GET | `/analytics/kpis` | Business KPI analytics |
| GET | `/analytics/customers` | Customer analytics |
| GET | `/analytics/products` | Product analytics |
| GET | `/analytics/monthly-sales` | Monthly sales analytics |
| GET | `/analytics/inventory` | Inventory summary |
| GET | `/analytics/inventory/details` | Detailed inventory information |
| GET | `/analytics/data-quality` | Order data quality summary |
| POST | `/agent/ask` | Ask the AI Business Analytics Agent |

### Example AI Agent Request

**Endpoint:** `POST /agent/ask`

Request:

```json
{
  "question": "Which products need restocking?"
}
```

The response contains:

- `question` – User's original question.
- `answer` – Natural-language answer.
- `key_findings` – Verified analytics findings.
- `recommendations` – Suggested business actions.
- `data` – Supporting database results.
- `business_health` – Business health assessment when applicable.

---

## Project Structure

```text
business-analytics-agent/
│
├── app/
│   ├── agents/
│   │   └── analytics_agent.py
│   │
│   ├── db/
│   │   └── database.py
│   │
│   ├── models/
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │   └── analytics_service.py
│   │
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

---

## Getting Started

Follow these instructions to run the application locally.

### Prerequisites

- Python 3.11+
- Node.js and npm
- PostgreSQL database or Neon PostgreSQL account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/navneetchinchole04/business-analytics-agent.git

cd business-analytics-agent
```

### 2. Set Up the Backend

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
DATABASE_URL=your_postgresql_connection_string
GROQ_API_KEY=your_groq_api_key
```

- `DATABASE_URL` connects the backend to PostgreSQL.
- `GROQ_API_KEY` enables Groq Cloud LLM integration.

**Security:** Never commit your actual `.env` file, database credentials, or API keys to GitHub.

If Groq is not configured, the backend uses the local Ollama model `phi4-mini`. Install Ollama and pull the model before using this fallback.

### 4. Run the Backend

From the project root:

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Set Up the Frontend

Open another terminal:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 6. Create a Production Build

From the frontend directory:

```bash
npm run build
```

The production build is generated inside the `frontend/dist` directory.

---

## Deployment

The application is deployed using cloud services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| AI Model Provider | Groq Cloud |

### Live Application Links

- **Frontend:** https://business-analytics-agent-seven.vercel.app
- **Backend:** https://business-analytics-agent-uwmv.onrender.com
- **Swagger Documentation:** https://business-analytics-agent-uwmv.onrender.com/docs
- **Source Code:** https://github.com/navneetchinchole04/business-analytics-agent

---

## Current Limitations

- Business health assessment requires additional information such as operating expenses, profit margins, and business targets.
- Reliable long-term sales trend analysis requires more continuous historical monthly data.
- AI recommendations depend on the quality and completeness of the available business data.
- The deployed backend uses a free hosting configuration, so the first request after inactivity may take longer while the service starts.

---

## Future Enhancements

- Role-based authentication and authorization.
- Advanced business performance analytics.
- More historical data for trend analysis and forecasting.
- Exportable business reports.
- Automated inventory alerts.
- Additional AI-assisted decision support capabilities.

---

## Key Learning Outcomes

Through this project, I gained practical experience in:

- Developing REST APIs using FastAPI.
- Designing and querying relational databases using PostgreSQL.
- Integrating Python applications with databases using SQLAlchemy.
- Building frontend applications using React and TypeScript.
- Integrating LLMs using LangChain.
- Developing AI-assisted analytics workflows.
- Separating verified business calculations from AI-generated recommendations.
- Testing APIs using Swagger UI.
- Deploying full-stack applications using Vercel, Render, and Neon.

---

## Author

**Navneet Chinchole**

B.Tech – Electronics & Computer Engineering

- GitHub: [navneetchinchole04](https://github.com/navneetchinchole04)
- Project Repository: [AI Business Analytics & Decision Support Agent](https://github.com/navneetchinchole04/business-analytics-agent)

---

<p align="center">
  <strong>Built with Python, FastAPI, PostgreSQL, React, TypeScript, and Generative AI.</strong>
</p>
