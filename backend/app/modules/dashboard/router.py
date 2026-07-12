from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List, Dict, Any
from app.db.session import get_session
from app.db.models import Vehicle, Driver, Trip, FuelLog, Maintenance, Expense
from app.modules.auth.dependencies import get_current_user
from datetime import datetime, timedelta

router = APIRouter()

@router.get("")
def get_dashboard_data(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    # 1. Fetch all data
    vehicles = session.exec(select(Vehicle)).all()
    drivers = session.exec(select(Driver)).all()
    trips = session.exec(select(Trip)).all()
    fuel_logs = session.exec(select(FuelLog)).all()
    maintenances = session.exec(select(Maintenance)).all()
    expenses = session.exec(select(Expense)).all()

    # 2. Compute KPIs
    total_vehicles = len(vehicles)
    active_vehicles = sum(1 for v in vehicles if v.status == "On Trip")
    available_vehicles = sum(1 for v in vehicles if v.status == "Available")
    vehicles_in_shop = sum(1 for v in vehicles if v.status == "In Shop")
    
    active_trips = sum(1 for t in trips if t.status == "Dispatched")
    drivers_on_duty = sum(1 for d in drivers if d.status in ["Available", "On Trip"])
    
    fleet_utilization = 0.0
    if total_vehicles > 0:
        # Utilization = (On Trip / (Total - Retired)) * 100
        non_retired = sum(1 for v in vehicles if v.status != "Retired")
        if non_retired > 0:
            fleet_utilization = round((active_vehicles / non_retired) * 100, 2)

    # 3. Vehicle Status Distribution
    vehicle_status = {
        "Available": available_vehicles,
        "On Trip": active_vehicles,
        "In Shop": vehicles_in_shop,
        "Retired": sum(1 for v in vehicles if v.status == "Retired")
    }

    # 4. Fuel Cost Trend (Grouped by date, sorted)
    fuel_by_date = {}
    for log in fuel_logs:
        fuel_by_date[log.date] = fuel_by_date.get(log.date, 0.0) + log.cost
    
    # Sort and take latest 10 days
    sorted_fuel_trend = []
    for d in sorted(fuel_by_date.keys()):
        sorted_fuel_trend.append({"date": d, "cost": fuel_by_date[d]})
    fuel_trend = sorted_fuel_trend[-10:]

    # 5. Operational Cost breakdown
    total_fuel = sum(log.cost for log in fuel_logs)
    total_maintenance = sum(m.cost for m in maintenances)
    total_expenses = sum(e.amount for e in expenses)
    
    operational_costs = {
        "Fuel": total_fuel,
        "Maintenance": total_maintenance,
        "Expenses": total_expenses
    }

    # 6. Recent Trips (join with vehicle and driver info)
    recent_trips_data = []
    # Sort trips by start_time or id descending
    sorted_trips = sorted(trips, key=lambda t: t.id or 0, reverse=True)[:5]
    for t in sorted_trips:
        v = next((veh for veh in vehicles if veh.id == t.vehicle_id), None)
        d = next((drv for drv in drivers if drv.id == t.driver_id), None)
        recent_trips_data.append({
            "id": t.id,
            "source": t.source,
            "destination": t.destination,
            "cargo_weight": t.cargo_weight,
            "planned_distance": t.planned_distance,
            "actual_distance": t.actual_distance,
            "revenue": t.revenue,
            "status": t.status,
            "start_time": t.start_time,
            "end_time": t.end_time,
            "vehicle_reg": v.registration_number if v else "Unknown",
            "vehicle_model": v.model if v else "Unknown",
            "driver_name": d.name if d else "Unknown"
        })

    return {
        "active_vehicles": active_vehicles,
        "available_vehicles": available_vehicles,
        "vehicles_in_shop": vehicles_in_shop,
        "active_trips": active_trips,
        "drivers_on_duty": drivers_on_duty,
        "fleet_utilization": fleet_utilization,
        "vehicle_status": vehicle_status,
        "fuel_cost_trend": fuel_trend,
        "operational_costs": operational_costs,
        "recent_trips": recent_trips_data
    }
