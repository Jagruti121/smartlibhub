import { useState, useEffect } from 'react';
import { Settings, Save, Mail } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SettingsPanel = () => {
  const [config, setConfig] = useState({
    issuePeriod: 14,
    emailNotifications: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch(`${API}/config`);
      const data = await response.json();
      setConfig(data);
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...config, id: 'config' })
      });

      if (response.ok) {
        alert('Settings saved successfully');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      alert('Failed to save settings');
    }
    setLoading(false);
  };

  return (
    <div data-testid="settings-panel">
      <div className="card max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-8 h-8 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">System Settings</h2>
        </div>

        <div className="space-y-6">
          {/* Issue Period */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Book Issue Period (Days)
            </label>
            <input
              type="number"
              value={config.issuePeriod}
              onChange={(e) => setConfig({ ...config, issuePeriod: parseInt(e.target.value) })}
              min="1"
              max="90"
              className="w-full"
              data-testid="issue-period-input"
            />
            <p className="text-sm text-gray-500 mt-1">
              Number of days a student can keep a book before it's due for return.
            </p>
          </div>

          {/* Email Notifications */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-purple-600" />
                <label className="text-gray-700 font-semibold">
                  Enable Automated Email Reminders
                </label>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.emailNotifications}
                  onChange={(e) => setConfig({ ...config, emailNotifications: e.target.checked })}
                  className="sr-only peer"
                  data-testid="email-notifications-toggle"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
            <p className="text-sm text-gray-500">
              When enabled, the system will automatically send email reminders to students:
            </p>
            <ul className="text-sm text-gray-500 list-disc list-inside mt-2 space-y-1">
              <li>3 days before the book is due</li>
              <li>Overdue notices for late returns</li>
            </ul>
            {config.emailNotifications && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <span className="badge badge-success">Active</span>
                <p className="text-sm text-green-700 mt-2">
                  Email notifications are currently enabled. Reminders run daily at 9:00 AM.
                </p>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="border-t pt-6">
            <button
              onClick={handleSaveConfig}
              disabled={loading}
              className="btn-primary"
              data-testid="save-settings-btn"
            >
              <Save className="w-4 h-4 inline mr-2" />
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;