import React, { useState } from 'react';
import { ReportType, PriorityLevel, AIAnalysisResult, Report } from '../types';
import { CATEGORIES, DEPARTMENTS } from '../mockData';
import { Sparkles, ShieldAlert, ArrowRight, HelpCircle, MapPin, Image, EyeOff, CheckCircle2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface ReportFormProps {
  onSubmit: (reportData: Partial<Report>) => void;
  onSupportExisting: (reportId: string) => void;
  existingReports: Report[];
  onCancel: () => void;
}

export default function ReportForm({ onSubmit, onSupportExisting, existingReports, onCancel }: ReportFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ReportType>('Complaint');
  const [category, setCategory] = useState('General');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Duplicate states
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  // Handle auto categories based on submission type
  const handleTypeChange = (newType: ReportType) => {
    setType(newType);
    if (newType === 'Query') {
      setCategory('Scholarship');
    } else if (newType === 'Suggestion') {
      setCategory('Library');
    } else {
      setCategory('General');
    }
  };

  const runAIAnalysis = async () => {
    if (!title || !description) {
      setAnalysisError("Please provide both a title and description for Gemini analysis.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAiResult(null);

    try {
      const response = await fetch('/api/ai/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          type,
          existingReports
        })
      });

      if (!response.ok) {
        throw new Error("Failed to process analysis.");
      }

      const data: AIAnalysisResult = await response.json();
      setAiResult(data);
      
      // Auto-populate detected fields
      setType(data.detectedType);
      setCategory(data.category);
      setDepartment(data.department);
      
      if (data.isDuplicate) {
        setShowDuplicateWarning(true);
      }
    } catch (err: any) {
      console.error(err);
      setAnalysisError("Unable to reach Gemini Assistant. Set fields manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    // Double check duplicate on submit if not analyzed yet
    if (!aiResult) {
      const matched = existingReports.find(r => r.title.toLowerCase().includes(title.toLowerCase()) || title.toLowerCase().includes(r.title.toLowerCase()));
      if (matched) {
        setAiResult({
          detectedType: type,
          category,
          department,
          suggestedAuthority: "Staff",
          priority: "Medium",
          priorityExplanation: "System matched a potentially similar title.",
          isDuplicate: true,
          duplicateOfId: matched.id,
          duplicateOfTitle: matched.title,
          analysisExplanation: "Duplicate warning based on title overlap match."
        });
        setShowDuplicateWarning(true);
        return;
      }
    }

    onSubmit({
      title,
      description,
      type,
      category,
      department,
      location,
      imageUrl: imageUrl || undefined,
      isAnonymous,
      priority: aiResult?.priority || 'Medium',
    });
  };

  return (
    <div className="m3-card max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Submit New Issue</h2>
          <p className="text-xs text-slate-500">Report complaints, suggestions or general academic queries</p>
        </div>
        <button
          onClick={onCancel}
          className="px-3.5 py-1.5 hover:bg-slate-100 text-slate-500 text-xs font-semibold rounded-3xl transition"
        >
          Cancel
        </button>
      </div>

      {showDuplicateWarning && aiResult?.isDuplicate && (
        <div className="mb-6 p-4 bg-amber-50/50 border border-amber-200 rounded-2xl space-y-3">
          <div className="flex gap-2 text-amber-800">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
            <div>
              <h4 className="font-bold text-sm">Similar Active Issue Found!</h4>
              <p className="text-xs text-amber-700 mt-1">
                Another student has already submitted: <span className="font-semibold italic">"{aiResult.duplicateOfTitle}"</span>.
                Supporting existing reports aggregates votes to alert campus management faster!
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 text-xs">
            <button
              onClick={() => setShowDuplicateWarning(false)}
              className="px-3.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold rounded-3xl"
            >
              Submit Anyway
            </button>
            <button
              onClick={() => {
                if (aiResult.duplicateOfId) {
                  onSupportExisting(aiResult.duplicateOfId);
                }
              }}
              className="px-4 py-1.5 bg-m3-primary hover:bg-[#08429E] text-white font-bold rounded-3xl shadow-xs flex items-center gap-1 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Support Existing Report
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleFinalSubmit} className="space-y-5">
        <div className="grid grid-cols-3 gap-2">
          {(['Complaint', 'Suggestion', 'Query'] as ReportType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTypeChange(t)}
              className={`py-2.5 rounded-3xl text-xs font-bold transition-all border ${
                type === t
                  ? 'bg-m3-blue/60 border border-m3-primary text-m3-dark-blue shadow-2xs'
                  : 'bg-m3-surface border-slate-200 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Report Title</label>
          <input
            type="text"
            placeholder="e.g. Broken ceiling fan in Class A-3 or Delay in transport bus schedule"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-m3-primary font-medium text-slate-800"
            required
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Detailed Description</label>
            <button
              type="button"
              onClick={runAIAnalysis}
              disabled={isAnalyzing || !title || !description}
              className="text-xs font-bold text-m3-primary hover:text-m3-primary/85 disabled:text-slate-400 flex items-center gap-1 transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Analyzing with Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-m3-primary" />
                  Detect Category (AI)
                </>
              )}
            </button>
          </div>
          <textarea
            rows={4}
            placeholder="Describe the issue with timestamps, specific blocks/rooms, and impact..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-m3-primary font-medium text-slate-800"
            required
          />
        </div>

        {aiResult && (
          <div className="ai-glow p-4 rounded-2xl space-y-3">
            <div className="flex items-center gap-1.5 text-indigo-950 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-m3-primary animate-pulse" />
              Gemini Smart Router Detection
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold">Category</span>
                <span className="font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md inline-block mt-1">
                  {aiResult.category}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Department</span>
                <span className="font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md inline-block mt-1 truncate max-w-full">
                  {aiResult.department}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Authority Router</span>
                <span className="font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md inline-block mt-1">
                  {aiResult.suggestedAuthority}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">AI Priority Score</span>
                <span className={`font-semibold px-2 py-0.5 rounded-md inline-block mt-1 ${
                  aiResult.priority === 'Critical' ? 'chip-critical' :
                  aiResult.priority === 'High' ? 'chip-high' :
                  aiResult.priority === 'Medium' ? 'text-m3-dark-blue bg-m3-blue' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {aiResult.priority}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 italic leading-snug">
              <span className="font-bold text-m3-primary">Priority Reason:</span> {aiResult.priorityExplanation}
            </p>
          </div>
        )}

        {analysisError && (
          <div className="p-2.5 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-600 font-semibold">
            {analysisError}
          </div>
        )}

        {/* Manual Fallback Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            >
              {Object.keys(CATEGORIES).map((group) => (
                <optgroup key={group} label={group}>
                  {CATEGORIES[group].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Location (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Block C, Room 302"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide flex items-center gap-1">
              <Image className="w-3.5 h-3.5" />
              Reference Image URL (Optional)
            </label>
            <input
              type="url"
              placeholder="e.g. https://images.com/issue.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-m3-primary"
            />
          </div>
        </div>

        {/* Anonymous and Submit row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-slate-300 text-m3-primary focus:ring-m3-primary h-4 w-4"
            />
            <span className="text-xs font-semibold text-slate-600 select-none flex items-center gap-1 group-hover:text-slate-800">
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              Submit Anonymously
            </span>
          </label>

          <button
            type="submit"
            className="px-6 py-2.5 bg-m3-primary hover:bg-[#08429E] text-white font-bold text-xs rounded-3xl shadow-xs transition-all flex items-center gap-1"
          >
            Submit Issue
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
