import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminDashboard from "./components/AdminDashboard";
import StudentDashboard from "./components/StudentDashboard";
import LoginPage from "./components/LoginPage";

function App() {
  const [userType, setUserType] = useState(null); // 'admin' or 'student'
  const [studentId, setStudentId] = useState(null);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage setUserType={setUserType} setStudentId={setStudentId} />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/student/:id" element={<StudentDashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;