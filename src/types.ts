export type UserRole =
  | 'Student'
  | 'Staff'
  | 'Class Advisor'
  | 'HOD'
  | 'Principal'
  | 'Founder'
  | 'Super Admin';

export type ReportType = 'Complaint' | 'Suggestion' | 'Query';

export type ReportStatus =
  | 'Pending'
  | 'Assigned'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved'
  | 'Closed'
  | 'Rejected';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string; // e.g. "Computer Science", "Mechanical", "Administration"
  createdAt: string;
}

export interface EscalationHistoryItem {
  step: string;
  date: string;
  fromRole: string;
  toRole: string;
  details: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  type: ReportType;
  category: string;
  department: string;
  imageUrl?: string;
  isAnonymous: boolean;
  location?: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  createdAt: string;
  status: ReportStatus;
  priority: PriorityLevel;
  supportersCount: number;
  assignedStaffId?: string;
  assignedStaffName?: string;
  currentEscalationLevel: number; // 0 = Staff, 1 = Class Advisor, 2 = HOD, 3 = Principal, 4 = Founder
  escalationHistory?: EscalationHistoryItem[];
  supportedByMe?: boolean; // Client runtime flag
}

export interface Reply {
  id: string;
  reportId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
  isInternal: boolean;
}

export interface SupportVote {
  id: string;
  reportId: string;
  userId: string;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  userId: string;
  title: string;
  text: string;
  createdAt: string;
  isRead: boolean;
  reportId?: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string; // e.g. "Create", "Status Change", "Reply", "Escalation"
  targetId: string;
  details: string;
  createdAt: string;
}

export interface AIAnalysisResult {
  detectedType: ReportType;
  category: string;
  department: string;
  suggestedAuthority: string;
  priority: PriorityLevel;
  priorityExplanation: string;
  isDuplicate: boolean;
  duplicateOfId?: string;
  duplicateOfTitle?: string;
  analysisExplanation: string;
}

export interface AIWeeklyReportResult {
  mostReportedIssues: string;
  departmentPerformance: string;
  averageResponseTime: string;
  mostDelayedIssues: string;
  trendingProblems: string;
  topSuggestions: string;
  frequentlyAskedQueries: string;
  recommendations: string;
  generatedAt: string;
}
