from sqlmodel import Session, select
from app.db.session import engine
from app.db.models import User, Vehicle, Driver, Trip, Maintenance, FuelLog, Expense
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def seed_data():
    with Session(engine) as session:
        # Seed Users
        roles_users = [
            ("Admin User", "admin@transitops.com", "admin123", "Admin"),
            ("Manager User", "manager@transitops.com", "manager123", "Fleet Manager"),
            ("Safety User", "safety@transitops.com", "safety123", "Safety Officer"),
            ("Finance User", "finance@transitops.com", "finance123", "Financial Analyst")
        ]
        
        for name, email, pwd, role in roles_users:
            existing = session.exec(select(User).where(User.email == email)).first()
            if not existing:
                u = User(
                    name=name,
                    email=email,
                    password_hash=get_password_hash(pwd),
                    role=role
                )
                session.add(u)
        session.commit()

        # Seed Vehicles
        existing_vehicle = session.exec(select(Vehicle)).first()
        if existing_vehicle:
            return  # Rest of mock data already seeded
        vehicles = [
            Vehicle(registration_number="MH-12-PQ-1234", model="Tata Ace", vehicle_type="Mini Truck", max_load_capacity=850.0, odometer=12500.0, acquisition_cost=750000.0, status="Available"),
            Vehicle(registration_number="MH-12-RS-5678", model="Mahindra Bolero Pickup", vehicle_type="Pickup", max_load_capacity=1250.0, odometer=24000.0, acquisition_cost=900000.0, status="On Trip"),
            Vehicle(registration_number="MH-12-TU-9012", model="Eicher Pro 2049", vehicle_type="Light Commercial Vehicle", max_load_capacity=3500.0, odometer=48000.0, acquisition_cost=1500000.0, status="In Shop"),
            Vehicle(registration_number="MH-12-VW-3456", model="Ashok Leyland Dost", vehicle_type="Pickup", max_load_capacity=1500.0, odometer=5000.0, acquisition_cost=800000.0, status="Retired"),
            Vehicle(registration_number="MH-12-XY-7890", model="BharatBenz 1917R", vehicle_type="Heavy Duty Truck", max_load_capacity=10500.0, odometer=85000.0, acquisition_cost=2800000.0, status="Available"),
            Vehicle(registration_number="Van-05", model="Maruti Suzuki Eeco Cargo", vehicle_type="Van", max_load_capacity=500.0, odometer=3200.0, acquisition_cost=550000.0, status="Available")
        ]
        for v in vehicles:
            session.add(v)
        session.commit()

        # Seed Drivers
        drivers = [
            Driver(name="Alex Kumar", license_number="DL-1420200012345", license_category="HEAVY", license_expiry="2028-12-31", contact_number="+919876543210", safety_score=95.0, status="Available"),
            Driver(name="John Doe", license_number="DL-1420210054321", license_category="LIGHT", license_expiry="2027-06-15", contact_number="+919876543211", safety_score=88.0, status="On Trip"),
            Driver(name="Rahul Sharma", license_number="DL-1420190098765", license_category="HEAVY", license_expiry="2025-03-20", contact_number="+919876543212", safety_score=92.0, status="Off Duty"),  # expired license in 2026? Current date is 2026-07-12, so this license is expired!
            Driver(name="Vikram Singh", license_number="DL-1420220024680", license_category="HEAVY", license_expiry="2029-01-01", contact_number="+919876543213", safety_score=78.0, status="Suspended"),
            Driver(name="Michael Smith", license_number="DL-1420230013579", license_category="LIGHT", license_expiry="2030-05-10", contact_number="+919876543214", safety_score=90.0, status="Available")
        ]
        for d in drivers:
            session.add(d)
        session.commit()

        # Refresh vehicles/drivers to get their IDs
        # MH-12-RS-5678 is On Trip -> Let's assign John Doe (On Trip) to a dispatched trip
        v_on_trip = session.exec(select(Vehicle).where(Vehicle.registration_number == "MH-12-RS-5678")).one()
        d_on_trip = session.exec(select(Driver).where(Driver.name == "John Doe")).one()
        v_available = session.exec(select(Vehicle).where(Vehicle.registration_number == "MH-12-PQ-1234")).one()
        d_available = session.exec(select(Driver).where(Driver.name == "Alex Kumar")).one()
        v_in_shop = session.exec(select(Vehicle).where(Vehicle.registration_number == "MH-12-TU-9012")).one()

        # Seed Trips
        trips = [
            # Dispatched Trip
            Trip(
                source="Mumbai Warehouse",
                destination="Pune Distribution Center",
                vehicle_id=v_on_trip.id,
                driver_id=d_on_trip.id,
                cargo_weight=1100.0,
                planned_distance=150.0,
                status="Dispatched",
                start_time=(datetime.now() - timedelta(hours=3)).isoformat()
            ),
            # Completed Trip
            Trip(
                source="Delhi NCR Hub",
                destination="Jaipur Outlet",
                vehicle_id=v_available.id,
                driver_id=d_available.id,
                cargo_weight=800.0,
                planned_distance=270.0,
                actual_distance=275.0,
                revenue=25000.0,
                status="Completed",
                start_time=(datetime.now() - timedelta(days=2, hours=6)).isoformat(),
                end_time=(datetime.now() - timedelta(days=2)).isoformat()
            )
        ]
        for t in trips:
            session.add(t)
        session.commit()

        # Seed Maintenance
        maintenances = [
            # In Shop Vehicle Maintenance
            Maintenance(
                vehicle_id=v_in_shop.id,
                title="Engine Overhaul & Brake Replacement",
                description="Engine check due to heavy oil consumption, replacing front brake pads.",
                cost=45000.0,
                start_date=(datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d"),
                status="In Progress"
            ),
            # Completed Maintenance
            Maintenance(
                vehicle_id=v_available.id,
                title="Routine 10k Service",
                description="Oil change, oil filter replacement, and general inspection.",
                cost=5500.0,
                start_date=(datetime.now() - timedelta(days=15)).strftime("%Y-%m-%d"),
                end_date=(datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d"),
                status="Completed"
            )
        ]
        for m in maintenances:
            session.add(m)
        session.commit()

        # Seed Fuel Logs
        fuel_logs = [
            FuelLog(vehicle_id=v_available.id, liters=40.0, cost=4000.0, date=(datetime.now() - timedelta(days=15)).strftime("%Y-%m-%d")),
            FuelLog(vehicle_id=v_available.id, liters=45.0, cost=4500.0, date=(datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d")),
            FuelLog(vehicle_id=v_on_trip.id, liters=60.0, cost=6000.0, date=(datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d"))
        ]
        for f in fuel_logs:
            session.add(f)
        session.commit()

        # Seed Expenses
        expenses = [
            Expense(vehicle_id=v_available.id, category="Toll", amount=450.0, description="Mumbai-Pune Expressway toll", date=(datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d")),
            Expense(vehicle_id=v_on_trip.id, category="Toll", amount=350.0, description="Highway octroi and toll", date=(datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")),
            Expense(vehicle_id=v_available.id, category="Permit", amount=2500.0, description="Annual state goods carrier permit", date=(datetime.now() - timedelta(days=10)).strftime("%Y-%m-%d"))
        ]
        for e in expenses:
            session.add(e)
        session.commit()
