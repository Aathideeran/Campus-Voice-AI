import React, { useState, useEffect } from 'react';
import { AppUser, Report, Reply, SystemNotification, ReportStatus } from './types';
import { INITIAL_USERS, INITIAL_REPORTS, INITIAL_REPLIES, DEPARTMENTS } from './mockData';
import AuthScreen from './components/AuthScreen';
import StudentDashboard from './components/StudentDashboard';
import AuthorityDashboard from './components/AuthorityDashboard';
import FounderDashboard from './components/FounderDashboard';
import ReportForm from './components/ReportForm';
import ReportDetails from './components/ReportDetails';
import { Sparkles, MessageCircle, LogOut, Grid, HelpCircle, Layers, Bell, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const cached = localStorage.getItem('cv_current_user');
    return cached ? JSON.parse(cached) : null;
  });

  // Reports database state
  const [reports, setReports] = useState<Report[]>(() => {
    const cached = localStorage.getItem('cv_reports');
    return cached ? JSON.parse(cached) : INITIAL_REPORTS;
  });

  // Replies database state
  const [replies, setReplies] = useState<Reply[]>(() => {
    const cached = localStorage.getItem('cv_replies');
    return cached ? JSON.parse(cached) : INITIAL_REPLIES;
  });

  // Notifications database state
  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const cached = localStorage.getItem('cv_notifications');
    return cached ? JSON.parse(cached) : [
      {
        id: "notif-init",
        userId: "student-1",
        title: "Welcome to CampusVoice AI!",
        text: "Your portal is activated. Submit complaints or recommendations.",
        createdAt: new Date().toISOString(),
        isRead: false
      }
    ];
  });

  // Track upvotes/votes of current user
  const [userVotes, setUserVotes] = useState<string[]>(() => {
    const cached = localStorage.getItem('cv_user_votes');
    return cached ? JSON.parse(cached) : [];
  });

  // Modals state
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isAddingReport, setIsAddingReport] = useState(false);

  // Active view tab for Founders/Super Admins who can toggle between the analytical Founder Dashboard and standard Authority workflow
  const [executiveView, setExecutiveView] = useState<'Dashboard' | 'GrievanceFeed'>('Dashboard');

  // Synchronize with localStorage to persist state changes
  useEffect(() => {
    localStorage.setItem('cv_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('cv_replies', JSON.stringify(replies));
  }, [replies]);

  useEffect(() => {
    localStorage.setItem('cv_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('cv_user_votes', JSON.stringify(userVotes));
  }, [userVotes]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cv_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cv_current_user');
    }
  }, [currentUser]);

  // Synchronize selected report details if updated in lists
  useEffect(() => {
    if (selectedReport) {
      const updated = reports.find(r => r.id === selectedReport.id);
      if (updated) {
        setSelectedReport(updated);
      }
    }
  }, [reports]);

  const handleLoginSuccess = (user: AppUser) => {
    setCurrentUser(user);
    // Add custom login notification
    const newNotif: SystemNotification = {
      id: `notif-login-${Date.now()}`,
      userId: user.uid,
      title: "Security Verification",
      text: `Logged in successfully as ${user.role} on ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedReport(null);
    setIsAddingReport(false);
  };

  const handleUpdateProfile = (updatedUser: AppUser) => {
    setCurrentUser(updatedUser);
  };

  // Submission Handling
  const handleCreateReport = (reportData: Partial<Report>) => {
    if (!currentUser) return;

    const newReport: Report = {
      id: `rep-${Date.now().toString().slice(-6)}`,
      title: reportData.title || '',
      description: reportData.description || '',
      type: reportData.type || 'Complaint',
      category: reportData.category || 'General',
      department: reportData.department || DEPARTMENTS[0],
      imageUrl: reportData.imageUrl,
      isAnonymous: reportData.isAnonymous || false,
      location: reportData.location,
      authorId: currentUser.uid,
      authorName: currentUser.name,
      authorEmail: currentUser.email,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      priority: reportData.priority || 'Medium',
      supportersCount: 0,
      currentEscalationLevel: 0,
      escalationHistory: []
    };

    setReports(prev => [newReport, ...prev]);
    setIsAddingReport(false);

    // Notify user
    const studentNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      userId: currentUser.uid,
      title: "Grievance Logged",
      text: `Your ${newReport.type} regarding "${newReport.title}" was submitted successfully. Tracking code: #${newReport.id}`,
      createdAt: new Date().toISOString(),
      isRead: false,
      reportId: newReport.id
    };
    setNotifications(prev => [studentNotif, ...prev]);

    // Create a reply/history message as an automatic activity log
    const systemReply: Reply = {
      id: `rep-log-${Date.now()}`,
      reportId: newReport.id,
      authorId: "system",
      authorName: "CampusVoice AI",
      authorRole: "System Router",
      text: `AI evaluated description and assigned Category: ${newReport.category}, routed to ${newReport.department} with priority ${newReport.priority}.`,
      createdAt: new Date().toISOString(),
      isInternal: false
    };
    setReplies(prev => [...prev, systemReply]);
  };

  // Supporting Existing Submissions (Upvotes)
  const handleSupportReport = (reportId: string) => {
    if (!currentUser) return;
    
    const alreadyVoted = userVotes.includes(reportId);
    let updatedVotes = [...userVotes];

    if (alreadyVoted) {
      // Remove support
      updatedVotes = updatedVotes.filter(id => id !== reportId);
      setReports(prev =>
        prev.map(r => r.id === reportId ? { ...r, supportersCount: Math.max(0, r.supportersCount - 1) } : r)
      );
    } else {
      // Add support
      updatedVotes.push(reportId);
      setReports(prev =>
        prev.map(r => r.id === reportId ? { ...r, supportersCount: r.supportersCount + 1 } : r)
      );

      // Create a support confirmation notification
      const supportNotif: SystemNotification = {
        id: `notif-support-${Date.now()}`,
        userId: currentUser.uid,
        title: "Support Added",
        text: `You have successfully backed the report for: "${reports.find(r => r.id === reportId)?.title}"`,
        createdAt: new Date().toISOString(),
        isRead: false,
        reportId: reportId
      };
      setNotifications(prev => [supportNotif, ...prev]);
    }

    setUserVotes(updatedVotes);
  };

  // Status Modification
  const handleUpdateStatus = (reportId: string, newStatus: ReportStatus) => {
    if (!currentUser) return;

    setReports(prev =>
      prev.map(r => {
        if (r.id === reportId) {
          // Notify the author
          const statusNotif: SystemNotification = {
            id: `notif-status-${Date.now()}`,
            userId: r.authorId,
            title: "Report Status Update",
            text: `Your report "${r.title}" is now marked as "${newStatus}" by ${currentUser.name}.`,
            createdAt: new Date().toISOString(),
            isRead: false,
            reportId: r.id
          };
          setNotifications(old => [statusNotif, ...old]);

          return { ...r, status: newStatus };
        }
        return r;
      })
    );

    // Create an update log reply
    const logReply: Reply = {
      id: `rep-log-${Date.now()}`,
      reportId: reportId,
      authorId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      text: `Status was updated to: ${newStatus}`,
      createdAt: new Date().toISOString(),
      isInternal: false
    };
    setReplies(prev => [...prev, logReply]);
  };

  // Forwarding / Staff Assignment
  const handleAssignStaff = (reportId: string, staffId: string, staffName: string) => {
    if (!currentUser) return;

    setReports(prev =>
      prev.map(r => {
        if (r.id === reportId) {
          // Notify the assigned staff member
          const staffNotif: SystemNotification = {
            id: `notif-assign-${Date.now()}`,
            userId: staffId,
            title: "New Report Assigned",
            text: `You have been assigned to look into: "${r.title}" by ${currentUser.name}.`,
            createdAt: new Date().toISOString(),
            isRead: false,
            reportId: r.id
          };
          setNotifications(old => [staffNotif, ...old]);

          return {
            ...r,
            assignedStaffId: staffId,
            assignedStaffName: staffName,
            status: 'Assigned' as ReportStatus
          };
        }
        return r;
      })
    );

    const logReply: Reply = {
      id: `rep-log-${Date.now()}`,
      reportId: reportId,
      authorId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      text: `Assigned this issue to staff member ${staffName}.`,
      createdAt: new Date().toISOString(),
      isInternal: false
    };
    setReplies(prev => [...prev, logReply]);
  };

  // Multi-tier Escalation Trigger
  const handleEscalateReport = (reportId: string, details: string) => {
    if (!currentUser) return;

    setReports(prev =>
      prev.map(r => {
        if (r.id === reportId) {
          const nextLevel = Math.min(r.currentEscalationLevel + 1, 4);
          
          let fromRoleStr = currentUser.role;
          let toRoleStr = 'HOD';
          if (nextLevel === 2) toRoleStr = 'Principal';
          if (nextLevel >= 3) toRoleStr = 'Founder';

          const historyItem = {
            step: `Escalation Stage ${nextLevel}`,
            date: new Date().toISOString(),
            fromRole: fromRoleStr,
            toRole: toRoleStr,
            details: details
          };

          const updatedHistory = r.escalationHistory ? [...r.escalationHistory, historyItem] : [historyItem];

          // Alert original author
          const authorNotif: SystemNotification = {
            id: `notif-esc-author-${Date.now()}`,
            userId: r.authorId,
            title: "Issue Escalated",
            text: `Your unresolved issue "${r.title}" has been escalated to ${toRoleStr} for review.`,
            createdAt: new Date().toISOString(),
            isRead: false,
            reportId: r.id
          };
          setNotifications(old => [authorNotif, ...old]);

          return {
            ...r,
            currentEscalationLevel: nextLevel,
            escalationHistory: updatedHistory,
            status: 'Under Review' as ReportStatus // transition to review during escalation
          };
        }
        return r;
      })
    );

    const logReply: Reply = {
      id: `rep-log-${Date.now()}`,
      reportId: reportId,
      authorId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      text: `Escalation triggered: ${details}`,
      createdAt: new Date().toISOString(),
      isInternal: false
    };
    setReplies(prev => [...prev, logReply]);
  };

  // Add Comment/Reply to Report Thread
  const handleAddReply = (reportId: string, text: string, isInternal: boolean) => {
    if (!currentUser) return;

    const newReply: Reply = {
      id: `reply-${Date.now()}`,
      reportId,
      authorId: currentUser.uid,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      text,
      createdAt: new Date().toISOString(),
      isInternal
    };

    setReplies(prev => [...prev, newReply]);

    // Send notifications to corresponding students/advisors
    const targetReport = reports.find(r => r.id === reportId);
    if (targetReport && currentUser.uid !== targetReport.authorId && !isInternal) {
      const authorNotif: SystemNotification = {
        id: `notif-reply-${Date.now()}`,
        userId: targetReport.authorId,
        title: "New Reply on Report",
        text: `${currentUser.name} commented on: "${targetReport.title}"`,
        createdAt: new Date().toISOString(),
        isRead: false,
        reportId: targetReport.id
      };
      setNotifications(prev => [authorNotif, ...prev]);
    }
  };

  // Delete Pending Report Before Review
  const handleDeleteReport = (reportId: string) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    setReplies(prev => prev.filter(rep => rep.reportId !== reportId));
    setSelectedReport(null);
  };

  // Edit Pending Report Before Review
  const handleEditReport = (reportId: string, newTitle: string, newDesc: string) => {
    setReports(prev =>
      prev.map(r => r.id === reportId ? { ...r, title: newTitle, description: newDesc } : r)
    );
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  // Derived datasets
  const staffUsers = INITIAL_USERS.filter(u => u.role === 'Staff' || u.role === 'Class Advisor');

  return (
    <div className="min-h-screen bg-m3-bg text-slate-800 antialiased font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 bg-white border-b border-slate-200/60 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-m3-primary rounded-xl flex items-center justify-center text-white shadow-md">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1">
                CampusVoice <span className="text-m3-primary font-bold text-xs bg-m3-blue px-2 py-0.5 rounded-md">AI</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Student & Admin Gateway • Sleek</p>
            </div>
          </div>

          {currentUser && (
            <div className="flex items-center gap-4">
              {/* Executive switcher for principal/founder */}
              {['Founder', 'Principal', 'Super Admin'].includes(currentUser.role) && (
                <div className="hidden sm:flex gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setExecutiveView('Dashboard')}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      executiveView === 'Dashboard' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Leader Dashboard
                  </button>
                  <button
                    onClick={() => setExecutiveView('GrievanceFeed')}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      executiveView === 'GrievanceFeed' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Action Queue
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-black text-slate-800 block">{currentUser.name}</span>
                  <span className="text-[10px] text-m3-primary font-bold bg-m3-blue px-2 py-0.5 rounded-md inline-block mt-0.5 uppercase">
                    {currentUser.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {!currentUser ? (
          /* Authentication Screen */
          <AuthScreen
            onLoginSuccess={handleLoginSuccess}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        ) : isAddingReport ? (
          /* Report Submission Form Modal */
          <ReportForm
            onSubmit={handleCreateReport}
            onSupportExisting={(repId) => {
              handleSupportReport(repId);
              setIsAddingReport(false);
            }}
            existingReports={reports}
            onCancel={() => setIsAddingReport(false)}
          />
        ) : selectedReport ? (
          /* Report Detailed Workspace Modal */
          <ReportDetails
            report={selectedReport}
            currentUser={currentUser}
            replies={replies.filter(r => r.reportId === selectedReport.id)}
            onAddReply={(text, isInternal) => handleAddReply(selectedReport.id, text, isInternal)}
            onUpdateStatus={(status) => handleUpdateStatus(selectedReport.id, status)}
            onAssignStaff={(staffId, name) => handleAssignStaff(selectedReport.id, staffId, name)}
            onEscalate={(details) => handleEscalateReport(selectedReport.id, details)}
            onDeleteReport={handleDeleteReport}
            onEditReport={handleEditReport}
            onClose={() => setSelectedReport(null)}
            onSupport={handleSupportReport}
            isSupportedByMe={userVotes.includes(selectedReport.id)}
            staffUsers={staffUsers}
          />
        ) : currentUser.role === 'Student' ? (
          /* Student Portal Workspace */
          <StudentDashboard
            user={currentUser}
            reports={reports}
            notifications={notifications.filter(n => n.userId === currentUser.uid)}
            onOpenSubmitForm={() => setIsAddingReport(true)}
            onSelectReport={setSelectedReport}
            onSupportReport={handleSupportReport}
            onMarkNotificationAsRead={handleMarkNotificationAsRead}
            onLogout={handleLogout}
            userVotes={userVotes}
          />
        ) : ['Founder', 'Principal', 'Super Admin'].includes(currentUser.role) && executiveView === 'Dashboard' ? (
          /* High-level Founder Chart Dashboard */
          <FounderDashboard
            user={currentUser}
            reports={reports}
          />
        ) : (
          /* General Department / Action Feed Workspace (for staff, advisors, HODs, or executives in Feed view) */
          <AuthorityDashboard
            user={currentUser}
            reports={reports}
            onSelectReport={setSelectedReport}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Safe Minimal Footer */}
      <footer className="bg-white border-t border-slate-100 py-4 text-center text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-auto">
        CampusVoice AI Gateway • Security Verified Role Workspace
      </footer>
    </div>
  );
}
