import React, { useState } from 'react';
import { SubTask, SubTaskStatus } from '../types';
import { generateId, formatCurrency } from '../utils';
import { Plus, Trash2, ChevronRight, ChevronDown, Circle, CheckCircle2, Clock, Edit2, X, Check, DollarSign } from 'lucide-react';

interface SubTaskTreeProps {
  tasks: SubTask[];
  onChange?: (tasks: SubTask[]) => void;
  readonly?: boolean;
}

type ActionState = {
  type: 'ADD_CHILD' | 'ADD_ROOT' | 'EDIT';
  targetId: string; // 'ROOT' for root additions
} | null;

interface SubTaskFormState {
    title: string;
    totalAmount: number;
    depositPaid: number;
}

export const SubTaskTree: React.FC<SubTaskTreeProps> = ({ tasks, onChange, readonly = false }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [actionState, setActionState] = useState<ActionState>(null);
  
  // Form State
  const [formState, setFormState] = useState<SubTaskFormState>({ title: '', totalAmount: 0, depositPaid: 0 });

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const updateTaskRecursive = (list: SubTask[], id: string, updater: (task: SubTask) => SubTask): SubTask[] => {
    return list.map(task => {
      if (task.id === id) return updater(task);
      if (task.children && task.children.length > 0) {
        return { ...task, children: updateTaskRecursive(task.children, id, updater) };
      }
      return task;
    });
  };

  const deleteTaskRecursive = (list: SubTask[], id: string): SubTask[] => {
    return list.filter(task => task.id !== id).map(task => ({
      ...task,
      children: task.children ? deleteTaskRecursive(task.children, id) : []
    }));
  };

  const addChildRecursive = (list: SubTask[], parentId: string, newChild: SubTask): SubTask[] => {
    return list.map(task => {
      if (task.id === parentId) {
        const currentChildren = task.children || [];
        return { ...task, children: [...currentChildren, newChild] };
      }
      if (task.children && task.children.length > 0) {
        return { ...task, children: addChildRecursive(task.children, parentId, newChild) };
      }
      return task;
    });
  };

  const handleStatusChange = (id: string, currentStatus: SubTaskStatus) => {
    if (readonly || !onChange) return;
    const nextStatus = 
      currentStatus === SubTaskStatus.Pending ? SubTaskStatus.Doing :
      currentStatus === SubTaskStatus.Doing ? SubTaskStatus.Done :
      SubTaskStatus.Pending;

    onChange(updateTaskRecursive(tasks, id, (t) => ({ ...t, status: nextStatus })));
  };

  const handleDelete = (id: string) => {
    if (readonly || !onChange) return;
    if (window.confirm('Bạn chắc chắn muốn xóa task này?')) {
      onChange(deleteTaskRecursive(tasks, id));
    }
  };

  // --- Inline Action Handlers ---

  const startAddChild = (parentId: string) => {
    setExpanded(prev => ({ ...prev, [parentId]: true }));
    setActionState({ type: 'ADD_CHILD', targetId: parentId });
    setFormState({ title: '', totalAmount: 0, depositPaid: 0 });
  };

  const startEdit = (task: SubTask) => {
    setActionState({ type: 'EDIT', targetId: task.id });
    setFormState({ 
        title: task.title, 
        totalAmount: task.totalAmount || 0, 
        depositPaid: task.depositPaid || 0 
    });
  };

  const startAddRoot = () => {
    setActionState({ type: 'ADD_ROOT', targetId: 'ROOT' });
    setFormState({ title: '', totalAmount: 0, depositPaid: 0 });
  };

  const cancelAction = () => {
    setActionState(null);
    setFormState({ title: '', totalAmount: 0, depositPaid: 0 });
  };

  const submitAction = () => {
    if (!onChange || !actionState || !formState.title.trim()) {
      if(!formState.title.trim()) cancelAction(); // If empty title, just cancel
      return;
    }

    const newTaskData = {
        title: formState.title,
        totalAmount: formState.totalAmount,
        depositPaid: formState.depositPaid
    };

    if (actionState.type === 'ADD_ROOT') {
      const newRoot: SubTask = { id: generateId(), ...newTaskData, status: SubTaskStatus.Pending, children: [] };
      onChange([...tasks, newRoot]);
    } else if (actionState.type === 'ADD_CHILD') {
      const newChild: SubTask = { id: generateId(), ...newTaskData, status: SubTaskStatus.Pending, children: [] };
      onChange(addChildRecursive(tasks, actionState.targetId, newChild));
    } else if (actionState.type === 'EDIT') {
      onChange(updateTaskRecursive(tasks, actionState.targetId, t => ({ ...t, ...newTaskData })));
    }
    cancelAction();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submitAction();
    if (e.key === 'Escape') cancelAction();
  };

  // --- Rendering ---

  const inputClass = "bg-slate-800 text-white border border-slate-600 rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-blue-500 w-full";
  const numInputClass = "bg-slate-800 text-white border border-slate-600 rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-blue-500 text-right";

  const renderForm = (isChildForm: boolean) => (
    <div className={`flex flex-col gap-2 py-2 px-2 ${isChildForm ? 'ml-12 border-l-2 border-blue-200 bg-blue-50/30' : 'border-l-2 border-blue-200 bg-blue-50/30 mt-2'} rounded`}>
        <div className="flex items-center gap-2">
            <Circle className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <input
                autoFocus
                placeholder="Tên Sub Task..."
                value={formState.title}
                onChange={e => setFormState(prev => ({...prev, title: e.target.value}))}
                onKeyDown={handleKeyDown}
                className={inputClass}
            />
        </div>
        <div className="flex items-center gap-2 pl-6">
             <div className="relative flex-1">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                <input
                    type="number"
                    placeholder="Tổng tiền"
                    value={formState.totalAmount || ''}
                    onChange={e => setFormState(prev => ({...prev, totalAmount: Number(e.target.value)}))}
                    onKeyDown={handleKeyDown}
                    className={`${numInputClass} pl-5 w-full`}
                />
             </div>
             <div className="relative flex-1">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">Cọc</span>
                <input
                    type="number"
                    placeholder="Đã cọc"
                    value={formState.depositPaid || ''}
                    onChange={e => setFormState(prev => ({...prev, depositPaid: Number(e.target.value)}))}
                    onKeyDown={handleKeyDown}
                    className={`${numInputClass} pl-8 w-full`}
                />
             </div>
             <button onClick={submitAction} className="text-white bg-blue-600 hover:bg-blue-700 p-1.5 rounded shadow"><Check className="w-4 h-4"/></button>
             <button onClick={cancelAction} className="text-gray-500 hover:bg-gray-200 p-1.5 rounded"><X className="w-4 h-4"/></button>
        </div>
    </div>
  );

  const renderNode = (task: SubTask, depth: number = 0) => {
    const hasChildren = task.children && task.children.length > 0;
    const isExpanded = expanded[task.id];
    const isEditing = actionState?.type === 'EDIT' && actionState.targetId === task.id;
    const isAddingChild = actionState?.type === 'ADD_CHILD' && actionState.targetId === task.id;

    const statusIcon = 
      task.status === SubTaskStatus.Done ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
      task.status === SubTaskStatus.Doing ? <Clock className="w-4 h-4 text-indigo-600 animate-pulse" /> :
      <Circle className="w-4 h-4 text-gray-400" />;

    return (
      <div key={task.id} className="select-none">
        {isEditing ? (
             renderForm(false)
        ) : (
            <div 
              className={`flex items-center gap-2 py-2 px-2 hover:bg-gray-100 rounded group border-l-2 transition-colors ${depth > 0 ? 'ml-6' : ''} ${task.status === SubTaskStatus.Done ? 'border-green-200' : 'border-gray-200'}`}
            >
              {/* Expand/Collapse Button */}
              <button 
                onClick={(e) => { e.stopPropagation(); toggleExpand(task.id); }}
                className={`p-1 rounded hover:bg-gray-200 ${hasChildren ? 'visible' : 'invisible'}`}
              >
                {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
              </button>

              {/* Status Icon */}
              <button 
                onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, task.status); }} 
                className={readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'}
              >
                {statusIcon}
              </button>

              {/* Content */}
               <div 
                    className="flex-1 flex flex-wrap items-center gap-x-4 gap-y-1"
                    onDoubleClick={() => !readonly && onChange && startEdit(task)}
                >
                    <span className={`text-sm font-medium ${task.status === SubTaskStatus.Done ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                        {task.title}
                    </span>
                    {(task.totalAmount || 0) > 0 && (
                        <div className="flex items-center gap-2 text-xs">
                             <span className="text-gray-600 font-mono bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                                {formatCurrency(task.totalAmount || 0)}
                             </span>
                             {(task.depositPaid || 0) > 0 && (
                                <span className="text-green-600 font-mono">
                                    (Đã cọc: {formatCurrency(task.depositPaid || 0)})
                                </span>
                             )}
                        </div>
                    )}
               </div>

              {/* Actions */}
              {!readonly && onChange && (
                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                   <button 
                    onClick={(e) => { e.stopPropagation(); startEdit(task); }}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="Sửa"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); startAddChild(task.id); }}
                    className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded shadow-sm"
                    title="Thêm sub task"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }}
                    className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded shadow-sm"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
        )}

        {/* Inline Input for New Child */}
        {isAddingChild && renderForm(true)}

        {/* Children Recursion */}
        {hasChildren && isExpanded && (
          <div className="border-l border-dashed border-gray-300 ml-[1.3rem]">
            {task.children.map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full">
      {tasks.length === 0 && actionState?.type !== 'ADD_ROOT' && (
        <div className="text-sm text-gray-400 italic p-2">Chưa có Sub Task nào.</div>
      )}
      
      {tasks.map(task => renderNode(task))}
      
      {/* Inline Input for New Root Task */}
      {actionState?.type === 'ADD_ROOT' && renderForm(false)}

      {!readonly && onChange && actionState?.type !== 'ADD_ROOT' && (
        <button
            onClick={startAddRoot}
            className="mt-3 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-50 w-full border border-dashed border-blue-200 justify-center transition-all"
        >
            <Plus className="w-4 h-4" /> Thêm Sub Task
        </button>
      )}
    </div>
  );
};