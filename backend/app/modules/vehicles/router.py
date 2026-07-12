from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from pydantic import BaseModel, Field
from app.db.session import get_session
from app.db.models import Vehicle
from app.modules.auth.dependencies import get_current_user, require_admin_or_manager

router = APIRouter()

class VehicleBase(BaseModel):
    registration_number: str
    model: str
    vehicle_type: str
    max_load_capacity: float = Field(gt=0)
    odometer: float = Field(ge=0)
    acquisition_cost: float = Field(ge=0)
    status: str = "Available"

class VehicleCreate(VehicleBase):
    pass

class VehicleUpdate(BaseModel):
    registration_number: Optional[str] = None
    model: Optional[str] = None
    vehicle_type: Optional[str] = None
    max_load_capacity: Optional[float] = Field(default=None, gt=0)
    odometer: Optional[float] = Field(default=None, ge=0)
    acquisition_cost: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None

@router.get("", response_model=List[Vehicle])
def get_vehicles(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    return session.exec(select(Vehicle)).all()

@router.get("/{id}", response_model=Vehicle)
def get_vehicle(
    id: int,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    vehicle = session.get(Vehicle, id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {id} not found"
        )
    return vehicle

@router.post("", response_model=Vehicle, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_or_manager)])
def create_vehicle(
    vehicle_in: VehicleCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    # Check registration number uniqueness
    existing = session.exec(select(Vehicle).where(Vehicle.registration_number == vehicle_in.registration_number)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Vehicle with registration number {vehicle_in.registration_number} already exists"
        )
    
    # Validate status values
    valid_statuses = ["Available", "On Trip", "In Shop", "Retired"]
    if vehicle_in.status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Must be one of {valid_statuses}"
        )

    db_vehicle = Vehicle(**vehicle_in.model_dump())
    session.add(db_vehicle)
    session.commit()
    session.refresh(db_vehicle)
    return db_vehicle

@router.put("/{id}", response_model=Vehicle, dependencies=[Depends(require_admin_or_manager)])
def update_vehicle(
    id: int,
    vehicle_in: VehicleUpdate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_vehicle = session.get(Vehicle, id)
    if not db_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {id} not found"
        )
    
    update_data = vehicle_in.model_dump(exclude_unset=True)
    
    if "registration_number" in update_data:
        # Check uniqueness
        reg_num = update_data["registration_number"]
        existing = session.exec(
            select(Vehicle).where(Vehicle.registration_number == reg_num, Vehicle.id != id)
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Vehicle with registration number {reg_num} already exists"
            )
            
    if "status" in update_data:
        valid_statuses = ["Available", "On Trip", "In Shop", "Retired"]
        if update_data["status"] not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status. Must be one of {valid_statuses}"
            )

    for key, value in update_data.items():
        setattr(db_vehicle, key, value)
        
    session.add(db_vehicle)
    session.commit()
    session.refresh(db_vehicle)
    return db_vehicle

@router.delete("/{id}", dependencies=[Depends(require_admin_or_manager)])
def delete_vehicle(
    id: int,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_vehicle = session.get(Vehicle, id)
    if not db_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {id} not found"
        )
        
    if db_vehicle.status == "On Trip":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a vehicle that is currently On Trip"
        )
    
    # Cascade delete associated records
    from sqlmodel import delete
    from app.db.models import Maintenance, FuelLog, Expense, Trip
    
    session.exec(delete(Maintenance).where(Maintenance.vehicle_id == id))
    session.exec(delete(FuelLog).where(FuelLog.vehicle_id == id))
    session.exec(delete(Expense).where(Expense.vehicle_id == id))
    session.exec(delete(Trip).where(Trip.vehicle_id == id))
    
    session.delete(db_vehicle)
    session.commit()
    return {"message": f"Vehicle with ID {id} and all related records successfully deleted"}
