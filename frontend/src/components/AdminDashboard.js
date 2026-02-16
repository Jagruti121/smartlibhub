import { useState, useEffect } from 'react';
import { BookOpen, Users, Settings, LogOut, Plus } from 'lucide-react';
import Inventory from './Inventory';
import IssueReturn from './IssueReturn';
import Students from './Students';
import SettingsPanel from './SettingsPanel';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">LibraryHub Admin</h1>
              <p className="text-sm text-gray-500">Manage your library</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 transition-colors"
            data-testid="admin-logout-btn"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'inventory'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
              data-testid="inventory-tab"
            >
              <BookOpen className="w-4 h-4 inline mr-2" />
              Inventory
            </button>
            <button
              onClick={() => setActiveTab('issue-return')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'issue-return'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
              data-testid="issue-return-tab"
            >
              <Plus className="w-4 h-4 inline mr-2" />
              Issue/Return
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'students'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
              data-testid="students-tab"
            >
              <Users className="w-4 h-4 inline mr-2" />
              Students
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === 'settings'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
              data-testid="settings-tab"
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'issue-return' && <IssueReturn />}
        {activeTab === 'students' && <Students />}
        {activeTab === 'settings' && <SettingsPanel />}
      </div>
    </div>
  );
};

export default AdminDashboard;