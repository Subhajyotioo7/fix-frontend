import { useState, useEffect } from 'react';
import { adminService, tournamentService, roomService } from '../services/api'; // Consolidated imports
import { Link } from 'react-router-dom';
export default function AdminDashboard() {
    const [pendingPayouts, setPendingPayouts] = useState([]);
    const [tournaments, setTournaments] = useState([]);
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState({});

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        game: 'bgmi',
        entry_fee: '',
        team_mode: 'solo',
        registration_deadline: '',
        start_time: '',
        max_participants: 100
    });

    const [showPrizeModal, setShowPrizeModal] = useState(false);
    const [selectedTournamentId, setSelectedTournamentId] = useState(null);
    const [prizeDistributions, setPrizeDistributions] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [payoutsData, tournamentsData, withdrawalsData] = await Promise.all([
                adminService.getPendingPayouts(),
                tournamentService.getAll(),
                adminService.getWithdrawals()
            ]);
            setPendingPayouts(payoutsData.pending_payouts || []);
            setTournaments(tournamentsData || []);
            setWithdrawals(withdrawalsData || []);
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTournament = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await tournamentService.create(formData);
            alert('✅ Tournament Created Successfully!');
            setShowCreateModal(false);
            setFormData({
                name: '',
                game: 'bgmi',
                entry_fee: '',
                team_mode: 'solo',
                registration_deadline: '',
                start_time: '',
                max_participants: 100
            });
            fetchData(); // Refresh list
        } catch (error) {
            alert('❌ Failed to create tournament: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenPrizeModal = async (tournamentId) => {
        setSelectedTournamentId(tournamentId);
        try {
            const data = await tournamentService.getPrizeDistribution(tournamentId);
            if (data && data.length > 0) {
                setPrizeDistributions(data);
            } else {
                // Default template
                setPrizeDistributions([
                    { rank: 1, prize_amount: 500 },
                    { rank: 2, prize_amount: 300 },
                    { rank: 3, prize_amount: 200 }
                ]);
            }
            setShowPrizeModal(true);
        } catch (error) {
            console.error("Failed to fetch prizes:", error);
            // Default fallback
            setPrizeDistributions([
                { rank: 1, prize_amount: 500 },
                { rank: 2, prize_amount: 300 },
                { rank: 3, prize_amount: 200 }
            ]);
            setShowPrizeModal(true);
        }
    };

    const handleSavePrizes = async () => {
        // No total percentage check needed for fixed amounts
        const total = prizeDistributions.reduce((sum, d) => sum + (parseFloat(d.prize_amount) || 0), 0);

        try {
            await tournamentService.setPrizeDistribution(selectedTournamentId, prizeDistributions);
            alert(`✅ Prize Distribution Saved! Total Pool: ₹${total} `);
            setShowPrizeModal(false);
        } catch (error) {
            alert('❌ Failed to save prizes: ' + error.message);
        }
    };

    const handleApprovePayouts = async (roomId) => {
        setProcessing({ ...processing, [roomId]: true });
        try {
            const response = await roomService.approvePayouts(roomId);
            alert(response.message);
            fetchData();
        } catch (error) {
            alert('Failed to approve payouts: ' + error.message);
        } finally {
            setProcessing({ ...processing, [roomId]: false });
        }
    };

    const handleApproveWithdrawal = async (withdrawalId) => {
        if (!confirm('Are you sure you want to approve this withdrawal? This will deduct the amount from user balance.')) return;

        try {
            await adminService.approveWithdrawal(withdrawalId);
            alert('✅ Withdrawal approved successfully!');
            fetchData();
        } catch (error) {
            alert('❌ Failed to approve withdrawal: ' + error.message);
        }
    };

    const handleRejectWithdrawal = async (withdrawalId) => {
        const adminNote = prompt('Enter rejection reason (optional):');
        if (adminNote === null) return; // User cancelled

        try {
            await adminService.rejectWithdrawal(withdrawalId, adminNote);
            alert('✅ Withdrawal rejected successfully!');
            fetchData();
        } catch (error) {
            alert('❌ Failed to reject withdrawal: ' + error.message);
        }
    };

    // Group payouts by room
    const payoutsByRoom = pendingPayouts.reduce((acc, payout) => {
        const roomId = payout.room;
        if (!acc[roomId]) {
            acc[roomId] = [];
        }
        acc[roomId].push(payout);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <h1 className="text-4xl font-extrabold mb-2">🛠️ Admin Dashboard</h1>
                    <p className="text-indigo-100">Manage tournament payouts and results</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Pending Payouts</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{pendingPayouts.length}</p>
                            </div>
                            <div className="bg-yellow-100 p-3 rounded-full">
                                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Rooms</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{Object.keys(payoutsByRoom).length}</p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-full">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Total Amount</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">
                                    ₹{pendingPayouts.reduce((sum, p) => sum + parseFloat(p.prize_amount || 0), 0).toFixed(2)}
                                </p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-full">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tournament Registrations */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Tournament Registrations</h2>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-all shadow-md flex items-center gap-2"
                        >
                            <span>➕</span> Create Tournament
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-600">Loading tournaments...</p>
                        </div>
                    ) : tournaments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tournament</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Game</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mode</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {tournaments.map((t) => (
                                        <tr key={t.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">{t.name}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800 uppercase">
                                                    {t.game}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                {t.team_mode}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 font-bold">{t.total_participants || 0} Players</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">
                                                ₹{(t.total_participants || 0) * parseFloat(t.entry_fee)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleOpenPrizeModal(t.id)}
                                                    className="text-indigo-600 hover:text-indigo-900 font-semibold text-sm bg-indigo-50 px-3 py-1 rounded-full hover:bg-indigo-100 transition-colors"
                                                >
                                                    🏆 Set Prizes
                                                </button>
                                                <Link
                                                    to={`/admin/tournament/${t.id}/participants`}
                                                    className="inline-flex items-center text-blue-600 hover:text-blue-900 font-semibold text-sm bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition-colors ml-2"
                                                >
                                                    👥 Players
                                                </Link>
                                            </td >
                                        </tr >
                                    ))}
                                </tbody >
                            </table >
                        </div >
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <div className="text-6xl mb-4">📊</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Tournaments Found</h3>
                            <p>There are no tournaments to display at the moment.</p>
                        </div>
                    )}
                </div >

                {/* Pending Payouts */}
                < div className="bg-white rounded-xl shadow-lg p-6" >
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Pending Payouts</h2>

                    {
                        loading ? (
                            <div className="text-center py-12">
                                <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-600">Loading payouts...</p>
                            </div>
                        ) : Object.keys(payoutsByRoom).length > 0 ? (
                            <div className="space-y-6">
                                {Object.entries(payoutsByRoom).map(([roomId, payouts]) => (
                                    <div key={roomId} className="border-2 border-gray-200 rounded-lg p-6 hover:border-purple-300 transition-all">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">Room #{roomId.slice(0, 8)}</h3>
                                                <p className="text-sm text-gray-500">{payouts.length} winners</p>
                                            </div>
                                            <button
                                                onClick={() => handleApprovePayouts(roomId)}
                                                disabled={processing[roomId]}
                                                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {processing[roomId] ? 'Processing...' : 'Approve All'}
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {payouts.map((payout) => (
                                                <div key={payout.id} className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-2xl">
                                                            {payout.rank === 1 ? '🥇' : payout.rank === 2 ? '🥈' : payout.rank === 3 ? '🥉' : '🏅'}
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-900">{payout.participant_username}</p>
                                                            <p className="text-sm text-gray-500">Rank #{payout.rank}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-2xl font-bold text-green-600">₹{parseFloat(payout.prize_amount).toFixed(2)}</p>
                                                        <p className="text-xs text-gray-500">{payout.payout_status}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-gray-500">
                                <div className="text-6xl mb-4">✅</div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up!</h3>
                                <p>No pending payouts at the moment.</p>
                            </div>
                        )
                    }
                </div >

                {/* Withdrawal Requests */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Withdrawal Requests</h2>

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-600">Loading withdrawals...</p>
                        </div>
                    ) : withdrawals.length > 0 ? (
                        <div className="space-y-4">
                            {withdrawals.map((withdrawal) => (
                                <div key={withdrawal.id} className="border-2 border-gray-200 rounded-lg p-6 hover:border-purple-300 transition-all">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{withdrawal.profile.username}</h3>
                                            <p className="text-sm text-gray-500">Requested: {new Date(withdrawal.requested_at).toLocaleDateString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-green-600">₹{parseFloat(withdrawal.amount).toFixed(2)}</p>
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                                withdrawal.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                withdrawal.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                withdrawal.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-blue-100 text-blue-800'
                                            }`}>
                                                {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        {withdrawal.upi_id && (
                                            <p className="text-sm text-gray-600"><strong>UPI ID:</strong> {withdrawal.upi_id}</p>
                                        )}
                                        {withdrawal.bank_details && (
                                            <p className="text-sm text-gray-600"><strong>Bank Details:</strong> {withdrawal.bank_details}</p>
                                        )}
                                    </div>

                                    {withdrawal.status === 'pending' && (
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleApproveWithdrawal(withdrawal.id)}
                                                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-all"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleRejectWithdrawal(withdrawal.id)}
                                                className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {withdrawal.admin_note && (
                                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-700"><strong>Admin Note:</strong> {withdrawal.admin_note}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <div className="text-6xl mb-4">💰</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Withdrawal Requests</h3>
                            <p>All withdrawal requests have been processed.</p>
                        </div>
                    )}
                </div>
            </div >

            {/* Create Tournament Modal */}
            {
                showCreateModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-purple-50 to-indigo-50">
                                <h3 className="text-xl font-bold text-gray-900">Create New Tournament</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6">
                                <form onSubmit={handleCreateTournament} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Tournament Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="e.g. Weekend Warrior Cup"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Select Game</label>
                                            <select
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.game}
                                                onChange={(e) => setFormData({ ...formData, game: e.target.value })}
                                            >
                                                <option value="bgmi">BGMI Mobile</option>
                                                <option value="freefire">Free Fire Max</option>
                                                <option value="fifa">FIFA 24</option>
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Team Mode</label>
                                            <select
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.team_mode}
                                                onChange={(e) => setFormData({ ...formData, team_mode: e.target.value })}
                                            >
                                                <option value="solo">Solo (1 vs 1)</option>
                                                <option value="duo">Duo (2 vs 2)</option>
                                                <option value="squad">Squad (4 vs 4)</option>
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Entry Fee (₹)</label>
                                            <input
                                                type="number"
                                                required
                                                min="0"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.entry_fee}
                                                onChange={(e) => setFormData({ ...formData, entry_fee: e.target.value })}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Max Participants</label>
                                            <input
                                                type="number"
                                                required
                                                min="1"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.max_participants}
                                                onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Registration Deadline</label>
                                            <input
                                                type="datetime-local"
                                                required
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.registration_deadline}
                                                onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Start Time</label>
                                            <input
                                                type="datetime-local"
                                                required
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                                value={formData.start_time}
                                                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-lg font-bold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? 'Creating Tournament...' : '🚀 Launch Tournament'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Prize Distribution Modal */}
            {
                showPrizeModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-yellow-50">
                                <h3 className="text-xl font-bold text-gray-900">🏆 Set Prize Distribution</h3>
                                <button
                                    onClick={() => setShowPrizeModal(false)}
                                    className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6">
                                <p className="text-sm text-gray-600 mb-4">Set fixed prize amount (₹) for each rank.</p>

                                <div className="space-y-4 max-h-[400px] overflow-y-auto mb-6">
                                    {prizeDistributions.map((dist, index) => (
                                        <div key={index} className="flex gap-4 items-center">
                                            <div className="flex-1">
                                                <label className="text-xs font-semibold text-gray-500 uppercase">Rank</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={dist.rank}
                                                    onChange={(e) => {
                                                        const newDist = [...prizeDistributions];
                                                        newDist[index].rank = parseInt(e.target.value);
                                                        setPrizeDistributions(newDist);
                                                    }}
                                                    className="w-full p-2 border border-gray-300 rounded-md"
                                                    placeholder="Rank"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-xs font-semibold text-gray-500 uppercase">Amount (₹)</label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={dist.prize_amount}
                                                        onChange={(e) => {
                                                            const newDist = [...prizeDistributions];
                                                            newDist[index].prize_amount = parseFloat(e.target.value);
                                                            setPrizeDistributions(newDist);
                                                        }}
                                                        className="w-full p-2 border border-gray-300 rounded-md pr-8"
                                                        placeholder="500"
                                                    />
                                                    <span className="absolute right-3 top-2 text-gray-400">₹</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const newDist = prizeDistributions.filter((_, i) => i !== index);
                                                    setPrizeDistributions(newDist);
                                                }}
                                                className="mt-5 text-red-500 hover:text-red-700 font-bold p-2"
                                                title="Remove Rank"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setPrizeDistributions([...prizeDistributions, { rank: prizeDistributions.length + 1, prize_amount: 100 }])}
                                    className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:border-purple-300 hover:text-purple-600 transition-colors mb-6 font-semibold"
                                >
                                    + Add Rank
                                </button>

                                <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center mb-6">
                                    <span className="font-semibold text-gray-700">Total Prizes:</span>
                                    <span className="font-bold text-lg text-green-600">
                                        ₹{prizeDistributions.reduce((sum, d) => sum + (parseFloat(d.prize_amount) || 0), 0)}
                                    </span>
                                </div>

                                <button
                                    onClick={handleSavePrizes}
                                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all"
                                >
                                    💾 Save Distribution
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
