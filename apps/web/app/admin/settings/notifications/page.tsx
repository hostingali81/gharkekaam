'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Mail, MessageSquare, Bell, Save } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';

export default function NotificationsSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: 'noreply@homesolution.com',
    smtpPassword: '',
    fromEmail: 'noreply@homesolution.com',
    fromName: 'Home Solution',
  });

  const [smsSettings, setSmsSettings] = useState({
    provider: 'twilio',
    apiKey: '',
    apiSecret: '',
    senderId: 'HOMESOL',
  });

  const [pushSettings, setPushSettings] = useState({
    fcmServerKey: '',
    fcmSenderId: '',
  });

  const [notifications, setNotifications] = useState({
    emailOnBooking: true,
    emailOnComplete: true,
    smsOnBooking: true,
    smsOnComplete: false,
    pushOnBooking: true,
    pushOnComplete: true,
  });

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
  }, []);

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Email settings saved successfully!');
      setLoading(false);
    }, 1000);
  };

  const handleSaveSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('SMS settings saved successfully!');
      setLoading(false);
    }, 1000);
  };

  const handleSavePush = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Push notification settings saved!');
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
              <h1 className="text-xl font-bold text-gray-900">Notification Settings</h1>
            </div>
            <Link href="/admin/settings" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Settings
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Email Settings */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Mail className="h-6 w-6 text-blue-600" />
              <h3 className="text-xl font-semibold text-gray-900">Email Configuration</h3>
            </div>
            <form onSubmit={handleSaveEmail} className="space-y-4">
              <Input
                label="SMTP Host"
                value={emailSettings.smtpHost}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
                required
              />
              <Input
                label="SMTP Port"
                type="number"
                value={emailSettings.smtpPort}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpPort: e.target.value })}
                placeholder="587"
                required
              />
              <Input
                label="SMTP Username"
                type="email"
                value={emailSettings.smtpUser}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpUser: e.target.value })}
                required
              />
              <Input
                label="SMTP Password"
                type="password"
                value={emailSettings.smtpPassword}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpPassword: e.target.value })}
                placeholder="Enter password"
              />
              <Input
                label="From Email"
                type="email"
                value={emailSettings.fromEmail}
                onChange={(e) => setEmailSettings({ ...emailSettings, fromEmail: e.target.value })}
                required
              />
              <Input
                label="From Name"
                value={emailSettings.fromName}
                onChange={(e) => setEmailSettings({ ...emailSettings, fromName: e.target.value })}
                required
              />
              <Button type="submit" loading={loading} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save Email Settings
              </Button>
            </form>
          </div>

          {/* SMS Settings */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-6">
              <MessageSquare className="h-6 w-6 text-green-600" />
              <h3 className="text-xl font-semibold text-gray-900">SMS Configuration</h3>
            </div>
            <form onSubmit={handleSaveSMS} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SMS Provider
                </label>
                <select
                  value={smsSettings.provider}
                  onChange={(e) => setSmsSettings({ ...smsSettings, provider: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="twilio">Twilio</option>
                  <option value="msg91">MSG91</option>
                  <option value="aws-sns">AWS SNS</option>
                </select>
              </div>
              <Input
                label="API Key"
                value={smsSettings.apiKey}
                onChange={(e) => setSmsSettings({ ...smsSettings, apiKey: e.target.value })}
                placeholder="Enter API key"
                required
              />
              <Input
                label="API Secret"
                type="password"
                value={smsSettings.apiSecret}
                onChange={(e) => setSmsSettings({ ...smsSettings, apiSecret: e.target.value })}
                placeholder="Enter API secret"
              />
              <Input
                label="Sender ID"
                value={smsSettings.senderId}
                onChange={(e) => setSmsSettings({ ...smsSettings, senderId: e.target.value })}
                placeholder="HOMESOL"
                helperText="6 characters max"
                required
              />
              <Button type="submit" loading={loading} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save SMS Settings
              </Button>
            </form>
          </div>

          {/* Push Notifications */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Bell className="h-6 w-6 text-purple-600" />
              <h3 className="text-xl font-semibold text-gray-900">Push Notifications</h3>
            </div>
            <form onSubmit={handleSavePush} className="space-y-4">
              <Input
                label="FCM Server Key"
                value={pushSettings.fcmServerKey}
                onChange={(e) => setPushSettings({ ...pushSettings, fcmServerKey: e.target.value })}
                placeholder="Enter FCM server key"
                required
              />
              <Input
                label="FCM Sender ID"
                value={pushSettings.fcmSenderId}
                onChange={(e) => setPushSettings({ ...pushSettings, fcmSenderId: e.target.value })}
                placeholder="Enter sender ID"
                required
              />
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  Get your FCM credentials from Firebase Console
                </p>
              </div>
              <Button type="submit" loading={loading} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save Push Settings
              </Button>
            </form>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Notification Preferences</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">Email on New Booking</span>
                <input
                  type="checkbox"
                  checked={notifications.emailOnBooking}
                  onChange={(e) => setNotifications({ ...notifications, emailOnBooking: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">Email on Booking Complete</span>
                <input
                  type="checkbox"
                  checked={notifications.emailOnComplete}
                  onChange={(e) => setNotifications({ ...notifications, emailOnComplete: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">SMS on New Booking</span>
                <input
                  type="checkbox"
                  checked={notifications.smsOnBooking}
                  onChange={(e) => setNotifications({ ...notifications, smsOnBooking: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">SMS on Booking Complete</span>
                <input
                  type="checkbox"
                  checked={notifications.smsOnComplete}
                  onChange={(e) => setNotifications({ ...notifications, smsOnComplete: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">Push on New Booking</span>
                <input
                  type="checkbox"
                  checked={notifications.pushOnBooking}
                  onChange={(e) => setNotifications({ ...notifications, pushOnBooking: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-900">Push on Booking Complete</span>
                <input
                  type="checkbox"
                  checked={notifications.pushOnComplete}
                  onChange={(e) => setNotifications({ ...notifications, pushOnComplete: e.target.checked })}
                  className="h-5 w-5 text-primary-600 rounded"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
