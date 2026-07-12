from fastapi import APIRouter, Depends, Response
from sqlmodel import Session, select
from typing import List, Dict, Any
from app.db.session import get_session
from app.db.models import Vehicle, Trip, FuelLog, Maintenance, Expense
from app.modules.auth.dependencies import get_current_user, require_admin_safety_or_finance
import io
import csv

router = APIRouter(dependencies=[Depends(require_admin_safety_or_finance)])

@router.get("")
def get_reports_data(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    vehicles = session.exec(select(Vehicle)).all()
    trips = session.exec(select(Trip)).all()
    fuel_logs = session.exec(select(FuelLog)).all()
    maintenances = session.exec(select(Maintenance)).all()
    expenses = session.exec(select(Expense)).all()

    report_data = []

    for v in vehicles:
        # Filter related records
        v_trips = [t for t in trips if t.vehicle_id == v.id and t.status == "Completed"]
        v_fuels = [f for f in fuel_logs if f.vehicle_id == v.id]
        v_maint = [m for m in maintenances if m.vehicle_id == v.id]
        v_exp = [e for e in expenses if e.vehicle_id == v.id]

        # Calculate metrics
        total_distance = sum(t.actual_distance or 0.0 for t in v_trips)
        total_revenue = sum(t.revenue or 0.0 for t in v_trips)
        
        total_fuel_liters = sum(f.liters for f in v_fuels)
        total_fuel_cost = sum(f.cost for f in v_fuels)
        
        total_maint_cost = sum(m.cost for m in v_maint)
        total_other_expenses = sum(e.amount for e in v_exp)

        # 1. Fuel Efficiency (km/L)
        fuel_efficiency = 0.0
        if total_fuel_liters > 0:
            fuel_efficiency = round(total_distance / total_fuel_liters, 2)

        # 2. Operational Cost
        total_op_cost = total_fuel_cost + total_maint_cost + total_other_expenses

        # 3. Vehicle ROI
        # ROI = (Revenue - (Maintenance + Fuel + Expenses)) / Acquisition Cost
        roi = 0.0
        if v.acquisition_cost > 0:
            roi = round((total_revenue - total_op_cost) / v.acquisition_cost, 4)  # represented as decimal e.g. 0.05 for 5%

        report_data.append({
            "vehicle_id": v.id,
            "registration_number": v.registration_number,
            "model": v.model,
            "type": v.vehicle_type,
            "acquisition_cost": v.acquisition_cost,
            "total_distance": total_distance,
            "total_revenue": total_revenue,
            "total_fuel_liters": total_fuel_liters,
            "total_fuel_cost": total_fuel_cost,
            "total_maintenance_cost": total_maint_cost,
            "total_other_expenses": total_other_expenses,
            "total_operational_cost": total_op_cost,
            "fuel_efficiency": fuel_efficiency,
            "roi": roi
        })

    return report_data

@router.get("/export-csv")
def export_reports_csv(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    reports = get_reports_data(session=session, current_user=current_user)
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write CSV Header
    writer.writerow([
        "Registration Number", "Model", "Vehicle Type", "Acquisition Cost",
        "Total Distance (km)", "Total Revenue (INR)", "Fuel Liters (L)",
        "Fuel Cost (INR)", "Maintenance Cost (INR)", "Other Expenses (INR)",
        "Total Operational Cost (INR)", "Fuel Efficiency (km/L)", "ROI"
    ])
    
    # Write CSV Data
    for r in reports:
        writer.writerow([
            r["registration_number"],
            r["model"],
            r["type"],
            r["acquisition_cost"],
            r["total_distance"],
            r["total_revenue"],
            r["total_fuel_liters"],
            r["total_fuel_cost"],
            r["total_maintenance_cost"],
            r["total_other_expenses"],
            r["total_operational_cost"],
            r["fuel_efficiency"],
            f"{round(r['roi'] * 100, 2)}%"
        ])
    
    response = Response(content=output.getvalue(), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=transitops_fleet_report.csv"
    return response
