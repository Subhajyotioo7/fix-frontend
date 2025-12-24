import { useEffect, useState, useCallback } from "react";
import { walletService } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function WalletTransactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await walletService.getTransactions();

      // ✅ NORMALIZE RESPONSE
      if (Array.isArray(response)) {
        setTransactions(response);
      } else if (Array.isArray(response?.results)) {
        setTransactions(response.results);
      } else if (Array.isArray(response?.transactions)) {
        setTransactions(response.transactions);
      } else {
        setTransactions([]); // fallback
      }
    } catch (error) {
      console.error("Failed to load transactions:", error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Wallet Transactions</h1>
          <button
            onClick={() => navigate("/profile")}
            className="text-purple-600 font-semibold hover:underline"
          >
            ← Back to Profile
          </button>
        </div>

        {/* Withdraw */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/withdraw")}
            className="bg-purple-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-purple-700"
          >
            Withdraw
          </button>
        </div>

        {/* Transactions */}
        {transactions.length === 0 ? (
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <p className="text-gray-600">No transactions found.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow divide-y">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex justify-between items-center p-4"
              >
                <div>
                  <p className="font-semibold">
                    {tx.description || "Transaction"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(tx.created_at).toLocaleString()}
                  </p>
                </div>
                <div
                  className={`font-bold ${
                    tx.amount < 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {tx.amount < 0 ? "-" : "+"}₹{Math.abs(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
