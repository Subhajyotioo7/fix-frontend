import { useState, useEffect, useCallback } from 'react';
import { authService, walletService } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [gameId, setGameId] = useState('');

  // Fetch profile & balance
  const fetchProfile = useCallback(async () => {
    try {
      const [profileData, balanceData] = await Promise.all([
        authService.getProfile(),
        walletService.getBalance().catch(() => ({ balance: 0 }))
      ]);
      setProfile(profileData);
      setBalance(balanceData.balance || 0);
      setGameId(profileData.game_id || '');
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      if (error.message?.includes('401')) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-10 flex items-center gap-6">
          <div className="bg-white/20 p-5 rounded-full">
            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{profile.username}</h1>
            <p className="text-purple-100">{profile.email}</p>
            <div className="flex gap-3 mt-2">
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                Player ID: {profile.player_uuid?.slice(0, 8)}...
              </span>
              {profile.game_id_verified && (
                <span className="bg-green-500 px-3 py-1 rounded-full text-sm font-semibold">
                  ✔ Verified
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Wallet */}
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
            <p className="text-purple-100">Wallet Balance</p>
            <h2 className="text-4xl font-extrabold mt-1">₹{balance.toFixed(2)}</h2>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => navigate('/wallet/transactions')}
                className="flex-1 bg-white text-purple-600 py-3 rounded-lg font-semibold"
              >
                View Transactions
              </button>

              {/* ✅ Withdraw restored */}
              <button
                onClick={() => navigate('/withdraw')}
                disabled={profile.kyc_status !== 'approved'}
                className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                  profile.kyc_status === 'approved'
                    ? 'bg-white/10 hover:bg-white/20 text-white'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                }`}
              >
                Withdraw
              </button>
            </div>

            {profile.kyc_status !== 'approved' && (
              <p className="text-yellow-200 text-sm mt-2">
                Complete KYC to enable withdrawal
              </p>
            )}
          </div>

          {/* Game ID */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Game ID</h3>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-purple-600 font-semibold"
                >
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <>
                <input
                  value={gameId}
                  onChange={(e) => setGameId(e.target.value)}
                  className="w-full border px-4 py-2 rounded-lg"
                />
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => setEditing(false)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setGameId(profile.game_id || '');
                      setEditing(false);
                    }}
                    className="bg-gray-200 px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">
                  {profile.game_id || 'Not set'}
                </p>
                {!profile?.game_id_verified && profile?.game_id && (
                  <p className="text-yellow-600 mt-2">
                    Pending verification
                  </p>
                )}
              </>
            )}
          </div>

          {/* KYC */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">KYC Status</h3>

            <span
              className={`px-4 py-2 rounded-full font-semibold ${
                profile.kyc_status === 'approved'
                  ? 'bg-green-100 text-green-700'
                  : profile.kyc_status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {profile.kyc_status?.toUpperCase() || 'NOT SUBMITTED'}
            </span>

            {profile.kyc_status === 'pending' && (
              <p className="mt-4 text-yellow-600 font-semibold">
                KYC under verification ⏳
              </p>
            )}

            {profile.kyc_status !== 'approved' &&
              profile.kyc_status !== 'pending' && (
                <button
                  onClick={() => navigate('/kyc')}
                  className="mt-4 text-purple-600 font-semibold hover:underline"
                >
                  Complete KYC →
                </button>
              )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-purple-600 text-white py-3 rounded-lg mb-3"
            >
              Browse Tournaments
            </button>
            <button
              onClick={handleLogout}
              className="w-full bg-red-50 text-red-600 py-3 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
