import React, { useState, useMemo } from 'react';
import { Job, Priority, WorkStatus } from '../types';
import { formatCurrency, formatDate, getPriorityColor, getStatusColor, getDaysRemaining } from '../utils';
import { SubTaskTree } from './SubTaskTree';
import { Search, Filter, Plus, AlertCircle, ChevronRight, ChevronDown, FolderTree } from 'lucide-react';

interface DashboardProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onCreateJob: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ jobs, onSelectJob, onCreateJob }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [expandedJobs, setExpandedJobs] = useState<Set<string>>(new Set());

  const toggleExpandJob = (e: React.MouseEvent, jobId: string) => {
    e.stopPropagation(); // Prevent row click
    setExpandedJobs(prev => {
        const next = new Set(prev);
        if (next.has(jobId)) next.delete(jobId);
        else next.add(jobId);
        return next;
    });
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchSearch = job.title.toLowerCase().includes(search.toLowerCase()) || 
                          job.source.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'All' || job.workStatus === filterStatus;
      const matchPriority = filterPriority === 'All' || job.priority === filterPriority;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [jobs, search, filterStatus, filterPriority]);

  // Stats
  const totalRevenue = jobs.reduce((sum, job) => sum + job.totalAmount, 0);
  const pendingRevenue = jobs.reduce((sum, job) => sum + (job.totalAmount - job.depositPaid), 0);
  const activeJobs = jobs.filter(j => j.workStatus === WorkStatus.Doing || j.workStatus === WorkStatus.Pending).length;

  const inputClass = "bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";

  return (
    <div className="space-y-6 pb-10">
      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Đang thực hiện</p>
            <p className="text-2xl font-bold text-blue-600">{activeJobs} Jobs</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Tổng doanh thu dự kiến</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Tiền chờ thu</p>
            <p className="text-2xl font-bold text-orange-600">{formatCurrency(pendingRevenue)}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row justify-between gap-4 items-center">
        <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
                type="text" 
                placeholder="Tìm kiếm công việc, khách hàng..." 
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm ${inputClass}`}
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
             <div className="relative">
                <select 
                    className={`appearance-none pl-9 pr-8 py-2.5 rounded-lg cursor-pointer shadow-sm text-sm ${inputClass}`}
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="All">Tất cả trạng thái</option>
                    {Object.values(WorkStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
             </div>
             <div className="relative">
                <select 
                    className={`appearance-none pl-9 pr-8 py-2.5 rounded-lg cursor-pointer shadow-sm text-sm ${inputClass}`}
                    value={filterPriority}
                    onChange={e => setFilterPriority(e.target.value)}
                >
                    <option value="All">Tất cả ưu tiên</option>
                    {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <AlertCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
             </div>
             <button 
                onClick={onCreateJob}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all whitespace-nowrap"
             >
                <Plus className="w-5 h-5" /> <span className="hidden sm:inline">Tạo Job</span>
             </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                        <th className="p-4 w-10"></th>
                        <th className="p-4 font-semibold">Công việc / Khách hàng</th>
                        <th className="p-4 font-semibold">Deadline</th>
                        <th className="p-4 font-semibold">Trạng thái</th>
                        <th className="p-4 font-semibold text-right">Thanh toán</th>
                        <th className="p-4 font-semibold w-10"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredJobs.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="p-8 text-center text-gray-500">
                                Không tìm thấy công việc nào.
                            </td>
                        </tr>
                    ) : (
                        filteredJobs.map(job => {
                            const daysRemaining = getDaysRemaining(job.deadline);
                            const remainingMoney = job.totalAmount - job.depositPaid;
                            const isExpanded = expandedJobs.has(job.id);
                            const subTaskCount = job.subTasks?.length || 0;

                            return (
                                <React.Fragment key={job.id}>
                                    <tr 
                                        onClick={() => onSelectJob(job)}
                                        className={`cursor-pointer transition-colors group ${isExpanded ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                                    >
                                        <td className="p-4 text-center">
                                            {subTaskCount > 0 && (
                                                <button 
                                                    onClick={(e) => toggleExpandJob(e, job.id)}
                                                    className="p-1 hover:bg-blue-100 rounded text-gray-400 hover:text-blue-600 transition-colors"
                                                    title={isExpanded ? "Thu gọn task con" : "Xem task con"}
                                                >
                                                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                                                </button>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</span>
                                                <span className="text-xs text-gray-500">{job.source}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-gray-700">{formatDate(job.deadline)}</span>
                                                {daysRemaining <= 3 && job.workStatus !== WorkStatus.Done && job.workStatus !== WorkStatus.Closed && (
                                                    <span className="text-xs text-red-500 font-medium">Còn {daysRemaining} ngày</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2 flex-wrap">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(job.workStatus)}`}>
                                                    {job.workStatus}
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(job.priority)}`}>
                                                    {job.priority}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="text-sm font-medium text-gray-900">{formatCurrency(job.totalAmount)}</span>
                                                {remainingMoney > 0 ? (
                                                    <span className="text-xs text-orange-500">Còn thiếu: {formatCurrency(remainingMoney)}</span>
                                                ) : (
                                                    <span className="text-xs text-green-600">Đã thanh toán</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-400">
                                            <ChevronRight className="w-5 h-5 group-hover:text-gray-600" />
                                        </td>
                                    </tr>
                                    {isExpanded && (
                                        <tr className="bg-gray-50/50">
                                            <td colSpan={6} className="p-0 border-b border-blue-100">
                                                <div className="p-4 pl-16">
                                                    <div className="flex items-center gap-2 mb-2 text-sm text-blue-800 font-semibold uppercase tracking-wider">
                                                        <FolderTree className="w-4 h-4" /> Danh sách công việc con
                                                    </div>
                                                    <div className="bg-white rounded border border-gray-200 p-2 shadow-sm">
                                                        <SubTaskTree tasks={job.subTasks} readonly={true} />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};