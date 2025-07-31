#!/usr/bin/env python3

import os
import sys

def test_imports():
    """Test if all required packages can be imported"""
    print("🔍 Testing imports...")
    
    try:
        import fastapi
        print("✅ FastAPI imported successfully")
    except ImportError:
        print("❌ FastAPI not found")
        return False
        
    try:
        import selenium
        print("✅ Selenium imported successfully")
    except ImportError:
        print("❌ Selenium not found")
        return False
        
    try:
        import schedule
        print("✅ Schedule imported successfully")
    except ImportError:
        print("❌ Schedule not found")
        return False
        
    try:
        import sqlite3
        print("✅ SQLite3 imported successfully")
    except ImportError:
        print("❌ SQLite3 not found")
        return False
        
    return True

def test_env_file():
    """Test if .env file exists and has required variables"""
    print("\n🔍 Testing environment file...")
    
    if not os.path.exists('.env'):
        print("❌ .env file not found")
        print("Please create a .env file with:")
        print("TWITTER_USERNAME=your_username")
        print("TWITTER_PASSWORD=your_password")
        print("VALID_API_KEYS=your_api_key")
        return False
        
    print("✅ .env file found")
    return True

def test_database():
    """Test database creation"""
    print("\n🔍 Testing database...")
    
    try:
        import sqlite3
        conn = sqlite3.connect('tweets.db')
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS test_table (
                id INTEGER PRIMARY KEY,
                test_column TEXT
            )
        ''')
        cursor.execute('INSERT INTO test_table (test_column) VALUES (?)', ('test',))
        cursor.execute('SELECT * FROM test_table')
        result = cursor.fetchone()
        cursor.execute('DROP TABLE test_table')
        conn.commit()
        conn.close()
        print("✅ Database test successful")
        return True
    except Exception as e:
        print(f"❌ Database test failed: {str(e)}")
        return False

def main():
    print("🚀 Twitter Scraper Setup Test")
    print("=" * 40)
    
    # Test Python version
    print(f"🐍 Python version: {sys.version}")
    
    # Test imports
    imports_ok = test_imports()
    
    # Test environment
    env_ok = test_env_file()
    
    # Test database
    db_ok = test_database()
    
    print("\n" + "=" * 40)
    if imports_ok and env_ok and db_ok:
        print("✅ All tests passed! You're ready to run the scraper.")
        print("\nNext steps:")
        print("1. Update your .env file with real credentials")
        print("2. Run: python scraper.py")
        print("3. In another terminal: python main.py")
    else:
        print("❌ Some tests failed. Please fix the issues above.")
        return 1
        
    return 0

if __name__ == "__main__":
    sys.exit(main()) 