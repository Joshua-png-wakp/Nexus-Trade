import { useState, useEffect } from 'react'
import { 
  Shield, Users, ArrowDownLeft, ArrowUpRight, FileText, History, 
  Wallet, LogOut, CheckCircle, XCircle, DollarSign, Bitcoin, 
  Settings, Lock, Eye, EyeOff, RefreshCw, Search, TrendingUp,
  CreditCard, AlertCircle
} from 'lucide-react'
import { apiService } from '../utils/api'

export default function AdminDashboard({ user, onLogout }) {
  const [users, setUsers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [deposits, setDeposits] = useState([])
  const [withdrawals, setWithdrawals] = useState([])
  const [kycList, setKycList] = useState([])
  const [wallet, setWallet] = useState({ btc: '', eth: '', usdt: '' })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')

  // Modal states
  const [showCreditModal, setShowCreditModal] = useState(false)
  const [showDeductModal, setShowDeductModal] = useState(false)
  const [showWalletModal, setShowWalletModal] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)

  // Form states
  const [selectedUser, setSelectedUser] = useState(null)
  const [creditAmount, setCreditAmount] = useState('')
  const [creditNote, setCreditNote] = useState('')
  const [deductAmount, setDeductAmount] = useState('')
  const [deductNote, setDeductNote] = useState('')
  const [walletForm, setWalletForm] = useState({ btc: '', eth: '', usdt: '' })
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' })
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [usersData, txData, depData, withData, kycData, walletData] = await Promise.all([
        apiService.getUsers(),
        apiService.getTransactions(),
        apiService.getDeposits(),
        apiService.getWithdrawals(),
        apiService.getKYC(),
        apiService.getWallet()
      ])
      setUsers(usersData.users || [])
      setTransactions(txData.transactions || [])
      setDeposits(depData.deposits || [])
      setWithdrawals(withData.withdrawals || [])
      setKycList(kycData.kyc || [])
      setWallet(walletData.wallet)
      setWalletForm(walletData.wallet)
    } catch (err) {
      console.error('Admin load error:', err)
    }
    setLoading(false)
  }

  const stats = {
    totalUsers: users.length,
    totalBalance: users.reduce((sum, u) => sum + (u.balance || 0), 0),
    pendingDeposits: deposits.filter(d => d.status === 'pending').length,
    pendingWithdrawals: withdrawals.filter(w => w.status === 'pending').length,
    pendingKYC: kycList.filter(k => k.status === 'pending').length
  }

  async function handleCredit(e) {
    e.preventDefault()
    setFormError('')
    if (!creditAmount || creditAmount <= 0) {
      setFormError('Enter a valid amount')
      return
    }
    try {
      await apiService.creditUser(selectedUser.email, creditAmount, creditNote)
      setFormSuccess(`Credited $${creditAmount} to ${selectedUser.fullName}`)
      setTimeout(() => {
        setShowCreditModal(false)
        setCreditAmount('')
        setCreditNote('')
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function handleDeduct(e) {
    e.preventDefault()
    setFormError('')
    if (!deductAmount || deductAmount <= 0) {
      setFormError('Enter a valid amount')
      return
    }
    try {
      await apiService.deductUser(selectedUser.email, deductAmount, deductNote)
      setFormSuccess(`Deducted $${deductAmount} from ${selectedUser.fullName}`)
      setTimeout(() => {
        setShowDeductModal(false)
        setDeductAmount('')
        setDeductNote('')
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function handleWalletUpdate(e) {
    e.preventDefault()
    try {
      await apiService.updateWallet(walletForm)
      setFormSuccess('Wallet settings updated!')
      setTimeout(() => {
        setShowWalletModal(false)
        setFormSuccess('')
        loadData()
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setFormError('')
    if (passwordForm.new !== passwordForm.confirm) {
      setFormError('New passwords do not match')
      return
    }
    if (passwordForm.new.length < 6) {
      setFormError('New password must be at least 6 characters')
      return
    }
    try {
      await apiService.changeAdminPassword(passwordForm.current, passwordForm.new)
      setFormSuccess('Password changed successfully!')
      setTimeout(() => {
        setShowPasswordModal(false)
        setPasswordForm({ current: '', new: '', confirm: '' })
        setFormSuccess('')
      }, 1500)
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function approveKYC(email) {
    try {
      await apiService.manageKYC(email, 'approved')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function rejectKYC(email) {
    try {
      await apiService.manageKYC(email, 'rejected')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function approveDeposit(id) {
    try {
      await apiService.manageDeposit(id, 'approved')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function rejectDeposit(id) {
    try {
      await apiService.manageDeposit(id, 'rejected')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function approveWithdrawal(id) {
    try {
      await apiService.manageWithdrawal(id, 'approved')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  async function rejectWithdrawal(id) {
    try {
      await apiService.manageWithdrawal(id, 'rejected')
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'approved': return <span className="badge badge-approved"><CheckCircle className="w-3 h-3 mr-1" /> Approved</span>
      case 'rejected': return <span className="badge badge-rejected"><XCircle className="w-3 h-3 mr-1" /> Rejected</span>
      default: return <span className="badge badge-pending"><AlertCircle className="w-3 h-3 mr-1" /> Pending</span>
    }
  }

  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
                <Shield className="w-6 h-6 text-accent" />
              </div>
              <div>
                <span className="text-xl font-bold text-white">NexusTrade</span>
                <span className="ml-2 text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">Admin</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={loadData} className="p-2 rounded-lg bg-primary hover:bg-gray-700 transition-all" title="Refresh">
                <RefreshCw className="w-5 h-5 text-gray-400" />
              </button>
              <button onClick={() => setShowPasswordModal(true)} className="p-2 rounded-lg bg-primary hover:bg-gray-700 transition-all" title="Change Password">
                <Lock className="w-5 h-5 text-gray-400" />
              </button>
              <button onClick={onLogout} className="btn-danger text-sm py-1.5 px-3">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-accent', bg: 'bg-accent/20' },
            { label: 'Total Balance', value: `$${stats.totalBalance.toLocaleString()}`, icon: DollarSign, color: 'text-success', bg: 'bg-success/20' },
            { label: 'Pending Deposits', value: stats.pendingDeposits, icon: ArrowDownLeft, color: 'text-warning', bg: 'bg-warning/20' },
            { label: 'Pending Withdrawals', value: stats.pendingWithdrawals, icon: ArrowUpRight, color: 'text-danger', bg: 'bg-danger/20' },
            { label: 'Pending KYC', value: stats.pendingKYC, icon: FileText, color: 'text-purple-400', bg: 'bg-purple-500/20' },
          ].map((stat, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1 bg-secondary rounded-lg p-1 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'deposits', label: 'Deposits', icon: ArrowDownLeft },
            { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
            { id: 'kyc', label: 'KYC', icon: FileText },
            { id: 'wallet', label: 'Wallet', icon: Wallet },
            { id: 'transactions', label: 'Transactions', icon: History },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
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

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Deposits</h3>
              <div className="space-y-3">
                {deposits.slice(0, 5).map(d => (
                  <div key={d.id} className="flex items-center justify-between bg-primary rounded-lg p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-200">{d.userEmail}</p>
                      <p className="text-xs text-gray-500">{d.method} • {new Date(d.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-success">+${d.amount.toLocaleString()}</p>
                      {getStatusBadge(d.status)}
                    </div>
                  </div>
                ))}
                {deposits.length === 0 && <p className="text-gray-500 text-center py-4">No deposits yet</p>}
              </div>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Withdrawals</h3>
              <div className="space-y-3">
                {withdrawals.slice(0, 5).map(w => (
                  <div key={w.id} className="flex items-center justify-between bg-primary rounded-lg p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-200">{w.userEmail}</p>
                      <p className="text-xs text-gray-500">{w.method} • {new Date(w.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-danger">-${w.amount.toLocaleString()}</p>
                      {getStatusBadge(w.status)}
                    </div>
                  </div>
                ))}
                {withdrawals.length === 0 && <p className="text-gray-500 text-center py-4">No withdrawals yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between mb-4 px-6 pt-6">
              <h3 className="text-lg font-semibold text-white">User Management</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search users..."
                  className="input-field pl-9 py-2 text-sm w-64"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">User</th>
                    <th className="table-header">Email</th>
                    <th className="table-header">Balance</th>
                    <th className="table-header">KYC</th>
                    <th className="table-header">Joined</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.email} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                            <span className="text-sm font-medium text-accent">{u.fullName?.charAt(0)?.toUpperCase()}</span>
                          </div>
                          <span className="font-medium text-gray-200">{u.fullName}</span>
                        </div>
                      </td>
                      <td className="table-cell text-gray-400">{u.email}</td>
                      <td className="table-cell font-semibold text-white">${u.balance?.toLocaleString()}</td>
                      <td className="table-cell">{getStatusBadge(u.kycStatus)}</td>
                      <td className="table-cell text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setSelectedUser(u); setShowCreditModal(true) }}
                            className="p-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-all"
                            title="Credit"
                          >
                            <ArrowDownLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { setSelectedUser(u); setShowDeductModal(true) }}
                            className="p-1.5 rounded-lg bg-danger/20 text-danger hover:bg-danger/30 transition-all"
                            title="Deduct"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="table-cell text-center py-8 text-gray-500">No users found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Deposits Tab */}
        {activeTab === 'deposits' && (
          <div className="card overflow-hidden">
            <h3 className="text-lg font-semibold text-white mb-4 px-6 pt-6">Deposit Requests</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">User</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Method</th>
                    <th className="table-header">Tx Hash</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Date</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deposits.map(d => (
                    <tr key={d.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell text-gray-200">{d.userEmail}</td>
                      <td className="table-cell font-semibold text-success">+${d.amount.toLocaleString()}</td>
                      <td className="table-cell">{d.method}</td>
                      <td className="table-cell text-gray-400 font-mono text-xs max-w-xs truncate">{d.txHash || '-'}</td>
                      <td className="table-cell">{getStatusBadge(d.status)}</td>
                      <td className="table-cell text-gray-400">{new Date(d.createdAt).toLocaleString()}</td>
                      <td className="table-cell">
                        {d.status === 'pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => approveDeposit(d.id)} className="p-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-all" title="Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => rejectDeposit(d.id)} className="p-1.5 rounded-lg bg-danger/20 text-danger hover:bg-danger/30 transition-all" title="Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {deposits.length === 0 && (
                    <tr>
                      <td colSpan="7" className="table-cell text-center py-8 text-gray-500">No deposits found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="card overflow-hidden">
            <h3 className="text-lg font-semibold text-white mb-4 px-6 pt-6">Withdrawal Requests</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">User</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Method</th>
                    <th className="table-header">Address</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Date</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell text-gray-200">{w.userEmail}</td>
                      <td className="table-cell font-semibold text-danger">-${w.amount.toLocaleString()}</td>
                      <td className="table-cell">{w.method}</td>
                      <td className="table-cell text-gray-400 font-mono text-xs max-w-xs truncate">{w.address}</td>
                      <td className="table-cell">{getStatusBadge(w.status)}</td>
                      <td className="table-cell text-gray-400">{new Date(w.createdAt).toLocaleString()}</td>
                      <td className="table-cell">
                        {w.status === 'pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => approveWithdrawal(w.id)} className="p-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-all" title="Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => rejectWithdrawal(w.id)} className="p-1.5 rounded-lg bg-danger/20 text-danger hover:bg-danger/30 transition-all" title="Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {withdrawals.length === 0 && (
                    <tr>
                      <td colSpan="7" className="table-cell text-center py-8 text-gray-500">No withdrawals found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* KYC Tab */}
        {activeTab === 'kyc' && (
          <div className="card overflow-hidden">
            <h3 className="text-lg font-semibold text-white mb-4 px-6 pt-6">KYC Submissions</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">User</th>
                    <th className="table-header">Full Name</th>
                    <th className="table-header">ID Number</th>
                    <th className="table-header">Address</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Submitted</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {kycList.map(k => (
                    <tr key={k.email} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell text-gray-200">{k.email}</td>
                      <td className="table-cell">{k.fullName}</td>
                      <td className="table-cell font-mono text-xs">{k.idNumber}</td>
                      <td className="table-cell text-gray-400 text-xs max-w-xs truncate">{k.address || '-'}</td>
                      <td className="table-cell">{getStatusBadge(k.status)}</td>
                      <td className="table-cell text-gray-400">{new Date(k.submittedAt).toLocaleString()}</td>
                      <td className="table-cell">
                        {k.status === 'pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => approveKYC(k.email)} className="p-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-all" title="Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => rejectKYC(k.email)} className="p-1.5 rounded-lg bg-danger/20 text-danger hover:bg-danger/30 transition-all" title="Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {kycList.length === 0 && (
                    <tr>
                      <td colSpan="7" className="table-cell text-center py-8 text-gray-500">No KYC submissions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Wallet Tab */}
        {activeTab === 'wallet' && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Wallet Settings</h3>
              <button onClick={() => setShowWalletModal(true)} className="btn-primary text-sm">
                <Settings className="w-4 h-4" />
                Edit Wallets
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Bitcoin (BTC)', value: wallet.btc, icon: Bitcoin, color: 'text-orange-400', bg: 'bg-orange-500/20' },
                { label: 'Ethereum (ETH)', value: wallet.eth, icon: DollarSign, color: 'text-purple-400', bg: 'bg-purple-500/20' },
                { label: 'USDT (TRC20)', value: wallet.usdt, icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/20' },
              ].map((w, i) => (
                <div key={i} className="bg-primary rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg ${w.bg} flex items-center justify-center`}>
                      <w.icon className={`w-4 h-4 ${w.color}`} />
                    </div>
                    <span className="text-sm font-medium text-gray-300">{w.label}</span>
                  </div>
                  <code className="text-xs text-gray-400 break-all block bg-secondary rounded p-2">
                    {w.value || 'Not configured'}
                  </code>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="card overflow-hidden">
            <h3 className="text-lg font-semibold text-white mb-4 px-6 pt-6">All Transactions</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-primary/50">
                    <th className="table-header">Type</th>
                    <th className="table-header">User</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Note</th>
                    <th className="table-header">Admin</th>
                    <th className="table-header">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-primary/30 transition-colors">
                      <td className="table-cell">
                        <span className={`badge ${
                          tx.type === 'credit' || tx.type === 'deposit' ? 'badge-approved' : 
                          tx.type === 'deduct' || tx.type === 'withdrawal' ? 'badge-rejected' : 'badge-pending'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="table-cell text-gray-200">{tx.userEmail}</td>
                      <td className={`table-cell font-semibold ${
                        tx.type === 'credit' || tx.type === 'deposit' ? 'text-success' : 'text-danger'
                      }`}>
                        {tx.type === 'credit' || tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </td>
                      <td className="table-cell text-gray-400 text-xs max-w-xs truncate">{tx.note || '-'}</td>
                      <td className="table-cell text-gray-400 text-xs">{tx.adminEmail || '-'}</td>
                      <td className="table-cell text-gray-400">{new Date(tx.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan="6" className="table-cell text-center py-8 text-gray-500">No transactions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Credit Modal */}
      {showCreditModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-1">Credit Account</h3>
            <p className="text-sm text-gray-400 mb-4">{selectedUser.fullName} ({selectedUser.email})</p>
            <p className="text-sm text-gray-400 mb-4">Current Balance: ${selectedUser.balance?.toLocaleString()}</p>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={handleCredit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Amount (USD)</label>
                <input type="number" step="0.01" value={creditAmount} onChange={e => setCreditAmount(e.target.value)} className="input-field" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Note (optional)</label>
                <input type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)} className="input-field" placeholder="Reason for credit" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowCreditModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-success justify-center">
                  <CreditCard className="w-4 h-4" />
                  Credit Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deduct Modal */}
      {showDeductModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-1">Deduct from Account</h3>
            <p className="text-sm text-gray-400 mb-4">{selectedUser.fullName} ({selectedUser.email})</p>
            <p className="text-sm text-gray-400 mb-4">Current Balance: ${selectedUser.balance?.toLocaleString()}</p>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={handleDeduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Amount (USD)</label>
                <input type="number" step="0.01" value={deductAmount} onChange={e => setDeductAmount(e.target.value)} className="input-field" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Note (optional)</label>
                <input type="text" value={deductNote} onChange={e => setDeductNote(e.target.value)} className="input-field" placeholder="Reason for deduction" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowDeductModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-danger justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                  Deduct Amount
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Wallet Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">Update Wallet Addresses</h3>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={handleWalletUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Bitcoin (BTC)</label>
                <input type="text" value={walletForm.btc} onChange={e => setWalletForm({...walletForm, btc: e.target.value})} className="input-field" placeholder="bc1..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Ethereum (ETH)</label>
                <input type="text" value={walletForm.eth} onChange={e => setWalletForm({...walletForm, eth: e.target.value})} className="input-field" placeholder="0x..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">USDT (TRC20)</label>
                <input type="text" value={walletForm.usdt} onChange={e => setWalletForm({...walletForm, usdt: e.target.value})} className="input-field" placeholder="T..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowWalletModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-primary justify-center">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">Change Admin Password</h3>
            {formError && <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{formError}</div>}
            {formSuccess && <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm">{formSuccess}</div>}
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Current Password</label>
                <input type="password" value={passwordForm.current} onChange={e => setPasswordForm({...passwordForm, current: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">New Password</label>
                <input type="password" value={passwordForm.new} onChange={e => setPasswordForm({...passwordForm, new: e.target.value})} className="input-field" placeholder="Min 6 characters" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Confirm New Password</label>
                <input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})} className="input-field" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowPasswordModal(false); setFormError(''); setFormSuccess(''); }} className="flex-1 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 btn-primary justify-center">
                  <Lock className="w-4 h-4" />
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
