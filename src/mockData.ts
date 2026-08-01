import { Report, AppUser, Reply } from './types';

export const DEPARTMENTS = [
  "CS Department",
  "Mechanical Department",
  "Electrical Department",
  "Facilities & Infrastructure",
  "Student Welfare",
  "Administration",
  "Accounts & Finance"
];

export const CATEGORIES: { [key: string]: string[] } = {
  "Academic": ["Faculty", "Class Advisor", "HOD", "Department Office"],
  "Administration": ["Principal", "Founder", "Management"],
  "Facilities": ["Hostel", "Transport", "Library", "Computer Lab", "Wi-Fi", "Classroom", "Canteen", "Water", "Electricity", "Washroom", "Housekeeping"],
  "Student Services": ["Placement Cell", "Scholarship", "Accounts", "Medical", "Security", "Clubs"],
  "Others": ["General"]
};

export const INITIAL_USERS: AppUser[] = [
  {
    uid: "student-1",
    email: "student@campus.edu",
    name: "Arjun Kumar",
    role: "Student",
    department: "CS Department",
    createdAt: new Date().toISOString()
  },
  {
    uid: "student-2",
    email: "student2@campus.edu",
    name: "Priya Sharma",
    role: "Student",
    department: "Electrical Department",
    createdAt: new Date().toISOString()
  },
  {
    uid: "staff-1",
    email: "staff@campus.edu",
    name: "Prof. Rajesh Ram",
    role: "Staff",
    department: "CS Department",
    createdAt: new Date().toISOString()
  },
  {
    uid: "advisor-1",
    email: "advisor@campus.edu",
    name: "Dr. Ananya Rao",
    role: "Class Advisor",
    department: "CS Department",
    createdAt: new Date().toISOString()
  },
  {
    uid: "hod-1",
    email: "hod@campus.edu",
    name: "Dr. Srinivasan Murthy",
    role: "HOD",
    department: "CS Department",
    createdAt: new Date().toISOString()
  },
  {
    uid: "principal-1",
    email: "principal@campus.edu",
    name: "Dr. Joseph Fernandez",
    role: "Principal",
    department: "Administration",
    createdAt: new Date().toISOString()
  },
  {
    uid: "founder-1",
    email: "founder@campus.edu",
    name: "Shri. R. K. V. Prasad",
    role: "Founder",
    department: "Administration",
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: "rep-1",
    title: "Unstable Wi-Fi connection in Hostel Block C",
    description: "The Wi-Fi in Hostel Block C drops connection every 5 minutes. It is impossible to complete lab submissions or attend evening coding classes. Over 50 students on the floor are experiencing this.",
    type: "Complaint",
    category: "Wi-Fi",
    department: "Facilities & Infrastructure",
    isAnonymous: false,
    location: "Hostel Block C, 3rd Floor",
    authorId: "student-1",
    authorName: "Arjun Kumar",
    authorEmail: "student@campus.edu",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "In Progress",
    priority: "High",
    supportersCount: 42,
    currentEscalationLevel: 1,
    assignedStaffId: "staff-1",
    assignedStaffName: "Prof. Rajesh Ram",
    escalationHistory: [
      {
        step: "Assignment",
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: "System",
        toRole: "Staff",
        details: "Routed to IT Facilities Staff based on Wi-Fi category."
      },
      {
        step: "Escalation",
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: "Staff",
        toRole: "Class Advisor",
        details: "Unresolved; escalated to Hostels Advisor Dr. Ananya Rao."
      }
    ]
  },
  {
    id: "rep-2",
    title: "Request for Machine Learning Reference Textbooks",
    description: "The library lacks reference textbooks for the new ML elective. Requesting the library committee to purchase standard reference materials.",
    type: "Suggestion",
    category: "Library",
    department: "CS Department",
    isAnonymous: false,
    authorId: "student-1",
    authorName: "Arjun Kumar",
    authorEmail: "student@campus.edu",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Under Review",
    priority: "Low",
    supportersCount: 15,
    currentEscalationLevel: 0,
    assignedStaffId: "advisor-1",
    assignedStaffName: "Dr. Ananya Rao"
  },
  {
    id: "rep-3",
    title: "National Scholarship Portal (NSP) verification schedule",
    description: "When will the college verify the scholarship applications submitted on NSP? The portal deadline is next Monday, and my profile still says 'Pending Institutional Verification'. Please help.",
    type: "Query",
    category: "Scholarship",
    department: "Accounts & Finance",
    isAnonymous: true,
    authorId: "student-2",
    authorName: "Anonymous Student",
    authorEmail: "student2@campus.edu",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Pending",
    priority: "High",
    supportersCount: 4,
    currentEscalationLevel: 0
  }
];

export const INITIAL_REPLIES: Reply[] = [
  {
    id: "reply-1",
    reportId: "rep-1",
    authorId: "staff-1",
    authorName: "Prof. Rajesh Ram",
    authorRole: "Staff",
    text: "I inspected the router on the 3rd floor. The hardware lights are green, but there seems to be an IP address conflict on the sub-gateway. I am coordinating with the central network admin.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isInternal: false
  }
];
