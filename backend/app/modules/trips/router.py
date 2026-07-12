from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime, timezone
from app.db.session import get_session
from app.db.models import Trip, Vehicle, Driver, FuelLog
from app.modules.auth.dependencies import get_current_user, require_admin_or_manager

router = APIRouter(dependencies=[Depends(require_admin_or_manager)])

class TripBase(BaseModel):
    source: str
    destination: str
    vehicle_id: int
    driver_id: int
    cargo_weight: float = Field(gt=0)
    planned_distance: float = Field(gt=0)
    status: str = "Draft"

class TripCreate(TripBase):
    pass

class TripUpdate(BaseModel):
    source: Optional[str] = None
    destination: Optional[str] = None
    vehicle_id: Optional[int] = None
    driver_id: Optional[int] = None
    cargo_weight: Optional[float] = Field(default=None, gt=0)
    planned_distance: Optional[float] = Field(default=None, gt=0)
    status: Optional[str] = None

class TripCompleteRequest(BaseModel):
    actual_distance: float = Field(gt=0)
    revenue: float = Field(ge=0)
    fuel_consumed: Optional[float] = Field(default=None, gt=0)
    fuel_cost: Optional[Optional[float]] = Field(default=None, ge=0)

def validate_trip_assignment(
    session: Session,
    vehicle_id: int,
    driver_id: int,
    cargo_weight: float,
    source: str,
    destination: str,
    trip_id: Optional[int] = None
):
    # 0. Source and destination equality check
    if source.strip().lower() == destination.strip().lower():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Source and destination cannot be the same"
        )

    # 1. Fetch vehicle and driver
    vehicle = session.get(Vehicle, vehicle_id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vehicle with ID {vehicle_id} not found"
        )
    driver = session.get(Driver, driver_id)
    if not driver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Driver with ID {driver_id} not found"
        )

    # 2. Cargo weight validation
    if cargo_weight > vehicle.max_load_capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cargo weight ({cargo_weight} kg) exceeds vehicle maximum capacity ({vehicle.max_load_capacity} kg)"
        )

    # 3. Vehicle status validation: Must not be Retired, In Shop
    if vehicle.status == "Retired":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Retired vehicles cannot be dispatched")
    if vehicle.status == "In Shop":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="In Shop vehicles cannot be dispatched")
    
    # Check if vehicle is already On Trip (on another assignment)
    if vehicle.status == "On Trip":
        is_assigned_to_this_trip = False
        if trip_id is not None:
            current_trip = session.get(Trip, trip_id)
            if current_trip and current_trip.vehicle_id == vehicle_id and current_trip.status == "Dispatched":
                is_assigned_to_this_trip = True
        if not is_assigned_to_this_trip:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Vehicle {vehicle.registration_number} is already On Trip and cannot be assigned"
            )
    
    # 4. Driver status validation
    if driver.status == "Suspended":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Suspended drivers cannot be dispatched")
    
    # Check if driver is already On Trip (on another assignment)
    if driver.status == "On Trip":
        is_assigned_to_this_trip = False
        if trip_id is not None:
            current_trip = session.get(Trip, trip_id)
            if current_trip and current_trip.driver_id == driver_id and current_trip.status == "Dispatched":
                is_assigned_to_this_trip = True
        if not is_assigned_to_this_trip:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Driver {driver.name} is already On Trip and cannot be assigned"
            )
    
    # Check if driver's license is expired
    try:
        expiry_date = datetime.strptime(driver.license_expiry, "%Y-%m-%d").date()
        current_date = datetime.now().date()
        if expiry_date < current_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Driver's license is expired (expired on {driver.license_expiry})"
            )
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Driver's license expiry date has invalid format")

