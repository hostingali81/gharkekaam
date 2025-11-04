'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, ArrowLeft, MapPin, Plus, Edit2, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import MapPicker from '@/components/MapPicker';
import { toast } from '@/lib/toast';
import { api, citiesAPI } from '@/lib/api';

export default function AddressesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [formData, setFormData] = useState({
    label: '',
    address_line: '',
    city_id: '',
    lat: '',
    long: '',
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const [addressesRes, citiesRes] = await Promise.all([
        api.get(`/api/users/${userData.id}/addresses`),
        citiesAPI.getAll(),
      ]);
      setAddresses(addressesRes.data.items || []);
      setCities(citiesRes.data.items || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/api/users/${user.id}/addresses`, {
        ...formData,
        lat: parseFloat(formData.lat) || 0,
        long: parseFloat(formData.long) || 0,
      });
      toast.success('Address added successfully!');
      setShowAddModal(false);
      setFormData({ label: '', address_line: '', city_id: '', lat: '', long: '' });
      fetchData();
    } catch (error) {
      console.error('Error adding address:', error);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/api/users/${user.id}/addresses/${selectedAddress.id}`, {
        ...formData,
        lat: parseFloat(formData.lat) || 0,
        long: parseFloat(formData.long) || 0,
      });
      toast.success('Address updated successfully!');
      setShowEditModal(false);
      setSelectedAddress(null);
      fetchData();
    } catch (error) {
      console.error('Error updating address:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    
    try {
      await api.delete(`/api/users/${user.id}/addresses/${id}`);
      toast.success('Address deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const openEditModal = (address: any) => {
    setSelectedAddress(address);
    setFormData({
      label: address.label,
      address_line: address.address_line,
      city_id: address.city_id,
      lat: address.lat?.toString() || '',
      long: address.long?.toString() || '',
    });
    setShowEditModal(true);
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
            <Link href="/dashboard" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Addresses</h1>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Address
          </Button>
        </div>

        {/* Addresses List */}
        <div className="space-y-4">
          {addresses.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No saved addresses yet</p>
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Address
              </Button>
            </div>
          ) : (
            addresses.map((address) => (
              <div key={address.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-primary-100 p-3 rounded-full">
                      <MapPin className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{address.label}</h3>
                      <p className="text-gray-600 mb-2">{address.address_line}</p>
                      <p className="text-sm text-gray-500">{address.city_name}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditModal(address)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Address" size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Label"
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            placeholder="e.g., Home, Office"
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <select
              value={formData.city_id}
              onChange={(e) => setFormData({ ...formData, city_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>{city.name}</option>
              ))}
            </select>
          </div>
          
          {/* Map Picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pick Location on Map</label>
            <MapPicker
              onLocationSelect={(lat, lng, address) => {
                setFormData({
                  ...formData,
                  lat: lat.toString(),
                  long: lng.toString(),
                  address_line: address || formData.address_line,
                });
                toast.success('Location selected!');
              }}
              initialLat={parseFloat(formData.lat) || 28.6139}
              initialLng={parseFloat(formData.long) || 77.2090}
            />
          </div>

          <Input
            label="Address Details"
            value={formData.address_line}
            onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
            placeholder="Flat/House No, Building, Street"
            required
            helperText="Add specific details like flat number, floor, etc."
          />
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Add Address</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Address Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Address">
        <form onSubmit={handleEdit} className="space-y-4">
          <Input
            label="Label"
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <select
              value={formData.city_id}
              onChange={(e) => setFormData({ ...formData, city_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>{city.name}</option>
              ))}
            </select>
          </div>
          <Input
            label="Address"
            value={formData.address_line}
            onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
            required
          />
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Update Address</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
