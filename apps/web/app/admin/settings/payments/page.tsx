'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, CreditCard, DollarSign, Save, CheckCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';

export default function PaymentSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [activeGateway, setActiveGateway] = useState('razorpay');
  
  const [razorpaySettings, setRazorpaySettings] = useState({
    keyId: '',
    keySecret: '',
    webhookSecret: '',
    enabled: true,
  });

  const [stripeSettings, setStripeSettings] = useState({
    publishableKey: '',
    secretKey: '',
    webhookSecret: '',
    enabled: false,
  });

  const [paymentSettings, setPaymentSettings] = useState({
    currency: 'INR',
    minAmount: '100',
    maxAmount: '100000',
    processingFee: '2',
    gstRate: '18',
  });

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
  }, []);

  const handleSaveRazorpay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Razorpay settings saved successfully!');
      setLoading(false);
    }, 1000);
  };

  const handleSaveStripe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Stripe settings saved successfully!');
      setLoading(false);
    }, 1000);
  };

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Payment settings saved successfully!');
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
              <h1 className="text-xl font-bold text-gray-900">Payment Gateway Settings</h1>
            </div>
            <Link href="/admin/settings" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Settings
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Gateway Selection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Active Payment Gateway</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setActiveGateway('razorpay')}
              className={`p-6 border-2 rounded-lg transition-all ${
                activeGateway === 'razorpay'
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-lg font-semibold text-gray-900">Razorpay</h4>
                {activeGateway === 'razorpay' && (
                  <CheckCircle className="h-6 w-6 text-primary-600" />
                )}
              </div>
              <p className="text-sm text-gray-600">Popular in India, supports UPI, Cards, Wallets</p>
            </button>

            <button
              onClick={() => setActiveGateway('stripe')}
              className={`p-6 border-2 rounded-lg transition-all ${
                activeGateway === 'stripe'
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-lg font-semibold text-gray-900">Stripe</h4>
                {activeGateway === 'stripe' && (
                  <CheckCircle className="h-6 w-6 text-primary-600" />
                )}
              </div>
              <p className="text-sm text-gray-600">Global payments, supports 135+ currencies</p>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Razorpay Settings */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-6">
              <CreditCard className="h-6 w-6 text-blue-600" />
              <h3 className="text-xl font-semibold text-gray-900">Razorpay Configuration</h3>
            </div>
            <form onSubmit={handleSaveRazorpay} className="space-y-4">
              <Input
                label="Key ID"
                value={razorpaySettings.keyId}
                onChange={(e) => setRazorpaySettings({ ...razorpaySettings, keyId: e.target.value })}
                placeholder="rzp_test_xxxxx"
                required
              />
              <Input
                label="Key Secret"
                type="password"
                value={razorpaySettings.keySecret}
                onChange={(e) => setRazorpaySettings({ ...razorpaySettings, keySecret: e.target.value })}
                placeholder="Enter key secret"
                required
              />
              <Input
                label="Webhook Secret"
                type="password"
                value={razorpaySettings.webhookSecret}
                onChange={(e) => setRazorpaySettings({ ...razorpaySettings, webhookSecret: e.target.value })}
                placeholder="Enter webhook secret"
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={razorpaySettings.enabled}
                  onChange={(e) => setRazorpaySettings({ ...razorpaySettings, enabled: e.target.checked })}
                  className="h-4 w-4 text-primary-600 rounded"
                />
                <label className="text-sm text-gray-700">Enable Razorpay</label>
              </div>
              <Button type="submit" loading={loading} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save Razorpay Settings
              </Button>
            </form>
          </div>

          {/* Stripe Settings */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-6">
              <CreditCard className="h-6 w-6 text-purple-600" />
              <h3 className="text-xl font-semibold text-gray-900">Stripe Configuration</h3>
            </div>
            <form onSubmit={handleSaveStripe} className="space-y-4">
              <Input
                label="Publishable Key"
                value={stripeSettings.publishableKey}
                onChange={(e) => setStripeSettings({ ...stripeSettings, publishableKey: e.target.value })}
                placeholder="pk_test_xxxxx"
                required
              />
              <Input
                label="Secret Key"
                type="password"
                value={stripeSettings.secretKey}
                onChange={(e) => setStripeSettings({ ...stripeSettings, secretKey: e.target.value })}
                placeholder="sk_test_xxxxx"
                required
              />
              <Input
                label="Webhook Secret"
                type="password"
                value={stripeSettings.webhookSecret}
                onChange={(e) => setStripeSettings({ ...stripeSettings, webhookSecret: e.target.value })}
                placeholder="whsec_xxxxx"
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={stripeSettings.enabled}
                  onChange={(e) => setStripeSettings({ ...stripeSettings, enabled: e.target.checked })}
                  className="h-4 w-4 text-primary-600 rounded"
                />
                <label className="text-sm text-gray-700">Enable Stripe</label>
              </div>
              <Button type="submit" loading={loading} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save Stripe Settings
              </Button>
            </form>
          </div>

          {/* General Payment Settings */}
          <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <DollarSign className="h-6 w-6 text-green-600" />
              <h3 className="text-xl font-semibold text-gray-900">General Payment Settings</h3>
            </div>
            <form onSubmit={handleSavePaymentSettings} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={paymentSettings.currency}
                  onChange={(e) => setPaymentSettings({ ...paymentSettings, currency: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
              <Input
                label="Minimum Payment Amount"
                type="number"
                value={paymentSettings.minAmount}
                onChange={(e) => setPaymentSettings({ ...paymentSettings, minAmount: e.target.value })}
                required
              />
              <Input
                label="Maximum Payment Amount"
                type="number"
                value={paymentSettings.maxAmount}
                onChange={(e) => setPaymentSettings({ ...paymentSettings, maxAmount: e.target.value })}
                required
              />
              <Input
                label="Processing Fee (%)"
                type="number"
                value={paymentSettings.processingFee}
                onChange={(e) => setPaymentSettings({ ...paymentSettings, processingFee: e.target.value })}
                helperText="Gateway processing fee"
                required
              />
              <Input
                label="GST Rate (%)"
                type="number"
                value={paymentSettings.gstRate}
                onChange={(e) => setPaymentSettings({ ...paymentSettings, gstRate: e.target.value })}
                required
              />
              <div className="md:col-span-2">
                <Button type="submit" loading={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Payment Settings
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-semibold text-blue-900 mb-2">Important Notes:</h4>
          <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
            <li>Use test keys for development and live keys for production</li>
            <li>Keep your secret keys secure and never expose them in frontend code</li>
            <li>Configure webhooks in your payment gateway dashboard</li>
            <li>Test payments thoroughly before going live</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
