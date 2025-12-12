import urllib.request
import urllib.error
import sys

def check_backend():
    url = "http://localhost:8000/docs"
    try:
        print(f"Checking connection to {url}...")
        with urllib.request.urlopen(url) as response:
            print(f"Status Code: {response.getcode()}")
            print("SUCCESS: Backend is reachable via HTTP.")
    except urllib.error.URLError as e:
        print(f"FAILURE: Could not connect to backend. Error: {e}")
        print("The backend server is likely NOT running.")
        sys.exit(1)
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

if __name__ == "__main__":
    check_backend()
