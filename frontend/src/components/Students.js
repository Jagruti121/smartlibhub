import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Mail } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Students = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    rollNumber: '',
    name: '',
    email: '',
    department: '',
    year: 1
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API}/students`);
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleAddStudent = async () => {
    if (!formData.rollNumber || !formData.name || !formData.email || !formData.department) {
      alert('Please fill all fields');
      return;
    }

    try {
      const response = await fetch(`${API}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('Student added successfully');
        setFormData({ rollNumber: '', name: '', email: '', department: '', year: 1 });
        fetchStudents();
      }
    } catch (error) {
      console.error('Error adding student:', error);
      alert('Failed to add student');
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.rollNumber.includes(searchQuery) ||
    student.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div data-testid="students-panel">
      {/* Add Student Form */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Student</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Roll Number *</label>
            <input
              type="text"
              value={formData.rollNumber}
              onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
              placeholder="e.g., CS2024001"
              data-testid="student-roll-input"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Student name"
              data-testid="student-name-input"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="student@example.com"
              data-testid="student-email-input"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Department *</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="e.g., Computer Science"
              data-testid="student-dept-input"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Year *</label>
            <select
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
              data-testid="student-year-select"
            >
              <option value={1}>1st Year</option>
              <option value={2}>2nd Year</option>
              <option value={3}>3rd Year</option>
              <option value={4}>4th Year</option>
            </select>
          </div>
        </div>
        <button
          onClick={handleAddStudent}
          className="btn-primary"
          data-testid="add-student-btn"
        >
          <Plus className="w-4 h-4 inline mr-2" />
          Add Student
        </button>
      </div>

      {/* Students List */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Students</h2>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students..."
              className="w-64"
              data-testid="student-search-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student) => (
            <div key={student.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid={`student-card-${student.id}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{student.name}</h3>
                  <p className="text-sm text-gray-600 mb-1">
                    <Mail className="w-3 h-3 inline mr-1" />
                    {student.email}
                  </p>
                  <p className="text-sm text-purple-600 font-semibold">Roll: {student.rollNumber}</p>
                  <p className="text-sm text-gray-600">
                    {student.department} - Year {student.year}
                  </p>
                </div>
              </div>
              <div className="bg-gray-50 p-2 rounded text-center">
                {student.qrCode && (
                  <img
                    src={`data:image/png;base64,${student.qrCode}`}
                    alt="Student QR Code"
                    className="w-20 h-20 mx-auto"
                  />
                )}
                <p className="text-xs text-gray-500 mt-1">Student ID QR</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Students;