from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import qrcode
import io
import base64
import requests
from apscheduler.schedulers.background import BackgroundScheduler
import google.generativeai as genai

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'library_db')]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Book(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    isbn: str
    title: str
    author: str
    category: str
    description: Optional[str] = ""
    status: str = "Available"  # Available, Issued
    issuedTo: Optional[str] = None
    issuedDate: Optional[str] = None
    qrCode: Optional[str] = None

class BookCreate(BaseModel):
    isbn: str
    title: str
    author: str
    category: str
    description: Optional[str] = ""

class Student(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rollNumber: str
    name: str
    email: str
    department: str
    year: int
    qrCode: Optional[str] = None

class StudentCreate(BaseModel):
    rollNumber: str
    name: str
    email: str
    department: str
    year: int

class GlobalConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "config"
    issuePeriod: int = 14  # days
    emailNotifications: bool = False

class IssueRequest(BaseModel):
    bookId: str
    studentId: str

class ChatMessage(BaseModel):
    message: str
    studentId: str

class Roadmap(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    studentId: str
    goal: str
    roadmap: str
    createdAt: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Helper Functions
def generate_qr_code(data: str) -> str:
    """Generate QR code and return as base64 string"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    return base64.b64encode(buffer.getvalue()).decode()

async def send_email_reminder(student_email: str, book_title: str, due_date: str, is_overdue: bool):
    """Send email reminder - placeholder for EmailJS integration"""
    subject = "Overdue Book Notice" if is_overdue else "Book Return Reminder"
    message = f"Your book '{book_title}' is {'overdue' if is_overdue else 'due on ' + due_date}"
    logging.info(f"Email sent to {student_email}: {subject} - {message}")

async def check_due_books():
    """Check for books due in 3 days or overdue"""
    config = await db.config.find_one({"id": "config"}, {"_id": 0})
    if not config or not config.get('emailNotifications'):
        return
    
    books = await db.books.find({"status": "Issued"}, {"_id": 0}).to_list(1000)
    for book in books:
        if book.get('issuedDate') and book.get('issuedTo'):
            issued_date = datetime.fromisoformat(book['issuedDate'])
            due_date = issued_date + timedelta(days=config.get('issuePeriod', 14))
            days_until_due = (due_date - datetime.now(timezone.utc)).days
            
            student = await db.students.find_one({"id": book['issuedTo']}, {"_id": 0})
            if student:
                if days_until_due == 3:
                    await send_email_reminder(student['email'], book['title'], due_date.strftime('%Y-%m-%d'), False)
                elif days_until_due < 0:
                    await send_email_reminder(student['email'], book['title'], due_date.strftime('%Y-%m-%d'), True)

# Initialize scheduler for email notifications
scheduler = BackgroundScheduler()
scheduler.add_job(check_due_books, 'cron', hour=9)  # Run daily at 9 AM
scheduler.start()

# Routes
@api_router.get("/")
async def root():
    return {"message": "Library Management System API"}

# Book Routes
@api_router.post("/books", response_model=Book)
async def create_book(book: BookCreate):
    book_dict = book.model_dump()
    book_obj = Book(**book_dict)
    book_obj.qrCode = generate_qr_code(book_obj.isbn)
    
    doc = book_obj.model_dump()
    await db.books.insert_one(doc)
    return book_obj

@api_router.get("/books", response_model=List[Book])
async def get_books():
    books = await db.books.find({}, {"_id": 0}).to_list(1000)
    return books

@api_router.get("/books/{book_id}", response_model=Book)
async def get_book(book_id: str):
    book = await db.books.find_one({"id": book_id}, {"_id": 0})
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book

@api_router.delete("/books/{book_id}")
async def delete_book(book_id: str):
    result = await db.books.delete_one({"id": book_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Book not found")
    return {"message": "Book deleted successfully"}

@api_router.get("/books/search/isbn/{isbn}")
async def search_book_by_isbn(isbn: str):
    """Fetch book details from Google Books API"""
    try:
        response = requests.get(f"https://www.googleapis.com/books/v1/volumes?q=isbn:{isbn}")
        data = response.json()
        
        if 'items' in data and len(data['items']) > 0:
            volume_info = data['items'][0]['volumeInfo']
            return {
                "title": volume_info.get('title', ''),
                "author": ', '.join(volume_info.get('authors', [])),
                "category": ', '.join(volume_info.get('categories', ['General'])),
                "description": volume_info.get('description', '')
            }
        return {"error": "Book not found"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Student Routes
@api_router.post("/students", response_model=Student)
async def create_student(student: StudentCreate):
    student_dict = student.model_dump()
    student_obj = Student(**student_dict)
    student_obj.qrCode = generate_qr_code(student_obj.rollNumber)
    
    doc = student_obj.model_dump()
    await db.students.insert_one(doc)
    return student_obj

@api_router.get("/students", response_model=List[Student])
async def get_students():
    students = await db.students.find({}, {"_id": 0}).to_list(1000)
    return students

@api_router.get("/students/{student_id}", response_model=Student)
async def get_student(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@api_router.get("/students/roll/{roll_number}", response_model=Student)
async def get_student_by_roll(roll_number: str):
    student = await db.students.find_one({"rollNumber": roll_number}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

# Issue/Return Routes
@api_router.post("/issue")
async def issue_book(request: IssueRequest):
    book = await db.books.find_one({"id": request.bookId}, {"_id": 0})
    if not book or book['status'] != 'Available':
        raise HTTPException(status_code=400, detail="Book not available")
    
    student = await db.students.find_one({"id": request.studentId}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    await db.books.update_one(
        {"id": request.bookId},
        {"$set": {
            "status": "Issued",
            "issuedTo": request.studentId,
            "issuedDate": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"message": "Book issued successfully"}

@api_router.post("/return/{book_id}")
async def return_book(book_id: str):
    book = await db.books.find_one({"id": book_id}, {"_id": 0})
    if not book or book['status'] != 'Issued':
        raise HTTPException(status_code=400, detail="Book not issued")
    
    await db.books.update_one(
        {"id": book_id},
        {"$set": {
            "status": "Available",
            "issuedTo": None,
            "issuedDate": None
        }}
    )
    
    return {"message": "Book returned successfully"}

# Config Routes
@api_router.get("/config", response_model=GlobalConfig)
async def get_config():
    config = await db.config.find_one({"id": "config"}, {"_id": 0})
    if not config:
        default_config = GlobalConfig()
        await db.config.insert_one(default_config.model_dump())
        return default_config
    return config

@api_router.put("/config")
async def update_config(config: GlobalConfig):
    await db.config.update_one(
        {"id": "config"},
        {"$set": config.model_dump()},
        upsert=True
    )
    return {"message": "Config updated successfully"}

# AI Chat Routes
@api_router.post("/chat")
async def chat_with_ai(chat_msg: ChatMessage):
    try:
        student = await db.students.find_one({"id": chat_msg.studentId}, {"_id": 0})
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        
        # Configure Official Google Gemini SDK
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="Missing API Key in .env")
            
        genai.configure(api_key=api_key)
        
        system_instruction = f"System Instruction: You are LibAI, an AI librarian assistant. You're helping {student['name']}, a {student['year']} year {student['department']} student. Provide personalized learning roadmaps and book recommendations.\n\n"
        full_prompt = f"{system_instruction}User Request: {chat_msg.message}"
        
        # Try 1.5-flash first, fallback to the universally available gemini-pro if it hits a 404
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(full_prompt)
        except Exception as model_err:
            logging.warning(f"Failed with 1.5-flash, falling back to gemini-pro. Error: {str(model_err)}")
            model = genai.GenerativeModel('gemini-pro')
            response = model.generate_content(full_prompt)
        
        # Search for relevant books in library
        books = await db.books.find({}, {"_id": 0}).to_list(1000)
        available_books = [b for b in books if b['status'] == 'Available']
        
        return {
            "response": response.text,
            "availableBooks": available_books[:5]  # Top 5 available books
        }
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Roadmap Routes
@api_router.post("/roadmaps", response_model=Roadmap)
async def save_roadmap(roadmap: Roadmap):
    doc = roadmap.model_dump()
    await db.roadmaps.insert_one(doc)
    return roadmap

@api_router.get("/roadmaps/{student_id}", response_model=List[Roadmap])
async def get_student_roadmaps(student_id: str):
    roadmaps = await db.roadmaps.find({"studentId": student_id}, {"_id": 0}).to_list(1000)
    return roadmaps

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    scheduler.shutdown()
    client.close()