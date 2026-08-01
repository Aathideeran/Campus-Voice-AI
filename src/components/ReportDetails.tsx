import React, { useState } from 'react';
import { Report, AppUser, Reply, ReportStatus, UserRole } from '../types';
import { DEPARTMENTS } from '../mockData';
import {
  MessageSquare,
  Clock,
  User,
  Shield,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Flag,
  Share2,
  Trash2,
  Edit2,
  Lock,
  MessageCircle,
  TrendingUp,
  MapPin,
  Calendar,
  X,
  FileText
} from 'lucide-react';

interface ReportDetailsProps {
  report: Report;
  currentUser: AppUser;
  replies: Reply[];
  onAddReply: (text: string, isInternal: boolean) => void;
  onUpdateStatus: (status: ReportStatus) => void;
  onAssignStaff: (staffId: string, staffName: string) => void;
  onEscalate: (details: string) => void;
  onDeleteReport: (reportId: string) => void;
  onEditReport?: (reportId: string, newTitle: string, newDesc: string) => void;
  onClose: () => void;
  onSupport: (reportId: string) => void;
  isSupportedByMe: boolean;
  staffUsers: AppUser[];
}

export default function ReportDetails({
  report,
  currentUser,
  replies,
  onAddReply,
  onUpdateStatus,
  onAssignStaff,
  onEscalate,
  onDeleteReport,
  onEditReport,
  onClose,
  onSupport,
  isSupportedByMe,
  staffUsers
}: ReportDetailsProps) {
  const [replyText, setReplyText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [escalationDetails, setEscalationDetails] = useState('');
  const [showEscalationForm, setShowEscalationForm] = useState(false);

  // Edit fields
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(report.title);
  const [editDesc, setEditDesc] = useState(report.description);

  const isAuthor = report.authorId === currentUser.uid;
  const isStudent = currentUser.role === 'Student';
  const isStaffOrAbove = currentUser.role !== 'Student';

  // Role permissions checking
  const canUpdateStatus = isStaffOrAbove;
  const canAssign = ['HOD', 'Principal', 'Founder', 'Super Admin'].includes(currentUser.role);
  const canEscalate = isStaffOrAbove && report.status !== 'Resolved' && report.status !== 'Closed';

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onAddReply(replyText, isInternal);
    setReplyText('');
    setIsInternal(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onEditReport && editTitle && editDesc) {
      onEditReport(report.id, editTitle, editDesc);
      setIsEditing(false);
    }
  };

  // Filter replies based on role. Students cannot see internal replies.
  const visibleReplies = replies.filter(r => {
    if (!r.isInternal) return true;
    return currentUser.role !== 'Student'; // Only staff can see internal replies
  });

  const getStatusColor = (status: ReportStatus) => {
    switch (status) {
      case 'Pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Assigned': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Under Review': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'In Progress': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'Resolved': return 'chip-resolved border-transparent';
      case 'Closed': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Rejected': return 'chip-critical border-transparent';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'chip-critical';
      case 'High': return 'chip-high';
      case 'Medium': return 'text-m3-dark-blue bg-m3-blue';
      default: return 'bg-emerald-100 text-emerald-700';
    }
  };

  const nextEscalationTarget = (currentLevel: number): string => {
    switch (currentLevel) {
      case 0: return 'Class Advisor';
      case 1: return 'HOD (Head of Department)';
      case 2: return 'Principal';
      case 3: return 'Founder / Board of Management';
      default: return 'Board of Directors';
    }
  };

  return (
    <div className="m3-card p-6 sm:p-8 space-y-6">
      {/* Header Info */}
      <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-m3-primary bg-m3-blue px-2.5 py-1 rounded-full uppercase">
              {report.type}
            </span>
            <span className={`text-xs font-bold border px-2.5 py-0.5 rounded-full ${getStatusColor(report.status)}`}>
              {report.status}
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${getPriorityColor(report.priority)}`}>
              {report.priority}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {report.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(report.createdAt).toLocaleDateString()}
            </span>
            <span className="font-semibold text-slate-600">Category: {report.category}</span>
            <span className="font-semibold text-slate-600">Dept: {report.department}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {isEditing ? (
        /* Edit Form */
        <form onSubmit={handleEditSubmit} className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Edit Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-m3-primary font-bold"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Edit Description</label>
            <textarea
              rows={4}
              value={editDesc}
              onChange={e => setEditDesc(e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-m3-primary font-medium text-slate-700"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 hover:bg-slate-200 text-slate-500 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-m3-primary hover:bg-[#08429E] text-white text-xs font-bold rounded-3xl shadow-xs"
            >
              Update Submission
            </button>
          </div>
        </form>
      ) : (
        /* View Content */
        <div className="space-y-4">
          <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed font-medium">
            {report.description}
          </p>

          {report.location && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-100 inline-block">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>Location: {report.location}</span>
            </div>
          )}

          {report.imageUrl && (
            <div className="mt-4 border border-slate-100 rounded-xl overflow-hidden max-h-60 max-w-md">
              <img
                src={report.imageUrl}
                alt="Reference attachment"
                className="object-cover w-full h-full"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Submission authorship footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold text-xs">
                {report.isAnonymous ? 'A' : report.authorName.charAt(0)}
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-semibold">Submitted By</span>
                <span className="text-xs font-bold text-slate-700">
                  {report.isAnonymous ? 'Anonymous Student' : report.authorName}
                </span>
              </div>
            </div>

            {report.assignedStaffName && (
              <div className="bg-m3-blue/50 border border-m3-blue px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold text-m3-dark-blue">
                <User className="w-4 h-4" />
                <span>Assigned: {report.assignedStaffName}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 py-3 bg-slate-50 px-4 rounded-3xl border border-slate-100">
        {!isAuthor && (
          <button
            onClick={() => onSupport(report.id)}
            className={`px-4 py-2 text-xs font-bold rounded-3xl transition-all flex items-center gap-1.5 shadow-2xs ${
              isSupportedByMe
                ? 'bg-m3-primary text-white'
                : 'bg-white border border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{isSupportedByMe ? 'Supported' : 'Support Issue'}</span>
            <span className="bg-white/20 text-xs px-1.5 py-0.5 rounded-full">
              {report.supportersCount}
            </span>
          </button>
        )}

        {isAuthor && report.status === 'Pending' && (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-3xl transition-all flex items-center gap-1 shadow-2xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit Submission
            </button>
            <button
              onClick={() => onDeleteReport(report.id)}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-3xl transition-all flex items-center gap-1 border border-rose-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Report
            </button>
          </>
        )}

        {/* Administration Actions */}
        {isStaffOrAbove && (
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {canUpdateStatus && (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowStatusDropdown(!showStatusDropdown);
                    setShowAssignDropdown(false);
                    setShowEscalationForm(false);
                  }}
                  className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-3xl flex items-center gap-1"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Status: {report.status}
                </button>
                {showStatusDropdown && (
                  <div className="absolute left-0 bottom-full mb-1 bg-white border border-slate-200 rounded-2xl shadow-lg z-20 p-1 w-44">
                    {(['Pending', 'Assigned', 'Under Review', 'In Progress', 'Resolved', 'Rejected'] as ReportStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          onUpdateStatus(st);
                          setShowStatusDropdown(false);
                        }}
                        className="w-full text-left p-2.5 text-xs font-bold hover:bg-slate-50 text-slate-700 rounded-lg"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {canAssign && (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowAssignDropdown(!showAssignDropdown);
                    setShowStatusDropdown(false);
                    setShowEscalationForm(false);
                  }}
                  className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-3xl flex items-center gap-1"
                >
                  <User className="w-4 h-4 text-blue-600" />
                  Assign Staff
                </button>
                {showAssignDropdown && (
                  <div className="absolute left-0 bottom-full mb-1 bg-white border border-slate-200 rounded-2xl shadow-lg z-20 p-1 w-52 max-h-48 overflow-y-auto">
                    {staffUsers.length === 0 ? (
                      <div className="p-2 text-xs text-slate-400">No staff available</div>
                    ) : (
                      staffUsers.map((su) => (
                        <button
                          key={su.uid}
                          onClick={() => {
                            onAssignStaff(su.uid, su.name);
                            setShowAssignDropdown(false);
                          }}
                          className="w-full text-left p-2.5 text-xs hover:bg-slate-50 text-slate-700 rounded-lg font-semibold block"
                        >
                          {su.name} ({su.role})
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {canEscalate && (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowEscalationForm(!showEscalationForm);
                    setShowStatusDropdown(false);
                    setShowAssignDropdown(false);
                  }}
                  className="px-3 py-2 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 text-xs font-bold rounded-3xl flex items-center gap-1"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Escalate
                </button>
                {showEscalationForm && (
                  <div className="absolute right-0 bottom-full mb-1 bg-white border border-slate-200 rounded-2xl shadow-lg z-20 p-3 w-72 space-y-2">
                    <h4 className="text-xs font-bold text-slate-800">
                      Escalate to {nextEscalationTarget(report.currentEscalationLevel)}
                    </h4>
                    <p className="text-[10px] text-slate-500">Provide official reason or context for this escalation.</p>
                    <input
                      type="text"
                      placeholder="e.g. Unresolved after 4 days, requiring advisor intervention"
                      value={escalationDetails}
                      onChange={e => setEscalationDetails(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-m3-primary"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setShowEscalationForm(false)}
                        className="px-2.5 py-1 text-slate-500 text-[10px] font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (escalationDetails.trim()) {
                            onEscalate(escalationDetails);
                            setEscalationDetails('');
                            setShowEscalationForm(false);
                          }
                        }}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold rounded-3xl"
                      >
                        Confirm Escalation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Escalation History Timeline */}
      {report.escalationHistory && report.escalationHistory.length > 0 && (
        <div className="space-y-3 bg-amber-50/50 border border-amber-100 p-4 rounded-2xl">
          <div className="flex items-center gap-1 text-amber-800 font-bold text-xs uppercase tracking-wider">
            <Shield className="w-4 h-4 text-amber-600" />
            Audit Escalation History
          </div>
          <div className="relative border-l border-amber-200 pl-4 space-y-3 mt-2 ml-1">
            {report.escalationHistory.map((esc, i) => (
              <div key={i} className="relative text-xs">
                <span className="absolute -left-6 top-1 w-3.5 h-3.5 bg-amber-600 border-2 border-white rounded-full"></span>
                <div className="font-bold text-slate-800 flex justify-between">
                  <span>{esc.step}</span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {new Date(esc.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-[10px] text-amber-800 font-medium">
                  Moved from <span className="font-bold">{esc.fromRole}</span> to <span className="font-bold">{esc.toRole}</span>
                </div>
                <p className="text-slate-500 text-[11px] mt-0.5 italic">{esc.details}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Replies and Chat Section */}
      <div className="space-y-4 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-slate-500" />
          Timeline & Replies ({visibleReplies.length})
        </h3>

        {/* Message Thread */}
        <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
          {visibleReplies.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4">No comments or activity log replies yet.</p>
          ) : (
            visibleReplies.map((reply) => (
              <div
                key={reply.id}
                className={`p-3 rounded-2xl border text-xs relative ${
                  reply.isInternal
                    ? 'bg-rose-50/50 border-rose-100 text-rose-950 ml-6'
                    : reply.authorRole !== 'Student'
                    ? 'bg-slate-50 border-slate-100 text-slate-800'
                    : 'bg-blue-50/40 border-blue-100/30 text-slate-800 mr-6'
                }`}
              >
                {reply.isInternal && (
                  <div className="absolute top-2.5 right-3 flex items-center gap-1 text-[9px] font-bold text-rose-700 uppercase bg-rose-100 px-1.5 py-0.5 rounded">
                    <Lock className="w-3 h-3" />
                    Internal Note
                  </div>
                )}
                <div className="flex justify-between items-center font-bold text-slate-700 mb-1">
                  <span className="flex items-center gap-1">
                    {reply.authorName}
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded-sm ml-1 uppercase">
                      {reply.authorRole}
                    </span>
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    {new Date(reply.createdAt).toLocaleDateString()} {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="font-medium leading-relaxed">{reply.text}</p>
              </div>
            ))
          )}
        </div>

        {/* Reply Submission Field */}
        <form onSubmit={handleReplySubmit} className="space-y-2.5">
          <textarea
            rows={2}
            placeholder="Write a message, reply or update notes..."
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-m3-primary font-medium"
            required
          />
          <div className="flex justify-between items-center">
            {isStaffOrAbove ? (
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isInternal}
                  onChange={e => setIsInternal(e.target.checked)}
                  className="rounded text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
                />
                <span className="text-[11px] font-semibold text-rose-700 flex items-center gap-0.5 select-none">
                  <Lock className="w-3 h-3 text-rose-600" />
                  Staff Only (Internal Note)
                </span>
              </label>
            ) : (
              <div></div>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-m3-primary hover:bg-[#08429E] text-white font-bold text-xs rounded-3xl shadow-xs transition"
            >
              Send Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
