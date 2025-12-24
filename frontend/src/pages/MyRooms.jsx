import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MyRooms() {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyRooms();
    }, []);

    const fetchMyRooms = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const response = await fetch('http://127.0.0.1:8000/tournaments/my-rooms/', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            if (response.ok) {
                setRooms(data.rooms || []);
            } else {
                console.error('Failed to fetch rooms:', data);
            }
        } catch (error) {
            console.error('Error fetching rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            open: 'bg-green-100 text-green-700',
            full: 'bg-yellow-100 text-yellow-700',
            started: 'bg-blue-100 text-blue-700',
            completed: 'bg-gray-100 text-gray-700',
            cancelled: 'bg-red-100 text-red-700',
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    const getGameGradient = (game) => {
        const gradients = {
            fifa: 'from-green-500 to-emerald-600',
            bgmi: 'from-orange-500 to-red-600',
            freefire: 'from-yellow-500 to-orange-600',
        };
        return gradients[game] || 'from-purple-600 to-blue-600';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your rooms...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            {/* Header Removed */}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {rooms.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <div key={room.id} className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden">
                                {/* Game Header */}
                                <div className={`bg-gradient-to-r ${getGameGradient(room.tournament_game)} p-4`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-white/80 text-xs font-medium uppercase">{room.tournament_game}</p>
                                            <h3 className="text-white font-bold text-lg">{room.tournament_name}</h3>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(room.status)}`}>
                                            {room.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Room Details */}
                                <div className="p-6">
                                    <div className="space-y-3 mb-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Room Status</span>
                                            <span className={`font-semibold capitalize ${room.status === 'full' || room.current_players >= room.max_players ? 'text-red-600' : 'text-green-600'
                                                }`}>
                                                {room.status === 'full' || room.current_players >= room.max_players ? 'FULL ⛔' : room.status}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Players</span>
                                            <span className="font-semibold text-gray-900">
                                                👥 {room.current_players}/{room.max_players}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Prize Pool</span>
                                            <span className="font-semibold text-green-600">₹{room.prize_pool}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Entry Fee</span>
                                            <span className="font-semibold text-gray-900">₹{room.entry_fee}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Payment</span>
                                            <span className={`font-semibold ${room.paid ? 'text-green-600' : 'text-red-600'}`}>
                                                {room.paid ? '✅ Paid' : '❌ Unpaid'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Joined</span>
                                            <span className="text-gray-900">{new Date(room.joined_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-2">
                                        {room.status === 'started' ? (
                                            <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all">
                                                🎮 Enter Room
                                            </button>
                                        ) : room.status === 'completed' ? (
                                            <button className="w-full bg-gray-600 text-white py-3 rounded-lg font-semibold cursor-default">
                                                ✅ Completed
                                            </button>
                                        ) : room.status === 'full' || room.current_players >= room.max_players ? (
                                            <div 
                                            onClick={() => navigate(`/my-rooms/${room.id}`)}
                                            className="w-full bg-yellow-100 text-yellow-800 py-3 rounded-lg font-semibold text-center border border-yellow-200">
                                                ⚠️ Room Full - Enter 
                                            </div>
                                        ) : (
                                            <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-all">
                                                ⏳ Waiting for {room.max_players - room.current_players} more player(s)...
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">🎮</div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Rooms Yet</h2>
                        <p className="text-gray-600 mb-6">You haven't joined any tournaments yet</p>
                        <button
                            onClick={() => navigate('/')}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                        >
                            Browse Tournaments
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
