import { useState, useEffect, useCallback } from 'react';
import { Key, Plus, Trash2, Copy, Eye, EyeOff, CheckCircle, Users } from 'lucide-react';
import { api, getAuthToken } from '../lib/api';

interface APIKey {
  _id: string;
  prefix: string;
  name: string;
  permissions: string[];
  isActive: boolean;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  key: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
}

// ✅ FIXED: Match your backend response
interface UserData {
  _id: string;
  role: string; // 'tech_user', 'admin', etc.
  name: string;
  email: string;
}

export default function APIKeyManagement() {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    permissions: ['read', 'write'] as string[],
    expiresInDays: 0,
  });
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());
  const [userData, setUserData] = useState<UserData | null>(null); // ✅ Store full user data

  // ✅ FIXED: Check if user is admin
  const isAdmin = userData?.role === 'admin';
  const currentUserId = userData?._id || '';

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = useCallback(async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }

      // ✅ FIXED: Correct typing
      const userResult = await api.get('/api/auth/me');
      console.log(userResult.data);

      setUserData(userResult.data.user);

      // Load keys immediately after user data
      await loadAPIKeys();
    } catch (error) {
      console.error('Error loading user info:', error);
      setLoading(false);
    }
  }, []);

  const loadAPIKeys = useCallback(async () => {
    try {
      setLoading(true);
      const result = await api.get('/api/keys');

      // ✅ FIXED: Backend handles filtering, no frontend filter needed
      console.log('API Keys loaded:', result.data);
      setKeys(result.data || []);
    } catch (error) {
      console.error('Error loading API keys:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreateKey = async () => {
    try {
      const result = await api.post('/api/keys', formData);
      setNewKey(result.data.apiKey);
      setShowCreateForm(false);
      setFormData({ name: '', permissions: ['read', 'write'], expiresInDays: 0 });
      await loadAPIKeys();
    } catch (error: any) {
      console.error('Error creating API key:', error);
      alert('Failed to create API key: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/api/keys/${id}`, { isActive: !currentStatus });
      await loadAPIKeys();
    } catch (error: any) {
      console.error('Error toggling API key:', error);
      alert('Failed to update API key status: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return;
    }
    try {
      await api.delete(`/api/keys/${id}`);
      await loadAPIKeys();
    } catch (error: any) {
      console.error('Error deleting API key:', error);
      alert('Failed to delete API key: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    setRevealedKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyId)) {
        newSet.delete(keyId);
      } else {
        newSet.add(keyId);
      }
      return newSet;
    });
  };

  const copyFullKeyToClipboard = (fullKey: string) => {
    navigator.clipboard.writeText(fullKey).then(() => {
      // Better UX feedback
      const toast = document.createElement('div');
      toast.textContent = 'Full API key copied!';
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-pulse';
      document.body.appendChild(toast);
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 3000);
    }).catch(err => {
      console.error('Failed to copy:', err);
      alert('Failed to copy key');
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      const toast = document.createElement('div');
      toast.textContent = 'Copied to clipboard!';
      toast.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-pulse';
      document.body.appendChild(toast);
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 2000);
    });
  };

  // ✅ FIXED: Correct logic
  const userHasOwnKeys = keys.some(key => key.createdBy._id === currentUserId);
  const showCreateButton = !isAdmin ? !userHasOwnKeys : true;

  return (
    <div className="space-y-6 p-6 max-w-6xl mx-auto">
      {/* ADMIN HEADER */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">Admin View - All Users</h2>
              <p className="text-sm opacity-90">{keys.length} total keys</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isAdmin ? 'All API Keys' : 'My API Keys'}
          </h2>
          <p className="text-gray-600">
            {isAdmin ? 'Manage API keys for all users' : 'Manage your API keys'}
          </p>
        </div>
        {showCreateButton && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2 font-medium shadow-lg"
          >
            <Plus size={20} />
            {isAdmin ? 'Create New Key' : 'Create My First Key'}
          </button>
        )}
      </div>

      {/* NEW KEY SUCCESS */}
      {newKey && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <CheckCircle className="text-green-600 mt-0.5 flex-shrink-0" size={24} />
            <div className="flex-1">
              <h3 className="font-bold text-xl text-green-900 mb-2">API Key Created Successfully!</h3>
              <p className="text-green-700 mb-4">
                Make sure to copy your API key now. You won't be able to see it again!
              </p>
              <div className="bg-white rounded-xl border border-green-300 p-4 flex items-center justify-between">
                <code className="text-sm font-mono text-gray-800 break-all flex-1 pr-4">{newKey}</code>
                <button
                  onClick={() => copyToClipboard(newKey!)}
                  className="p-2 text-green-600 hover:text-green-700 rounded-lg hover:bg-green-50 transition-all"
                  title="Copy to clipboard"
                >
                  <Copy size={18} />
                </button>
              </div>
              <button
                onClick={() => setNewKey(null)}
                className="mt-4 text-sm text-green-700 hover:text-green-800 underline font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE FORM */}
      {showCreateForm && (
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Create New API Key</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="My Production App"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Expires In (days, 0 = never)
              </label>
              <input
                type="number"
                value={formData.expiresInDays}
                onChange={(e) => setFormData({ ...formData, expiresInDays: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                min="0"
                placeholder="30"
              />
            </div>
          </div>
          <div className="flex gap-4 mt-8">
            <button
              onClick={handleCreateKey}
              disabled={!formData.name.trim()}
              className="flex-1 bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              Create API Key
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-8 py-3 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 font-semibold">
              {isAdmin ? 'Loading all API keys...' : 'Loading your API keys...'}
            </p>
          </div>
        </div>
      ) : keys.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <Key className="mx-auto text-gray-400 mb-6" size={64} />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {isAdmin ? 'No API Keys Created' : 'No API Keys Yet'}
          </h3>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            {isAdmin
              ? 'No users have created API keys yet'
              : 'Create your first API key to get started'
            }
          </p>
          {showCreateButton && !isAdmin && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-white text-blue-600 px-8 py-3 rounded-xl font-bold hover:bg-blue-50 border-2 border-blue-200 shadow-lg hover:shadow-xl transition-all"
            >
              Create My First Key
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {keys.map((key) => (
            <div
              key={key._id}
              className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{key.name}</h3>
                    {key.isActive ? (
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full font-medium">
                        Active
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full font-medium">
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* ADMIN USER INFO */}
                  {isAdmin && key.createdBy && (
                    <div className="bg-blue-50 px-3 py-2 rounded-lg mb-3">
                      <div className="flex items-center gap-2 text-xs text-blue-800">
                        <Users size={14} />
                        <span>{key.createdBy.name}</span>
                        <span className="font-mono text-blue-600">({key.createdBy.email})</span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>Created: {new Date(key.createdAt).toLocaleDateString()}</div>
                    {key.expiresAt && (
                      <div>Expires: {new Date(key.expiresAt).toLocaleDateString()}</div>
                    )}
                    {key.lastUsedAt && (
                      <div>Last Used: {new Date(key.lastUsedAt).toLocaleDateString()}</div>
                    )}
                    <div>Permissions: {key.permissions?.join(', ') || 'None'}</div>
                  </div>
                </div>
                <div className="flex gap-2 ml-4 flex-shrink-0">
                  <button
                    onClick={() => toggleKeyVisibility(key._id)}
                    className="p-3 text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all group"
                    title={revealedKeys.has(key._id) ? 'Hide full key' : 'Show full key'}
                  >
                    {revealedKeys.has(key._id) ? (
                      <EyeOff size={20} className="group-hover:scale-110 transition-transform" />
                    ) : (
                      <Eye size={20} className="group-hover:scale-110 transition-transform" />
                    )}
                  </button>

                  <button
                    onClick={() => handleToggleActive(key._id, key.isActive)}
                    className={`p-3 rounded-xl transition-all font-medium text-sm ${key.isActive
                      ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    title={key.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {key.isActive ? 'OFF' : 'ON'}
                  </button>

                  <button
                    onClick={() => handleDelete(key._id)}
                    className="p-3 text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {/* KEY DISPLAY */}
              <div className="pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-semibold text-gray-900">API Key:</span>
                  {revealedKeys.has(key._id) && key.key && (
                    <button
                      onClick={() => copyFullKeyToClipboard(key.key)}
                      className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-all font-medium"
                    >
                      <Copy size={16} />
                      Copy
                    </button>
                  )}
                </div>

                {!revealedKeys.has(key._id) ? (
                  <div className="group relative">
                    <div className="bg-gray-900 text-white p-5 rounded-2xl font-mono text-lg break-all text-center shadow-xl">
                      <span>{key.prefix}...{key.key?.slice(-8)}</span>
                    </div>
                    <p className="text-center text-sm text-gray-500 mt-3 font-medium">
                      Click 👁️ to reveal full key
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="bg-gradient-to-r from-emerald-900 to-blue-900 text-white p-5 rounded-2xl font-mono text-lg break-all shadow-2xl border-2 border-emerald-500/30">
                      {key.key}
                    </div>
                    <p className="text-center text-xs text-emerald-300 mt-3 font-medium bg-emerald-900/50 px-3 py-1 rounded-full inline-block">
                      Full key revealed ✓ Copy securely!
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