@router.get("", response_model=List[Trip])
def get_trips(
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    # Eagerly load relationships so they are available in responses if needed
    # (SQLModel handles this, returning Trip objects)
    return session.exec(select(Trip)).all()

@router.post("", response_model=Trip, status_code=status.HTTP_201_CREATED)
def create_trip(
    trip_in: TripCreate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    # If the trip is created directly as Dispatched, we must check availability and update status
    # Standard flow: Trips are created as Draft or Dispatched
    validate_trip_assignment(
        session,
        trip_in.vehicle_id,
        trip_in.driver_id,
        trip_in.cargo_weight,
        trip_in.source,
        trip_in.destination
    )
    
    vehicle = session.get(Vehicle, trip_in.vehicle_id)
    driver = session.get(Driver, trip_in.driver_id)
    
    if trip_in.status == "Dispatched":
        if vehicle.status != "Available":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is not available")
        if driver.status != "Available":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Driver is not available")
        
        vehicle.status = "On Trip"
        driver.status = "On Trip"
        session.add(vehicle)
        session.add(driver)
        
    db_trip = Trip(**trip_in.model_dump())
    if trip_in.status == "Dispatched":
        db_trip.start_time = datetime.now(timezone.utc).isoformat()
        
    session.add(db_trip)
    session.commit()
    session.refresh(db_trip)
    return db_trip

@router.put("/{id}", response_model=Trip)
def update_trip(
    id: int,
    trip_in: TripUpdate,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_trip = session.get(Trip, id)
    if not db_trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Trip with ID {id} not found")
        
    if db_trip.status in ["Completed", "Cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot update a trip that is already {db_trip.status}"
        )
        
    update_data = trip_in.model_dump(exclude_unset=True)
    
    # If vehicle, driver, or cargo weight is changing, validate again
    v_id = update_data.get("vehicle_id", db_trip.vehicle_id)
    d_id = update_data.get("driver_id", db_trip.driver_id)
    cargo = update_data.get("cargo_weight", db_trip.cargo_weight)
    src = update_data.get("source", db_trip.source)
    dst = update_data.get("destination", db_trip.destination)
    
    validate_trip_assignment(session, v_id, d_id, cargo, src, dst, trip_id=id)
    
    # If status is being updated to Dispatched, handle dispatch logic
    if "status" in update_data and update_data["status"] == "Dispatched" and db_trip.status == "Draft":
        vehicle = session.get(Vehicle, v_id)
        driver = session.get(Driver, d_id)
        if vehicle.status != "Available":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is not available for dispatch")
        if driver.status != "Available":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Driver is not available for dispatch")
            
        vehicle.status = "On Trip"
        driver.status = "On Trip"
        db_trip.start_time = datetime.now(timezone.utc).isoformat()
        session.add(vehicle)
        session.add(driver)

    for key, value in update_data.items():
        setattr(db_trip, key, value)
        
    session.add(db_trip)
    session.commit()
    session.refresh(db_trip)
    return db_trip

@router.patch("/{id}/dispatch", response_model=Trip)
def dispatch_trip(
    id: int,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_trip = session.get(Trip, id)
    if not db_trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Trip with ID {id} not found")
        
    if db_trip.status != "Draft":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only Draft trips can be dispatched. Current status is {db_trip.status}"
        )
        
    validate_trip_assignment(
        session,
        db_trip.vehicle_id,
        db_trip.driver_id,
        db_trip.cargo_weight,
        db_trip.source,
        db_trip.destination,
        trip_id=id
    )
    
    vehicle = session.get(Vehicle, db_trip.vehicle_id)
    driver = session.get(Driver, db_trip.driver_id)
    
    if vehicle.status != "Available":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle is not available (must be Available)")
    if driver.status != "Available":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Driver is not available (must be Available)")
        
    # Update statuses
    db_trip.status = "Dispatched"
    db_trip.start_time = datetime.now(timezone.utc).isoformat()
    vehicle.status = "On Trip"
    driver.status = "On Trip"
    
    session.add(db_trip)
    session.add(vehicle)
    session.add(driver)
    session.commit()
    session.refresh(db_trip)
    return db_trip

@router.patch("/{id}/complete", response_model=Trip)
def complete_trip(
    id: int,
    req: TripCompleteRequest,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_trip = session.get(Trip, id)
    if not db_trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Trip with ID {id} not found")
        
    if db_trip.status != "Dispatched":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only Dispatched trips can be completed. Current status is {db_trip.status}"
        )
        
    vehicle = session.get(Vehicle, db_trip.vehicle_id)
    driver = session.get(Driver, db_trip.driver_id)
    
    # 1. Update trip details
    db_trip.status = "Completed"
    db_trip.actual_distance = req.actual_distance
    db_trip.revenue = req.revenue
    db_trip.end_time = datetime.now(timezone.utc).isoformat()
    
    # 2. Update vehicle odometer and status
    if vehicle:
        vehicle.odometer += req.actual_distance
        vehicle.status = "Available"
        session.add(vehicle)
        
    # 3. Update driver status
    if driver:
        driver.status = "Available"
        session.add(driver)
        
    # 4. If fuel consumed is provided, create a FuelLog
    if req.fuel_consumed and req.fuel_consumed > 0:
        cost = req.fuel_cost if req.fuel_cost is not None else req.fuel_consumed * 100.0 # fallback default cost
        fuel_log = FuelLog(
            vehicle_id=db_trip.vehicle_id,
            liters=req.fuel_consumed,
            cost=cost,
            date=datetime.now().strftime("%Y-%m-%d")
        )
        session.add(fuel_log)
        
    session.add(db_trip)
    session.commit()
    session.refresh(db_trip)
    return db_trip

@router.patch("/{id}/cancel", response_model=Trip)
def cancel_trip(
    id: int,
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    db_trip = session.get(Trip, id)
    if not db_trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Trip with ID {id} not found")
        
    if db_trip.status not in ["Draft", "Dispatched"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only Draft or Dispatched trips can be cancelled. Current status is {db_trip.status}"
        )
        
    vehicle = session.get(Vehicle, db_trip.vehicle_id)
    driver = session.get(Driver, db_trip.driver_id)
    
    # If trip was already dispatched, we restore vehicle and driver to Available.
    # If it was in Draft, we just cancel it without modifying vehicle/driver unless their state needs restoration.
    if db_trip.status == "Dispatched":
        if vehicle and vehicle.status == "On Trip":
            vehicle.status = "Available"
            session.add(vehicle)
        if driver and driver.status == "On Trip":
            driver.status = "Available"
            session.add(driver)
            
    db_trip.status = "Cancelled"
    
    session.add(db_trip)
    session.commit()
    session.refresh(db_trip)
    return db_trip
