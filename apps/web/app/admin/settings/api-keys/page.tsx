'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Key, Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { toast } from '@/lib/toast';
import Modal from '@/components/ui/Modal';

export default function APIKeysPage() {
  const router = useRouter();
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [apiKeys, setApiKeys] = useState([
    {
      id: 1,
      name: 'Production API Key',
      key: 'sk_live_xxxxxxxxxxxxxxxxxxxxx',
      created: '2025-01-15',
      lastUsed: '2025-11-04',
      status: 'active',
    },
    {
      id: 2,
      name: 'Development API Key',
      key: 'sk_test_xxxxxxxxxxxxxxxxxxxxx',
      created: '2025-01-10',
      lastUsed: '2025-11-03',
      status: 'active',
    },
  ]);
  const [visibleKeys, setVisibleKeys] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
  }, []);

  const toggleKeyVisibility = (id: number) => {
    setVisibleKeys({ ...visibleKeys, [id]: !visibleKeys[id] });
  };

  const copyToClipboard = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success('API key copied to clipboard!');
  };

  const handleCreateKey = () => {
    if (!newKeyName.trim()) {
      toast.error('Please enter a key name');
      return;
    }

    const newKey = {
      id: apiKeys.length + 1,
      name: newKeyName,
      key: `sk_${Date.now()}_xxxxxxxxxxxxxxxxxxxxx`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: 'Never',
      status: 'active',
    };

    setApiKeys([...apiKeys, newKey]);
    setNewKeyName('');
    setShowNewKeyModal(false);
    toast.success('New API key created successfully!');
  };

  const handleDeleteKey = (id: number) => {
    setApiKeys(apiKeys.filter(k => k.id !== id));
    toast.success('API key deleted successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="text-xl font-bold text-gray-900">API Keys Management</h1>
            </div>
            <Link href="/admin/settings" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Settings
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Your API Keys</h2>
            <p className="text-gray-600 mt-1">Manage API keys for external integrations</p>
          </div>
          <Button onClick={() => setShowNewKeyModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Key
          </Button>
        </div>

        {/* API Keys List */}
        <div className="space-y-4">
          {apiKeys.map((apiKey) => (
            <div key={apiKey.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{apiKey.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Created: {apiKey.created} • Last used: {apiKey.lastUsed}
                  </p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                  {apiKey.status}
                </span>
              </div>

              <div className="flex items-center space-x-2 mb-4">
                <div className="flex-1 bg-gray-50 p-3 rounded-lg font-mono text-sm">
                  {visibleKeys[apiKey.id] ? apiKey.key : '•'.repeat(apiKey.key.length)}
                </div>
                <button
                  onClick={() => toggleKeyVisibility(apiKey.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title={visibleKeys[apiKey.id] ? 'Hide' : 'Show'}
                >
                  {visibleKeys[apiKey.id] ? (
                    <EyeOff className="h-5 w-5 text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-600" />
                  )}
                </button>
                <button
                  onClick={() => copyToClipboard(apiKey.key)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Copy"
                >
                  <Copy className="h-5 w-5 text-gray-600" />
                </button>
              </div>

              <div className="flex space-x-2">
                <Button size="sm" variant="secondary">
                  Regenerate
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDeleteKey(apiKey.id)}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <Key className="h-6 w-6 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">API Key Security Best Practices</h4>
              <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
                <li>Never share your API keys publicly or commit them to version control</li>
                <li>Use environment variables to store API keys in your applications</li>
                <li>Rotate keys regularly and delete unused keys</li>
                <li>Use different keys for development and production environments</li>
                <li>Monitor API key usage and set up alerts for suspicious activity</li>
              </ul>
            </div>
          </div>
        </div>

        {/* API Documentation */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">API Documentation</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Authentication</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <code className="text-sm">
                  Authorization: Bearer YOUR_API_KEY
                </code>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Example Request</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <pre className="text-sm overflow-x-auto">
{`curl -X GET https://api.homesolution.com/v1/bookings \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`}
                </pre>
              </div>
            </div>
            <div>
              <Button variant="secondary">
                View Full API Documentation →
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Create New Key Modal */}
      <Modal
        isOpen={showNewKeyModal}
        onClose={() => setShowNewKeyModal(false)}
        title="Create New API Key"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Key Name
            </label>
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="e.g., Mobile App API Key"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> Make sure to copy your API key after creation. 
              You won't be able to see it again!
            </p>
          </div>
          <div className="flex space-x-4">
            <Button onClick={handleCreateKey}>
              Create Key
            </Button>
            <Button onClick={() => setShowNewKeyModal(false)} variant="secondary">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
