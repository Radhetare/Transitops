from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from app.db.session import get_session
from app.db.models import Maintenance, Vehicle
from app.modules.auth.dependencies import get_current_user, require_admin_manager_or_safety

router = APIRouter(dependencies=[Depends(require_admin_manager_or_safety)])

class MaintenanceBase(BaseModel):
    vehicle_id: int
    title: str
    description: str
    cost: float = Field(ge=0)
    start_date: str  # YYYY-MM-DD
    status: str = "Open"  # Open, In Progress, Completed

class MaintenanceCreate(MaintenanceBase):
    pass

class MaintenanceUpdate(BaseModel):
    vehicle_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    cost: Optional[float] = Field(default=None, ge=0)
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    status: Optional[str] = None

class MaintenanceCompleteRequest(BaseModel):
    end_date: Optional[str] = None
    cost: Optional[float] = Field(default=None, ge=0)

@router.get("", response_model=List[Maintenance])
def get_maintenances(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    return session.exec(select(Maintenance)).all()

@router.post("", response_model=Maintenance, status_code=status.HTTP_201_CREATED)
def create_maintenance(
    maintenance_in: MaintenanceCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    vehicle = session.get(Vehicle, maintenance_in.vehicle_id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {maintenance_in.vehicle_id} not found"
        )
        
    db_maintenance = Maintenance(**maintenance_in.model_dump())
    
    # Enforce Business Rule: Creating active maintenance makes vehicle status -> In Shop
    if maintenance_in.status in ["Open", "In Progress"]:
        if vehicle.status == "On Trip":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Vehicle is currently on trip and cannot be placed in maintenance"
            )
        vehicle.status = "In Shop"
        session.add(vehicle)
        
    elif maintenance_in.status == "Completed":
        db_maintenance.end_date = db_maintenance.end_date or datetime.now().strftime("%Y-%m-%d")
        if vehicle.status == "In Shop":
            vehicle.status = "Available"
            session.add(vehicle)

    session.add(db_maintenance)
    session.commit()
    session.refresh(db_maintenance)
    return db_maintenance

@router.put("/{id}", response_model=Maintenance)
def update_maintenance(
    id: int,
    maintenance_in: MaintenanceUpdate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_maintenance = session.get(Maintenance, id)
    if not db_maintenance:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Maintenance record with ID {id} not found")
        
    old_status = db_maintenance.status
    update_data = maintenance_in.model_dump(exclude_unset=True)
    
    # If vehicle is changing
    v_id = update_data.get("vehicle_id", db_maintenance.vehicle_id)
    vehicle = session.get(Vehicle, v_id)
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Vehicle with ID {v_id} not found")
        
    new_status = update_data.get("status", old_status)
    
    # Handle status changes and vehicle transitions
    if new_status in ["Open", "In Progress"] and old_status == "Completed":
        # Moving back to active maintenance
        if vehicle.status == "On Trip":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is on a trip and cannot go to maintenance")
        vehicle.status = "In Shop"
        session.add(vehicle)
        
    elif new_status == "Completed" and old_status in ["Open", "In Progress"]:
        # Completing maintenance
        if vehicle.status == "In Shop":
            if vehicle.status != "Retired":
                vehicle.status = "Available"
                session.add(vehicle)
        if "end_date" not in update_data or not update_data["end_date"]:
            db_maintenance.end_date = datetime.now().strftime("%Y-%m-%d")

    for key, value in update_data.items():
        setattr(db_maintenance, key, value)
        
    session.add(db_maintenance)
    session.commit()
    session.refresh(db_maintenance)
    return db_maintenance

@router.patch("/{id}/complete", response_model=Maintenance)
def complete_maintenance(
    id: int,
    req: Optional[MaintenanceCompleteRequest] = None,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_maintenance = session.get(Maintenance, id)
    if not db_maintenance:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Maintenance record with ID {id} not found")
        
    if db_maintenance.status == "Completed":
        return db_maintenance
        
    vehicle = session.get(Vehicle, db_maintenance.vehicle_id)
    
    # Update status
    db_maintenance.status = "Completed"
    db_maintenance.end_date = (req.end_date if req and req.end_date else None) or datetime.now().strftime("%Y-%m-%d")
    
    if req and req.cost is not None:
        db_maintenance.cost = req.cost
        
    # Restore vehicle status to Available, unless vehicle is Retired
    if vehicle and vehicle.status == "In Shop" and vehicle.status != "Retired":
        vehicle.status = "Available"
        session.add(vehicle)
        
    session.add(db_maintenance)
    session.commit()
    session.refresh(db_maintenance)
    return db_maintenance
