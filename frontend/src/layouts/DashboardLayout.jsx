import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  GraduationCap,
  LayoutDashboard,
  Briefcase,
  User,
  Brain,
  TrendingUp,
  FileCheck,
  Building,
  CheckSquare,
  Users,
  LogOut,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, themePreset, changeThemePreset } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  
  const notificationRef = useRef(null);

  // Close notifications dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const data = await api.get('/notifications');
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleMarkRead = async (id) => {
    try {
      const data = await api.patch(`/notifications/${id}/read`);
      if (data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
      }
    } catch (error) {
      console.error('Error marking notification read:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const unread = notifications.filter(n => !n.read);
      await Promise.all(unread.map(n => api.patch(`/notifications/${n._id}/read`)));
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      showToast('All notifications marked as read', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogoutClick = () => {
    logout();
    showToast('Logged out successfully', 'success');
    navigate('/login');
  };

  // Define Links based on Role
  const getSidebarLinks = () => {
    const common = [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }
    ];

    const studentLinks = [
      { path: '/jobs', label: 'Placement Jobs', icon: Briefcase },
      { path: '/profile', label: 'My Profile', icon: User },
      { path: '/ai-analyzer', label: 'AI Resume Analyzer', icon: Brain },
      { path: '/placement-predictor', label: 'AI Prediction', icon: TrendingUp },
    ];

    const hrLinks = [
      { path: '/jobs', label: 'Manage Jobs', icon: Briefcase },
      { path: '/applicants', label: 'Applicants Pipeline', icon: FileCheck },
      { path: '/company-profile', label: 'Company Profile', icon: Building },
    ];

    const adminLinks = [
      { path: '/manage-students', label: 'Manage Students', icon: Users },
      { path: '/manage-companies', label: 'Manage Companies', icon: Building },
      { path: '/hr-approvals', label: 'HR Approvals', icon: CheckSquare },
    ];

    if (!user) return [];
    if (user.role === 'student') return [...common, ...studentLinks];
    if (user.role === 'hr') return [...common, ...hrLinks];
    if (user.role === 'admin') return [...common, ...adminLinks];
    return common;
  };

  const sidebarLinks = getSidebarLinks();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r flex flex-col justify-between transform transition-transform duration-300 md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div>
          {/* Logo Section */}
          <div className="p-6 border-b flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="p-1.5 bg-primary text-primary-foreground rounded-lg">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="font-extrabold text-lg tracking-tight">SPS Portal</span>
            </Link>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {sidebarLinks.map((link) => {
              const isActive = location.pathname === link.path;
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${isActive ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/30' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{link.label}</span>
                  {link.label.includes('AI') && (
                    <Sparkles className="w-3.5 h-3.5 ml-auto text-amber-500 animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer Profile */}
        <div className="p-4 border-t space-y-3 bg-muted/40">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm uppercase">
              {user?.name?.slice(0, 2) || 'SP'}
            </div>
            <div className="flex-grow min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-muted-foreground capitalize font-medium">{user?.role === 'hr' ? 'HR Recruiter' : user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogoutClick}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg text-sm font-bold border border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-950 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-30 md:hidden"
        ></div>
      )}

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex-grow md:pl-64 min-w-0 flex flex-col">
        
        {/* TOP HEADER */}
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200 capitalize">
              {location.pathname.replace('/', '').replace('-', ' ') || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Preset Selector */}
            <select
              value={themePreset}
              onChange={(e) => changeThemePreset(e.target.value)}
              className="px-2.5 py-1 border rounded-lg bg-background text-xs font-bold text-slate-700 dark:text-slate-200 border-border cursor-pointer focus:outline-none transition-colors"
              title="Change Color Theme Preset"
            >
              <option value="midnight-cyber">🌌 Midnight Cyber</option>
              <option value="aurora-breeze">🌊 Aurora Breeze</option>
              <option value="sunset-glow">🌅 Sunset Glow</option>
              <option value="emerald-forest">🌲 Emerald Forest</option>
            </select>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Toggle Light/Dark Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notification Center */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {isNotificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-card border rounded-xl shadow-xl glass z-50 overflow-hidden">
                  <div className="p-4 border-b flex items-center justify-between">
                    <span className="font-bold text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-xs text-muted-foreground">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          onClick={() => handleMarkRead(notification._id)}
                          className={`p-4 text-left transition-colors cursor-pointer hover:bg-muted/40 ${!notification.read ? 'bg-primary/5 font-medium' : ''}`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1"></span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {notification.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1">
                            {new Date(notification.createdAt).toLocaleDateString()} at{' '}
                            {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="hidden sm:flex items-center gap-3 pl-3 border-l">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs capitalize">
                {user?.name?.slice(0, 1)}
              </div>
              <span className="text-sm font-semibold">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* DYNAMIC SCROLL CONTAINER */}
        <main className="flex-grow p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
