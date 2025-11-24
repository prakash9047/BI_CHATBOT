
import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import { User, Mail, Shield, Calendar, Camera, Palette, Save, Moon, Sun, Monitor } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';

const Profile = () => {
  const { user, updatePreferences, uploadAvatar } = useAuth();
  const { theme, setTheme } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState(user?.preferences?.theme || theme);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleThemeChange = async (newTheme) => {
    setSelectedTheme(newTheme);
    setTheme(newTheme);
    
    try {
      await updatePreferences({ ...user?.preferences, theme: newTheme });
      toast.success('Theme updated successfully!');
    } catch (error) {
      toast.error('Failed to update theme');
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    try {
      await uploadAvatar(file);
      toast.success('Avatar updated successfully!');
    } catch (error) {
      toast.error('Failed to upload avatar');
    }
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun, description: 'Bright and clean' },
    { value: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes' },
    { value: 'auto', label: 'Auto', icon: Monitor, description: 'Match system' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950">
      <Toaster position="top-right" />
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-dark-800 rounded-lg shadow-lg border dark:border-dark-700"
        >
          {/* Header */}
          <div className="p-6 border-b dark:border-dark-700">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Profile Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage your account settings and preferences
            </p>
          </div>

          {/* Avatar Section */}
          <div className="p-6 border-b dark:border-dark-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Profile Picture
            </h2>
            <div className="flex items-center space-x-6">
              <div className="relative">
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="w-24 h-24 rounded-full object-cover ring-4 ring-primary-500 shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-2xl ring-4 ring-primary-500 shadow-lg">
                    {getInitials(user?.full_name)}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  {user?.full_name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{user?.email}</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 text-sm text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Change avatar
                </button>
              </div>
            </div>
          </div>

          {/* User Information */}
          <div className="p-6 border-b dark:border-dark-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Account Information
            </h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-dark-900 rounded-lg">
                <Mail className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">{user?.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-dark-900 rounded-lg">
                <Shield className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200">
                    {user?.role}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-dark-900 rounded-lg">
                <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Member since</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {new Date(user?.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Theme Settings */}
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Palette className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                Appearance
              </h2>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Customize how the application looks on your device
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {themeOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedTheme === option.value;
                
                return (
                  <button
                    key={option.value}
                    onClick={() => handleThemeChange(option.value)}
                    className={`relative p-6 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-dark-700 hover:border-primary-300 dark:hover:border-primary-700'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <div className="w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex flex-col items-center space-y-3">
                      <div className={`p-3 rounded-full ${
                        isSelected
                          ? 'bg-primary-100 dark:bg-primary-900'
                          : 'bg-gray-100 dark:bg-dark-800'
                      }`}>
                        <Icon className={`w-6 h-6 ${
                          isSelected
                            ? 'text-primary-600 dark:text-primary-400'
                            : 'text-gray-600 dark:text-gray-400'
                        }`} />
                      </div>
                      <div className="text-center">
                        <p className={`font-semibold ${
                          isSelected
                            ? 'text-primary-700 dark:text-primary-300'
                            : 'text-gray-800 dark:text-gray-200'
                        }`}>
                          {option.label}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {option.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stats Section */}
          <div className="p-6 bg-gray-50 dark:bg-dark-900 border-t dark:border-dark-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Your Activity
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-lg">
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Chats</p>
              </div>
              <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-lg">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Documents</p>
              </div>
              <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-lg">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Queries</p>
              </div>
              <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-lg">
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Reports</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;