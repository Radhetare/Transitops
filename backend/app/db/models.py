from typing import List, Optional
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str = Field(index=True, unique=True)
    password_hash: str
    role: str  # Admin, Fleet Manager

class Vehicle(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    registration_number: str = Field(index=True, unique=True)
    model: str
    vehicle_type: str
    max_load_capacity: float
    odometer: float
    acquisition_cost: float
    status: str = Field(default="Available")  # Available, On Trip, In Shop, Retired

    # Relationships
    trips: List["Trip"] = Relationship(back_populates="vehicle")
    maintenances: List["Maintenance"] = Relationship(back_populates="vehicle")
    fuel_logs: List["FuelLog"] = Relationship(back_populates="vehicle")
    expenses: List["Expense"] = Relationship(back_populates="vehicle")

class Driver(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    license_number: str = Field(index=True, unique=True)
    license_category: str
    license_expiry: str  # YYYY-MM-DD
    contact_number: str
    safety_score: float = Field(default=100.0)
    status: str = Field(default="Available")  # Available, On Trip, Off Duty, Suspended

    # Relationships
    trips: List["Trip"] = Relationship(back_populates="driver")

class Trip(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    source: str
    destination: str
    vehicle_id: int = Field(foreign_key="vehicle.id")
    driver_id: int = Field(foreign_key="driver.id")
    cargo_weight: float
    planned_distance: float
    actual_distance: Optional[float] = Field(default=None)
    revenue: Optional[float] = Field(default=None)
    status: str = Field(default="Draft")  # Draft, Dispatched, Completed, Cancelled
    start_time: Optional[str] = Field(default=None)  # YYYY-MM-DDTHH:MM:SS
    end_time: Optional[str] = Field(default=None)  # YYYY-MM-DDTHH:MM:SS

    # Relationships
    vehicle: Optional[Vehicle] = Relationship(back_populates="trips")
    driver: Optional[Driver] = Relationship(back_populates="trips")

class Maintenance(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    vehicle_id: int = Field(foreign_key="vehicle.id")
    title: str
    description: str
    cost: float
    start_date: str  # YYYY-MM-DD
    end_date: Optional[str] = Field(default=None)  # YYYY-MM-DD
    status: str = Field(default="Open")  # Open, In Progress, Completed

    # Relationships
    vehicle: Optional[Vehicle] = Relationship(back_populates="maintenances")

class FuelLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    vehicle_id: int = Field(foreign_key="vehicle.id")
    liters: float
    cost: float
    date: str  # YYYY-MM-DD

    # Relationships
    vehicle: Optional[Vehicle] = Relationship(back_populates="fuel_logs")

class Expense(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    vehicle_id: int = Field(foreign_key="vehicle.id")
    category: str
    amount: float
    description: str
    date: str  # YYYY-MM-DD

    # Relationships
    vehicle: Optional[Vehicle] = Relationship(back_populates="expenses")
