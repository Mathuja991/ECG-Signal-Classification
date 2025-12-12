"""
Simple doctor user creator using bcrypt directly
"""
import bcrypt
from database import SessionLocal
from db.models import User

def create_doctor():
    db = SessionLocal()
    
    try:
        # Check if doctor already exists
        existing_user = db.query(User).filter(User.username == "doctor").first()
        if existing_user:
            print("Doctor user already exists!")
            print("Username: doctor")
            print("Password: doctor123")
            return
        
        # Hash password using bcrypt directly
        password = "doctor123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Create doctor user
        doctor = User(
            email="doctor@hospital.com",
            username="doctor",
            hashed_password=hashed.decode('utf-8'),
            full_name="Dr. John Doe",
            role="doctor",
            department="Cardiology",
            is_active=True,
            is_sso_user=False
        )
        
        db.add(doctor)
        db.commit()
        
        print("=" * 50)
        print("SUCCESS: Doctor user created!")
        print("=" * 50)
        print("Username: doctor")
        print("Password: doctor123")
        print("Role: doctor")
        print("=" * 50)
        
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_doctor()
