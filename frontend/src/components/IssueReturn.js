import { useState, useEffect } from 'react';
import { Camera, X, Search, CheckCircle, XCircle } from 'lucide-react';
import { default as BarcodeScannerComponent } from 'react-qr-barcode-scanner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const IssueReturn = () => {
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanType, setScanType] = useState(''); // 'book' or 'student'
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rollNumberInput, setRollNumberInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBooks();
    fetchStudents();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API}/books`);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API}/students`);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleScan = (result) => {
    if (result) {
      if (scanType === 'student') {
        // QR code contains roll number
        const student = students.find(s => s.rollNumber === result);
        if (student) {
          setSelectedStudent(student);
          setIsScanning(false);
        }
      } else if (scanType === 'book') {
        // QR code contains ISBN
        const book = books.find(b => b.isbn === result);
        if (book) {
          setSelectedBook(book);
          setIsScanning(false);
        }
      }
    }
  };

  const handleStudentSearch = async () => {
    if (!rollNumberInput) return;
    
    try {
      const response = await fetch(`${API}/students/roll/${rollNumberInput}`);
      if (response.ok) {
        const student = await response.json();
        setSelectedStudent(student);
      } else {
        alert('Student not found');
      }
    } catch (error) {
      console.error('Error finding student:', error);
    }
  };

  const handleIssueBook = async () => {
    if (!selectedBook || !selectedStudent) {
      alert('Please select both book and student');
      return;
    }

    if (selectedBook.status !== 'Available') {
      alert('Book is not available');
      return;
    }

    try {
      const response = await fetch(`${API}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: selectedBook.id,
          studentId: selectedStudent.id
        })
      });

      if (response.ok) {
        alert('Book issued successfully');
        setSelectedBook(null);
        setSelectedStudent(null);
        setRollNumberInput('');
        fetchBooks();
      } else {
        const error = await response.json();
        alert(error.detail || 'Failed to issue book');
      }
    } catch (error) {
      console.error('Error issuing book:', error);
      alert('Failed to issue book');
    }
  };

  const handleReturnBook = async (bookId) => {
    if (!window.confirm('Mark this book as returned?')) return;

    try {
      const response = await fetch(`${API}/return/${bookId}`, {
        method: 'POST'
      });

      if (response.ok) {
        alert('Book returned successfully');
        fetchBooks();
      } else {
        const error = await response.json();
        alert(error.detail || 'Failed to return book');
      }
    } catch (error) {
      console.error('Error returning book:', error);
      alert('Failed to return book');
    }
  };

  const availableBooks = books.filter(b => b.status === 'Available');
  const issuedBooks = books.filter(b => b.status === 'Issued');
  const filteredAvailableBooks = availableBooks.filter(b =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div data-testid="issue-return-panel">
      {/* QR Scanner Overlay */}
      {isScanning && (
        <div className="qr-scanner-overlay">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setIsScanning(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
              data-testid="close-scanner"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-bold mb-4">Scan QR Code</h3>
            <div className="border-4 border-purple-500 rounded-xl overflow-hidden">
              <BarcodeScannerComponent
                width={400}
                height={400}
                onUpdate={(err, result) => {
                  if (result) handleScan(result.getText());
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Issue Book Section */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Issue Book</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Student Selection */}
          <div>
            <label className="block text-gray-700 font-semibold mb-3">Select Student</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={rollNumberInput}
                onChange={(e) => setRollNumberInput(e.target.value)}
                placeholder="Enter Roll Number"
                className="flex-1"
                data-testid="roll-number-input"
              />
              <button
                onClick={handleStudentSearch}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                data-testid="search-student-btn"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setScanType('student');
                  setIsScanning(true);
                }}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                data-testid="scan-student-qr"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {selectedStudent && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3" data-testid="selected-student">
                <p className="font-semibold text-green-800">{selectedStudent.name}</p>
                <p className="text-sm text-green-600">Roll: {selectedStudent.rollNumber}</p>
                <p className="text-sm text-green-600">{selectedStudent.department} - Year {selectedStudent.year}</p>
              </div>
            )}
          </div>

          {/* Book Selection */}
          <div>
            <label className="block text-gray-700 font-semibold mb-3">Select Book</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books..."
                className="flex-1"
                data-testid="book-search-input"
              />
              <button
                onClick={() => {
                  setScanType('book');
                  setIsScanning(true);
                }}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                data-testid="scan-book-qr"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            {selectedBook ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3" data-testid="selected-book">
                <p className="font-semibold text-blue-800">{selectedBook.title}</p>
                <p className="text-sm text-blue-600">{selectedBook.author}</p>
                <p className="text-sm text-blue-600">ISBN: {selectedBook.isbn}</p>
              </div>
            ) : (
              <select
                onChange={(e) => {
                  const book = books.find(b => b.id === e.target.value);
                  setSelectedBook(book);
                }}
                className="w-full"
                data-testid="book-select"
              >
                <option value="">Choose a book</option>
                {filteredAvailableBooks.map(book => (
                  <option key={book.id} value={book.id}>
                    {book.title} - {book.author}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <button
          onClick={handleIssueBook}
          className="btn-primary"
          data-testid="issue-book-btn"
        >
          <CheckCircle className="w-4 h-4 inline mr-2" />
          Issue Book
        </button>
      </div>

      {/* Issued Books List */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Currently Issued Books</h2>
        <div className="space-y-3">
          {issuedBooks.map((book) => {
            const student = students.find(s => s.id === book.issuedTo);
            return (
              <div key={book.id} className="flex justify-between items-center border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid={`issued-book-${book.id}`}>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800">{book.title}</h3>
                  <p className="text-sm text-gray-600">{book.author}</p>
                  {student && (
                    <p className="text-sm text-purple-600 mt-1">
                      Issued to: {student.name} ({student.rollNumber})
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Issued on: {new Date(book.issuedDate).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleReturnBook(book.id)}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  data-testid={`return-book-${book.id}`}
                >
                  <XCircle className="w-4 h-4 inline mr-2" />
                  Return
                </button>
              </div>
            );
          })}
          {issuedBooks.length === 0 && (
            <p className="text-gray-500 text-center py-8">No books currently issued</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueReturn;