import React, { useState } from 'react';
import { Job, Priority, WorkStatus, calculateRemaining, JobFile } from '../types';
import { SubTaskTree } from './SubTaskTree';
import { formatCurrency, getDaysRemaining, generateId } from '../utils';
import { Save, ArrowLeft, Upload, FileText, Trash2, AlertTriangle, ExternalLink, Download } from 'lucide-react';

interface JobDetailProps {
  job?: Job; // If null, creating new
  onSave: (job: Job) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}

export const JobDetail: React.FC<JobDetailProps> = ({ job: initialJob, onSave, onCancel, onDelete }) => {
  const [formData, setFormData] = useState<Partial<Job>>({
    title: '',
    description: '',
    source: '',
    projectFolder: '',
    deadline: '',
    priority: Priority.Medium,
    workStatus: WorkStatus.Pending,
    totalAmount: 0,
    depositPaid: 0,
    isFullyPaid: false,
    subTasks: [],
    files: [],
    ...initialJob
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: keyof Job, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
        setErrors(prev => {
            const next = { ...prev };
            delete next[field];
            return next;
        });
    }
  };

  const validate = () => {
      const newErrors: Record<string, string> = {};
      if (!formData.title?.trim()) newErrors.title = 'Vui lòng nhập tên công việc';
      if (!formData.deadline) newErrors.deadline = 'Vui lòng chọn hạn chót (Deadline)';
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    
    try {
        const finalJob = {
            ...formData,
            id: formData.id || generateId(),
            createdAt: formData.createdAt || new Date().toISOString(),
            isFullyPaid: calculateRemaining(formData.totalAmount || 0, formData.depositPaid || 0) <= 0
        } as Job;

        onSave(finalJob);
    } catch (error) {
        console.error("Error saving job:", error);
        alert("Có lỗi xảy ra khi lưu. Vui lòng thử lại.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                const newFile: JobFile = {
                    name: file.name,
                    size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                    type: file.type,
                    dataUrl: event.target.result as string,
                    uploadDate: new Date().toISOString()
                };
                setFormData(prev => ({ ...prev, files: [...(prev.files || []), newFile] }));
            }
        };
        reader.readAsDataURL(file);
    }
  };

  const removeFile = (idx: number) => {
      setFormData(prev => ({
          ...prev,
          files: prev.files?.filter((_, i) => i !== idx)
      }));
  };

  const getSafeDateValue = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
        return new Date(dateStr).toISOString().slice(0, 16);
    } catch (e) {
        return '';
    }
  };

  const remaining = calculateRemaining(formData.totalAmount || 0, formData.depositPaid || 0);
  const daysLeft = formData.deadline ? getDaysRemaining(formData.deadline) : 0;

  // Dark High Contrast Input Style
  const inputClass = "w-full p-2.5 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all";
  const errorInputClass = "border-red-500 ring-1 ring-red-500";

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header Actions */}
      <div className="flex items-center justify-between sticky top-0 bg-gray-50 z-10 py-4 border-b border-gray-200">
        <div className="flex items-center gap-4">
            <button onClick={onCancel} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">{initialJob ? 'Chi tiết công việc' : 'Tạo việc mới'}</h1>
        </div>
        <div className="flex items-center gap-2">
            {initialJob && (
                <button 
                    type="button"
                    onClick={() => {
                        if(window.confirm('Bạn có chắc muốn xóa job này?')) onDelete(initialJob.id);
                    }}
                    className="px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                    <Trash2 className="w-4 h-4" /> Xóa
                </button>
            )}
            <button 
                type="button"
                onClick={handleSave}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
            >
                <Save className="w-4 h-4" /> Lưu Job
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Main Info */}
        <div className="lg:col-span-2 space-y-6">
            {/* General Info Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-500" /> Thông tin chung
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên công việc <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={formData.title}
                            onChange={e => handleChange('title', e.target.value)}
                            className={`${inputClass} ${errors.title ? errorInputClass : ''}`}
                            placeholder="Nhập tên dự án..."
                        />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                        <textarea 
                            rows={3}
                            value={formData.description}
                            onChange={e => handleChange('description', e.target.value)}
                            className={inputClass}
                            placeholder="Mô tả chi tiết..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nguồn Job</label>
                        <input 
                            type="text" 
                            value={formData.source}
                            onChange={e => handleChange('source', e.target.value)}
                            className={inputClass}
                            placeholder="VD: Fiverr, Facebook..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Thư mục dự án</label>
                        <input 
                            type="text" 
                            value={formData.projectFolder}
                            onChange={e => handleChange('projectFolder', e.target.value)}
                            className={`${inputClass} font-mono text-sm`}
                            placeholder="C:/Projects/..."
                        />
                    </div>
                </div>
            </div>

             {/* Subtasks Card */}
             <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Danh sách Sub-Tasks</h2>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 min-h-[200px]">
                    <SubTaskTree 
                        tasks={formData.subTasks || []} 
                        onChange={(tasks) => handleChange('subTasks', tasks)} 
                    />
                </div>
            </div>
            
            {/* Files Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Tài liệu đính kèm</h2>
                <div className="space-y-3">
                    {formData.files?.length === 0 && (
                        <p className="text-sm text-gray-400 italic">Chưa có tài liệu nào.</p>
                    )}
                    {formData.files?.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors group">
                            <a 
                                href={file.dataUrl} 
                                download={file.name}
                                className="flex items-center gap-3 flex-1 cursor-pointer"
                                title="Click để tải về / mở file"
                            >
                                <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center text-blue-600 font-bold text-xs">FILE</div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 flex items-center gap-2">
                                        {file.name}
                                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                                    </p>
                                    <p className="text-xs text-gray-500">{file.size} • {new Date(file.uploadDate).toLocaleDateString()}</p>
                                </div>
                            </a>
                            <button onClick={() => removeFile(idx)} className="text-gray-400 hover:text-red-500 p-2">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    <div className="relative group mt-4">
                        <button className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-2">
                            <Upload className="w-5 h-5" /> Tải lên tài liệu mới
                        </button>
                        <input 
                            type="file" 
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                            onChange={handleFileUpload}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Right Column: Status & Finance */}
        <div className="space-y-6">
            
            {/* Status & Deadline */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Trạng thái</h2>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tiến độ</label>
                        <select 
                            value={formData.workStatus}
                            onChange={e => handleChange('workStatus', e.target.value)}
                            className={inputClass}
                        >
                            {Object.values(WorkStatus).map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mức ưu tiên</label>
                        <select 
                            value={formData.priority}
                            onChange={e => handleChange('priority', e.target.value)}
                            className={inputClass}
                        >
                            {Object.values(Priority).map(p => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Deadline <span className="text-red-500">*</span></label>
                        <input 
                            type="datetime-local" 
                            value={getSafeDateValue(formData.deadline)}
                            onChange={e => handleChange('deadline', e.target.value)}
                            className={`${inputClass} ${errors.deadline ? errorInputClass : ''} ${daysLeft <= 2 && daysLeft >= 0 ? 'border-red-400' : ''}`}
                        />
                         {errors.deadline && <p className="text-xs text-red-500 mt-1">{errors.deadline}</p>}
                         {formData.deadline && daysLeft >= 0 && daysLeft <= 2 && (
                            <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Sắp đến hạn (còn {daysLeft} ngày)
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Finance Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Tài chính</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Tổng giá trị (VND)</label>
                        <input 
                            type="number" 
                            value={formData.totalAmount}
                            onChange={e => handleChange('totalAmount', Number(e.target.value))}
                            className={`${inputClass} text-right font-mono font-bold`}
                            onFocus={(e) => e.target.select()}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Đã đặt cọc (VND)</label>
                        <input 
                            type="number" 
                            value={formData.depositPaid}
                            onChange={e => handleChange('depositPaid', Number(e.target.value))}
                            className={`${inputClass} text-right font-mono font-bold text-green-400`}
                            onFocus={(e) => e.target.select()}
                        />
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                        <div className="flex justify-between items-end">
                            <span className="text-sm font-medium text-gray-600">Còn lại:</span>
                            <span className={`text-xl font-bold font-mono ${remaining > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                                {formatCurrency(remaining)}
                            </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                             <input 
                                type="checkbox" 
                                id="paid"
                                checked={remaining <= 0}
                                disabled
                                className="w-4 h-4 text-blue-600 rounded border-gray-300"
                             />
                             <label htmlFor="paid" className="text-sm text-gray-600">Đã thanh toán đủ</label>
                        </div>
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};