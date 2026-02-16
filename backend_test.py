import requests
import sys
import json
from datetime import datetime

class LibraryAPITester:
    def __init__(self, base_url="https://book-buddy-36.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.student_id = None
        self.book_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.text}")
                except:
                    pass

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_google_books_api(self):
        """Test Google Books API integration"""
        isbn = "9780134685991"  # Effective Java
        success, response = self.run_test(
            "Google Books API Search", 
            "GET", 
            f"books/search/isbn/{isbn}", 
            200
        )
        if success and 'title' in response:
            print(f"   Found book: {response.get('title', 'N/A')}")
            print(f"   Author: {response.get('author', 'N/A')}")
            print(f"   Category: {response.get('category', 'N/A')}")
        return success, response

    def test_create_book(self):
        """Test creating a book"""
        book_data = {
            "isbn": "9780134685991",
            "title": "Effective Java",
            "author": "Joshua Bloch",
            "category": "Programming",
            "description": "Best practices for Java programming"
        }
        success, response = self.run_test(
            "Create Book",
            "POST",
            "books",
            200,
            data=book_data
        )
        if success and 'id' in response:
            self.book_id = response['id']
            print(f"   Created book with ID: {self.book_id}")
            if 'qrCode' in response:
                print("   QR Code generated successfully")
        return success, response

    def test_get_books(self):
        """Test getting all books"""
        return self.run_test("Get All Books", "GET", "books", 200)

    def test_get_book_by_id(self):
        """Test getting a specific book"""
        if not self.book_id:
            print("❌ Skipped - No book ID available")
            return False, {}
        return self.run_test(f"Get Book by ID", "GET", f"books/{self.book_id}", 200)

    def test_create_student(self):
        """Test creating a student"""
        student_data = {
            "rollNumber": "CS2024001",
            "name": "Test Student",
            "email": "test@test.com",
            "department": "Computer Science",
            "year": 2
        }
        success, response = self.run_test(
            "Create Student",
            "POST",
            "students",
            200,
            data=student_data
        )
        if success and 'id' in response:
            self.student_id = response['id']
            print(f"   Created student with ID: {self.student_id}")
            if 'qrCode' in response:
                print("   QR Code generated successfully")
        return success, response

    def test_get_students(self):
        """Test getting all students"""
        return self.run_test("Get All Students", "GET", "students", 200)

    def test_get_student_by_roll(self):
        """Test getting student by roll number"""
        return self.run_test("Get Student by Roll", "GET", "students/roll/CS2024001", 200)

    def test_issue_book(self):
        """Test issuing a book to a student"""
        if not self.book_id or not self.student_id:
            print("❌ Skipped - Missing book ID or student ID")
            return False, {}
        
        issue_data = {
            "bookId": self.book_id,
            "studentId": self.student_id
        }
        return self.run_test("Issue Book", "POST", "issue", 200, data=issue_data)

    def test_return_book(self):
        """Test returning a book"""
        if not self.book_id:
            print("❌ Skipped - No book ID available")
            return False, {}
        return self.run_test("Return Book", "POST", f"return/{self.book_id}", 200)

    def test_get_config(self):
        """Test getting global configuration"""
        return self.run_test("Get Config", "GET", "config", 200)

    def test_update_config(self):
        """Test updating global configuration"""
        config_data = {
            "id": "config",
            "issuePeriod": 7,
            "emailNotifications": True
        }
        return self.run_test("Update Config", "PUT", "config", 200, data=config_data)

    def test_ai_chat(self):
        """Test AI chat functionality"""
        if not self.student_id:
            print("❌ Skipped - No student ID available")
            return False, {}
        
        chat_data = {
            "message": "I want to learn Machine Learning. Create a roadmap for me.",
            "studentId": self.student_id
        }
        success, response = self.run_test("AI Chat", "POST", "chat", 200, data=chat_data)
        if success and 'response' in response:
            print(f"   AI Response received (length: {len(str(response['response']))} chars)")
        return success, response

    def test_save_roadmap(self):
        """Test saving a roadmap"""
        if not self.student_id:
            print("❌ Skipped - No student ID available")
            return False, {}
        
        roadmap_data = {
            "studentId": self.student_id,
            "goal": "Learn Machine Learning",
            "roadmap": "1. Learn Python basics\n2. Study statistics\n3. Learn ML algorithms\n4. Practice with projects"
        }
        return self.run_test("Save Roadmap", "POST", "roadmaps", 200, data=roadmap_data)

    def test_get_roadmaps(self):
        """Test getting student roadmaps"""
        if not self.student_id:
            print("❌ Skipped - No student ID available")
            return False, {}
        return self.run_test("Get Student Roadmaps", "GET", f"roadmaps/{self.student_id}", 200)

def main():
    print("🚀 Starting Library Management System API Tests")
    print("=" * 60)
    
    tester = LibraryAPITester()
    
    # Test sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_google_books_api,
        tester.test_create_book,
        tester.test_get_books,
        tester.test_get_book_by_id,
        tester.test_create_student,
        tester.test_get_students,
        tester.test_get_student_by_roll,
        tester.test_get_config,
        tester.test_update_config,
        tester.test_issue_book,
        tester.test_return_book,
        tester.test_ai_chat,
        tester.test_save_roadmap,
        tester.test_get_roadmaps
    ]
    
    # Run all tests
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print summary
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())