import React, { useState } from 'react';
import { AppUser, Report, ReportStatus, ReportType } from '../types';
import { DEPARTMENTS } from '../mockData';
import {
  ShieldAlert,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Search,
  Filter,
  Calendar,
  Layers,
  Sparkles,
  Inbox
} from 'lucide-react';
import { motion } from 'motion/react';

interface AuthorityDashboardProps {
  user: AppUser;
  reports: Report[];
  onSelectReport: (report: Report) => void;
  onLogout: () => void;
}

export default function AuthorityDashboard({
  user,
  reports,
  onSelectReport,
  onLogout
}: AuthorityDashboardProps) {
  const [filterMode, setFilterMode] = useState<'Assigned' | 'AllDept'>('Assigned');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<ReportType | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | 'All'>('All');

  // Filter based on roles and departments
  const departmentReports = reports.filter(r => {
    // Principal and Founder can view ALL departments
    if (user.role === 'Principal' || user.role === 'Founder' || user.role === 'Super Admin') {
      return true;
    }
    // HOD and Staff see department-specific issues
    return r.department === user.department;
  });

  const assignedReports = departmentReports.filter(r => r.assignedStaffId === user.uid);

  // Statistics
  const totalAssignedCount = assignedReports.length;
  const pendingCount = departmentReports.filter(r => r.status === 'Pending').length;
  const inProgressCount = departmentReports.filter(r => r.status === 'In Progress').length;
  const resolvedCount = departmentReports.filter(r => r.status === 'Resolved').length;

  // Active reports based on mode
  const currentFeed = filterMode === 'Assigned' ? assignedReports : departmentReports;

  // Filtered reports
  const filteredFeed = currentFeed.filter(report => {
    const matchSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.category.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchSearch) return false;

    if (selectedType !== 'All' && report.type !== selectedType) return false;
    if (selectedStatus !== 'All' && report.status !== selectedStatus) return false;

    return true;
  });

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'chip-critical border-transparent font-semibold';
      case 'High': return 'chip-high border-transparent font-semibold';
      case 'Medium': return 'text-m3-dark-blue bg-m3-blue border-transparent font-semibold';
      default: return 'text-emerald-700 bg-emerald-50 border border-emerald-100 font-semibold';
    }
  };

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case 'Pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'In Progress': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Resolved': return 'chip-resolved border-transparent font-semibold';
      case 'Closed': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'Rejected': return 'chip-critical border-transparent font-semibold';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Authority Welcome */}
      <div className="bg-m3-dark-blue text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden shadow-md border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-m3-primary/20 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-blue/20 text-m3-blue text-xs font-bold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            {user.role} Workspace
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
            Welcome, <span className="text-m3-blue">{user.name}</span>
          </h2>
          <p className="text-slate-300 text-xs font-semibold">
            Department: {user.department || 'All Campus Operations'} | Securing and scaling campus operations.
          </p>
        </div>
      </div>

      {/* Metrics Counter Widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="m3-card border border-slate-200/50 p-4 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="w-10 h-10 bg-m3-blue text-m3-primary rounded-xl flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Assigned to Me</span>
            <span className="text-lg font-bold text-slate-800 leading-none mt-0.5 inline-block">{totalAssignedCount}</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-4 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Dept Pending</span>
            <span className="text-lg font-bold text-slate-800 leading-none mt-0.5 inline-block">{pendingCount}</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-4 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">In Progress</span>
            <span className="text-lg font-bold text-slate-800 leading-none mt-0.5 inline-block">{inProgressCount}</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-4 flex items-center gap-3 hover:shadow-md transition-all">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Dept Resolved</span>
            <span className="text-lg font-bold text-slate-800 leading-none mt-0.5 inline-block">{resolvedCount}</span>
          </div>
        </div>
      </div>

      {/* Main Table and Feed */}
      <div className="space-y-4">
        <div className="m3-card border border-slate-200/50 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilterMode('Assigned')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                filterMode === 'Assigned' ? 'bg-white text-m3-dark-blue shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Assigned to Me ({totalAssignedCount})
            </button>
            <button
              onClick={() => setFilterMode('AllDept')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                filterMode === 'AllDept' ? 'bg-white text-m3-dark-blue shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Dept Issues ({departmentReports.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 sm:justify-end">
            <div className="relative flex-1 max-w-xs min-w-[180px]">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Keyword or Report ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-m3-primary"
              />
            </div>

            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value as ReportType | 'All')}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            >
              <option value="All">All Types</option>
              <option value="Complaint">Complaints</option>
              <option value="Suggestion">Suggestions</option>
              <option value="Query">Queries</option>
            </select>

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as ReportStatus | 'All')}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* List of issues for actions */}
        <div className="m3-card border border-slate-200/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-m3-surface text-slate-500 font-semibold text-[10px] uppercase tracking-wider border-b border-slate-200/60">
                  <th className="p-4 pl-6">ID & Priority</th>
                  <th className="p-4">Submission Details</th>
                  <th className="p-4">Department & Category</th>
                  <th className="p-4">Author</th>
                  <th className="p-4 text-right pr-6">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredFeed.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-400 italic">
                      <Inbox className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                      No submissions matched. Clear filters or check other tabs.
                    </td>
                  </tr>
                ) : (
                  filteredFeed.map((report) => (
                    <tr
                      key={report.id}
                      onClick={() => onSelectReport(report)}
                      className="hover:bg-slate-50/70 transition-all cursor-pointer group"
                    >
                      <td className="p-4 pl-6 space-y-1.5">
                        <span className="font-mono text-slate-400 block text-[10px]">#{report.id.substring(0, 8)}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] border ${getPriorityStyle(report.priority)}`}>
                          {report.priority}
                        </span>
                      </td>

                      <td className="p-4 max-w-sm space-y-1">
                        <div className="font-bold text-slate-800 group-hover:text-m3-primary leading-snug">
                          {report.title}
                        </div>
                        <p className="text-slate-400 text-[11px] line-clamp-1">{report.description}</p>
                      </td>

                      <td className="p-4 space-y-1">
                        <span className="font-bold text-slate-700 block">{report.department}</span>
                        <span className="text-slate-400 text-[11px] block font-semibold">{report.category}</span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-slate-700 block">
                          {report.isAnonymous ? 'Anonymous' : report.authorName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      <td className="p-4 text-right pr-6 space-y-1.5">
                        <span className={`inline-block text-[10px] font-bold border px-2 py-0.5 rounded-full ${getStatusBadge(report.status)}`}>
                          {report.status}
                        </span>
                        {report.assignedStaffName && (
                          <div className="text-[10px] text-slate-400 font-semibold">
                            Assigned to: {report.assignedStaffName.split(' ')[1]}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
