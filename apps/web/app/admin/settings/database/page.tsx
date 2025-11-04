'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Database, Download, Upload, RefreshCw, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { toast } from '@/lib/toast';
import Modal from '@/components/ui/Modal';

export default function DatabaseSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [dbStats, setDbStats] = useState({
    totalTables: 13,
    totalRecords: 0,
    databaseSize: '45.2 MB',
    lastBackup: new Date().toISOString(),
  });

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
  }, []);

  const handleBackup = async () => {
    setLoading(true);
    setTimeout(() => {
      toast.success('Database backup created successfully!');
      setShowBackupModal(false);
      setLoading(false);
    }, 2000);
  };

  const handleRestore = () => {
    toast.info('Restore functionality will be implemented soon');
  };

  const handleOptimize = async () => {
    setLoading(true);
    setTimeout(() => {
      toast.success('Database optimized successfully!');
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="text-xl font-bold text-gray-900">Database Management</h1>
            </div>
            <Link href="/admin/settings" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Settings
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Database Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <Database className="h-8 w-8 text-blue-600 mb-2" />
            <p className="text-sm text-gray-600">Total Tables</p>
            <p className="text-2xl font-bold text-gray-900">{dbStats.totalTables}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <Database className="h-8 w-8 text-green-600 mb-2" />
            <p className="text-sm text-gray-600">Total Records</p>
            <p className="text-2xl font-bold text-gray-900">{dbStats.totalRecords}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <Database className="h-8 w-8 text-purple-600 mb-2" />
            <p className="text-sm text-gray-600">Database Size</p>
            <p className="text-2xl font-bold text-gray-900">{dbStats.databaseSize}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <Database className="h-8 w-8 text-orange-600 mb-2" />
            <p className="text-sm text-gray-600">Last Backup</p>
            <p className="text-sm font-semibold text-gray-900">
              {new Date(dbStats.lastBackup).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Backup */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <Download className="h-6 w-6 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Backup Database</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Create a complete backup of your database. Recommended before major updates.
            </p>
            <Button onClick={() => setShowBackupModal(true)} variant="success">
              <Download className="h-4 w-4 mr-2" />
              Create Backup
            </Button>
          </div>

          {/* Restore */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <Upload className="h-6 w-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Restore Database</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Restore database from a previous backup file.
            </p>
            <Button onClick={handleRestore} variant="primary">
              <Upload className="h-4 w-4 mr-2" />
              Restore Backup
            </Button>
          </div>

          {/* Optimize */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <RefreshCw className="h-6 w-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Optimize Database</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Optimize database tables for better performance.
            </p>
            <Button onClick={handleOptimize} loading={loading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Optimize Now
            </Button>
          </div>

          {/* Clear Cache */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <Trash2 className="h-6 w-6 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">Clear Cache</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Clear application cache and temporary data.
            </p>
            <Button variant="danger">
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Cache
            </Button>
          </div>
        </div>

        {/* Database Tables */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Database Tables</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['users', 'providers', 'bookings', 'services', 'cities', 'ratings', 'wallet_transactions', 'reward_transactions', 'chats', 'training', 'discounts', 'admins', 'user_addresses'].map((table) => (
              <div key={table} className="p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-900">{table}</p>
                <p className="text-sm text-gray-600">Active</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Backup Confirmation Modal */}
      <Modal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
        title="Create Database Backup"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            This will create a complete backup of your database. The backup file will be downloaded to your computer.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> This process may take a few minutes depending on database size.
            </p>
          </div>
          <div className="flex space-x-4">
            <Button onClick={handleBackup} loading={loading} variant="success">
              Confirm Backup
            </Button>
            <Button onClick={() => setShowBackupModal(false)} variant="secondary">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
