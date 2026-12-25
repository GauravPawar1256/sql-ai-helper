# QueryAI – AI-Powered SQL Query Assistant

QueryAI is an AI-powered data analysis application that allows users to upload datasets, ask questions in natural language, generate SQL queries using Google Gemini, and visualize query results.

## Features

- Upload CSV and Excel datasets.
- Preview uploaded datasets and column information.
- Check whether questions are relevant to the uploaded dataset.
- Generate SQL queries using Google Gemini AI.
- Validate SQL queries before execution.
- Execute SQL queries using SQLite.
- Display query results in tables and charts.
- Automatically identify suitable visualizations.

## Technologies Used

**Frontend**
- React.js
- Tailwind CSS
- JavaScript
- Recharts
- Axios

**Backend**
- Python
- FastAPI
- Pandas
- SQLite
- SQLGlot
- Google Gemini API

## Project Structure

```text
sql-query-helper/
├── backend/
│   ├── database/
│   ├── routes/
│   ├── services/
│   ├── main.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/GauravPawar1256/sql-ai-helper.git
cd sql-query-helper
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Gemini API

Create a `.env` file inside the backend folder and add your Gemini API key using the environment variable name expected by your backend code.

Never upload your actual API key to GitHub.

### 4. Start the backend

```bash
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in your terminal.

## How QueryAI Works

1. Upload a CSV or Excel dataset.
2. QueryAI reads the dataset and extracts its structure.
3. Enter a question in natural language.
4. Gemini checks question relevance.
5. Gemini generates an SQL query.
6. SQLGlot validates the generated query.
7. SQLite executes the validated query.
8. Query results appear in tables or charts.

## Project Goal

The goal of QueryAI is to make data analysis easier by allowing users to interact with datasets using natural language instead of writing SQL queries manually.

## Developer

**Gaurav Pawar**

GitHub: https://github.com/GauravPawar1256