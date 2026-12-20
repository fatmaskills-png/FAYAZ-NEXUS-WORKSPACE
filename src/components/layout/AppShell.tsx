import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Rocket,
  GraduationCap,
  TrendingUp,
  FolderKanban,
  Building2,
  Handshake,
  Sparkles,
  Globe,
  BarChart3,
  Settings,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  UserCheck,
  Check,
  ArrowUpRight,
  LogOut,
} from 'lucide-react';
import { DEMO_USERS, LEGAL_ENTITIES, MODULE_META } from '../../data/brandConfig';
import type { DemoUser, EntityScope, ModuleKey, WorkspaceState } from '../../types';
import { BrandMark } from '../ui/BrandMark';
import { Modal, ResilientImage } from '../ui/Primitives';

const MODULE_ICONS: Record<ModuleKey, React.FC<{ className?: string }>> = {
  ceo_office: LayoutDashboard,
  consultancy: Briefcase,
  accelerator: Rocket,
  academy: GraduationCap,
  crm: TrendingUp,
  projects: FolderKanban,
  corporate: Building2,
  partners: Handshake,
  ai_assistant: Sparkles,
  client_portal: Globe,
  reports: BarChart3,
  settings: Settings,
};

const NAV_SECTIONS: { label: string; keys: ModuleKey[] }[] = [
  { label: 'Command', keys: ['ceo_office'] },
  { label: 'Core Pillars', keys: ['consultancy', 'accelerator', 'academy'] },
  { label: 'Operations', keys: ['crm', 'projects', 'corporate', 'partners'] },
  { label: 'Intelligence', keys: ['ai_assistant', 'reports'] },
  { label: 'External', keys: ['client_portal'] },
  { label: 'System', keys: ['settings'] },
];

interface AppShellProps {
  activeUser: DemoUser;
  onSelectUser: (user: DemoUser) => void;
  activeModule: ModuleKey;
  onNavigate: (module: ModuleKey) => void;
  entityScope: EntityScope;
  onEntityScopeChange: (scope: EntityScope) => void;
  useLocalCurrency: boolean;
  onToggleCurrency: () => void;
  state: WorkspaceState;
  onMarkAllRead: () => void;
  onMarkNotificationRead: (id: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeUser,
  onSelectUser,
  activeModule,
  onNavigate,
  entityScope,
  onEntityScopeChange,
  useLocalCurrency,
  onToggleCurrency,
  state,
  onMarkAllRead,
  onMarkNotificationRead,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const visibleSections = useMemo(() => {
    return NAV_SECTIONS.map((sec) => ({
      ...sec,
      keys: sec.keys.filter((k) => activeUser.allowedModules.includes(k)),
    })).filter((sec) => sec.keys.length > 0);
  }, [activeUser]);

  const unreadCount = state.notifications.filter(
    (n) => !n.read && (entityScope === 'ALL' || n.entityScope === 'ALL' || n.entityScope === entityScope)
  ).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; title: string; subtitle: string; module: ModuleKey }[] = [];

