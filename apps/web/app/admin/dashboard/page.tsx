'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Home, Users, Briefcase, Package, DollarSign, TrendingUp, 
  Settings, LogOut, Shield, CheckCircle, Clock, XCircle 
} from 'lucide-react';
import { api } from '@/lib/api';
import Loading from '@/components/ui/Loading';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
    setAdmin(JSON.parse(adminData));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set default stats if API fails
      setStats({
        users: 0,
        providers: 0,
        bookings: {},
        revenue: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    localStorage.removeItem('adminToken');
    router.push('/admin/login');
  };

  if (loading) {
    return <Loading fullScreen message="Loading admin dashboard..." />;
  }

  const totalBookings = stats?.bookings 
    ? Object.values(stats.bookings).reduce((sum: number, val: any) => sum + val, 0) 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-xs text-gray-500">Home Solution</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, <strong>{admin?.name}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center text-gray-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="h-5 w-5 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Overview</h2>
          <p className="text-gray-600 mt-1">Monitor your platform's performance</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.users || 0}</p>
                <p className="text-xs text-green-600 mt-1">↑ Active customers</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Total Providers */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Providers</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.providers || 0}</p>
                <p className="text-xs text-green-600 mt-1">↑ Service professionals</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Briefcase className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Total Bookings */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900">{totalBookings}</p>
                <p className="text-xs text-blue-600 mt-1">All time bookings</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Package className="h-8 w-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats?.revenue?.toFixed(2) || 0}</p>
                <p className="text-xs text-green-600 mt-1">↑ From completed bookings</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Booking Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Booking Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-yellow-600 mr-3" />
                  <span className="font-medium text-gray-900">Pending</span>
                </div>
                <span className="text-xl font-bold text-yellow-600">
                  {stats?.bookings?.pending || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center">
                  <TrendingUp className="h-5 w-5 text-orange-600 mr-3" />
                  <span className="font-medium text-gray-900">Quoted</span>
                </div>
                <span className="text-xl font-bold text-orange-600">
                  {stats?.bookings?.quoted || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                  <span className="font-medium text-gray-900">Confirmed</span>
                </div>
                <span className="text-xl font-bold text-purple-600">
                  {stats?.bookings?.confirmed || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <Package className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="font-medium text-gray-900">In Progress</span>
                </div>
                <span className="text-xl font-bold text-blue-600">
                  {stats?.bookings?.in_progress || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                  <span className="font-medium text-gray-900">Completed</span>
                </div>
                <span className="text-xl font-bold text-green-600">
                  {stats?.bookings?.completed || 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <XCircle className="h-5 w-5 text-red-600 mr-3" />
                  <span className="font-medium text-gray-900">Cancelled</span>
                </div>
                <span className="text-xl font-bold text-red-600">
                  {stats?.bookings?.cancelled || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link
                href="/admin/users"
                className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-center transition-colors"
              >
                <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">Manage Users</p>
              </Link>

              <Link
                href="/admin/providers"
                className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors"
              >
                <Briefcase className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">Manage Providers</p>
              </Link>

              <Link
                href="/admin/bookings"
                className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg text-center transition-colors"
              >
                <Package className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">View Bookings</p>
              </Link>

              <Link
                href="/admin/services"
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors"
              >
                <Briefcase className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">Manage Services</p>
              </Link>

              <Link
                href="/admin/cities"
                className="p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-center transition-colors"
              >
                <Home className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">Manage Cities</p>
              </Link>

              <Link
                href="/admin/settings"
                className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-center transition-colors"
              >
                <Settings className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="font-semibold text-gray-900">Settings</p>
              </Link>
            </div>

            {/* Platform Links */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-3">Platform Links</h4>
              <div className="space-y-2">
                <Link href="/" className="block text-primary-600 hover:text-primary-700">
                  → View User Website
                </Link>
                <Link href="/services" className="block text-primary-600 hover:text-primary-700">
                  → Browse Services
                </Link>
                <Link href="/provider/dashboard" className="block text-primary-600 hover:text-primary-700">
                  → Provider Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Platform Version</p>
              <p className="text-lg font-semibold text-gray-900">v1.0.0</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Last Updated</p>
              <p className="text-lg font-semibold text-gray-900">{new Date().toLocaleDateString()}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg font-semibold text-green-600">● Online</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
