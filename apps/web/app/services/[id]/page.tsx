'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Home, MapPin, Calendar, Clock, DollarSign, ArrowLeft } from 'lucide-react';
import { servicesAPI, bookingsAPI } from '@/lib/api';

export default function ServiceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    scheduled_date: '',
    scheduled_time: '',
    user_quote: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
    '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  useEffect(() => {
    if (params.id) {
      fetchService();
    }
  }, [params.id]);

  const fetchService = async () => {
    try {
      const response = await servicesAPI.getById(params.id as string);
      setService(response.data);
    } catch (error) {
      console.error('Error fetching service:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(user);
    setSubmitting(true);

    try {
      // Combine date and time
      const scheduledDateTime = formData.scheduled_date && formData.scheduled_time
        ? `${formData.scheduled_date}T${convertTo24Hour(formData.scheduled_time)}`
        : null;

      await bookingsAPI.create({
        user_id: userData.id,
        service_id: service.id,
        user_quote: parseFloat(formData.user_quote) || null,
        scheduled_at: scheduledDateTime,
      });

      alert('Booking created successfully! You will receive quotes from providers soon.');
      router.push('/dashboard');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const convertTo24Hour = (time12h: string) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') hours = '00';
    if (modifier === 'PM') hours = String(parseInt(hours, 10) + 12);
    return `${hours.padStart(2, '0')}:${minutes}:00`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Service not found</h2>
          <Link href="/services" className="text-primary-600 hover:text-primary-700">
            Back to Services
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
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/services" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Service Details */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <span className="inline-block bg-primary-100 text-primary-800 text-sm px-3 py-1 rounded-full mb-4">
              {service.category}
            </span>
            <h1 className="text-3xl font-bold text-gray-900 mb-6">{service.sub_service}</h1>

            <div className="space-y-4">
              <div className="flex items-start">
                <DollarSign className="h-6 w-6 text-primary-600 mr-3 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Pricing</h3>
                  <p className="text-gray-600">Base Price: ₹{service.base_price}</p>
                  <p className="text-gray-600">Travel Charge: ₹{service.travel_charge}</p>
                </div>
              </div>

              <div className="flex items-start">
                <MapPin className="h-6 w-6 text-primary-600 mr-3 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Service Area</h3>
                  <p className="text-gray-600">Coverage: {service.min_radius_km} - {service.max_radius_km} km radius</p>
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="font-semibold text-gray-900 mb-2">What's Included</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Professional service by verified providers</li>
                  <li>Quality guarantee</li>
                  <li>Customer support</li>
                  <li>Secure payment</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Book This Service</h2>
            
            <form onSubmit={handleBooking} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="inline h-4 w-4 mr-2" />
                  Select Date
                </label>
                <input
                  type="date"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="inline h-4 w-4 mr-2" />
                  Select Time Slot
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setFormData({ ...formData, scheduled_time: slot })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        formData.scheduled_time === slot
                          ? 'border-primary-600 bg-primary-50 text-primary-700 font-semibold'
                          : 'border-gray-300 hover:border-primary-300 hover:bg-gray-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {formData.scheduled_time && (
                  <p className="text-sm text-green-600 mt-2">
                    ✓ Selected: {formData.scheduled_time}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="inline h-4 w-4 mr-2" />
                  Your Budget (Optional)
                </label>
                <input
                  type="number"
                  placeholder="Enter your budget"
                  value={formData.user_quote}
                  onChange={(e) => setFormData({ ...formData, user_quote: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">Providers will send you quotes based on your requirements</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Estimated Total</h3>
                <p className="text-2xl font-bold text-primary-600">
                  ₹{(parseFloat(service.base_price) + parseFloat(service.travel_charge)).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-1">Final price may vary based on provider quote</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50"
              >
                {submitting ? 'Creating Booking...' : 'Book Now'}
              </button>

              <p className="text-xs text-gray-500 text-center">
                By booking, you agree to our Terms of Service and Privacy Policy
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
