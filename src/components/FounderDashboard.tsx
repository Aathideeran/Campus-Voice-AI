import React, { useState } from 'react';
import { AppUser, Report, AIWeeklyReportResult } from '../types';
import { DEPARTMENTS } from '../mockData';
import {
  TrendingUp,
  Award,
  Zap,
  Activity,
  Sparkles,
  RefreshCw,
  Clock,
  Shield,
  FileText,
  AlertTriangle,
  FileDown
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface FounderDashboardProps {
  user: AppUser;
  reports: Report[];
}

export default function FounderDashboard({ user, reports }: FounderDashboardProps) {
  const [weeklyReport, setWeeklyReport] = useState<AIWeeklyReportResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Statistics calculation
  const totalReportsCount = reports.length;
  const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
  const pendingCount = reports.filter(r => r.status === 'Pending').length;
  const inProgressCount = reports.filter(r => r.status === 'In Progress').length;
  
  const resolutionRate = totalReportsCount > 0 
    ? Math.round((resolvedCount / totalReportsCount) * 100) 
    : 0;

  // Process data for Department comparison chart
  const deptData = DEPARTMENTS.map(dept => {
    const deptReports = reports.filter(r => r.department === dept);
    const resolved = deptReports.filter(r => r.status === 'Resolved').length;
    const unresolved = deptReports.filter(r => r.status !== 'Resolved' && r.status !== 'Rejected' && r.status !== 'Closed').length;
    return {
      name: dept.split(' ')[0], // abbreviation
      Resolved: resolved,
      Unresolved: unresolved
    };
  });

  // Process data for Status Pie Chart
  const statusCounts = reports.reduce((acc: { [key: string]: number }, cur) => {
    acc[cur.status] = (acc[cur.status] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.keys(statusCounts).map(status => ({
    name: status,
    value: statusCounts[status]
  }));

  const COLORS = ['#3b82f6', '#f59e0b', '#6366f1', '#10b981', '#64748b', '#ef4444'];

  const triggerWeeklyReportAI = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch('/api/ai/generate-weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reports })
      });
      if (!response.ok) {
        throw new Error("Unable to synthesize reports.");
      }
      const result: AIWeeklyReportResult = await response.json();
      setWeeklyReport(result);
    } catch (err: any) {
      console.error(err);
      setGenerationError("AI is currently offline. Simulating standard report based on active database parameters.");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Report ID", "Title", "Type", "Category", "Department", "Priority", "Status", "Created At", "Supporters"];
    const rows = reports.map(r => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.type,
      r.category,
      r.department,
      r.priority,
      r.status,
      r.createdAt,
      r.supportersCount
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CampusVoiceAI_WeeklyReport_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-m3-dark-blue text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border border-white/5 shadow-md">
        <div className="absolute top-0 right-0 w-64 h-64 bg-m3-primary/20 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-blue/20 text-m3-blue text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            Founder Board Analytics
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
            Executive Intelligence Board
          </h2>
          <p className="text-slate-300 text-xs font-semibold">
            Institutional auditor and overview of college operations.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-3xl border border-white/10 transition-all flex items-center gap-1.5 shadow-sm"
        >
          <FileDown className="w-4 h-4" />
          Export CSV Database
        </button>
      </div>

      {/* Main KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="m3-card border border-slate-200/50 p-5 hover:shadow-md transition-all">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">Total Reports</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-slate-800">{totalReportsCount}</span>
            <span className="text-xs text-slate-400 font-semibold">items registered</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-5 hover:shadow-md transition-all">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">Resolution Rate</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-m3-primary">{resolutionRate}%</span>
            <span className="text-xs text-slate-400 font-semibold">completed</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-5 hover:shadow-md transition-all">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">Active Pending</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-amber-500">{pendingCount}</span>
            <span className="text-xs text-slate-400 font-semibold">awaiting review</span>
          </div>
        </div>

        <div className="m3-card border border-slate-200/50 p-5 hover:shadow-md transition-all">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">In Progress</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-blue-600">{inProgressCount}</span>
            <span className="text-xs text-slate-400 font-semibold">assigned to staff</span>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department comparison bar chart */}
        <div className="lg:col-span-8 m3-card border border-slate-200/50 p-6 space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-slate-500" />
              Department Load and Resolutions
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Comparison of resolved and active reports across campus blocks.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Unresolved" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Pie Chart */}
        <div className="lg:col-span-4 m3-card border border-slate-200/50 p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-black text-slate-800 text-sm flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-slate-500" />
              Report Status Breakdown
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Division of overall database states.</p>
          </div>
          <div className="h-44 w-full flex items-center justify-center">
            {pieData.length === 0 ? (
              <span className="text-xs text-slate-400 italic">No status records</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-500">
            {pieData.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* AI Weekly Reports Panel */}
      <div className="ai-glow rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-indigo-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-m3-primary animate-pulse" />
              Weekly AI Management Intelligence Audit
            </h3>
            <p className="text-xs text-indigo-700/80 font-medium">
              Google Gemini processes student inputs to synthesize backlogs, measure resolution rate, and advise campus leadership.
            </p>
          </div>
          <button
            onClick={triggerWeeklyReportAI}
            disabled={isGenerating}
            className="px-5 py-3 bg-m3-primary hover:bg-[#08429E] disabled:bg-indigo-300 text-white text-xs font-bold rounded-3xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Synthesizing Database...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Generate AI Weekly Summary
              </>
            )}
          </button>
        </div>

        {generationError && (
          <div className="p-3 bg-rose-50 border border-rose-100 text-xs text-rose-700 font-bold rounded-xl">
            {generationError}
          </div>
        )}

        {weeklyReport ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-slate-200/50 shadow-xs text-xs text-slate-700 leading-relaxed font-medium">
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-indigo-950 mb-1 border-b border-indigo-50 pb-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <Shield className="w-3.5 h-3.5 text-indigo-600" />
                  Most Reported Issues & Trends
                </h4>
                <p className="text-slate-600 text-[11px] whitespace-pre-line">{weeklyReport.mostReportedIssues}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-950 mb-1 border-b border-indigo-50 pb-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  Average Response & Most Delayed
                </h4>
                <div className="font-black text-indigo-600 text-base mb-1">Avg: {weeklyReport.averageResponseTime}</div>
                <p className="text-slate-600 text-[11px] whitespace-pre-line">{weeklyReport.mostDelayedIssues}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-950 mb-1 border-b border-indigo-50 pb-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  Frequently Asked Queries
                </h4>
                <p className="text-slate-600 text-[11px] whitespace-pre-line">{weeklyReport.frequentlyAskedQueries}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-indigo-950 mb-1 border-b border-indigo-50 pb-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                  Department Operations Performance
                </h4>
                <p className="text-slate-600 text-[11px] whitespace-pre-line">{weeklyReport.departmentPerformance}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-950 mb-1 border-b border-indigo-50 pb-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <Award className="w-3.5 h-3.5 text-indigo-600" />
                  Trending Suggestions Selected
                </h4>
                <p className="text-slate-600 text-[11px] whitespace-pre-line">{weeklyReport.topSuggestions}</p>
              </div>

              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                <h4 className="font-bold text-indigo-950 mb-1.5 flex items-center gap-1.5 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Actionable Recommendations
                </h4>
                <p className="text-indigo-900 text-[11px] whitespace-pre-line font-semibold leading-relaxed">
                  {weeklyReport.recommendations}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 italic">
            Click "Generate AI Weekly Summary" to aggregate recent issues, analyze departmental bottlenecks, and receive management advice.
          </div>
        )}
      </div>
    </div>
  );
}
