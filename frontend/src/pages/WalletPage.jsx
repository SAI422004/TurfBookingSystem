import { useState, useEffect } from 'react';
import { walletApi } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [topupAmount, setTopupAmount] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadWallet(); }, []);

  const loadWallet = async () => {
    try {
      const { data } = await walletApi.get(user.id);
      setWallet(data);
      const txn = await walletApi.getTransactions(user.id);
      setTransactions(txn.data);
    } catch {
      // Wallet might not exist, try creating
      try {
        const { data } = await walletApi.create(user.id);
        setWallet(data);
      } catch {}
    } finally { setLoading(false); }
  };

  const handleTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (!amount || amount <= 0) { toast.error('Enter a valid amount'); return; }
    try {
      const { data } = await walletApi.topup(user.id, amount);
      setWallet(data);
      setTopupAmount('');
      toast.success(`₹${amount} added to wallet`);
      const txn = await walletApi.getTransactions(user.id);
      setTransactions(txn.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Top-up failed');
    }
  };

  if (loading) return <div className="loader-container"><div className="spinner" /></div>;

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>My Wallet</h1>
        <p>Manage your balance and view transaction history</p>
      </div>

      <div className="wallet-balance-card">
        <h2>Available Balance</h2>
        <div className="balance"><small>₹</small>{wallet?.balance?.toFixed(2) || '0.00'}</div>
        <div className="wallet-actions">
          <input type="number" className="form-input" placeholder="Amount" value={topupAmount}
            onChange={(e) => setTopupAmount(e.target.value)}
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', maxWidth: '180px' }} />
          <button onClick={handleTopup} className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>+ Top Up</button>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', position: 'relative', zIndex: 1 }}>
          {[100, 500, 1000, 2000].map((amt) => (
            <button key={amt} onClick={() => setTopupAmount(amt.toString())}
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '6px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit' }}>
              ₹{amt}
            </button>
          ))}
        </div>
      </div>

      <div className="section">
        <h2 style={{ marginBottom: '16px' }}>Transaction History</h2>
        {transactions.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">💳</div>
            <h3>No transactions yet</h3>
            <p>Top up your wallet to get started</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.transactionId}>
                    <td>#{t.transactionId}</td>
                    <td><span className={`badge badge-${t.type?.toLowerCase()}`}>{t.type}</span></td>
                    <td style={{ fontWeight: 700, color: t.type === 'CREDIT' || t.type === 'REFUND' ? 'var(--success)' : 'var(--danger)' }}>
                      {t.type === 'DEBIT' ? '-' : '+'}₹{t.amount}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{t.description}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default WalletPage;
