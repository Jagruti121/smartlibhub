import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, User, GraduationCap } from 'lucide-react';

const LoginPage = ({ setUserType, setStudentId }) => {
  const [loginType, setLoginType] = useState('admin');
  const [rollNumber, setRollNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminLogin = () => {
    setUserType('admin');
    navigate('/admin');
  };

  const handleStudentLogin = async () => {
    if (!rollNumber) {
      alert('Please enter roll number');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/students/roll/${rollNumber}`);
      if (response.ok) {
        const student = await response.json();
        setUserType('student');
        setStudentId(student.id);
        navigate(`/student/${student.id}`);
      } else {
        alert('Student not found');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-effect rounded-3xl p-8 md:p-12 max-w-md w-full hover-lift">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl mb-4">
            <BookOpen className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">LibraryHub</h1>
          <p className="text-gray-600">Smart Library Management System</p>
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setLoginType('admin')}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
              loginType === 'admin'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            data-testid="admin-tab"
          >
            <User className="w-5 h-5 inline mr-2" />
            Admin
          </button>
          <button
            onClick={() => setLoginType('student')}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
              loginType === 'student'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            data-testid="student-tab"
          >
            <GraduationCap className="w-5 h-5 inline mr-2" />
            Student
          </button>
        </div>

        {loginType === 'admin' ? (
          <div>
            <p className="text-gray-600 mb-4 text-center">Access admin dashboard to manage books and students</p>
            <button
              onClick={handleAdminLogin}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              data-testid="admin-login-btn"
            >
              Enter Admin Dashboard
            </button>
          </div>
        ) : (
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Roll Number</label>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="Enter your roll number"
              className="w-full mb-4"
              data-testid="student-roll-input"
            />
            <button
              onClick={handleStudentLogin}
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
              data-testid="student-login-btn"
            >
              {loading ? 'Logging in...' : 'Student Login'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;