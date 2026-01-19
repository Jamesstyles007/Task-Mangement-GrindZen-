import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../features/auth/authSlice';
import { 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Mail,
  Camera,
  Moon,
  Sun
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
  ];
const [formData, setFormData] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    profilePhoto: user?.profilePhoto || ''
  });
  
  const [preferences, setPreferences] = useState({
    email: user?.notificationPreferences?.email || {
        taskAssigned: true,
        deadlineReminders: true,
        statusUpdates: true
    }
  });

  // Update local state when user updates in Redux (e.g. after refresh)
  React.useEffect(() => {
    if (user) {
        setFormData({
            username: user.username || '',
            bio: user.bio || '',
            profilePhoto: user.profilePhoto || ''
        });
        if (user.notificationPreferences) {
            setPreferences(user.notificationPreferences);
        }
    }
  }, [user]);

  const handleNotificationToggle = async (type, key) => {
    const newPreferences = {
        ...preferences,
        [type]: {
            ...preferences[type],
            [key]: !preferences[type][key]
        }
    };
    
    setPreferences(newPreferences); // Optimistic update
    
    try {
        await dispatch(updateProfile({ notificationPreferences: newPreferences })).unwrap();
    } catch (err) {
        // Revert on failure
        setPreferences(preferences);
        alert('Failed to update preference');
    }
  };

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handlePasswordChange = async () => {
    if (passwords.new !== passwords.confirm) {
        alert("New passwords do not match");
        return;
    }
    if (passwords.new.length < 6) {
        alert("Password must be at least 6 characters");
        return;
    }
    
    try {
        await dispatch(updateProfile({
            currentPassword: passwords.current,
            password: passwords.new
        })).unwrap();
        alert('Password updated successfully');
        setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
        alert(`Failed to update password: ${err}`);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePhoto: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
        await dispatch(updateProfile(formData)).unwrap();
        // Ideally show a toast here
        alert('Profile updated successfully!');
    } catch (err) {
        alert(`Failed to update profile: ${err}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your account preferences and application configuration.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="w-full md:w-64 flex md:flex-col overflow-x-auto md:overflow-visible pb-2 md:pb-0 gap-2 md:space-y-1 no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-blue-50 text-blue-700 translate-x-1' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 hover:translate-x-1 border border-transparent hover:border-gray-200 md:border-0'
              }`}
            >
              <tab.icon className={`mr-3 h-5 w-5 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`} />
              {tab.name}
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6 lg:p-8">
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative group">
                    {formData.profilePhoto ? (
                        <img 
                            src={formData.profilePhoto} 
                            alt="Profile" 
                            className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover border-4 border-white shadow-sm"
                        />
                    ) : (
                        <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl sm:text-4xl font-bold uppercase border-4 border-white shadow-sm overflow-hidden">
                            {user?.username?.charAt(0) || 'U'}
                        </div>
                    )}
                  
                  <label className="absolute bottom-0 right-0 p-2 bg-white border border-gray-200 rounded-full shadow-sm text-gray-500 hover:text-blue-600 transition-colors cursor-pointer">
                    <Camera className="h-4 w-4" />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                  </label>
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h3 className="text-xl font-bold text-gray-900">Profile Photo</h3>
                  <p className="text-sm text-gray-500 mt-1">Update your avatar and personal details.</p>
                  <div className="mt-3 flex items-center justify-center sm:justify-start gap-4">
                    <label className="text-sm text-blue-600 font-semibold hover:underline cursor-pointer">
                        Upload new
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                    </label>
                    <button 
                        onClick={() => setFormData(prev => ({ ...prev, profilePhoto: '' }))}
                        className="text-sm text-red-600 font-semibold hover:underline"
                    >
                        Remove
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input 
                    label="Full Name" 
                    value={formData.username} 
                    onChange={(e) => setFormData({...formData, username: e.target.value})} 
                />
                <Input label="Email Address" defaultValue={user?.email || ''} icon={Mail} disabled />
                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea 
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm min-h-[120px]"
                        placeholder="Tell us about yourself..."
                        value={formData.bio}
                        onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-gray-50">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setActiveTab('profile')}>Cancel</Button>
                <Button className="w-full sm:w-auto" onClick={handleSave}>Save Changes</Button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-4">
                  <h3 className="text-lg font-bold text-gray-900">Email Notifications</h3>
                  <p className="text-sm text-gray-500">Choose what updates you want to receive.</p>
              </div>
              <div className="space-y-4">
                {[
                  { key: 'taskAssigned', label: 'Task Assigned', desc: 'Get notified when a new task is assigned to you.' },
                  { key: 'deadlineReminders', label: 'Deadline Reminders', desc: 'Alerts for upcoming deadlines on your tasks.' },
                  { key: 'statusUpdates', label: 'Status Updates', desc: 'Notifications when task statuses change.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start sm:items-center justify-between py-3 group hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                    <div className="flex-1 pr-4">
                      <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out hover:bg-gray-300">
                        <input 
                            type="checkbox" 
                            className="peer sr-only" 
                            checked={preferences.email?.[item.key] ?? true}
                            onChange={() => handleNotificationToggle('email', item.key)}
                        />
                        <span className="pointer-events-none absolute left-0 inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out peer-checked:translate-x-5 peer-checked:bg-blue-600"></span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                    <h3 className="text-lg font-bold text-gray-900">Security Settings</h3>
                    <p className="text-sm text-gray-500">Ensure your account stays safe.</p>
                </div>
                <div className="space-y-4 max-w-md">
                    <Input 
                        label="Current Password" 
                        type="password"
                        value={passwords.current}
                        onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                    />
                    <Input 
                        label="New Password" 
                        type="password"
                        value={passwords.new}
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                    />
                    <Input 
                        label="Confirm New Password" 
                        type="password"
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                    />
                </div>
                <div className="pt-6 border-t border-gray-50 flex justify-end">
                    <Button 
                        className="w-full sm:w-auto"
                        onClick={handlePasswordChange}
                        disabled={!passwords.current || !passwords.new || !passwords.confirm}
                    >
                        Update Password
                    </Button>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
