'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Package, Star, TrendingUp, LogOut, Clock, CheckCircle, DollarSign, MapPin, PlayCircle, Wrench, FileText } from 'lucide-react';
import { bookingsAPI } from '@/lib/api';
import { toast } from '@/lib/toast';
import Button from '@/components/ui/Button';

export default function ProviderDashboardPage() {
  const router = useRouter();
  const [provider, setProvider] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    const providerData = localStorage.getItem('provider');
    if (!providerData) {
      router.push('/provider/login');
      return;
    }
    setProvider(JSON.parse(providerData));
    fetchDashboardData(JSON.parse(providerData));
  }, []);

  const fetchDashboardData = async (providerData: any) => {
    try {
      const response = await bookingsAPI.getAll(undefined, providerData.id);
      const bookingsData = response.data.items || [];
      setBookings(bookingsData);

      // Calculate stats
      const completed = bookingsData.filter((b: any) => b.status === 'completed');
      const pending = bookingsData.filter((b: any) => b.status === 'pending' || b.status === 'quoted');
      const revenue = completed.reduce((sum: number, b: any) => sum + (parseFloat(b.total_amount) || 0), 0);

      setStats({
        total: bookingsData.length,
        pending: pending.length,
        completed: completed.length,
        revenue,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: number, newStatus: string) => {
    setUpdatingStatus(`${bookingId}-${newStatus}`);
    try {
      await bookingsAPI.updateStatus(bookingId.toString(), newStatus);
      toast.success(`Status updated to: ${newStatus.replace('_', ' ')}`);
      // Refresh bookings
      if (provider) {
        fetchDashboardData(provider);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusButtons = (booking: any) => {
    const buttons = [];
    
    switch (booking.status) {
      case 'confirmed':
        buttons.push({
          label: 'Reached',
          status: 'reached',
          icon: MapPin,
          color: 'bg-blue-600 hover:bg-blue-700',
        });
        break;
      case 'reached':
        buttons.push({
          label: 'Start Work',
          status: 'in_progress',
          icon: PlayCircle,
          color: 'bg-purple-600 hover:bg-purple-700',
        });
        break;
      case 'in_progress':
        buttons.push({
          label: 'Send Estimate',
          status: 'estimated',
          icon: FileText,
          color: 'bg-orange-600 hover:bg-orange-700',
        });
        break;
      case 'estimated':
        buttons.push({
          label: 'Complete Work',
          status: 'completed',
          icon: CheckCircle,
          color: 'bg-green-600 hover:bg-green-700',
        });
        break;
    }
    
    return buttons;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('provider');
    router.push('/');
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
      case 'quoted':
        return 'bg-orange-100 text-orange-800';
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
              <span className="text-gray-700">Provider: {provider?.name}</span>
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Provider Dashboard</h1>
          <div className="flex items-center space-x-2">
            <Star className="h-5 w-5 text-yellow-400 fill-current" />
            <span className="font-semibold">{provider?.rating_avg || 0}</span>
            <span className="text-gray-600">({provider?.rating_count || 0} reviews)</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Package className="h-12 w-12 text-primary-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-12 w-12 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats.revenue.toFixed(2)}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-blue-600" />
            </div>
          </div>
        </div>

        {/* KYC Status */}
        {provider?.kyc_status !== 'verified' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <p className="text-yellow-800">
              <strong>KYC Status: {provider?.kyc_status}</strong>
              {provider?.kyc_status === 'pending' && ' - Your KYC verification is pending. You can still receive bookings.'}
              {provider?.kyc_status === 'rejected' && ' - Your KYC was rejected. Please contact support.'}
            </p>
          </div>
        )}

        {/* Bookings List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Bookings</h2>
          
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No bookings yet</p>
              <p className="text-sm text-gray-500 mt-2">Bookings will appear here when customers request your services</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {booking.category} - {booking.sub_service}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Booking ID: #{booking.id}</p>
                        <p>Customer: {booking.user_name}</p>
                        {booking.scheduled_at && (
                          <p>Scheduled: {new Date(booking.scheduled_at).toLocaleString()}</p>
                        )}
                        {booking.user_quote && <p>Customer Budget: ₹{booking.user_quote}</p>}
                        {booking.provider_quote && <p>Your Quote: ₹{booking.provider_quote}</p>}
                        {booking.agreed_amount && <p>Agreed Amount: ₹{booking.agreed_amount}</p>}
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                      {/* Status Update Buttons */}
                      {getStatusButtons(booking).map((btn) => {
                        const Icon = btn.icon;
                        const isUpdating = updatingStatus === `${booking.id}-${btn.status}`;
                        return (
                          <button
                            key={btn.status}
                            onClick={() => updateBookingStatus(booking.id, btn.status)}
                            disabled={isUpdating}
                            className={`${btn.color} text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center space-x-2 disabled:opacity-50`}
                          >
                            {isUpdating ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Updating...</span>
                              </>
                            ) : (
                              <>
                                <Icon className="h-4 w-4" />
                                <span>{btn.label}</span>
                              </>
                            )}
                          </button>
                        );
                      })}
                      
                      {/* Send Quote for pending */}
                      {booking.status === 'pending' && (
                        <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm font-semibold">
                          Send Quote
                        </button>
                      )}
                      
                      <Link
                        href={`/provider/bookings/${booking.id}`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-semibold text-center"
                      >
                        View Details
                      </Link>
                    </div>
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
