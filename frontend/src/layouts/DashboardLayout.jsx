import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Compass,
  CheckSquare,
  FileCheck2,
  BookOpen,
  Bookmark,
  MessageSquareText,
  UserCircle2,
  Search,
  Globe,
  Bell,
  Menu,
  X,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import Logo from '../components/Logo';
import ModeBanner from '../components/ModeBanner';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useAppData } from '../contexts/AppDataContext';
import AuthModal from '../pages/AuthModal';

export default function DashboardLayout() {
  const { t, language, setLanguage, languages } = useLanguage();
  const { user, profile, isAuthenticated, setAuthModalOpen, logout } = useAuth();
  const { notifications, markAllNotificationsRead, savedItems } = useAppData();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { to: '/app/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { to: '/app/find-schemes', label: t.nav.finder, icon: Sparkles },
    { to: '/app/explore', label: t.nav.explorer, icon: Compass },
    { to: '/app/eligibility', label: t.nav.eligibility, icon: CheckSquare },
    { to: '/app/documents', label: t.nav.documents, icon: FileCheck2 },
    { to: '/app/guide', label: t.nav.guide, icon: BookOpen },
    { to: '/app/saved', label: t.nav.saved, icon: Bookmark, badge: savedItems.length || null },
    { to: '/app/assistant', label: t.nav.assistant, icon: MessageSquareText },
    { to: '/app/profile', label: t.nav.profile, icon: UserCircle2 },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/app/explore');
      return;
    }
    navigate(`/app/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const renderSidebarLinks = (onNavigate) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted hover:bg-secondary/60 hover:text-primary-dark'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badge ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-ink">
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Persistent Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#DCE6E1] bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-[#E7EFEA] px-5">
          <Link to="/" className="focus:outline-none">
            <Logo />
          </Link>
        </div>

        {renderSidebarLinks()}

        <div className="border-t border-[#E7EFEA] p-4">
          <div className="rounded-xl bg-secondary-soft p-3 text-xs text-ink-muted">
            <p className="font-semibold text-primary-dark">SDG 1 – No Poverty</p>
            <p className="mt-1 leading-relaxed text-[11px]">
              Verified Central & Maharashtra welfare schemes. Always confirm on official portals.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E7EFEA] px-5">
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <Logo />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#DCE6E1] bg-white/95 px-4 backdrop-blur md:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl p-2 text-ink-muted hover:bg-secondary/60 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.topbar.searchPlaceholder}
                className="w-full rounded-xl border border-[#D4E0DA] bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden xl:block">
              <ModeBanner compact />
            </div>

            {/* Language Selector */}
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-primary" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-xl border border-[#D4E0DA] bg-white py-1.5 pl-8 pr-2.5 text-xs font-semibold text-ink focus:border-primary focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.native}
                  </option>
                ))}
              </select>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  if (!notifOpen && unreadCount > 0) markAllNotificationsRead();
                }}
                aria-label={t.topbar.notifications}
                className="relative rounded-xl border border-[#D4E0DA] p-2 text-ink-muted transition-colors hover:border-primary hover:bg-secondary/40 hover:text-primary"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-[#DCE6E1] bg-white p-3 shadow-card-hover">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      {t.topbar.notifications}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-primary hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notifications.map((n) => (
                      <div key={n.id} className="rounded-xl bg-canvas p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink">{n.title}</span>
                          <span className="text-[10px] text-ink-subtle">{n.time}</span>
                        </div>
                        <p className="mt-1 text-ink-muted leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile / Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/app/profile"
                  className="flex items-center gap-2 rounded-xl border border-[#D4E0DA] px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:bg-secondary/30"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                    {(user?.name || 'U')[0].toUpperCase()}
                  </span>
                  <span className="hidden md:inline max-w-[110px] truncate">{user?.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title={t.topbar.signOut}
                  className="rounded-xl border border-[#D4E0DA] p-2 text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-[#D4E0DA] bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:bg-secondary/40"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-primary">
                  <UserCircle2 className="h-4 w-4" />
                </span>
                <span className="hidden sm:inline">{profile?.name || t.topbar.demoUser}</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 lg:px-8">
          <Outlet />
        </main>

        {/* Persistent Footer Disclaimer */}
        <footer className="border-t border-[#E2EBE6] bg-white px-4 py-3 text-center text-[11px] text-ink-subtle md:px-6">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-accent-dark" />
            <span>{t.common.disclaimerShort}</span>
            <Link to="/app/profile" className="font-semibold text-primary hover:underline">
              Privacy & Settings
            </Link>
          </div>
        </footer>
      </div>

      <AuthModal />
    </div>
  );
}
