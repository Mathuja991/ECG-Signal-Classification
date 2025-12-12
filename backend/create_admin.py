"""
Simple admin user creator using bcrypt directly
"""
import bcrypt
from database import SessionLocal
from db.models import User

def create_admin():
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.username == "admin").first()
        if existing_admin:
            print("Admin user already exists!")
            print("Username: admin")
            print("Password: admin123")
            return
        
        # Hash password using bcrypt directly
        password = "admin123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Create admin user
        admin = User(
            email="admin@hospital.com",
            username="admin",
            hashed_password=hashed.decode('utf-8'),
            full_name="Admin User",
            role="admin",
            is_active=True,
            is_sso_user=False
        )
        
        db.add(admin)
        db.commit()
        
        print("=" * 50)
        print("SUCCESS: Admin user created!")
        print("=" * 50)
        print("Username: admin")
        print("Password: admin123")
        print("=" * 50)
        print("\nLogin at: http://localhost:3000")
        
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin()
