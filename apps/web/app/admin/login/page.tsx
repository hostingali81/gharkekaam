'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Mail, Lock, Shield } from 'lucide-react';
import { toast } from '@/lib/toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// Default admin credentials
const ADMIN_CREDENTIALS = {
  email: 'admin@homesolution.com',
  password: 'Admin@123',
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate
    if (!formData.email) {
      setErrors({ email: 'Email is required' });
      return;
    }
    if (!formData.password) {
      setErrors({ password: 'Password is required' });
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      if (
        formData.email === ADMIN_CREDENTIALS.email &&
        formData.password === ADMIN_CREDENTIALS.password
      ) {
        const adminData = {
          id: 1,
          email: formData.email,
          name: 'Admin User',
          role: 'admin',
        };

        localStorage.setItem('admin', JSON.stringify(adminData));
        localStorage.setItem('adminToken', 'admin-token-' + Date.now());

        toast.success('Login successful!', 'Welcome Admin');
        router.push('/admin/dashboard');
      } else {
        toast.error('Invalid credentials', 'Please check your email and password');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center space-x-2 mb-6">
            <div className="bg-white p-3 rounded-full">
              <Shield className="h-8 w-8 text-primary-600" />
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Admin Portal</h2>
          <p className="text-primary-100">Sign in to access the admin dashboard</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <Input
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
              icon={<Mail className="h-5 w-5 text-gray-400" />}
              placeholder="admin@homesolution.com"
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value });
                if (errors.password) setErrors({ ...errors, password: '' });
              }}
              icon={<Lock className="h-5 w-5 text-gray-400" />}
              placeholder="Enter your password"
              error={errors.password}
            />

            <Button type="submit" loading={loading} fullWidth>
              Sign in to Admin Panel
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-semibold text-blue-900 mb-2">Demo Credentials:</p>
            <div className="text-sm text-blue-800 space-y-1">
              <p><strong>Email:</strong> admin@homesolution.com</p>
              <p><strong>Password:</strong> Admin@123</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-primary-600 hover:text-primary-700">
              ← Back to Home
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-sm text-primary-100">
            🔒 Secure admin access only
          </p>
        </div>
      </div>
    </div>
  );
}
