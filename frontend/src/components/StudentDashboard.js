import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, MessageCircle, FileText, LogOut, User, Mail, GraduationCap, X, Send, Save, ExternalLink } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StudentDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({ issuePeriod: 14 });

  useEffect(() => {
    const fetchData = async () => {
      await fetchStudent();
      await fetchBooks();
      await fetchRoadmaps();
      await fetchConfig();
    };
    fetchData();
  }, [id]);

  const fetchStudent = async () => {
    try {
      const response = await fetch(`${API}/students/${id}`);
      const data = await response.json();
      setStudent(data);
    } catch (error) {
      console.error('Error fetching student:', error);
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API}/books`);
      const data = await response.json();
      setBooks(data);
      setIssuedBooks(data.filter(b => b.issuedTo === id));
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const fetchRoadmaps = async () => {
    try {
      const response = await fetch(`${API}/roadmaps/${id}`);
      const data = await response.json();
      setRoadmaps(data);
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
    }
  };

  const fetchConfig = async () => {
    try {
      const response = await fetch(`${API}/config`);
      const data = await response.json();
      setConfig(data);
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages([...chatMessages, userMessage]);
    setChatInput('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatInput, studentId: id })
      });

      const data = await response.json();
      const aiMessage = { 
        role: 'assistant', 
        content: data.response,
        books: data.availableBooks 
      };
      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    }
    setLoading(false);
  };

  const handleSaveRoadmap = async (content) => {
    try {
      await fetch(`${API}/roadmaps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: id,
          goal: 'Learning Roadmap',
          roadmap: content
        })
      });
      alert('Roadmap saved successfully!');
      fetchRoadmaps();
    } catch (error) {
      console.error('Error saving roadmap:', error);
      alert('Failed to save roadmap');
    }
  };

  const calculateDueDate = (issuedDate) => {
    const issued = new Date(issuedDate);
    const due = new Date(issued);
    due.setDate(due.getDate() + config.issuePeriod);
    return due;
  };

  const getDaysRemaining = (issuedDate) => {
    const dueDate = calculateDueDate(issuedDate);
    const today = new Date();
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (!student) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" data-testid="student-dashboard">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Welcome, {student.name}!</h1>
              <p className="text-sm text-gray-500">{student.department} - Year {student.year}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 transition-colors"
            data-testid="student-logout-btn"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student Profile Card */}
          <div className="card" data-testid="student-profile-card">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-800">Your Profile</h2>
            </div>
            <div className="space-y-3 mb-4">
              <div>
                <p className="text-sm text-gray-500">Roll Number</p>
                <p className="font-semibold text-gray-800">{student.rollNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold text-gray-800 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {student.email}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email Notifications</p>
                {config.emailNotifications ? (
                  <span className="badge badge-success">Active</span>
                ) : (
                  <span className="badge" style={{ background: '#6b7280', color: 'white' }}>Inactive</span>
                )}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              {student.qrCode && (
                <img
                  src={`data:image/png;base64,${student.qrCode}`}
                  alt="Student QR Code"
                  className="w-32 h-32 mx-auto mb-2"
                />
              )}
              <p className="text-xs text-gray-500">Your Student ID QR Code</p>
            </div>
          </div>

          {/* Issued Books */}
          <div className="lg:col-span-2">
            <div className="card mb-6">
              <div className="flex items-center gap-3 mb-4">
                <BookOpen className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-bold text-gray-800">Your Issued Books</h2>
              </div>
              {issuedBooks.length > 0 ? (
                <div className="space-y-3">
                  {issuedBooks.map((book) => {
                    const daysRemaining = getDaysRemaining(book.issuedDate);
                    const isOverdue = daysRemaining < 0;
                    const isDueSoon = daysRemaining <= 3 && daysRemaining >= 0;
                    
                    return (
                      <div key={book.id} className="border rounded-lg p-4" data-testid={`student-issued-book-${book.id}`}>
                        <h3 className="font-bold text-gray-800 mb-1">{book.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-xs text-gray-500">
                              Issued: {new Date(book.issuedDate).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-500">
                              Due: {calculateDueDate(book.issuedDate).toLocaleDateString()}
                            </p>
                          </div>
                          {isOverdue ? (
                            <span className="badge badge-danger">
                              Overdue by {Math.abs(daysRemaining)} days
                            </span>
                          ) : isDueSoon ? (
                            <span className="badge badge-warning">
                              Due in {daysRemaining} days
                            </span>
                          ) : (
                            <span className="badge badge-success">
                              {daysRemaining} days remaining
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No books currently issued</p>
              )}
            </div>

            {/* Saved Roadmaps */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-bold text-gray-800">Saved Roadmaps</h2>
              </div>
              {roadmaps.length > 0 ? (
                <div className="space-y-3">
                  {roadmaps.map((roadmap) => (
                    <div key={roadmap.id} className="border rounded-lg p-4" data-testid={`roadmap-${roadmap.id}`}>
                      <h3 className="font-semibold text-gray-800 mb-2">{roadmap.goal}</h3>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{roadmap.roadmap.substring(0, 150)}...</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Saved on: {new Date(roadmap.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No roadmaps saved yet. Chat with LibAI to create personalized learning paths!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Bubble */}
      <button
        onClick={() => setShowChat(true)}
        className="chat-bubble"
        data-testid="open-chat-btn"
      >
        <MessageCircle className="w-6 h-6 text-white" />
      </button>

      {/* Chat Window */}
      {showChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" data-testid="chat-window">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-4 rounded-t-2xl flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">Ask LibAI</h3>
                <p className="text-sm text-purple-100">Your AI Librarian & Learning Guide</p>
              </div>
              <button
                onClick={() => setShowChat(false)}
                className="text-white hover:text-gray-200"
                data-testid="close-chat-btn"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-purple-300 mx-auto mb-3" />
                  <p className="text-gray-600">Ask LibAI for learning roadmaps, book recommendations, or study guidance!</p>
                  <p className="text-sm text-gray-500 mt-2">Example: "I want to learn Machine Learning"</p>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    msg.role === 'user' 
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.books && msg.books.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-300">
                        <p className="text-sm font-semibold mb-2">Available Books in Library:</p>
                        {msg.books.map((book, i) => (
                          <div key={i} className="text-sm py-1">
                            • {book.title} by {book.author}
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => handleSaveRoadmap(msg.content)}
                        className="mt-3 text-xs px-3 py-1 bg-white text-purple-600 rounded-full hover:bg-purple-50 transition-colors flex items-center gap-1"
                        data-testid="save-roadmap-btn"
                      >
                        <Save className="w-3 h-3" />
                        Save Roadmap
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl p-4">
                    <div className="loading-spinner"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask LibAI anything..."
                  className="flex-1"
                  disabled={loading}
                  data-testid="chat-input"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                  data-testid="send-message-btn"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;