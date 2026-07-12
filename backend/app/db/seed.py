from sqlmodel import Session, select
from app.db.session import engine
from app.db.models import User, Vehicle, Driver, Trip, Maintenance, FuelLog, Expense
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def seed_data():
    with Session(engine) as session:
        # Check if already seeded with rich dataset
        total_veh_count = len(session.exec(select(Vehicle)).all())
        if total_veh_count > 10:
            return # Already seeded with rich data

        # Truncate old basic records to prevent key duplicates during migration
        session.query(Trip).delete()
        session.query(FuelLog).delete()
        session.query(Maintenance).delete()
        session.query(Expense).delete()
        session.query(Driver).delete()
        session.query(Vehicle).delete()
        session.query(User).delete()
        session.commit()

        # Seed Users
        roles_users = [
            ("Admin User", "admin@transitops.com", "admin123", "Admin"),
            ("Manager User", "manager@transitops.com", "manager123", "Fleet Manager"),
            ("Safety User", "safety@transitops.com", "safety123", "Safety Officer"),
            ("Finance User", "finance@transitops.com", "finance123", "Financial Analyst")
        ]
        
        for name, email, pwd, role in roles_users:
            u = User(
                name=name,
                email=email,
                password_hash=get_password_hash(pwd),
                role=role
            )
            session.add(u)
        session.commit()

        # Seed Vehicles (25 records)
        models_types = [
            ("Tata Ace", "Mini Truck", 850.0, 750000.0),
            ("Mahindra Bolero Pickup", "Pickup", 1250.0, 900000.0),
            ("Eicher Pro 2049", "Light Commercial Vehicle", 3500.0, 1500000.0),
            ("Ashok Leyland Dost", "Pickup", 1500.0, 800000.0),
            ("BharatBenz 1917R", "Heavy Duty Truck", 10500.0, 2800000.0),
            ("Maruti Suzuki Eeco Cargo", "Van", 500.0, 550000.0)
        ]
        
        vehicles = []
        for i in range(1, 26):
            model, v_type, cap, cost = models_types[i % len(models_types)]
            reg = f"MH-12-PQ-{1000 + i}"
            status = "Available"
            if i in [2, 5, 8, 12, 18, 22]:
                status = "On Trip"
            elif i in [3, 10, 15]:
                status = "In Shop"
            elif i == 4:
                status = "Retired"
            
            veh = Vehicle(
                registration_number=reg,
                model=model,
                vehicle_type=v_type,
                max_load_capacity=cap,
                odometer=float(1200 * i + 80),
                acquisition_cost=cost,
                status=status
            )
            session.add(veh)
            vehicles.append(veh)
        session.commit()

        # Seed Drivers (18 records)
        names = [
            "Alex Kumar", "John Doe", "Rahul Sharma", "Vikram Singh", "Michael Smith", 
            "Aman Verma", "Suresh Patel", "Priya Nair", "Amit Mishra", "Karan Johar", 
            "Vijay Mallya", "Rajesh Gupta", "Sunil Dutt", "Anil Kapoor", "Sanjay Dutt",
            "Dev Anand", "Dilip Kumar", "Raj Kapoor"
        ]
        
        drivers = []
        for i in range(len(names)):
            name = names[i]
            category = "HEAVY" if i % 2 == 0 else "LIGHT"
            expiry = "2025-03-20" if i == 2 else f"{2027 + (i % 4)}-06-15"
            status = "Available"
            if i in [1, 5, 8, 12, 17]:
                status = "On Trip"
            elif i == 3:
                status = "Suspended"
            elif i in [2, 10]:
                status = "Off Duty"
                
            drv = Driver(
                name=name,
                license_number=f"DL-14202{1000 + i}",
                license_category=category,
                license_expiry=expiry,
                contact_number=f"+919876543{200 + i}",
                safety_score=float(75 + (i * 1.3) % 25),
                status=status
            )
            session.add(drv)
            drivers.append(drv)
        session.commit()

        # Refresh objects to fetch generated SQLite primary key IDs
        db_vehicles = session.exec(select(Vehicle)).all()
        db_drivers = session.exec(select(Driver)).all()

        veh_available = [v for v in db_vehicles if v.status == "Available"]
        veh_on_trip = [v for v in db_vehicles if v.status == "On Trip"]
        drv_available = [d for d in db_drivers if d.status == "Available"]
        drv_on_trip = [d for d in db_drivers if d.status == "On Trip"]

        # Seed Trips (generate 32 trips)
        routes = [
            ("Mumbai Warehouse", "Pune DC", 150.0, 15000.0),
            ("Delhi NCR DC", "Jaipur Hub", 270.0, 25000.0),
            ("Bangalore Depot", "Chennai Outlet", 350.0, 32000.0),
            ("Hyderabad Depot", "Vijayawada DC", 280.0, 26000.0),
            ("Kolkata Warehouse", "Patna DC", 580.0, 48000.0),
            ("Ahmedabad Depot", "Surat Hub", 260.0, 22000.0),
            ("Bhopal Hub", "Indore DC", 190.0, 18000.0),
            ("Lucknow Depot", "Kanpur DC", 80.0, 8000.0)
        ]

        # First, match On Trip vehicles/drivers with Dispatched trips
        for idx, (veh, drv) in enumerate(zip(veh_on_trip, drv_on_trip)):
            src, dest, dist, rev = routes[idx % len(routes)]
            trip = Trip(
                source=src,
                destination=dest,
                vehicle_id=veh.id,
                driver_id=drv.id,
                cargo_weight=float(veh.max_load_capacity - 100),
                planned_distance=dist,
                status="Dispatched",
                start_time=(datetime.now() - timedelta(hours=idx + 1)).isoformat()
            )
            session.add(trip)

        # Fill with Completed and Draft Trips
        for i in range(1, 28):
            src, dest, dist, rev = routes[(i + 2) % len(routes)]
            # Pick random available vehicles/drivers
            v = veh_available[i % len(veh_available)]
            d = drv_available[i % len(drv_available)]
            
            status = "Completed"
            actual_dist = dist + 5.0
            end_time = (datetime.now() - timedelta(days=i)).isoformat()
            if i in [3, 7, 15]:
                status = "Draft"
                actual_dist = None
                end_time = None
                
            trip = Trip(
                source=src,
                destination=dest,
                vehicle_id=v.id,
                driver_id=d.id,
                cargo_weight=float(v.max_load_capacity - 150),
                planned_distance=dist,
                actual_distance=actual_dist,
                revenue=rev if status == "Completed" else 0.0,
                status=status,
                start_time=(datetime.now() - timedelta(days=i, hours=4)).isoformat(),
                end_time=end_time
            )
            session.add(trip)
        session.commit()

        # Seed Fuel Logs (56 records)
        for i in range(1, 57):
            v = db_vehicles[i % len(db_vehicles)]
            liters = float(40.0 + (i % 30))
            cost = liters * 98.0
            date = (datetime.now() - timedelta(days=i % 45)).strftime("%Y-%m-%d")
            
            log = FuelLog(
                vehicle_id=v.id,
                liters=liters,
                cost=cost,
                date=date
            )
            session.add(log)
        session.commit()

        # Seed Maintenance Records (21 records)
        titles = [
            "Routine 10k Servicing", "Brake Pad Replacement", "Tire Rotation & Alignment",
            "Suspension Tune-up", "Air Filter & AC Overhaul", "Engine Valve Calibration"
        ]
        for i in range(1, 22):
            v = db_vehicles[i % len(db_vehicles)]
            status = "Completed"
            end_date = (datetime.now() - timedelta(days=i * 2)).strftime("%Y-%m-%d")
            if v.status == "In Shop" and i in [3, 10, 15]:
                status = "In Progress"
                end_date = None
                
            maint = Maintenance(
                vehicle_id=v.id,
                title=titles[i % len(titles)],
                description=f"Standard preventive checkup log index {i}.",
                cost=float(3500 + (i % 5) * 1200),
                start_date=(datetime.now() - timedelta(days=i * 2 + 1)).strftime("%Y-%m-%d"),
                end_date=end_date,
                status=status
            )
            session.add(maint)
        session.commit()

        # Seed Expenses (42 records)
        categories = ["Toll", "Permit", "Challan", "Parking", "Cleaning"]
        for i in range(1, 43):
            v = db_vehicles[i % len(db_vehicles)]
            exp = Expense(
                vehicle_id=v.id,
                category=categories[i % len(categories)],
                amount=float(250 + (i % 10) * 150),
                description=f"Highway operation log charge index {i}.",
                date=(datetime.now() - timedelta(days=i % 30)).strftime("%Y-%m-%d")
            )
            session.add(exp)
        session.commit()
