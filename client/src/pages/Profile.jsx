import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Clock, Target, BookOpen, TrendingUp, Edit2, Save, X } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import axios from 'axios';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    profile: {
      bio: user?.profile?.bio || '',
      studyGoals: user?.profile?.studyGoals || '',
      preferredStudyTime: user?.profile?.preferredStudyTime || 'flexible'
    }
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/user/profile');
      setProfileData(response.data);
    } catch (error) {
      console.error('Failed to fetch profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('profile.')) {
      const profileField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          [profileField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const response = await axios.put('/user/profile', formData);
      updateUser(response.data.user);
      setEditing(false);
      fetchProfileData(); // Refresh data
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      profile: {
        bio: user?.profile?.bio || '',
        studyGoals: user?.profile?.studyGoals || '',
        preferredStudyTime: user?.profile?.preferredStudyTime || 'flexible'
      }
    });
    setEditing(false);
  };

  if (loading && !profileData) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  const stats = profileData?.stats || user?.stats || {};
  const recentTasks = profileData?.recentTasks || [];
  const todaysTasks = profileData?.todaysTasks || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className=" space-y-20 flex flex-col md:flex-row md:items-center md:justify-between gap-20">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account and study preferences</p>
        </div>
        
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 btn-primary"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex items-center gap-2 btn-success disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 btn-secondary"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary-100 p-3 rounded-lg">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                {editing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center gap-3 py-2">
                    <User className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">{user?.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="flex items-center gap-3 py-2">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-900">{user?.email}</span>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">Cannot be changed</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                {editing ? (
                  <textarea
                    name="profile.bio"
                    value={formData.profile.bio}
                    onChange={handleInputChange}
                    placeholder="Tell us about yourself..."
                    className="input-field min-h-[80px] resize-y"
                    maxLength={200}
                  />
                ) : (
                  <p className="text-gray-600 py-2 min-h-[60px]">
                    {user?.profile?.bio || 'No bio added yet.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Study Preferences */}
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-purple-100 p-3 rounded-lg">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Study Preferences</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Study Goals
                </label>
                {editing ? (
                  <textarea
                    name="profile.studyGoals"
                    value={formData.profile.studyGoals}
                    onChange={handleInputChange}
                    placeholder="What are your study goals?"
                    className="input-field min-h-[100px] resize-y"
                    maxLength={500}
                  />
                ) : (
                  <div className="flex items-start gap-3 py-2">
                    <Target className="w-5 h-5 text-gray-400 mt-0.5" />
                    <p className="text-gray-600 min-h-[60px]">
                      {user?.profile?.studyGoals || 'No study goals set yet.'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preferred Study Time
                </label>
                {editing ? (
                  <select
                    name="profile.preferredStudyTime"
                    value={formData.profile.preferredStudyTime}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="morning">Morning (6 AM - 12 PM)</option>
                    <option value="afternoon">Afternoon (12 PM - 6 PM)</option>
                    <option value="evening">Evening (6 PM - 10 PM)</option>
                    <option value="night">Night (10 PM - 2 AM)</option>
                    <option value="flexible">Flexible</option>
                  </select>
                ) : (
                  <div className="flex items-center gap-3 py-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900 capitalize">
                      {user?.profile?.preferredStudyTime || 'Flexible'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats and Activity */}
        <div className="space-y-6">
          {/* Stats */}
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-success-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-success-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Statistics</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Tasks</span>
                <span className="font-bold text-gray-900">{stats.totalTasks || 0}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Completed</span>
                <span className="font-bold text-success-600">{stats.completedTasks || 0}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Postponed</span>
                <span className="font-bold text-warning-600">{stats.postponedTasks || 0}</span>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Completion Rate</span>
                  <span className="font-bold text-primary-600">{stats.completionRate || 0}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Tasks */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Today's Tasks</h3>
            {todaysTasks.length === 0 ? (
              <p className="text-gray-500 text-sm">No tasks for today</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {todaysTasks.slice(0, 5).map(task => (
                  <div key={task._id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{task.subject}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(task.startTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      task.status === 'completed' 
                        ? 'bg-success-100 text-success-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Recent Tasks</h3>
            {recentTasks.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent activity</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {recentTasks.map(task => (
                  <div key={task._id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{task.subject}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      task.status === 'completed' 
                        ? 'bg-success-100 text-success-700'
                        : task.status === 'postponed'
                        ? 'bg-warning-100 text-warning-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;