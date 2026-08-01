import React, { useState } from 'react';
import { AppUser, Report, ReportType, ReportStatus, SystemNotification } from '../types';
import { INITIAL_REPORTS } from '../mockData';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  FileText,
  Bell,
  User,
  LogOut,
  TrendingUp,
  MapPin,
  Calendar,
  MessageSquare,
  Sparkles,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface StudentDashboardProps {
  user: AppUser;
  reports: Report[];
  notifications: SystemNotification[];
  onOpenSubmitForm: () => void;
  onSelectReport: (report: Report) => void;
  onSupportReport: (reportId: string) => void;
  onMarkNotificationAsRead: (id: string) => void;
  onLogout: () => void;
  userVotes: string[]; // Report IDs supported by current user
}

export default function StudentDashboard({
  user,
  reports,
  notifications,
  onOpenSubmitForm,
  onSelectReport,
  onSupportReport,
  onMarkNotificationAsRead,
  onLogout,
  userVotes
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'All' | 'My'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<ReportType | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | 'All'>('All');
  const [showNotifications, setShowNotifications] = useState(false);

  // Student specific reports
  const studentReports = reports.filter(r => r.authorId === user.uid);
  const totalSubmitted = studentReports.length;
  const pendingReports = studentReports.filter(r => r.status !== 'Resolved' && r.status !== 'Closed' && r.status !== 'Rejected').length;
  const resolvedReports = studentReports.filter(r => r.status === 'Resolved').length;

  // Unread notifications
  const unreadNotifications = notifications.filter(n => !n.isRead);

  // Filtering reports
  const filteredReports = reports.filter(report => {
    // Tab filter
    if (activeTab === 'My' && report.authorId !== user.uid) return false;
    
    // Search keyword
    const matchSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchSearch) return false;

    // Type filter
    if (selectedType !== 'All' && report.type !== selectedType) return false;

    // Status filter
    if (selectedStatus !== 'All' && report.status !== selectedStatus) return false;

    return true;
  });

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

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'chip-critical border-transparent font-semibold';
      case 'High': return 'chip-high border-transparent font-semibold';
      case 'Medium': return 'text-m3-dark-blue bg-m3-blue border-transparent font-semibold';
      default: return 'text-emerald-700 bg-emerald-50 border border-emerald-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-m3-dark-blue text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-md border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-m3-primary/20 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-blue/20 text-m3-blue text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-m3-blue" />
            CAMPUS VOICE STUDENT portal
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
            Welcome back, <span className="text-m3-blue">{user.name}</span>
          </h2>
          <p className="text-slate-300 text-xs font-medium">
            Representing {user.department || 'General Academic'}. Your actions streamline campus management.
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl relative transition-colors border border-white/10"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce"></span>
            )}
          </button>
          <button
            onClick={onOpenSubmitForm}
            className="px-5 py-3 bg-m3-primary hover:bg-[#08429E] text-white text-xs font-bold rounded-3xl flex items-center gap-1.5 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            Submit New Issue
          </button>
        </div>
      </div>

      {/* Notifications Drawer */}
      {showNotifications && (
        <div className="m3-card border border-slate-200/50 p-4 space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-m3-primary" />
              Notifications ({unreadNotifications.length} Unread)
            </h4>
            <button
              onClick={() => setShowNotifications(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              Close
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">No notifications yet.</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    onMarkNotificationAsRead(notif.id);
                    const report = reports.find(r => r.id === notif.reportId);
                    if (report) onSelectReport(report);
                  }}
                  className={`p-3 rounded-2xl border text-xs cursor-pointer hover:bg-slate-50 transition-colors flex justify-between items-start gap-2 ${
                    notif.isRead ? 'bg-white border-slate-100 text-slate-500' : 'bg-m3-blue/40 border-m3-blue text-slate-800 font-bold'
                  }`}
                >
                  <div>
                    <p className="font-bold">{notif.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{notif.text}</p>
                  </div>
                  {!notif.isRead && (
                    <span className="w-1.5 h-1.5 bg-m3-primary rounded-full flex-shrink-0 mt-1"></span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Numerical Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="m3-card border border-slate-200/50 p-5 flex items-center gap-4 hover:shadow-md">
          <div className="w-12 h-12 bg-m3-blue text-m3-primary rounded-2xl flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">My Total Reports</span>
            <span className="text-2xl font-bold text-slate-800 leading-none mt-1 inline-block">{totalSubmitted}</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-5 flex items-center gap-4 hover:shadow-md">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">Pending Issues</span>
            <span className="text-2xl font-bold text-slate-800 leading-none mt-1 inline-block">{pendingReports}</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-5 flex items-center gap-4 hover:shadow-md">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">Resolved Reports</span>
            <span className="text-2xl font-bold text-slate-800 leading-none mt-1 inline-block">{resolvedReports}</span>
          </div>
        </div>
      </div>

      {/* Main Filter and Reports Loop */}
      <div className="space-y-4">
        <div className="m3-card border border-slate-200/50 p-4 flex flex-wrap items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('All')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'All' ? 'bg-white text-m3-dark-blue shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Public Board
            </button>
            <button
              onClick={() => setActiveTab('My')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'My' ? 'bg-white text-m3-dark-blue shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              My Submissions
            </button>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2 flex-1 sm:justify-end">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xs min-w-[180px]">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search Title, Tag or ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-m3-primary"
              />
            </div>

            {/* Type Dropdown */}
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

            {/* Status Dropdown */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as ReportStatus | 'All')}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Reports Cards Feed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReports.length === 0 ? (
            <div className="col-span-full m3-card border border-slate-200/50 p-12 text-center space-y-3">
              <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-700">No reports found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No submissions matched your current filter criteria. Feel free to submit a brand new report.
              </p>
            </div>
          ) : (
            filteredReports.map((report) => {
              const supportedByMe = userVotes.includes(report.id);
              const isMine = report.authorId === user.uid;

              return (
                <div
                  key={report.id}
                  className="m3-card border border-slate-200/50 hover:border-m3-primary/30 p-5 hover:shadow-md transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-m3-primary bg-m3-blue px-2 py-0.5 rounded-full uppercase">
                          {report.type}
                        </span>
                        <span className={`text-[10px] font-semibold border px-2 py-0.2 rounded-full ${getStatusBadge(report.status)}`}>
                          {report.status}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">#{report.id.substring(0, 8)}</span>
                    </div>

                    <h4
                      onClick={() => onSelectReport(report)}
                      className="font-bold text-slate-800 hover:text-m3-primary text-sm leading-snug cursor-pointer line-clamp-2"
                    >
                      {report.title}
                    </h4>

                    <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
                      {report.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      <span>Tag: {report.category}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Voting triggers */}
                      {!isMine && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSupportReport(report.id);
                          }}
                          className={`px-3 py-1.5 rounded-3xl text-[11px] font-bold transition-all flex items-center gap-1 ${
                            supportedByMe
                              ? 'bg-m3-primary text-white'
                              : 'bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600'
                          }`}
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Support ({report.supportersCount})</span>
                        </button>
                      )}
                      {isMine && (
                        <span className="px-3 py-1.5 bg-m3-surface border border-slate-200/55 text-slate-400 font-semibold text-[10px] rounded-3xl">
                          My Submission
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
