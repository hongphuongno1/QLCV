import { Job, Priority, WorkStatus, SubTaskStatus } from './types';
import { generateId } from './utils';

const MOCK_SUBTASKS = [
  {
    id: generateId(),
    title: 'Thiết kế UI/UX',
    status: SubTaskStatus.Done,
    totalAmount: 5000000,
    depositPaid: 2000000,
    children: [
        { id: generateId(), title: 'Wireframe trang chủ', status: SubTaskStatus.Done, children: [], totalAmount: 0, depositPaid: 0 },
        { id: generateId(), title: 'Design System', status: SubTaskStatus.Done, children: [], totalAmount: 0, depositPaid: 0 },
    ]
  },
  {
    id: generateId(),
    title: 'Frontend Development',
    status: SubTaskStatus.Doing,
    totalAmount: 8000000,
    depositPaid: 3000000,
    children: [
        { id: generateId(), title: 'Cắt HTML/CSS', status: SubTaskStatus.Doing, children: [], totalAmount: 0, depositPaid: 0 },
        { id: generateId(), title: 'Tích hợp API', status: SubTaskStatus.Pending, children: [], totalAmount: 0, depositPaid: 0 },
    ]
  }
];

export const INITIAL_JOBS: Job[] = [
  {
    id: generateId(),
    title: 'Website E-commerce Thời Trang',
    description: 'Xây dựng website bán hàng trọn gói cho shop local brand. Bao gồm giỏ hàng, thanh toán online.',
    source: 'Upwork',
    projectFolder: 'D:/Projects/2024/LocalBrandShop',
    deadline: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(), // 5 days from now
    priority: Priority.High,
    totalAmount: 15000000,
    depositPaid: 5000000,
    isFullyPaid: false,
    workStatus: WorkStatus.Doing,
    createdAt: new Date().toISOString(),
    subTasks: MOCK_SUBTASKS,
    files: [{ 
      name: 'requirements_v1.pdf', 
      size: '2.4MB', 
      type: 'application/pdf',
      dataUrl: '', // Placeholder for mock data
      uploadDate: new Date().toISOString() 
    }]
  },
  {
    id: generateId(),
    title: 'Landing Page Bất Động Sản',
    description: 'Landing page giới thiệu dự án căn hộ cao cấp tại Q2.',
    source: 'Khách quen',
    projectFolder: 'D:/Projects/2024/RealEstateLanding',
    deadline: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(), // 1 day from now
    priority: Priority.Urgent,
    totalAmount: 3000000,
    depositPaid: 3000000,
    isFullyPaid: true,
    workStatus: WorkStatus.Review,
    createdAt: new Date().toISOString(),
    subTasks: [],
    files: []
  },
  {
    id: generateId(),
    title: 'Script Tool Automation',
    description: 'Viết script Python tự động cào dữ liệu từ website đối thủ.',
    source: 'Facebook Group',
    projectFolder: 'D:/Projects/Scripts/ScraperBot',
    deadline: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
    priority: Priority.Medium,
    totalAmount: 2000000,
    depositPaid: 0,
    isFullyPaid: false,
    workStatus: WorkStatus.Pending,
    createdAt: new Date().toISOString(),
    subTasks: [],
    files: []
  }
];