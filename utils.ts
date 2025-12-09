export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const getDaysRemaining = (deadline: string): number => {
  const end = new Date(deadline).getTime();
  const now = new Date().getTime();
  const diff = end - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'Urgent': return 'bg-red-100 text-red-700 border-red-200';
    case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'Medium': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Low': return 'bg-gray-100 text-gray-700 border-gray-200';
    default: return 'bg-gray-100 text-gray-700';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'Done': return 'bg-green-100 text-green-700 border-green-200';
    case 'Review': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'Doing': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    case 'Closed': return 'bg-slate-200 text-slate-600 border-slate-300';
    default: return 'bg-gray-100 text-gray-600 border-gray-200';
  }
};