
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LogOut, 
  LayoutDashboard, 
  FilePlus, 
  History, 
  User as UserIcon,
  ChevronRight,
  Zap,
  Fuel,
  Trash2,
  Truck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';
import { UserRole, User, Department, DataCategory, SubmissionRecord, EmissionScope } from './types';
import { CATEGORY_CONFIG, DEPARTMENTS, MONTHS } from './constants';
import { SubmitterView } from './components/SubmitterView';
import { AdminView } from './components/AdminView';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'submit' | 'dashboard' | 'history'>('submit');

  // Load initial mock data/state
  useEffect(() => {
    const saved = localStorage.getItem('ecotrack_submissions');
    if (saved) setSubmissions(JSON.parse(saved));

    const savedUser = localStorage.getItem('ecotrack_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (name: string, dept: Department, role: UserRole) => {
    const user = { name, department: dept, role };
    setCurrentUser(user);
    localStorage.setItem('ecotrack_user', JSON.stringify(user));
    if (role === UserRole.ADMIN) setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ecotrack_user');
  };

  const addSubmission = (record: SubmissionRecord) => {
    const updated = [record, ...submissions];
    setSubmissions(updated);
    localStorage.setItem('ecotrack_submissions', JSON.stringify(updated));
  };

  const deleteSubmission = (id: string) => {
    const updated = submissions.filter(s => s.id !== id);
    setSubmissions(updated);
    localStorage.setItem('ecotrack_submissions', JSON.stringify(updated));
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-emerald-700 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6" />
          <span className="font-bold text-lg">EcoTrack</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar / Nav */}
      <aside className={`
        fixed md:static inset-0 bg-white md:w-64 border-r border-slate-200 z-40 transition-transform 
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="hidden md:flex items-center gap-2 mb-8 text-emerald-700">
            <ShieldCheck className="w-8 h-8" />
            <h1 className="font-bold text-xl tracking-tight">EcoTrack</h1>
          </div>

          <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-emerald-100 p-2 rounded-full">
                <UserIcon className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold text-sm truncate text-slate-900">{currentUser.name}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider">{currentUser.department}</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {currentUser.role === UserRole.SUBMITTER ? (
              <>
                <NavLink 
                  active={activeTab === 'submit'} 
                  onClick={() => {setActiveTab('submit'); setIsSidebarOpen(false)}}
                  icon={<FilePlus className="w-5 h-5" />}
                  label="New Submission"
                />
                <NavLink 
                  active={activeTab === 'history'} 
                  onClick={() => {setActiveTab('history'); setIsSidebarOpen(false)}}
                  icon={<History className="w-5 h-5" />}
                  label="My History"
                />
              </>
            ) : (
              <>
                <NavLink 
                  active={activeTab === 'dashboard'} 
                  onClick={() => {setActiveTab('dashboard'); setIsSidebarOpen(false)}}
                  icon={<LayoutDashboard className="w-5 h-5" />}
                  label="Admin Dashboard"
                />
                <NavLink 
                  active={activeTab === 'history'} 
                  onClick={() => {setActiveTab('history'); setIsSidebarOpen(false)}}
                  icon={<History className="w-5 h-5" />}
                  label="All Submissions"
                />
              </>
            )}
          </nav>

          <button 
            onClick={handleLogout}
            className="mt-auto flex items-center gap-3 px-4 py-3 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {activeTab === 'submit' && (
            <SubmitterView user={currentUser} onSubmit={addSubmission} />
          )}
          {activeTab === 'dashboard' && currentUser.role === UserRole.ADMIN && (
            <AdminView submissions={submissions} onDelete={deleteSubmission} />
          )}
          {activeTab === 'history' && (
            <SubmissionHistory 
              submissions={currentUser.role === UserRole.ADMIN 
                ? submissions 
                : submissions.filter(s => s.userName === currentUser.name)
              } 
              onDelete={deleteSubmission}
              canDelete={currentUser.role === UserRole.ADMIN}
            />
          )}
        </div>
      </main>
    </div>
  );
};

// --- Sub-components ---

const LoginScreen: React.FC<{ onLogin: (n: string, d: Department, r: UserRole) => void }> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [dept, setDept] = useState<Department>(Department.PRODUCTION);
  const [role, setRole] = useState<UserRole | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role) return;
    onLogin(name, dept, role);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-emerald-600 p-4 rounded-2xl shadow-lg shadow-emerald-100 mb-4">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">EcoTrack Login</h1>
          <p className="text-slate-500 text-center mt-2">Internal Manufacturing Sustainability Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none text-black"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Department</label>
            <select 
              value={dept}
              onChange={e => setDept(e.target.value as Department)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none text-black"
            >
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => setRole(UserRole.SUBMITTER)}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${role === UserRole.SUBMITTER ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 hover:border-slate-200 text-slate-400'}`}
            >
              <UserIcon className="w-6 h-6" />
              <span className="text-sm font-bold">Submitter</span>
            </button>
            <button
              type="button"
              onClick={() => setRole(UserRole.ADMIN)}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${role === UserRole.ADMIN ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 hover:border-slate-200 text-slate-400'}`}
            >
              <LayoutDashboard className="w-6 h-6" />
              <span className="text-sm font-bold">Admin</span>
            </button>
          </div>

          <button 
            type="submit"
            disabled={!role}
            className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${role ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
          >
            Enter App
            <ChevronRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

const NavLink: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100/50' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
  >
    {icon}
    <span className="font-semibold">{label}</span>
  </button>
);

const SubmissionHistory: React.FC<{ submissions: SubmissionRecord[], onDelete: (id: string) => void, canDelete?: boolean }> = ({ submissions, onDelete, canDelete }) => (
  <div className="animate-in fade-in slide-in-from-bottom-4">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-slate-900">Submission History</h2>
      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">{submissions.length} Records</span>
    </div>

    {submissions.length === 0 ? (
      <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center flex flex-col items-center">
        <Clock className="w-12 h-12 text-slate-200 mb-4" />
        <p className="text-slate-500 font-medium">No records found yet.</p>
      </div>
    ) : (
      <div className="grid gap-4">
        {submissions.map(sub => (
          <div key={sub.id} className="bg-white p-4 md:p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`p-4 rounded-2xl ${CATEGORY_CONFIG[sub.category].bgColor}`}>
              {sub.category === DataCategory.ELECTRICITY && <Zap className={CATEGORY_CONFIG[sub.category].color} />}
              {sub.category === DataCategory.FUEL && <Fuel className={CATEGORY_CONFIG[sub.category].color} />}
              {sub.category === DataCategory.WASTE && <Trash2 className={CATEGORY_CONFIG[sub.category].color} />}
              {sub.category === DataCategory.LOGISTICS && <Truck className={CATEGORY_CONFIG[sub.category].color} />}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-slate-900">{CATEGORY_CONFIG[sub.category].label}</span>
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">{sub.scope}</span>
              </div>
              <p className="text-sm text-slate-500 font-medium">Month: {sub.month} • By {sub.userName} ({sub.department})</p>
            </div>

            <div className="text-right flex flex-col items-end">
              <p className="text-lg font-bold text-slate-900">
                {sub.category === DataCategory.ELECTRICITY && `${sub.data.consumption} kWh`}
                {sub.category === DataCategory.FUEL && `${sub.data.quantity} L`}
                {sub.category === DataCategory.WASTE && `${sub.data.quantity} ${sub.data.unit}`}
                {sub.category === DataCategory.LOGISTICS && `${sub.data.distance || '0'} km`}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button 
                  onClick={() => window.open(sub.evidenceUrl, '_blank')}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded"
                >
                  <FilePlus className="w-3 h-3" />
                  View Evidence
                </button>
                {canDelete && (
                  <button 
                    onClick={() => onDelete(sub.id)}
                    className="text-xs text-red-600 hover:text-red-700 font-bold bg-red-50 px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default App;
