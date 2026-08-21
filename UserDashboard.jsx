import { useState, useEffect } from 'react'
import { 
  Wallet, ArrowDownLeft, ArrowUpRight, FileText, History, 
  User, LogOut, Copy, Check, AlertCircle, Clock, CheckCircle, XCircle,
  Bitcoin, DollarSign, Landmark
} from 'lucide-react'
import { apiService } from '../utils/api'

export default function UserDashboard({ user, onLogout }) {
  const [currentUser, setCurrentUser] = useState(user)
  const [wallet, setWallet] = useState({ btc: '', eth: '', usdt: '' })
  const [transactions, setTransactions] = useState([])
  const [deposits, setDeposits] = useState([])
  const [withdrawals, setWithdrawals] = useState([])
  const [kyc, setKyc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [copied, setCopied] = useState('')

  // Modals
  const [showDepositModal, setShowDepositModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [showKYCModal, setShowKYCModal] = useState(false)

  // Form states
  const [depositForm, setDepositForm] = useState({ amount: '', method: 'BTC', txHash: '' })
  const [withdrawForm, setWithdrawForm] = useState({ amount: '', method: 'BTC', address: '' })
  const [kycForm, setKycForm] = useState({ fullName: '', idNumber: '', address: '' })
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [meData, walletData, txData, depData, withData, kycData] = await Promise.all([
        apiService.me(),
        apiService.getWallet(),
        apiService.getTransactions(),
        apiService.getDeposits(),
        apiService.getWithdrawals(),
        apiService.getKYC()
      ])
      setCurrentUser(meData)
      setWallet(walletData.wallet)
      setTransactions(txData.transactions || [])
      setDeposits(depData.deposits || [])
      setWithdrawals(withData.withdrawals || [])
      setKyc(kycData.kyc)
    } catch (err) {
      console.error('Load error:', err)
    }
    setLoading(false)
  }

  function copyToClipboard(text, label) {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 2000)
  }

  async function submitDeposit(e) {
    e.preventDefault()
    setFormError('')
    if (!depositForm.amount || depositForm.amount <= 0) {
      setFormError('Enter a valid amount')
      return
    }
    try {
      await apiService.createDeposit(depositForm)
      setFormSuccess('Deposit request submitted!')
      setDepositForm({ amount: '', method: 'BTC', txHash: '' })
      setTimeout(() => {
        setShowDepositModal(false)
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function submitWithdrawal(e) {
    e.preventDefault()
    setFormError('')
    if (!withdrawForm.amount || withdrawForm.amount <= 0 || !withdrawForm.address) {
      setFormError('All fields are required')
      return
    }
    try {
      await apiService.createWithdrawal(withdrawForm)
      setFormSuccess('Withdrawal request submitted!')
      setWithdrawForm({ amount: '', method: 'BTC', address: '' })
      setTimeout(() => {
        setShowWithdrawModal(false)
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function submitKYC(e) {
    e.preventDefault()
    setFormError('')
    if (!kycForm.fullName || !kycForm.idNumber) {
      setFormError('Full name and ID number are required')
      return
    }
    try {
      await apiService.submitKYC(kycForm)
      setFormSuccess('KYC submitted successfully!')
      setKycForm({ fullName: '', idNumber: '', address: '' })
      setTimeout(() => {
        setShowKYCModal(false)
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'approved': return <span className="badge badge-approved"><CheckCircle className="w-3 h-3 mr-1" /> Approved</span>
      case 'rejected': return <span className="badge badge-rejected"><XCircle className="w-3 h-3 mr-1" /> Rejected</span>
      default: return <span className="badge badge-pending"><Clock className="w-3 h-3 mr-1" /> Pending</span>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="bg-secondary border-b border-gray-700/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-accent" />
              </div>
              <span className="text-xl font-bold text-white">NexusTrade</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-400">
                <User className="w-4 h-4" />
                {currentUser.fullName || currentUser.email}
              </div>
              <button onClick={onLogout} className="btn-danger text-sm py-1.5 px-3">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Card */}
        <div className="card mb-8 bg-gradient-to-r from-accent/20 to-blue-600/20 border-accent/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Account Balance</p>
              <h2 className="text-4xl font-bold text-white">
                ${currentUser.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-gray-400">KYC Status:</span>
                {getStatusBadge(currentUser.kycStatus)}
              </div>
            </div>
            <div className="w-16 h-16 rounded-full bg-accent/30 flex items-center justify-center">
              <Wallet className="w-8 h-8 text-accent" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <button onClick={() => setShowDepositModal(true)} className="card hover:border-accent/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center group-hover:bg-success/30 transition-all">
                <ArrowDownLeft className="w-6 h-6 text-success" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">Deposit</h3>
                <p className="text-sm text-gray-400">Add funds to account</p>
              </div>
            </div>
          </button>
          <button onClick={() => setShowWithdrawModal(true)} className="card hover:border-accent/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-danger/20 flex items-center justify-center group-hover:bg-danger/30 transition-all">
                <ArrowUpRight className="w-6 h-6 text-danger" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">Withdraw</h3>
                <p className="text-sm text-gray-400">Request withdrawal</p>
              </div>
            </div>
          </button>
          <button onClick={() => setShowKYCModal(true)} className="card hover:border-accent/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-warning/20 flex items-center justify-center group-hover:bg-warning/30 transition-all">
                <FileText className="w-6 h-6 text-warning" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">KYC Verification</h3>
                <p className="text-sm text-gray-400">
                  {kyc ? `Status: ${kyc.status}` : 'Submit documents'}
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-secondary rounded-lg p-1 mb-6 w-fit">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'transactions', label: 'Transactions', icon: History },
            { id: 'deposits', label: 'Deposits', icon: ArrowDownLeft },
            { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id 
                  ? 'bg-accent text-white' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Wallet Addresses */}
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Bitcoin className="w-5 h-5 text-accent" />
                Deposit Addresses
              </h3>
              <div className="space-y-4">
                {wallet.btc && (
                  <div className="bg-primary rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Bitcoin className="w-4 h-4 text-orange-400" />
                      <span className="text-sm font-medium text-gray-300">Bitcoin (BTC)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs text-gray-400 bg-secondary px-3 py-2 rounded break-all">
                        {wallet.btc}
                      </code>
                      <button
                        onClick={() => copyToClipboard(wallet.btc, 'btc')}
                        className="p-2 rounded-lg bg-secondary hover:bg-gray-700 transition-all"
                      >
                        {copied === 'btc' ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                )}
                {wallet.eth && (
                  <div className="bg-primary rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-medium text-gray-300">Ethereum (ETH)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs text-gray-400 bg-secondary px-3 py-2 rounded break-all">
                        {wallet.eth}
                      </code>
                      <button
                        onClick={() => copyToClipboard(wallet.eth, 'eth')}
                        className="p-2 rounded-lg bg-secondary hover:bg-gray-700 transition-all"
                      >
                        {copied === 'eth' ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                )}
                {wallet.usdt && (
                  <div className="bg-primary rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-green-400" />
                      <span className="text-sm font-medium text-gray-300">USDT (TRC20)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs text-gray-400 bg-secondary px-3 py-2 rounded break-all">
                        {wallet.usdt}
                      </code>
                      <button
                        onClick={() => copyToClipboard(wallet.usdt, 'usdt')}
                        className="p-2 rounded-lg bg-secondary hover:bg-gray-700 transition-all"
                      >
                        {copied === 'usdt' ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                )}
                {!wallet.btc && !wallet.eth && !wallet.usdt && (
                  <div className="text-center py-8 text-gray-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                    <p>No wallet addresses configured yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-accent" />
                Recent Transactions
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.slice(0, 10).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between bg-primary rounded-lg p-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        tx.type === 'credit' || tx.type === 'deposit' ? 'bg-success/20' : 'bg-danger/20'
                      }`}>
                        {tx.type === 'credit' || tx.type === 'deposit' ? (
                          <ArrowDownLeft className="w-4 h-4 text-success" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-danger" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-200 capitalize">{tx.type}</p>
                        <p className="text-xs text-gray-500">{new Date(tx.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ${
                      tx.type === 'credit' || tx.type === 'deposit' ? 'text-success' : 'text-danger'
                    }`}>
                      {tx.type === 'credit' || tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <History className="w-8 h-8 mx-auto mb-2" />
                    <p>No transactions yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">Type</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Note</th>
                    <th className="table-header">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell">
                        <span className={`badge ${tx.type === 'credit' || tx.type === 'deposit' ? 'badge-approved' : 'badge-rejected'}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className={`table-cell font-semibold ${tx.type === 'credit' || tx.type === 'deposit' ? 'text-success' : 'text-danger'}`}>
                        {tx.type === 'credit' || tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </td>
                      <td className="table-cell text-gray-400">{tx.note || '-'}</td>
                      <td className="table-cell text-gray-400">{new Date(tx.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan="4" className="table-cell text-center py-8 text-gray-500">No transactions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'deposits' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">Amount</th>
                    <th className="table-header">Method</th>
                    <th className="table-header">Tx Hash</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {deposits.map(dep => (
                    <tr key={dep.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell font-semibold text-success">+${dep.amount.toLocaleString()}</td>
                      <td className="table-cell">{dep.method}</td>
                      <td className="table-cell text-gray-400 font-mono text-xs">{dep.txHash || '-'}</td>
                      <td className="table-cell">{getStatusBadge(dep.status)}</td>
                      <td className="table-cell text-gray-400">{new Date(dep.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                  {deposits.length === 0 && (
                    <tr>
                      <td colSpan="5" className="table-cell text-center py-8 text-gray-500">No deposits found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">Amount</th>
                    <th className="table-header">Method</th>
                    <th className="table-header">Address</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell font-semibold text-danger">-${w.amount.toLocaleString()}</td>
                      <td className="table-cell">{w.method}</td>
                      <td className="table-cell text-gray-400 font-mono text-xs max-w-xs truncate">{w.address}</td>
                      <td className="table-cell">{getStatusBadge(w.status)}</td>
                      <td className="table-cell text-gray-400">{new Date(w.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                  {withdrawals.length === 0 && (
                    <tr>
                      <td colSpan="5" className="table-cell text-center py-8 text-gray-500">No withdrawals found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Create Deposit</h3>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={submitDeposit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Amount (USD)</label>
                <input type="number" step="0.01" value={depositForm.amount} onChange={e => setDepositForm({...depositForm, amount: e.target.value})} className="input-field" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Method</label>
                <select value={depositForm.method} onChange={e => setDepositForm({...depositForm, method: e.target.value})} className="input-field">
                  <option value="BTC">Bitcoin (BTC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">USDT (TRC20)</option>
                  <option value="BANK">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Transaction Hash / Reference</label>
                <input type="text" value={depositForm.txHash} onChange={e => setDepositForm({...depositForm, txHash: e.target.value})} className="input-field" placeholder="Optional" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowDepositModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-success justify-center">Submit Deposit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Request Withdrawal</h3>
            <p className="text-sm text-gray-400 mb-4">Available: ${currentUser.balance?.toLocaleString() || '0.00'}</p>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={submitWithdrawal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Amount (USD)</label>
                <input type="number" step="0.01" value={withdrawForm.amount} onChange={e => setWithdrawForm({...withdrawForm, amount: e.target.value})} className="input-field" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Method</label>
                <select value={withdrawForm.method} onChange={e => setWithdrawForm({...withdrawForm, method: e.target.value})} className="input-field">
                  <option value="BTC">Bitcoin (BTC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">USDT (TRC20)</option>
                  <option value="BANK">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Wallet Address / Account</label>
                <input type="text" value={withdrawForm.address} onChange={e => setWithdrawForm({...withdrawForm, address: e.target.value})} className="input-field" placeholder="Enter address" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowWithdrawModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-danger justify-center">Request Withdrawal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KYC Modal */}
      {showKYCModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">KYC Verification</h3>
            {kyc && (
              <div className="mb-4 p-4 rounded-lg bg-primary">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Current Status</span>
                  {getStatusBadge(kyc.status)}
                </div>
                {kyc.status === 'rejected' && (
                  <p className="text-sm text-red-400 mt-2">Your previous submission was rejected. Please submit again.</p>
                )}
              </div>
            )}
            {(!kyc || kyc.status === 'rejected') ? (
              <>
                {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
                {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
                <form onSubmit={submitKYC} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Full Name (as on ID)</label>
                    <input type="text" value={kycForm.fullName} onChange={e => setKycForm({...kycForm, fullName: e.target.value})} className="input-field" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">ID Number</label>
                    <input type="text" value={kycForm.idNumber} onChange={e => setKycForm({...kycForm, idNumber: e.target.value})} className="input-field" placeholder="Passport / ID Number" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                    <textarea value={kycForm.address} onChange={e => setKycForm({...kycForm, address: e.target.value})} className="input-field h-20 resize-none" placeholder="Your residential address" />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => { setShowKYCModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                    <button type="submit" className="flex-1 btn-warning justify-center">Submit KYC</button>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center py-6">
                <CheckCircle className="w-12 h-12 text-success mx-auto mb-3" />
                <p className="text-gray-300">Your KYC has been submitted and is under review.</p>
                <button onClick={() => setShowKYCModal(false)} className="mt-4 btn-primary">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
