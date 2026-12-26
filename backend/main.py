
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.upload import router as upload_router
from routes.relevance import router as relevance_router
from routes.sql_generator import router as sql_generator_router


app = FastAPI(
    title="QueryAI",
    description="AI-Powered Dataset Analysis Assistant",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://sql-ai-helper-vercel.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(
    upload_router,
    prefix="/api",
    tags=["Dataset Upload"]
)
app.include_router(
    relevance_router,
    prefix="/api",
    tags=["Question Relevance"]
)
app.include_router(
    sql_generator_router,
    prefix="/api",
    tags=["SQL Generator"]
)



@app.get("/")
def home():
    return {
        "message": "QueryAI Dataset Analysis Assistant API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
