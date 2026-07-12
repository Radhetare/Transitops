from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from pydantic import BaseModel, Field
from app.db.session import get_session
from app.db.models import FuelLog, Vehicle
from app.modules.auth.dependencies import get_current_user, require_admin_or_finance

router = APIRouter(dependencies=[Depends(require_admin_or_finance)])

class FuelLogBase(BaseModel):
    vehicle_id: int
    liters: float = Field(gt=0)
    cost: float = Field(ge=0)
    date: str  # YYYY-MM-DD

class FuelLogCreate(FuelLogBase):
    pass

@router.get("", response_model=List[FuelLog])
def get_fuel_logs(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    return session.exec(select(FuelLog)).all()

@router.post("", response_model=FuelLog, status_code=status.HTTP_201_CREATED)
def create_fuel_log(
    fuel_in: FuelLogCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    vehicle = session.get(Vehicle, fuel_in.vehicle_id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {fuel_in.vehicle_id} not found"
        )
        
    db_fuel_log = FuelLog(**fuel_in.model_dump())
    session.add(db_fuel_log)
    session.commit()
    session.refresh(db_fuel_log)
    return db_fuel_log
