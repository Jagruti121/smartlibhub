import { useState, useEffect } from 'react';
import { Search, Plus, Trash2, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Inventory = () => {
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({
    isbn: '',
    title: '',
    author: '',
    category: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API}/books`);
      if (response.ok) {
        const data = await response.json();
        setBooks(data);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleIsbnSearch = async () => {
    if (!formData.isbn) {
      alert('Please enter ISBN');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`${API}/books/search/isbn/${formData.isbn}`);
      
      // NEW: Check if the backend actually responded properly
      if (!response.ok) {
        throw new Error(`Backend Error: Status ${response.status}`);
      }

      // NEW: Verify the response is JSON (prevents HTML parsing crashes)
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received HTML instead of JSON. Check if your backend is running and REACT_APP_BACKEND_URL is correct!");
      }

      const data = await response.json();
      
      if (data.error) {
        alert(`Book not found in Google Books API (API Response: ${data.error})`);
      } else {
        setFormData({
          ...formData,
          title: data.title || '',
          author: data.author || '',
          category: data.category || '',
          description: data.description || ''
        });
      }
    } catch (error) {
      console.error('Error searching book:', error);
      // NEW: Alert the exact error message to the user
      alert(`Failed to search book: ${error.message}`);
    }
    setLoading(false);
  };

  const handleAddBook = async () => {
    if (!formData.isbn || !formData.title || !formData.author || !formData.category) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const response = await fetch(`${API}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        alert('Book added successfully');
        setFormData({ isbn: '', title: '', author: '', category: '', description: '' });
        fetchBooks();
      } else {
        alert('Failed to add book to database');
      }
    } catch (error) {
      console.error('Error adding book:', error);
      alert('Failed to add book (Network Error)');
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    
    try {
      const response = await fetch(`${API}/books/${bookId}`, { method: 'DELETE' });
      if (response.ok) {
        alert('Book deleted successfully');
        fetchBooks();
      }
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.isbn.includes(searchQuery)
  );

  return (
    <div data-testid="inventory-panel">
      {/* Add Book Form */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Book</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">ISBN *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                placeholder="Enter ISBN (e.g., 9780132350884)"
                className="flex-1"
                data-testid="isbn-input"
              />
              <button
                onClick={handleIsbnSearch}
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                data-testid="isbn-search-btn"
              >
                {loading ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
                Search API
              </button>
            </div>
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Book title"
              data-testid="title-input"
              style={{ background: formData.title && formData.isbn ? '#dbeafe' : 'white' }}
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Author *</label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              placeholder="Author name"
              data-testid="author-input"
              style={{ background: formData.author && formData.isbn ? '#dbeafe' : 'white' }}
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Category *</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g., Fiction, Science, History"
              data-testid="category-input"
              style={{ background: formData.category && formData.isbn ? '#dbeafe' : 'white' }}
            />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Book description"
            rows="3"
            data-testid="description-input"
          />
        </div>
        <button
          onClick={handleAddBook}
          className="btn-primary"
          data-testid="add-book-btn"
        >
          <Plus className="w-4 h-4 inline mr-2" />
          Add Book
        </button>
      </div>

      {/* Book List */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Book Inventory</h2>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books..."
              className="w-64"
              data-testid="book-search-input"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => (
            <div key={book.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid={`book-card-${book.id}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{book.title}</h3>
                  <p className="text-sm text-gray-600 mb-1">{book.author}</p>
                  <span className={`badge ${
                    book.status === 'Available' ? 'badge-success' : 'badge-warning'
                  }`}>
                    {book.status}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteBook(book.id)}
                  className="text-red-500 hover:text-red-700"
                  data-testid={`delete-book-${book.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-gray-50 p-2 rounded text-center">
                {book.qrCode && (
                  <img
                    src={`data:image/png;base64,${book.qrCode}`}
                    alt="QR Code"
                    className="w-20 h-20 mx-auto"
                  />
                )}
                <p className="text-xs text-gray-500 mt-1">ISBN: {book.isbn}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Inventory;