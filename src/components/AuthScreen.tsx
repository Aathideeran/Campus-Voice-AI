import React, { useState } from 'react';
import { AppUser, UserRole } from '../types';
import { INITIAL_USERS, DEPARTMENTS } from '../mockData';
import { BookOpen, ShieldAlert, CheckCircle2, Key, Mail, User, Briefcase, Sparkles, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthScreenProps {
  onLoginSuccess: (user: AppUser) => void;
  currentUser: AppUser | null;
  onLogout: () => void;
  onUpdateProfile?: (updatedUser: AppUser) => void;
}

export default function AuthScreen({ onLoginSuccess, currentUser, onLogout, onUpdateProfile }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Student');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Edit profile state
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editDept, setEditDept] = useState(currentUser?.department || DEPARTMENTS[0]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Look for matching user in mock/seeded users
    const matched = INITIAL_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (matched) {
      onLoginSuccess(matched);
      setSuccess("Logged in successfully!");
    } else if (email && password) {
      // Create new transient student
      const newUser: AppUser = {
        uid: `user-${Date.now()}`,
        email: email,
        name: email.split('@')[0].toUpperCase(),
        role: 'Student',
        department: DEPARTMENTS[0],
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(newUser);
      setSuccess("Logged in successfully as new Student!");
    } else {
      setError("Please fill in both email and password.");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !name || !password) {
      setError("Please complete all required fields.");
      return;
    }

    const newUser: AppUser = {
      uid: `user-${Date.now()}`,
      email,
      name,
      role,
      department: role === 'Student' ? department : (role === 'Founder' || role === 'Principal' ? 'Administration' : department),
      createdAt: new Date().toISOString()
    };

    onLoginSuccess(newUser);
    setSuccess("Registered successfully!");
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email) {
      setError("Please enter your registered email address.");
      return;
    }
    setSuccess(`A password reset link has been simulated to ${email}`);
    setIsResetting(false);
  };

  const selectQuickUser = (user: AppUser) => {
    onLoginSuccess(user);
    setSuccess(`Logged in as ${user.name} (${user.role})`);
  };

  const handleUpdateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !onUpdateProfile) return;
    
    const updated: AppUser = {
      ...currentUser,
      name: editName,
      department: editDept
    };
    onUpdateProfile(updated);
    setIsEditingProfile(false);
    setSuccess("Profile updated successfully!");
    setTimeout(() => setSuccess(null), 3000);
  };

  if (currentUser) {
    return (
      <div className="m3-card max-w-md mx-auto p-6 sm:p-8 border border-slate-200/50">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-m3-primary" />
          User Profile
        </h2>
        {success && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {isEditingProfile ? (
          <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
              <select
                value={editDept}
                onChange={e => setEditDept(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 text-xs font-bold bg-m3-primary hover:bg-[#08429E] text-white rounded-3xl shadow-sm transition"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-m3-surface p-5 rounded-3xl border border-slate-200/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-m3-blue text-m3-dark-blue rounded-full flex items-center justify-center font-bold text-lg">
                  {currentUser.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">{currentUser.name}</h3>
                  <p className="text-xs text-slate-500">{currentUser.email}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200/60 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">System Role</span>
                  <span className="font-bold text-m3-primary bg-m3-blue px-2.5 py-0.5 rounded-full inline-block mt-1">
                    {currentUser.role}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Department</span>
                  <span className="font-semibold text-slate-700 block mt-1">
                    {currentUser.department || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditName(currentUser.name);
                  setEditDept(currentUser.department || DEPARTMENTS[0]);
                  setIsEditingProfile(true);
                }}
                className="flex-1 py-2.5 text-xs font-bold border border-slate-200 hover:bg-slate-50 rounded-3xl text-slate-600 text-center transition"
              >
                Edit Profile
              </button>
              <button
                onClick={onLogout}
                className="flex-1 py-2.5 text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-3xl text-center transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-6xl mx-auto px-4 py-8">
      {/* Intro Brand Section */}
      <div className="lg:col-span-7 space-y-6">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-m3-blue text-m3-dark-blue text-xs font-bold tracking-wider">
          <Sparkles className="w-4 h-4 text-m3-primary animate-pulse" />
          POWERED BY GEMINI 3.5 FLASH
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-none">
          CampusVoice <span className="text-m3-primary">AI</span>
        </h1>
        
        <p className="text-slate-600 text-base max-w-xl leading-relaxed">
          An intelligent Student Grievance, Query & Suggestion Management platform. Powered by Google Gemini to auto-classify category, assign priority, route escalations, and deliver deep analytics to college management.
        </p>

        {/* Highlight Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200/50 p-5 rounded-3xl flex gap-3 shadow-2xs">
            <div className="p-2 bg-m3-blue rounded-xl h-9 w-9 flex items-center justify-center text-m3-primary">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Smart Auto-Routing</h4>
              <p className="text-slate-500 text-xs mt-0.5">Instant report type detection, category mapping & priority assignment.</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200/50 p-5 rounded-3xl flex gap-3 shadow-2xs">
            <div className="p-2 bg-indigo-50 rounded-xl h-9 w-9 flex items-center justify-center text-indigo-600">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Double Submission Shield</h4>
              <p className="text-slate-500 text-xs mt-0.5">Duplicate detection system allows student support voting on existing issues.</p>
            </div>
          </div>
        </div>

        {/* Developer Sandbox Login */}
        <div className="bg-white border border-slate-200/50 p-5 rounded-3xl shadow-2xs">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            Developer Sandbox Accounts (Fast-Pass Roles)
          </h3>
          <div className="flex flex-wrap gap-2">
            {INITIAL_USERS.map((user) => (
              <button
                key={user.uid}
                onClick={() => selectQuickUser(user)}
                className="px-3.5 py-2 bg-m3-surface border border-slate-200 hover:border-m3-primary hover:bg-m3-blue text-slate-700 hover:text-m3-primary rounded-3xl text-xs font-semibold shadow-2xs transition-all flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {user.role} ({user.name.split(' ')[0]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Auth Box Column */}
      <div className="lg:col-span-5 m3-card p-6 sm:p-8 border border-slate-200/50">
        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 text-rose-700 text-xs font-medium rounded-xl flex items-center gap-2 border border-rose-100">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 p-3.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-xl flex items-center gap-2 border border-emerald-100">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {isResetting ? (
          /* Password Reset */
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="text-center pb-2">
              <h2 className="text-2xl font-black text-slate-800">Reset Password</h2>
              <p className="text-xs text-slate-500 mt-1">We will simulate standard email recovery loops.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Registered Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="student@campus.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-m3-primary hover:bg-[#08429E] text-white font-bold text-sm rounded-3xl transition-all shadow-sm"
            >
              Send Reset Link
            </button>
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsResetting(false)}
                className="text-xs text-m3-primary font-bold hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        ) : isRegistering ? (
          /* Register Form */
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="text-center pb-2">
              <h2 className="text-2xl font-black text-slate-800">Create Account</h2>
              <p className="text-xs text-slate-500 mt-1">Register as a Student or Staff member</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Arjun Kumar"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="student@campus.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">System Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value as UserRole)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
              >
                <option value="Student">Student</option>
                <option value="Staff">Staff / Department Member</option>
                <option value="Class Advisor">Class Advisor</option>
                <option value="HOD">Head of Department (HOD)</option>
                <option value="Principal">College Principal</option>
                <option value="Founder">Founder / Management Board</option>
              </select>
            </div>

            {role !== 'Founder' && role !== 'Principal' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Department</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
                >
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-m3-primary hover:bg-[#08429E] text-white font-bold text-sm rounded-3xl transition-all shadow-sm"
            >
              Sign Up
            </button>

            <div className="text-center pt-2">
              <p className="text-xs text-slate-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-m3-primary font-bold hover:underline"
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>
        ) : (
          /* Login Form */
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-center pb-2">
              <h2 className="text-2xl font-black text-slate-800">Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">Access your CampusVoice AI workspace</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="student@campus.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-500">Password</label>
                <button
                  type="button"
                  onClick={() => setIsResetting(true)}
                  className="text-xs text-m3-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-m3-primary hover:bg-[#08429E] text-white font-bold text-sm rounded-3xl transition-all shadow-sm"
            >
              Sign In
            </button>

            <div className="text-center pt-2">
              <p className="text-xs text-slate-500">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="text-m3-primary font-bold hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
