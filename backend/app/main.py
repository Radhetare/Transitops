import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.session import init_db
from app.db.seed import seed_data

# Import routers
from app.modules.auth.router import router as auth_router
from app.modules.vehicles.router import router as vehicles_router
from app.modules.drivers.router import router as drivers_router
from app.modules.trips.router import router as trips_router
from app.modules.maintenance.router import router as maintenance_router
from app.modules.fuel.router import router as fuel_router
from app.modules.expenses.router import router as expenses_router
from app.modules.dashboard.router import router as dashboard_router
from app.modules.reports.router import router as reports_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize the database and tables
    init_db()
    # Seed mock data
    seed_data()
    yield

app = FastAPI(
    title="TransitOps API",
    description="Smart Transport Operations Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with /api/v1 prefix
app.include_router(auth_router, prefix="/api/v1", tags=["Authentication"])
app.include_router(vehicles_router, prefix="/api/v1/vehicles", tags=["Vehicles"])
app.include_router(drivers_router, prefix="/api/v1/drivers", tags=["Drivers"])
app.include_router(trips_router, prefix="/api/v1/trips", tags=["Trips"])
app.include_router(maintenance_router, prefix="/api/v1/maintenance", tags=["Maintenance"])
app.include_router(fuel_router, prefix="/api/v1/fuel", tags=["Fuel Logs"])
app.include_router(expenses_router, prefix="/api/v1/expenses", tags=["Expenses"])
app.include_router(dashboard_router, prefix="/api/v1/dashboard", tags=["Dashboard"])
app.include_router(reports_router, prefix="/api/v1/reports", tags=["Reports"])

@app.get("/")
def read_root():
    return {"message": "Welcome to TransitOps API. Please use /api/v1 endpoints or view /docs for API documentation."}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
