from database import SessionLocal
from auth import authenticate_user
import sys

def test_login():
    db = SessionLocal()
    try:
        username = "admin"
        password = "admin123"
        print(f"Testing login for user: {username} with password: {password}")
        
        user = authenticate_user(db, username, password)
        
        if user:
            print("=" * 50)
            print("SUCCESS: Authentication successful!")
            print(f"User ID: {user.id}")
            print(f"Role: {user.role}")
            print("=" * 50)
        else:
            print("=" * 50)
            print("FAILURE: Authentication failed!")
            print("=" * 50)
            sys.exit(1)
            
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    test_login()
