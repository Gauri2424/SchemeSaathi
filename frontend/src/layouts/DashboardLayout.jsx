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
  Bell,
  Menu,
  X,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useAppData } from '../contexts/AppDataContext';
import AuthModal from '../pages/AuthModal';

export default function DashboardLayout() {
  const { t, language, setLanguage } = useLanguage();
  const { user, profile, isAuthenticated, setAuthModalOpen, logout } = useAuth();
  const { notifications, markAllNotificationsRead, savedItems } = useAppData();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navGroups = [
    {
      heading: 'Discover',
      items: [
        { to: '/app/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/app/find-schemes', label: t.nav.finder, icon: Sparkles },
        { to: '/app/explore', label: t.nav.explorer, icon: Compass },
        { to: '/app/assistant', label: t.nav.assistant, icon: MessageSquareText },
      ],
    },
    {
      heading: 'My Progress',
      items: [
        { to: '/app/eligibility', label: t.nav.eligibility, icon: CheckSquare },
        { to: '/app/documents', label: t.nav.documents, icon: FileCheck2 },
        { to: '/app/guide', label: t.nav.guide, icon: BookOpen },
        { to: '/app/saved', label: t.nav.saved, icon: Bookmark, badge: savedItems.length || null },
        { to: '/app/profile', label: t.nav.profile, icon: UserCircle2 },
      ],
    },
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
    <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6" aria-label="Main navigation">
      {navGroups.map((group) => (
        <div key={group.heading}>
          <p className="mb-2 px-3 text-xs font-semibold text-ink-subtle/85">
            {group.heading}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-ink-muted hover:bg-secondary/60 hover:text-primary-dark'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-[19px] w-[19px] shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-ink">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[16.5rem] flex-col border-r border-[#E6EEEA] bg-white lg:flex">
        <div className="flex h-20 items-center px-6">
          <Link to="/" className="focus:outline-none">
            <Logo />
          </Link>
        </div>

        {renderSidebarLinks()}

        <div className="p-5 pt-2">
          <div className="rounded-2xl bg-secondary-soft p-4">
            <p className="text-xs font-semibold text-primary-dark">Verified Sources Only</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Central & Maharashtra schemes. Always apply on official portals.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-20 items-center justify-between border-b border-[#EDF2EF] px-5">
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <Logo />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-xl p-2 text-ink-muted hover:bg-canvas"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-[16.5rem]">
        {/* Clean, Airy Top Bar */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-[#E6EEEA] bg-white/95 px-5 backdrop-blur md:px-8">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl p-2 text-ink-muted hover:bg-secondary/60 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>

            <form onSubmit={handleSearch} className="relative hidden max-w-lg flex-1 sm:block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.topbar.searchPlaceholder}
                className="w-full rounded-full border border-[#DDE7E2] bg-canvas py-2.5 pl-11 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Simple Language Pill Switcher */}
            <div className="inline-flex rounded-full border border-[#DDE7E2] bg-canvas p-1">
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिं' },
                { code: 'mr', label: 'मरा' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    language === lang.code
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-ink-subtle hover:text-ink'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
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
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE7E2] text-ink-muted transition-colors hover:border-primary hover:bg-secondary/40 hover:text-primary"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-3xl border border-[#E5EDE9] bg-white p-4 shadow-card-hover">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-ink">{t.topbar.notifications}</h4>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {notifications.map((n) => (
                      <div key={n.id} className="rounded-2xl bg-canvas p-3 text-sm">
                        <p className="font-semibold text-ink">{n.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-muted">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/app/profile"
                  className="flex items-center gap-2.5 rounded-full border border-[#DDE7E2] py-1.5 pl-1.5 pr-3.5 text-sm font-medium text-ink hover:border-primary hover:bg-secondary/30"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {(user?.name || 'U')[0].toUpperCase()}
                  </span>
                  <span className="hidden max-w-[110px] truncate md:inline">{user?.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title={t.topbar.signOut}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE7E2] text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 rounded-full border border-[#DDE7E2] bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-medium text-ink transition-colors hover:border-primary hover:bg-secondary/35"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-primary">
                  <UserCircle2 className="h-4 w-4" />
                </span>
                <span className="hidden sm:inline">{profile?.name || t.topbar.demoUser}</span>
              </button>
            )}
          </div>
        </header>

        {/* Generous Main Content Container */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:px-8 lg:py-10">
          <Outlet />
        </main>

        {/* Subtle Footer Disclaimer */}
        <footer className="border-t border-[#E6EEEA] bg-white/80 px-5 py-4 text-center text-xs text-ink-subtle">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5 text-accent-dark" />
            <span>{t.common.disclaimerShort}</span>
          </div>
        </footer>
      </div>

      <AuthModal />
    </div>
  );
}