    state.engagements.forEach((e) => {
      if (e.title.toLowerCase().includes(q) || e.clientName.toLowerCase().includes(q) || e.code.toLowerCase().includes(q)) {
        results.push({ id: e.id, title: e.title, subtitle: `${e.code} · ${e.entityId} · Consultancy`, module: 'consultancy' });
      }
    });
    state.clients.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.sector.toLowerCase().includes(q)) {
        results.push({ id: c.id, title: c.name, subtitle: `${c.sector} · ${c.entityId} · Client`, module: 'consultancy' });
      }
    });
    state.programmes.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.hub.toLowerCase().includes(q)) {
        results.push({ id: p.id, title: p.name, subtitle: `${p.hub} · ${p.entityId} · Accelerator`, module: 'accelerator' });
      }
    });
    state.courses.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.track.toLowerCase().includes(q)) {
        results.push({ id: c.id, title: c.title, subtitle: `${c.track} · ${c.entityId} · Academy`, module: 'academy' });
      }
    });
    state.projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
        results.push({ id: p.id, title: p.name, subtitle: `${p.code} · ${p.entityId} · Projects`, module: 'projects' });
      }
    });
    state.leads.forEach((l) => {
      if (l.company.toLowerCase().includes(q) || l.contactName.toLowerCase().includes(q)) {
        results.push({ id: l.id, title: l.company, subtitle: `${l.stage} · ${l.entityId} · CRM`, module: 'crm' });
      }
    });
    state.employees.forEach((emp) => {
      if (emp.name.toLowerCase().includes(q) || emp.department.toLowerCase().includes(q)) {
        results.push({ id: emp.id, title: emp.name, subtitle: `${emp.title} · ${emp.entityId} · HR`, module: 'corporate' });
      }
    });
    return results.filter((r) => activeUser.allowedModules.includes(r.module)).slice(0, 12);
  }, [searchQuery, state, activeUser]);

  const isClientPortalOnly = activeModule === 'client_portal' && activeUser.roleId === 'client';

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[var(--brand-primary)] text-white">
      <div className={`flex items-center justify-between px-4 h-16 border-b border-white/10 ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}>
        <BrandMark compact={collapsed && !isMobile} inverted />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer hidden lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Legal Entity Scope Selector */}
      {(!collapsed || isMobile) && !isClientPortalOnly && (
        <div className="px-3 py-3 border-b border-white/10">
          <div className="text-[11px] font-medium text-white/55 px-1 mb-1.5">Legal entity</div>
          <div className="grid grid-cols-3 gap-1 bg-white/6 p-1 rounded-lg">
            {(['ALL', 'TZ', 'UAE'] as EntityScope[]).map((scope) => {
              const allowed = activeUser.allowedEntities.includes(scope);
              const active = entityScope === scope;
              return (
                <button
                  key={scope}
                  type="button"
                  disabled={!allowed}
                  onClick={() => onEntityScopeChange(scope)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--brand-accent)] text-white'
                      : allowed
                      ? 'text-white/75 hover:text-white hover:bg-white/10 cursor-pointer'
                      : 'text-white/25 cursor-not-allowed'
                  }`}
                >
                  {scope === 'ALL' ? 'Group' : scope}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] text-white/60 px-1 mt-1.5 truncate">
            {entityScope === 'ALL'
              ? 'Consolidated USD (TZ + UAE separate)'
              : `${LEGAL_ENTITIES[entityScope].city} · ${LEGAL_ENTITIES[entityScope].currency}`}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5" aria-label="Main navigation">
        {visibleSections.map((sec) => (
          <div key={sec.label}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-white/45">
                {sec.label}
              </div>
            )}
            <div className="space-y-0.5">
              {sec.keys.map((key) => {
                const Icon = MODULE_ICONS[key];
                const meta = MODULE_META[key];
                const active = activeModule === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onNavigate(key);
                      setMobileOpen(false);
                    }}
                    title={collapsed && !isMobile ? meta.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/12 text-white'
                        : 'text-white/72 hover:text-white hover:bg-white/6'
                    } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[var(--brand-accent)]' : 'text-white/60'
                      }`}
                    />
                    {(!collapsed || isMobile) && (
                      <span className="truncate">{meta.shortLabel}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Demo Role Footer */}
      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={() => setRoleModalOpen(true)}
          className={`w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/8 transition-colors text-left cursor-pointer ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          {activeUser.avatarUrl ? (
            <ResilientImage
              src={activeUser.avatarUrl}
              alt={activeUser.name}
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/20"
              fallbackLabel={activeUser.initials}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-xs font-semibold text-white shrink-0">
              {activeUser.initials}
            </div>
          )}
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">{activeUser.name}</div>
              <div className="text-[11px] text-white/60 truncate">{activeUser.roleLabel}</div>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--surface-canvas)] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        } no-print`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[268px] h-full shadow-xl">{renderSidebarContent(true)}</div>
          <div className="flex-1 bg-[#0B1F3A]/45" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E6EC] px-4 lg:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F3F6] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="flex items-center gap-2 text-sm min-w-0" aria-label="Breadcrumb">
              <span className="hidden sm:inline text-[#64748B] whitespace-nowrap">
                {state.productName}
              </span>
              <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">/</span>
              <span className="font-semibold text-[#0F172A] truncate whitespace-nowrap">
                {MODULE_META[activeModule].label}
              </span>
              {!isClientPortalOnly && (
                <>
                  <span className="hidden md:inline text-[#CBD5E1]" aria-hidden="true">·</span>
                  <span className="hidden md:inline text-xs text-[#64748B] whitespace-nowrap">
                    {entityScope === 'ALL'
                      ? 'Group Consolidated'
                      : `${LEGAL_ENTITIES[entityScope].country} (${LEGAL_ENTITIES[entityScope].code})`}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {entityScope !== 'ALL' && !isClientPortalOnly && (
              <button
                type="button"
                onClick={onToggleCurrency}
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-xs font-num font-medium text-[#334155] bg-[#F1F3F6] hover:bg-[#E6EAF0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Toggle reporting currency"
              >
                {useLocalCurrency ? LEGAL_ENTITIES[entityScope].currency : 'USD'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-[#475569] bg-[#F4F6F9] hover:bg-[#E9EDF2] border border-[#E2E6EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Search workspace"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F3F6] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--brand-accent)] text-white text-[10px] font-num font-semibold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2E6EC] rounded-xl shadow-lg z-40 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E6EC]">
                      <span className="text-xs font-semibold text-[#0F172A]">Notifications</span>
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-xs font-medium text-[var(--brand-accent)] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#EEF1F5]">
                      {state.notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => onMarkNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F8F9FB] transition-colors cursor-pointer ${
                            n.read ? 'opacity-65' : 'bg-[#FAFBFD]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0F172A]">{n.title}</span>
                            <span className="text-[11px] text-[#64748B] shrink-0">{n.time}</span>
                          </div>
                          <p className="text-xs text-[#475569] mt-1">{n.body}</p>
                          <div className="text-[11px] text-[#64748B] mt-1">
                            {n.category} · {n.entityScope === 'ALL' ? 'Group' : n.entityScope}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile & Role Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg hover:bg-[#F1F3F6] transition-colors cursor-pointer"
                aria-label="User profile and role switcher"
              >
                {activeUser.avatarUrl ? (
                  <ResilientImage
                    src={activeUser.avatarUrl}
                    alt={activeUser.name}
                    className="w-7 h-7 rounded-full object-cover shrink-0 border border-[#E2E6EC]"
                    fallbackLabel={activeUser.initials}
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--brand-primary)] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {activeUser.initials}
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-[#0F172A] max-w-[140px] truncate">
                  {activeUser.roleLabel.split('/')[0].trim()}
                </span>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E2E6EC] rounded-xl shadow-lg z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2E6EC]">
                      <div className="text-xs font-semibold text-[#0F172A]">{activeUser.name}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{activeUser.title}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{activeUser.email}</div>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setRoleModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9] rounded-lg cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#64748B]" />
                        Switch demo role (12 accounts)
                      </button>
                      {activeUser.allowedModules.includes('settings') && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onNavigate('settings');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9] rounded-lg cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#64748B]" />
                          Brand & workspace settings
                        </button>
                      )}
                      {activeUser.roleId !== 'ceo' && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onSelectUser(DEMO_USERS[0]);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F4F6F9] rounded-lg cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5 text-[#64748B]" />
                          Return to CEO demo view
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-6">
          {children}
        </main>

        {/* Subtle Prototype Notice Footer */}
        <footer className="px-4 lg:px-8 py-4 border-t border-[#E2E6EC] bg-white/60 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 no-print">
          <span>
            {state.productName} · Prototype environment using illustrative sample data (not real client or employee records).
          </span>
          <button
            type="button"
            onClick={() => setRoleModalOpen(true)}
            className="text-xs font-medium text-[#0F172A] hover:text-[var(--brand-accent)] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Role simulation: {activeUser.roleLabel}
          </button>
        </footer>
      </div>

      {/* Global Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search workspace"
        subtitle="Find engagements, clients, programmes, courses, projects, leads or staff"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search e.g. Meridian, Rift Valley, AI, Bootcamp..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)]"
            />
          </div>

          {!searchQuery.trim() ? (
            <p className="text-xs text-[#64748B] py-4 text-center">
              Type a keyword to jump directly to matching records across permitted modules.
            </p>
          ) : searchResults.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4 text-center">
              No matching records found for “{searchQuery}”.
            </p>
          ) : (
            <div className="divide-y divide-[#EEF1F5] border border-[#E2E6EC] rounded-lg overflow-hidden">
              {searchResults.map((res) => (
                <button
                  key={`${res.module}-${res.id}`}
                  type="button"
                  onClick={() => {
                    onNavigate(res.module);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0F172A] truncate">{res.title}</div>
                    <div className="text-xs text-[#64748B] mt-0.5 truncate">{res.subtitle}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* 12-Role Demo Account Switcher Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title="Switch demonstration account"
        subtitle="Experience role-based navigation and permissions across all 12 Fayaz Nexus user roles (simulated demo auth — not production security)"
        wide
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_USERS.map((user) => {
            const selected = user.id === activeUser.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  onSelectUser(user);
                  setRoleModalOpen(false);
                }}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]'
                    : 'border-[#E2E6EC] bg-white hover:bg-[#F8F9FB]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F172A] truncate">{user.roleLabel}</div>
                    <div className="text-xs text-[#475569] mt-0.5 truncate">{user.name} · {user.title}</div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />}
                </div>
                <div className="text-[11px] text-[#64748B] mt-2">
                  Entities: {user.allowedEntities.join(', ')} · {user.allowedModules.length} permitted modules
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
