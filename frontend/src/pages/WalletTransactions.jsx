import { useState, useEffect } from 'react';
import { walletService } from '../services/api';

export default function WalletTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [balanceData, txData] = await Promise.all([
                walletService.getBalance(),
                walletService.getTransactions()
            ]);
            setBalance(balanceData.balance || 0);
            setTransactions(txData.transactions || txData || []);
        } catch (error) {
            console.error('Failed to fetch wallet data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header Removed */}

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Balance Card */}
                <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl mb-8">
                    <p className="text-purple-100 text-sm font-medium mb-2">Current Balance</p>
                    <h2 className="text-5xl font-extrabold mb-6">₹{balance.toFixed(2)}</h2>
                    <div className="flex gap-4">
                        <button className="flex-1 bg-white text-purple-600 py-3 px-6 rounded-lg font-semibold hover:bg-purple-50 transition-all transform hover:scale-105">
                            Add Money
                        </button>
                        <button className="flex-1 bg-white/10 backdrop-blur-sm py-3 px-6 rounded-lg font-semibold hover:bg-white/20 transition-all">
                            Withdraw
                        </button>
                    </div>
                </div>

                {/* Transactions */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h2>

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg animate-pulse">
                                    <div className="flex-1">
                                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                                    </div>
                                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                                </div>
                            ))}
                        </div>
                    ) : transactions.length > 0 ? (
                        <div className="space-y-3">
                            {transactions.map((tx) => (
                                <div key={tx.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-full ${tx.tx_type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                                            }`}>
                                            {tx.tx_type === 'credit' ? (
                                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                            ) : (
                                                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{tx.note || 'Transaction'}</p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(tx.created_at).toLocaleDateString('en-IN', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-xl font-bold ${tx.tx_type === 'credit' ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            {tx.tx_type === 'credit' ? '+' : '-'}₹{parseFloat(tx.amount).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <div className="text-6xl mb-4">📝</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Transactions Yet</h3>
                            <p>Your transaction history will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
