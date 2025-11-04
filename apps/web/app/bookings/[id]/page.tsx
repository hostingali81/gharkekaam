'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Home, ArrowLeft, Package, User, Phone, MapPin, Calendar, Clock, DollarSign, Star, MessageCircle, CheckCircle, PlayCircle, FileText, XCircle, MessageSquare } from 'lucide-react';
import { bookingsAPI } from '@/lib/api';

export default function BookingDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    
    if (params.id) {
      fetchBooking();
    }
  }, [params.id]);

  const fetchBooking = async () => {
    try {
      const response = await bookingsAPI.getById(params.id as string);
      setBooking(response.data);
    } catch (error) {
      console.error('Error fetching booking:', error);
    } finally {
      setLoading(false);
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
      case 'quoted':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-yellow-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking not found</h2>
          <Link href="/dashboard" className="text-primary-600 hover:text-primary-700">
            Back to Dashboard
          </Link>
        </div>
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
            <Link href="/dashboard" className="text-gray-700 hover:text-primary-600">
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/dashboard" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>

        {/* Booking Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {booking.category} - {booking.sub_service}
              </h1>
              <p className="text-gray-600">Booking ID: #{booking.id}</p>
            </div>
            <div className="flex items-center space-x-3">
              {getStatusIcon(booking.status)}
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(booking.status)}`}>
                {booking.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="border-t pt-6 mt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Status Timeline</h3>
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              
              <div className="space-y-6">
                {/* Created */}
                <div className="relative flex items-start">
                  <div className="absolute left-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <Package className="h-4 w-4 text-white" />
                  </div>
                  <div className="ml-12">
                    <p className="font-semibold text-gray-900">Booking Created</p>
                    <p className="text-sm text-gray-600">{new Date(booking.created_at).toLocaleString()}</p>
                  </div>
                </div>

                {/* Quoted */}
                {booking.status !== 'pending' && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <FileText className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Quote Received</p>
                      <p className="text-sm text-gray-600">Provider sent a quote</p>
                    </div>
                  </div>
                )}

                {/* Confirmed */}
                {['confirmed', 'reached', 'in_progress', 'estimated', 'completed'].includes(booking.status) && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Booking Confirmed</p>
                      <p className="text-sm text-gray-600">Provider accepted the booking</p>
                    </div>
                  </div>
                )}

                {/* Reached */}
                {['reached', 'in_progress', 'estimated', 'completed'].includes(booking.status) && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Provider Reached</p>
                      <p className="text-sm text-gray-600">Provider arrived at your location</p>
                    </div>
                  </div>
                )}

                {/* In Progress */}
                {['in_progress', 'estimated', 'completed'].includes(booking.status) && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                      <PlayCircle className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Work Started</p>
                      <p className="text-sm text-gray-600">Provider started working on your service</p>
                    </div>
                  </div>
                )}

                {/* Estimated */}
                {['estimated', 'completed'].includes(booking.status) && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                      <DollarSign className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Estimate Sent</p>
                      <p className="text-sm text-gray-600">Provider sent work estimate</p>
                    </div>
                  </div>
                )}

                {/* Completed */}
                {booking.status === 'completed' && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Work Completed</p>
                      <p className="text-sm text-gray-600">{booking.completed_at ? new Date(booking.completed_at).toLocaleString() : 'Just now'}</p>
                    </div>
                  </div>
                )}

                {/* Cancelled */}
                {booking.status === 'cancelled' && (
                  <div className="relative flex items-start">
                    <div className="absolute left-0 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <XCircle className="h-4 w-4 text-white" />
                    </div>
                    <div className="ml-12">
                      <p className="font-semibold text-gray-900">Booking Cancelled</p>
                      <p className="text-sm text-gray-600">This booking was cancelled</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Old Timeline (keep for reference) */}
          <div className="border-t pt-4 mt-4 hidden">
            <h3 className="font-semibold text-gray-900 mb-3">Booking Timeline</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                Created: {new Date(booking.created_at).toLocaleString()}
              </div>
              {booking.quoted_at && (
                <div className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  Quote Received: {new Date(booking.quoted_at).toLocaleString()}
                </div>
              )}
              {booking.confirmed_at && (
                <div className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                  Confirmed: {new Date(booking.confirmed_at).toLocaleString()}
                </div>
              )}
              {booking.started_at && (
                <div className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  Started: {new Date(booking.started_at).toLocaleString()}
                </div>
              )}
              {booking.completed_at && (
                <div className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Completed: {new Date(booking.completed_at).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Service Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Service Details</h2>
            <div className="space-y-3">
              {booking.scheduled_at && (
                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Scheduled Date</p>
                    <p className="font-semibold">{new Date(booking.scheduled_at).toLocaleString()}</p>
                  </div>
                </div>
              )}

              {booking.address_line && (
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Service Location</p>
                    <p className="font-semibold">{booking.address_line}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start">
                <DollarSign className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                <div className="w-full">
                  <p className="text-sm text-gray-600">Pricing</p>
                  {booking.user_quote && (
                    <p className="text-sm">Your Budget: ₹{booking.user_quote}</p>
                  )}
                  {booking.provider_quote && (
                    <p className="text-sm">Provider Quote: ₹{booking.provider_quote}</p>
                  )}
                  {booking.agreed_amount && (
                    <p className="font-semibold text-lg text-primary-600">Agreed: ₹{booking.agreed_amount}</p>
                  )}
                  {booking.total_amount && (
                    <p className="font-semibold text-lg text-green-600">Total Paid: ₹{booking.total_amount}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Provider Details */}
          {booking.provider_name && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Provider Details</h2>
              <div className="space-y-3">
                <div className="flex items-start">
                  <User className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Provider Name</p>
                    <p className="font-semibold">{booking.provider_name}</p>
                  </div>
                </div>

                {booking.provider_phone && (
                  <div className="flex items-start">
                    <Phone className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Contact</p>
                      <p className="font-semibold">{booking.provider_phone}</p>
                    </div>
                  </div>
                )}

                {booking.status === 'confirmed' || booking.status === 'in_progress' && (
                  <button className="w-full mt-4 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Chat with Provider
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {booking.status === 'quoted' && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Actions Required</h2>
            <p className="text-gray-600 mb-4">
              Provider has sent you a quote of ₹{booking.provider_quote}. Would you like to accept?
            </p>
            <div className="flex space-x-4">
              <button className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold">
                Accept Quote
              </button>
              <button className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 font-semibold">
                Decline
              </button>
            </div>
          </div>
        )}

        {booking.status === 'completed' && !booking.rated && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Rate Your Experience</h2>
            <p className="text-gray-600 mb-4">How was your experience with this service?</p>
            <Link
              href={`/bookings/${booking.id}/rate`}
              className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold"
            >
              Leave a Rating
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
