'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Save, Settings as SettingsIcon } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    siteName: 'Home Solution',
    supportEmail: 'support@homesolution.com',
    supportPhone: '+91 1800-123-4567',
    commissionRate: '10',
    minBookingAmount: '100',
    maxBookingAmount: '50000',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      localStorage.setItem('platformSettings', JSON.stringify(settings));
      toast.success('Settings saved successfully!');
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="text-xl font-bold text-gray-900">Admin - Settings</h1>
            </div>
            <Link href="/admin/dashboard" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex items-center space-x-3 mb-6">
            <SettingsIcon className="h-6 w-6 text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Platform Settings</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* General Settings */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">General</h3>
              <div className="space-y-4">
                <Input
                  label="Site Name"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  required
                />
                <Input
                  label="Support Email"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  required
                />
                <Input
                  label="Support Phone"
                  type="tel"
                  value={settings.supportPhone}
                  onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Business Settings */}
            <div className="pt-6 border-t">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Settings</h3>
              <div className="space-y-4">
                <Input
                  label="Commission Rate (%)"
                  type="number"
                  value={settings.commissionRate}
                  onChange={(e) => setSettings({ ...settings, commissionRate: e.target.value })}
                  helperText="Platform commission on each booking"
                  required
                />
                <Input
                  label="Minimum Booking Amount (₹)"
                  type="number"
                  value={settings.minBookingAmount}
                  onChange={(e) => setSettings({ ...settings, minBookingAmount: e.target.value })}
                  required
                />
                <Input
                  label="Maximum Booking Amount (₹)"
                  type="number"
                  value={settings.maxBookingAmount}
                  onChange={(e) => setSettings({ ...settings, maxBookingAmount: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-6 border-t">
              <Button type="submit" loading={loading} className="w-full md:w-auto">
                <Save className="h-5 w-5 mr-2" />
                Save Settings
              </Button>
            </div>
          </form>

          {/* Info */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Changes to these settings will affect the entire platform. 
              Make sure to review carefully before saving.
            </p>
          </div>
        </div>

        {/* Additional Settings Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <Link href="/admin/settings/database" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Database</h3>
            <p className="text-sm text-gray-600 mb-4">Manage database and backups</p>
            <Button variant="secondary" size="sm">
              View Database →
            </Button>
          </Link>

          <Link href="/admin/settings/notifications" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Notifications</h3>
            <p className="text-sm text-gray-600 mb-4">Configure email and SMS settings</p>
            <Button variant="secondary" size="sm">
              Configure →
            </Button>
          </Link>

          <Link href="/admin/settings/payments" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Payment Gateway</h3>
            <p className="text-sm text-gray-600 mb-4">Manage payment integrations</p>
            <Button variant="secondary" size="sm">
              Manage Payments →
            </Button>
          </Link>

          <Link href="/admin/settings/api-keys" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <h3 className="font-semibold text-gray-900 mb-2">API Keys</h3>
            <p className="text-sm text-gray-600 mb-4">View and manage API keys</p>
            <Button variant="secondary" size="sm">
              View Keys →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
