'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Package, Wallet, Gift, LogOut, Clock, CheckCircle, XCircle, Briefcase, User, Calendar, Star } from 'lucide-react';
import { bookingsAPI, walletAPI, rewardsAPI } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchDashboardData(JSON.parse(userData));
  }, []);

  const fetchDashboardData = async (userData: any) => {
    try {
      const [bookingsRes, walletRes, rewardsRes] = await Promise.all([
        bookingsAPI.getAll(userData.id),
        walletAPI.getBalance(userData.id),
        rewardsAPI.getPoints(userData.id),
      ]);

      setBookings(bookingsRes.data.items || []);
      setWalletBalance(walletRes.data.balance || 0);
      setRewardPoints(rewardsRes.data.points || 0);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Home className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">Home Solution</span>
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center text-gray-700 hover:text-primary-600"
              >
                <LogOut className="h-5 w-5 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900">{bookings.length}</p>
              </div>
              <Package className="h-12 w-12 text-primary-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Wallet Balance</p>
                <p className="text-3xl font-bold text-gray-900">₹{walletBalance}</p>
              </div>
              <Wallet className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Reward Points</p>
                <p className="text-3xl font-bold text-gray-900">{rewardPoints}</p>
              </div>
              <Gift className="h-12 w-12 text-yellow-600" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/services" className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-center transition-colors">
              <Briefcase className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">Book Service</p>
            </Link>
            <Link href="/profile" className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors">
              <User className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">My Profile</p>
            </Link>
            <Link href="/bookings" className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors">
              <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">My Bookings</p>
            </Link>
            <Link href="/addresses" className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg text-center transition-colors">
              <Home className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">My Addresses</p>
            </Link>
            <Link href="/wallet" className="p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-center transition-colors">
              <Wallet className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">My Wallet</p>
            </Link>
            <Link href="/rewards" className="p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg text-center transition-colors">
              <Star className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">Rewards</p>
            </Link>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Bookings</h2>
          
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No bookings yet</p>
              <Link
                href="/services"
                className="inline-block bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
              >
                Book Your First Service
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {getStatusIcon(booking.status)}
                        <h3 className="font-semibold text-gray-900">
                          {booking.category} - {booking.sub_service}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Booking ID: #{booking.id}</p>
                        {booking.provider_name && <p>Provider: {booking.provider_name}</p>}
                        {booking.scheduled_at && (
                          <p>Scheduled: {new Date(booking.scheduled_at).toLocaleString()}</p>
                        )}
                        {booking.total_amount && <p>Amount: ₹{booking.total_amount}</p>}
                      </div>
                    </div>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-semibold">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
