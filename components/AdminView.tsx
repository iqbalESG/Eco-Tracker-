
import React, { useMemo, useState } from 'react';
import { 
  Download, 
  Trash2, 
  BarChart3, 
  Users, 
  FileText, 
  CheckCircle2, 
  Clock,
  ExternalLink,
  ChevronDown,
  Lock,
  Search
} from 'lucide-react';
import { SubmissionRecord, EmissionScope, DataCategory, Department } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AdminViewProps {
  submissions: SubmissionRecord[];
  onDelete: (id: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ submissions, onDelete }) => {
  const [filterMonth, setFilterMonth] = useState('All');
  const [filterDept, setFilterDept] = useState('All');

  // Derive filter options
  const monthOptions = useMemo(() => Array.from(new Set(submissions.map(s => s.month))).sort(), [submissions]);
  const deptOptions = Object.values(Department);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const monthMatch = filterMonth === 'All' || s.month === filterMonth;
      const deptMatch = filterDept === 'All' || s.department === filterDept;
      return monthMatch && deptMatch;
    });
  }, [submissions, filterMonth, filterDept]);

  const stats = useMemo(() => {
    const total = filteredSubmissions.length;
    const scopes = {
      [EmissionScope.SCOPE_1]: filteredSubmissions.filter(s => s.scope === EmissionScope.SCOPE_1).length,
      [EmissionScope.SCOPE_2]: filteredSubmissions.filter(s => s.scope === EmissionScope.SCOPE_2).length,
      [EmissionScope.SCOPE_3_UP]: filteredSubmissions.filter(s => s.scope === EmissionScope.SCOPE_3_UP).length,
      [EmissionScope.SCOPE_3_DOWN]: filteredSubmissions.filter(s => s.scope === EmissionScope.SCOPE_3_DOWN).length,
    };

    const deptCoverage = Array.from(new Set(filteredSubmissions.map(s => s.department))).length;

    return { total, scopes, deptCoverage };
  }, [filteredSubmissions]);

  const chartData = useMemo(() => [
    { name: 'Scope 1', count: stats.scopes[EmissionScope.SCOPE_1], color: '#3b82f6' },
    { name: 'Scope 2', count: stats.scopes[EmissionScope.SCOPE_2], color: '#eab308' },
    { name: 'Scope 3 (Up)', count: stats.scopes[EmissionScope.SCOPE_3_UP], color: '#6366f1' },
    { name: 'Scope 3 (Down)', count: stats.scopes[EmissionScope.SCOPE_3_DOWN], color: '#10b981' },
  ], [stats]);

  const exportToCSV = () => {
    const headers = ['ID', 'User', 'Department', 'Month', 'Category', 'Scope', 'Value', 'Timestamp', 'Is Locked'];
    const rows = filteredSubmissions.map(s => [
      s.id,
      s.userName,
      s.department,
      s.month,
      s.category,
      s.scope,
      s.category === DataCategory.ELECTRICITY ? s.data.consumption : 
      s.category === DataCategory.FUEL ? s.data.quantity : 
      s.category === DataCategory.WASTE ? s.data.quantity : s.data.distance,
      s.timestamp,
      s.isLocked
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `ecotrack_report_${filterMonth}_${filterDept}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">ESG Command Center</h1>
          <p className="text-slate-500 font-medium">Internal audit readiness dashboard for Scope 1, 2, and 3 emissions.</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-200 transition-all"
        >
          <Download className="w-5 h-5" />
          Export Datasets
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          label="Total Submissions" 
          value={stats.total} 
          icon={<FileText className="text-emerald-600" />} 
          subtext="Verified audit trails"
        />
        <StatCard 
          label="Reporting Units" 
          value={`${stats.deptCoverage}/4`} 
          icon={<Users className="text-blue-600" />} 
          subtext="Departments active"
        />
        <StatCard 
          label="Submission Health" 
          value="Audit-Ready" 
          icon={<CheckCircle2 className="text-amber-600" />} 
          subtext="All evidence linked"
        />
        <StatCard 
          label="Monthly Status" 
          value="Open" 
          icon={<Clock className="text-indigo-600" />} 
          subtext="Closing in 4 days"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              Submission Distribution by Scope
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            Recent Log
          </h3>
          <div className="space-y-4">
            {filteredSubmissions.slice(0, 4).map(sub => (
              <div key={sub.id} className="flex items-start gap-4 pb-4 border-b border-slate-50 last:border-0">
                <div className="bg-slate-50 p-2.5 rounded-xl">
                  <FileText className="w-5 h-5 text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900 leading-tight">
                    {sub.userName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Submitted {sub.category.toLowerCase()} data for {sub.month}</p>
                </div>
              </div>
            ))}
            {filteredSubmissions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-400 text-sm italic">No records for this filter</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-900 text-lg">Central Data Repository</h3>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <select 
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-black outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Months</option>
                {monthOptions.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                value={filterDept}
                onChange={e => setFilterDept(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-black outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Departments</option>
                {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Metric</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Reported</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Audit Trail</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSubmissions.map(sub => (
                <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{sub.department}</p>
                    <p className="text-xs text-slate-500 italic">{sub.userName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-slate-800">{sub.category}</span>
                      {sub.isLocked && <Lock className="w-3 h-3 text-slate-400" />}
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase">{sub.scope}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-slate-900">
                      {sub.category === DataCategory.ELECTRICITY && `${sub.data.consumption} kWh`}
                      {sub.category === DataCategory.FUEL && `${sub.data.quantity} L`}
                      {sub.category === DataCategory.WASTE && `${sub.data.quantity} ${sub.data.unit}`}
                      {sub.category === DataCategory.LOGISTICS && `${sub.data.distance || 0} km`}
                    </p>
                    <p className="text-xs text-slate-500">{sub.month}</p>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => window.open(sub.evidenceUrl, '_blank')}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Evidence
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => onDelete(sub.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredSubmissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center flex flex-col items-center">
                    <Search className="w-8 h-8 text-slate-200 mb-2" />
                    <p className="text-slate-400 font-medium">No records match your filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: string | number, icon: React.ReactNode, subtext: string }> = ({ label, value, icon, subtext }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/40 hover:-translate-y-1 transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3.5 bg-slate-50 rounded-[1.25rem]">{icon}</div>
    </div>
    <h4 className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">{label}</h4>
    <p className="text-3xl font-black text-slate-900 mb-1">{value}</p>
    <p className="text-[11px] text-slate-400 font-medium">{subtext}</p>
  </div>
);

const ShieldCheck: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);
