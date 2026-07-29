import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useTaskStore } from '../../store/useTaskStore';
import { useExamStore } from '../../store/useExamStore';
import { usePlannerStore } from '../../store/usePlannerStore';
import { useScheduleStore } from '../../store/useScheduleStore';
import { useWeekendStore } from '../../store/useWeekendStore';

import { authService } from '../../api/authService';
import ChatSupport from './ChatSupport';
import {
  LayoutDashboard,
  Calendar,
  TreePine,
  Coffee,
  Settings,
  LogOut,
  Menu,
  ClipboardList,
  CheckSquare,
  GraduationCap,
  WifiOff
} from 'lucide-react';
const MainLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
    const [isOffline, setIsOffline] = React.useState(!navigator.onLine);
    const { logout, user, updateUser, isAuthenticated } = useAuthStore();
    const fetchTasks = useTaskStore((state) => state.fetchTasks);
    const fetchExams = useExamStore((state) => state.fetchExams);
    const fetchSessions = usePlannerStore((state) => state.fetchSessions);
    const fetchSubjects = useScheduleStore((state) => state.fetchSubjects);
    const fetchWeekendTasks = useWeekendStore((state) => state.fetchTasks);
    
    const navigate = useNavigate();
    const location = useLocation();

    React.useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    React.useEffect(() => {
        const fetchProfile = async () => {
            if (!user && isAuthenticated && !isOffline) {
                try {
                    const profile = await authService.getProfile();
                    updateUser(profile);
                } catch (_error) {
                    // if it fails, the token might be invalid, handled by interceptor
                }
            }
        };
        fetchProfile();
    }, [user, isAuthenticated, updateUser, isOffline]);

    React.useEffect(() => {
      if (isAuthenticated && !isOffline) {
        // Fetch all data from backend to sync local stores
        fetchTasks();
        fetchExams();
        fetchSessions();
        fetchSubjects();
        fetchWeekendTasks();
      }
    }, [isAuthenticated, fetchTasks, fetchExams, fetchSessions, fetchSubjects, fetchWeekendTasks, isOffline]);

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Calendar, label: 'Class Schedule', path: '/schedule' },
        { icon: ClipboardList, label: 'Study Planner', path: '/planner' },
        { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
        { icon: GraduationCap, label: 'Exams', path: '/exams' },
        { icon: TreePine, label: 'Knowledge Tree', path: '/tree' },
        { icon: Coffee, label: 'Weekend Mode', path: '/weekend' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    const isWeekend = () => {
        const day = new Date().getDay();
        return day === 0 || day === 6;
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {isOffline && (
                <div className="bg-amber-500 text-white px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 z-[100] w-full shrink-0">
                    <WifiOff size={16} />
                    You are offline. Changes will be saved locally and synced when you reconnect.
                </div>
            )}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Mobile Sidebar Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside className={`
            fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}>
                    <div className="h-full flex flex-col">
                        <div className="p-6 border-b border-slate-100">
                            <Link to="/dashboard" className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-bold">SA</div>
                                <div>
                                    <h1 className="text-xl font-bold text-slate-900">Student Assistant</h1>
                                    <p className="text-xs text-slate-500">Academic Success Platform</p>
                                </div>
                            </Link>
                        </div>

                        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith(item.path)
                                        ? 'bg-primary-50 text-primary-600 font-semibold'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                    onClick={() => setIsSidebarOpen(false)}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                    {item.label === 'Weekend Mode' && isWeekend() && (
                                        <span className="ml-auto w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
                                    )}
                                </Link>
                            ))}
                        </nav>

                        <div className="p-4 border-t border-slate-100">
                            <div className="flex items-center gap-3 px-4 py-3 mb-2">
                                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-semibold italic">
                                    {user?.name?.[0] || 'U'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">{user?.name || 'Student'}</p>
                                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
                            >
                                <LogOut size={20} />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                    {/* Header (Mobile Only) */}
                    <header className="lg:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-50 rounded-lg">
                            <Menu size={24} />
                        </button>
                        <span className="font-bold text-primary-600">Student Assistant</span>
                        <div className="w-10" />
                    </header>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                        <div className="max-w-6xl mx-auto">
                            <Outlet />
                        </div>
                    </div>
                </main>
                <ChatSupport />
            </div>
        </div>
    );
};

export default MainLayout;
