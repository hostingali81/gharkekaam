'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, ArrowLeft, User, Phone, Mail, MapPin, Briefcase, Star, Save } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from '@/lib/toast';
import { api } from '@/lib/api';

export default function ProviderProfilePage() {
  const router = useRouter();
  const [provider, setProvider] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    bio: '',
    experience_years: '',
  });

  useEffect(() => {
    const providerData = localStorage.getItem('provider');
    if (!providerData) {
      router.push('/provider/login');
      return;
    }
    const parsed = JSON.parse(providerData);
    setProvider(parsed);
    setFormData({
      name: parsed.name || '',
      phone: parsed.phone || '',
      email: parsed.email || '',
      bio: parsed.bio || '',
      experience_years: parsed.experience_years || '',
    });
    setLoading(false);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await api.put(`/api/providers/${provider.id}`, formData);
      const updatedProvider = { ...provider, ...formData };
      localStorage.setItem('provider', JSON.stringify(updatedProvider));
      setProvider(updatedProvider);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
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
            <Link href="/provider/dashboard" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="bg-primary-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-12 w-12 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">{provider?.name}</h2>
              <p className="text-gray-600">{provider?.phone}</p>
              
              <div className="mt-4 flex items-center justify-center space-x-2">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="font-semibold">{provider?.rating_avg || 0}</span>
                <span className="text-gray-600">({provider?.rating_count || 0} reviews)</span>
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="text-sm text-gray-600 space-y-2">
                  <div className="flex items-center justify-between">
                    <span>KYC Status:</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      provider?.kyc_status === 'verified' 
                        ? 'bg-green-100 text-green-800'
                        : provider?.kyc_status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {provider?.kyc_status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Member Since:</span>
                    <span className="font-medium">
                      {new Date(provider?.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Edit Profile</h3>
            
            <form onSubmit={handleSave} className="space-y-6">
              <Input
                label="Full Name"
                icon={<User className="h-5 w-5 text-gray-400" />}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Input
                label="Phone Number"
                icon={<Phone className="h-5 w-5 text-gray-400" />}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                disabled
              />

              <Input
                label="Email Address"
                type="email"
                icon={<Mail className="h-5 w-5 text-gray-400" />}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                helperText="Optional"
              />

              <Input
                label="Years of Experience"
                type="number"
                icon={<Briefcase className="h-5 w-5 text-gray-400" />}
                value={formData.experience_years}
                onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                helperText="How many years have you been providing services?"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Tell customers about yourself and your expertise..."
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {provider?.skills?.map((skill: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Service Area</h4>
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-5 w-5 mr-2" />
                  <span>{provider?.city_name}</span>
                  <span className="mx-2">•</span>
                  <span>{provider?.radius_km} km radius</span>
                </div>
              </div>

              <Button type="submit" loading={saving} fullWidth>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
