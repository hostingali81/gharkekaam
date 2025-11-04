'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Search, Plus, Edit2, Trash2, MapPin, ToggleLeft, ToggleRight } from 'lucide-react';
import { api } from '@/lib/api';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';

export default function AdminCitiesPage() {
  const router = useRouter();
  const [cities, setCities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    state: '',
    country: 'India',
    is_active: true,
  });

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const response = await api.get('/api/cities');
      setCities(response.data.items || []);
    } catch (error) {
      console.error('Error fetching cities:', error);
      setCities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/cities', formData);
      toast.success('City added successfully!');
      setShowAddModal(false);
      setFormData({ name: '', state: '', country: 'India', is_active: true });
      fetchCities();
    } catch (error) {
      console.error('Error adding city:', error);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/api/cities/${selectedCity.id}`, formData);
      toast.success('City updated successfully!');
      setShowEditModal(false);
      setSelectedCity(null);
      fetchCities();
    } catch (error) {
      console.error('Error updating city:', error);
    }
  };

  const handleToggleActive = async (city: any) => {
    try {
      await api.post(`/api/admin/cities/${city.id}/toggle`);
      toast.success(`City ${city.is_active ? 'deactivated' : 'activated'} successfully!`);
      fetchCities();
    } catch (error) {
      console.error('Error toggling city:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this city?')) return;
    
    try {
      await api.delete(`/api/cities/${id}`);
      toast.success('City deleted successfully!');
      fetchCities();
    } catch (error) {
      console.error('Error deleting city:', error);
    }
  };

  const openEditModal = (city: any) => {
    setSelectedCity(city);
    setFormData({
      name: city.name,
      state: city.state || '',
      country: city.country || 'India',
      is_active: city.is_active,
    });
    setShowEditModal(true);
  };

  const filteredCities = cities.filter(city =>
    city.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    city.state?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <Loading fullScreen message="Loading cities..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="text-xl font-bold text-gray-900">Manage Cities</h1>
            </div>
            <Link href="/admin/dashboard" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Actions Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search cities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add City
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Total Cities</p>
            <p className="text-3xl font-bold text-gray-900">{cities.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Active Cities</p>
            <p className="text-3xl font-bold text-green-600">
              {cities.filter(c => c.is_active).length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Search Results</p>
            <p className="text-3xl font-bold text-blue-600">{filteredCities.length}</p>
          </div>
        </div>

        {/* Cities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCities.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No cities found
            </div>
          ) : (
            filteredCities.map((city) => (
              <div key={city.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary-100 p-2 rounded-full">
                      <MapPin className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{city.name}</h3>
                      <p className="text-sm text-gray-600">{city.state}, {city.country}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleActive(city)}
                    className={`p-2 rounded-lg ${
                      city.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {city.is_active ? (
                      <ToggleRight className="h-6 w-6" />
                    ) : (
                      <ToggleLeft className="h-6 w-6" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <span>ID: {city.id}</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    city.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {city.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="flex space-x-2">
                  <Button size="sm" variant="secondary" onClick={() => openEditModal(city)}>
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(city.id)}>
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add City Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New City">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="City Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Mumbai"
            required
          />
          <Input
            label="State"
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            placeholder="e.g., Maharashtra"
            required
          />
          <Input
            label="Country"
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            required
          />
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="h-4 w-4 text-primary-600 rounded"
            />
            <label className="text-sm text-gray-700">Active</label>
          </div>
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Add City</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit City Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit City">
        <form onSubmit={handleEdit} className="space-y-4">
          <Input
            label="City Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="State"
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            required
          />
          <Input
            label="Country"
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            required
          />
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="h-4 w-4 text-primary-600 rounded"
            />
            <label className="text-sm text-gray-700">Active</label>
          </div>
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Update City</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
