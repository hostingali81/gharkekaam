'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, ArrowLeft, Gift, Star, TrendingUp, Award } from 'lucide-react';
import { api } from '@/lib/api';

export default function RewardsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [points, setPoints] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const [pointsRes, transactionsRes] = await Promise.all([
        api.get(`/api/users/${userData.id}/rewards`),
        api.get(`/api/users/${userData.id}/rewards/transactions`),
      ]);
      
      setPoints(pointsRes.data.points || 0);
      setTransactions(transactionsRes.data.items || []);
    } catch (error) {
      console.error('Error fetching rewards:', error);
    } finally {
      setLoading(false);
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
            <Link href="/dashboard" className="text-primary-600 hover:text-primary-700">
              <ArrowLeft className="h-5 w-5 inline mr-1" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Rewards & Points</h1>

        {/* Points Card */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg shadow-lg p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 mb-2">Your Reward Points</p>
              <p className="text-6xl font-bold">{points}</p>
              <p className="text-yellow-100 mt-2">≈ ₹{(points / 10).toFixed(2)} value</p>
            </div>
            <Gift className="h-20 w-20 text-yellow-200" />
          </div>
        </div>

        {/* How it Works */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">How Rewards Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Earn Points</h3>
              <p className="text-sm text-gray-600">
                Get 10 points for every ₹100 spent on services
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Accumulate</h3>
              <p className="text-sm text-gray-600">
                Points never expire - keep earning and saving
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Redeem</h3>
              <p className="text-sm text-gray-600">
                Use points for discounts on future bookings
              </p>
            </div>
          </div>
        </div>

        {/* Redeem Options */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Redeem Your Points</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-900">₹50 Discount</h3>
                <span className="text-primary-600 font-bold">500 pts</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">Get ₹50 off on your next booking</p>
              <button 
                disabled={points < 500}
                className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-900">₹100 Discount</h3>
                <span className="text-primary-600 font-bold">1000 pts</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">Get ₹100 off on your next booking</p>
              <button 
                disabled={points < 1000}
                className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-900">₹250 Discount</h3>
                <span className="text-primary-600 font-bold">2500 pts</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">Get ₹250 off on your next booking</p>
              <button 
                disabled={points < 2500}
                className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-gray-900">₹500 Discount</h3>
                <span className="text-primary-600 font-bold">5000 pts</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">Get ₹500 off on your next booking</p>
              <button 
                disabled={points < 5000}
                className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Redeem
              </button>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Points History</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {transactions.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No transactions yet
              </div>
            ) : (
              transactions.map((transaction) => (
                <div key={transaction.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}{transaction.points} pts
                      </p>
                      <p className="text-sm text-gray-600">
                        Balance: {transaction.balance_after} pts
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Rewards Program Benefits</h3>
          <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
            <li>Earn 10 points for every ₹100 spent</li>
            <li>Bonus points on first booking and referrals</li>
            <li>Points never expire</li>
            <li>Redeem anytime for instant discounts</li>
            <li>Exclusive offers for loyal customers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
