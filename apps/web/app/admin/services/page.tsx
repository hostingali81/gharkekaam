'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, ArrowLeft, Search, Plus, Edit2, Trash2, Briefcase } from 'lucide-react';
import { api } from '@/lib/api';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';

export default function AdminServicesPage() {
  const router = useRouter();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [formData, setFormData] = useState({
    category: '',
    sub_service: '',
    base_price: '',
    travel_charge: '',
    min_radius_km: '5',
    max_radius_km: '20',
  });

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      router.push('/admin/login');
      return;
    }
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/api/services');
      setServices(response.data.items || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/services', formData);
      toast.success('Service added successfully!');
      setShowAddModal(false);
      setFormData({
        category: '',
        sub_service: '',
        base_price: '',
        travel_charge: '',
        min_radius_km: '5',
        max_radius_km: '20',
      });
      fetchServices();
    } catch (error) {
      console.error('Error adding service:', error);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/api/services/${selectedService.id}`, formData);
      toast.success('Service updated successfully!');
      setShowEditModal(false);
      setSelectedService(null);
      fetchServices();
    } catch (error) {
      console.error('Error updating service:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    
    try {
      await api.delete(`/api/services/${id}`);
      toast.success('Service deleted successfully!');
      fetchServices();
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const openEditModal = (service: any) => {
    setSelectedService(service);
    setFormData({
      category: service.category,
      sub_service: service.sub_service,
      base_price: service.base_price,
      travel_charge: service.travel_charge,
      min_radius_km: service.min_radius_km,
      max_radius_km: service.max_radius_km,
    });
    setShowEditModal(true);
  };

  const filteredServices = services.filter(service =>
    service.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.sub_service?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = [...new Set(services.map(s => s.category))];

  if (loading) {
    return <Loading fullScreen message="Loading services..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="text-xl font-bold text-gray-900">Manage Services</h1>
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
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Service
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Total Services</p>
            <p className="text-3xl font-bold text-gray-900">{services.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Categories</p>
            <p className="text-3xl font-bold text-blue-600">{categories.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <p className="text-sm text-gray-600">Search Results</p>
            <p className="text-3xl font-bold text-green-600">{filteredServices.length}</p>
          </div>
        </div>

        {/* Services Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sub Service</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Base Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Travel Charge</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coverage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No services found
                    </td>
                  </tr>
                ) : (
                  filteredServices.map((service) => (
                    <tr key={service.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{service.id}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {service.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="font-medium text-gray-900">{service.sub_service}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">₹{service.base_price}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">₹{service.travel_charge}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {service.min_radius_km}-{service.max_radius_km} km
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(service)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(service.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Service Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Service">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Plumbing"
            required
          />
          <Input
            label="Sub Service"
            value={formData.sub_service}
            onChange={(e) => setFormData({ ...formData, sub_service: e.target.value })}
            placeholder="e.g., Pipe Repair"
            required
          />
          <Input
            label="Base Price (₹)"
            type="number"
            value={formData.base_price}
            onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
            required
          />
          <Input
            label="Travel Charge (₹)"
            type="number"
            value={formData.travel_charge}
            onChange={(e) => setFormData({ ...formData, travel_charge: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Min Radius (km)"
              type="number"
              value={formData.min_radius_km}
              onChange={(e) => setFormData({ ...formData, min_radius_km: e.target.value })}
              required
            />
            <Input
              label="Max Radius (km)"
              type="number"
              value={formData.max_radius_km}
              onChange={(e) => setFormData({ ...formData, max_radius_km: e.target.value })}
              required
            />
          </div>
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Add Service</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Service Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Service">
        <form onSubmit={handleEdit} className="space-y-4">
          <Input
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
          />
          <Input
            label="Sub Service"
            value={formData.sub_service}
            onChange={(e) => setFormData({ ...formData, sub_service: e.target.value })}
            required
          />
          <Input
            label="Base Price (₹)"
            type="number"
            value={formData.base_price}
            onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
            required
          />
          <Input
            label="Travel Charge (₹)"
            type="number"
            value={formData.travel_charge}
            onChange={(e) => setFormData({ ...formData, travel_charge: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Min Radius (km)"
              type="number"
              value={formData.min_radius_km}
              onChange={(e) => setFormData({ ...formData, min_radius_km: e.target.value })}
              required
            />
            <Input
              label="Max Radius (km)"
              type="number"
              value={formData.max_radius_km}
              onChange={(e) => setFormData({ ...formData, max_radius_km: e.target.value })}
              required
            />
          </div>
          <div className="flex space-x-4">
            <Button type="submit" fullWidth>Update Service</Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
