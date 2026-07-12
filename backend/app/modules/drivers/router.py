from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from pydantic import BaseModel, Field
from app.db.session import get_session
from app.db.models import Driver
from app.modules.auth.dependencies import get_current_user, require_admin_manager_or_safety
from datetime import datetime
import re

router = APIRouter()

class DriverBase(BaseModel):
    name: str
    license_number: str
    license_category: str
    license_expiry: str  # YYYY-MM-DD
    contact_number: str
    safety_score: float = Field(default=100.0, ge=0, le=100)
    status: str = "Available"

class DriverCreate(DriverBase):
    pass

class DriverUpdate(BaseModel):
    name: Optional[str] = None
    license_number: Optional[str] = None
    license_category: Optional[str] = None
    license_expiry: Optional[str] = None
    contact_number: Optional[str] = None
    safety_score: Optional[float] = Field(default=None, ge=0, le=100)
    status: Optional[str] = None

def validate_driver_data(session: Session, license_number: str, license_expiry: str, contact_number: str, driver_id: Optional[int] = None):
    # 1. Contact number validation
    if not re.match(r"^\+?[\d\s\-()]{7,20}$", contact_number):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Contact number must be a valid phone number (7 to 20 digits/characters)"
        )

    # 2. License expiry date validation
    try:
        datetime.strptime(license_expiry, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="License expiry must be in YYYY-MM-DD format"
        )

    # 3. License number uniqueness validation
    query = select(Driver).where(Driver.license_number == license_number)
    if driver_id is not None:
        query = query.where(Driver.id != driver_id)
    existing = session.exec(query).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Driver with license number {license_number} already exists"
        )

@router.get("", response_model=List[Driver])
def get_drivers(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    return session.exec(select(Driver)).all()

@router.post("", response_model=Driver, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_manager_or_safety)])
def create_driver(
    driver_in: DriverCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    # Validate status values
    valid_statuses = ["Available", "On Trip", "Off Duty", "Suspended"]
    if driver_in.status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Must be one of {valid_statuses}"
        )

    # Validate data fields
    validate_driver_data(
        session,
        license_number=driver_in.license_number,
        license_expiry=driver_in.license_expiry,
        contact_number=driver_in.contact_number
    )

    db_driver = Driver(**driver_in.model_dump())
    session.add(db_driver)
    session.commit()
    session.refresh(db_driver)
    return db_driver

@router.put("/{id}", response_model=Driver, dependencies=[Depends(require_admin_manager_or_safety)])
def update_driver(
    id: int,
    driver_in: DriverUpdate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_driver = session.get(Driver, id)
    if not db_driver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Driver with ID {id} not found"
        )
    
    update_data = driver_in.model_dump(exclude_unset=True)
    
    if "status" in update_data:
        valid_statuses = ["Available", "On Trip", "Off Duty", "Suspended"]
        if update_data["status"] not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status. Must be one of {valid_statuses}"
            )

    # Validate updated fields
    lic_num = update_data.get("license_number", db_driver.license_number)
    lic_exp = update_data.get("license_expiry", db_driver.license_expiry)
    contact = update_data.get("contact_number", db_driver.contact_number)
    
    validate_driver_data(session, license_number=lic_num, license_expiry=lic_exp, contact_number=contact, driver_id=id)

    for key, value in update_data.items():
        setattr(db_driver, key, value)
        
    session.add(db_driver)
    session.commit()
    session.refresh(db_driver)
    return db_driver

@router.delete("/{id}", dependencies=[Depends(require_admin_manager_or_safety)])
def delete_driver(
    id: int,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_driver = session.get(Driver, id)
    if not db_driver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Driver with ID {id} not found"
        )
        
    if db_driver.status == "On Trip":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a driver who is currently On Trip"
        )
        
    # Cascade delete associated records
    from sqlmodel import delete
    from app.db.models import Trip
    
    session.exec(delete(Trip).where(Trip.driver_id == id))
    
    session.delete(db_driver)
    session.commit()
    return {"message": f"Driver with ID {id} and all related records successfully deleted"}
