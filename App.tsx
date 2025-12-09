import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'; // Using HashRouter as per instructions
import { Dashboard } from './components/Dashboard';
import { JobDetail } from './components/JobDetail';
import { Job } from './types';
import { INITIAL_JOBS } from './constants';
import { LayoutDashboard, Briefcase } from 'lucide-react';

const STORAGE_KEY = 'freelanceflow_jobs';

function AppContent() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'detail'>('list');
  const [selectedJob, setSelectedJob] = useState<Job | undefined>(undefined);

  // Load Data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setJobs(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse jobs', e);
        setJobs(INITIAL_JOBS);
      }
    } else {
      setJobs(INITIAL_JOBS);
    }
  }, []);

  // Save Data
  useEffect(() => {
    if (jobs.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    }
  }, [jobs]);

  const handleCreateJob = () => {
    setSelectedJob(undefined);
    setCurrentView('detail');
  };

  const handleSelectJob = (job: Job) => {
    setSelectedJob(job);
    setCurrentView('detail');
  };

  const handleSaveJob = (updatedJob: Job) => {
    if (selectedJob) {
      // Update existing
      setJobs(prev => prev.map(j => j.id === updatedJob.id ? updatedJob : j));
    } else {
      // Create new
      setJobs(prev => [updatedJob, ...prev]);
    }
    setCurrentView('list');
  };

  const handleDeleteJob = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
    setCurrentView('list');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 h-auto md:h-screen sticky top-0 overflow-y-auto z-20">
        <div className="p-6 border-b border-gray-100">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                <Briefcase className="text-blue-600 w-6 h-6" />
                FreelanceFlow
            </h1>
        </div>
        <nav className="p-4 space-y-1">
            <button 
                onClick={() => setCurrentView('list')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${currentView === 'list' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
            >
                <LayoutDashboard className="w-5 h-5" />
                Tổng quan Jobs
            </button>
            
            <div className="pt-6 pb-2 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Công việc gần đây
            </div>
            <div className="space-y-1">
                {jobs.slice(0, 5).map(job => (
                    <button 
                        key={job.id}
                        onClick={() => handleSelectJob(job)}
                        className={`w-full text-left px-4 py-2 text-sm truncate rounded-lg transition-colors ${selectedJob?.id === job.id && currentView === 'detail' ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                    >
                        {job.title}
                    </button>
                ))}
            </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
            {currentView === 'list' ? (
                <Dashboard 
                    jobs={jobs} 
                    onSelectJob={handleSelectJob}
                    onCreateJob={handleCreateJob}
                />
            ) : (
                <JobDetail 
                    job={selectedJob}
                    onSave={handleSaveJob}
                    onCancel={() => setCurrentView('list')}
                    onDelete={handleDeleteJob}
                />
            )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}