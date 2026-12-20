import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Rocket,
  GraduationCap,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Menu,
  X,
  Bell,
  Search,
  Check,
  UserCheck,
  ArrowUpRight,
  LogOut,
  FileText,
  Users,
  ClipboardCheck,
  Layers,
  Target,
  BarChart3,
  Award,
  CreditCard,
  Calendar,
  BookOpen,
  Sparkles,
  ShieldCheck,
  FolderOpen,
  Settings,
  Handshake,
  Globe,
  TrendingUp,
} from 'lucide-react';
import { DEMO_USERS, LEGAL_ENTITIES } from '../../data/brandConfig';
import { WORKSPACE_DEFINITIONS, WORKSPACE_ORDER } from '../../data/workspaceConfig';
import type { DemoUser, EntityScope, WorkspaceId, WorkspaceState } from '../../types';
import { Modal, ResilientImage } from '../ui/Primitives';

const WS_ICONS: Record<WorkspaceId, React.FC<{ className?: string }>> = {
  consultancy: Briefcase,
  accelerator: Rocket,
  academy: GraduationCap,
  corporate_hq: Building2,
};

function getItemIcon(itemId: string): React.FC<{ className?: string }> {
  switch (itemId) {
    case 'overview':
    case 'dashboard':
    case 'ceo_office':
      return LayoutGrid;
    case 'workflow':
    case 'strategy':
      return Target;
    case 'clients':
    case 'participants':
    case 'hr':
    case 'trainers':
    case 'registration':
      return Users;
    case 'crm':
    case 'bd_tracking':
    case 'performance':
      return TrendingUp;
    case 'assessments':
    case 'assignments':
    case 'approvals':
      return ClipboardCheck;
    case 'proposals':
    case 'deliverables':
    case 'materials':
    case 'documents':
    case 'decisions':
    case 'knowledge':
      return FileText;
    case 'projects':
    case 'internal_projects':
    case 'cohorts':
    case 'courses':
    case 'online_courses':
    case 'practices':
      return Layers;
    case 'allocation':
    case 'mentorship':
    case 'corporate_training':
      return Briefcase;
    case 'kpis':
    case 'impact':
    case 'progress':
    case 'reports':
      return BarChart3;
    case 'certificates':
      return Award;
    case 'payments':
    case 'funding':
    case 'finance':
    case 'invoices':
      return CreditCard;
    case 'schedules':
    case 'leave':
      return Calendar;
    case 'innovation':
    case 'sme':
    case 'startup':
      return Rocket;
    case 'applications':
      return FolderOpen;
    case 'compliance':
      return ShieldCheck;
    case 'partners':
      return Handshake;
    case 'client_portal':
      return Globe;
    case 'ai_assistant':
      return Sparkles;
    case 'settings':
      return Settings;
    default:
      return BookOpen;
  }
}

interface WorkspaceShellProps {
  workspaceId: WorkspaceId;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  onSwitchWorkspace: (ws: WorkspaceId) => void;
  onOpenLauncher: () => void;
  activeUser: DemoUser;
  onSelectUser: (user: DemoUser) => void;
  entityScope: EntityScope;
  onEntityScopeChange: (scope: EntityScope) => void;
  useLocalCurrency: boolean;
  onToggleCurrency: () => void;
  state: WorkspaceState;
  onMarkAllRead: () => void;
  onMarkNotificationRead: (id: string) => void;
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  workspaceId,
  activeSection,
  onSelectSection,
  onSwitchWorkspace,
  onOpenLauncher,
  activeUser,
  onSelectUser,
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
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const def = WORKSPACE_DEFINITIONS[workspaceId];
  const CurrentWsIcon = WS_ICONS[workspaceId];
  const authorizedWorkspaces = WORKSPACE_ORDER.filter((id) =>
    activeUser.allowedWorkspaces.includes(id)
  );

  const activeItemLabel = useMemo(() => {
    for (const sec of def.navSections) {
      const found = sec.items.find((i) => i.id === activeSection);
      if (found) return found.label;
    }
    return def.navSections[0]?.items[0]?.label || def.shortTitle;
  }, [def, activeSection]);

  // Strictly scoped notifications for the active workspace
  const workspaceNotifications = useMemo(() => {
    const allowedCats =
      workspaceId === 'consultancy'
        ? ['Client', 'Project']
        : workspaceId === 'accelerator'
        ? ['Project', 'System']
        : workspaceId === 'academy'
        ? ['Academy', 'System']
        : ['Approval', 'Finance', 'System'];
    return state.notifications.filter(
      (n) =>
        allowedCats.includes(n.category) &&
        (entityScope === 'ALL' || n.entityScope === 'ALL' || n.entityScope === entityScope)
    );
  }, [state.notifications, workspaceId, entityScope]);

  const unreadCount = workspaceNotifications.filter((n) => !n.read).length;

  // Strictly scoped search inside the active workspace
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; title: string; subtitle: string; section: string }[] = [];

    if (workspaceId === 'consultancy') {
      state.engagements.forEach((e) => {
        if (e.title.toLowerCase().includes(q) || e.clientName.toLowerCase().includes(q) || e.code.toLowerCase().includes(q)) {
          results.push({ id: e.id, title: e.title, subtitle: `${e.code} · ${e.clientName} (${e.entityId})`, section: 'workflow' });
        }
      });
      state.clients.forEach((c) => {
        if (c.name.toLowerCase().includes(q) || c.sector.toLowerCase().includes(q)) {
          results.push({ id: c.id, title: c.name, subtitle: `${c.sector} · ${c.entityId}`, section: 'clients' });
        }
      });
      state.leads.forEach((l) => {
        if (l.company.toLowerCase().includes(q) || l.contactName.toLowerCase().includes(q)) {
          results.push({ id: l.id, title: l.company, subtitle: `Lead · ${l.stage} (${l.entityId})`, section: 'crm' });
        }
      });
    } else if (workspaceId === 'accelerator') {
      state.programmes.forEach((p) => {
        if (p.name.toLowerCase().includes(q) || p.hub.toLowerCase().includes(q)) {
          results.push({ id: p.id, title: p.name, subtitle: `${p.hub} · ${p.entityId}`, section: 'cohorts' });
        }
      });
      state.applications.forEach((a) => {
        if (a.ventureName.toLowerCase().includes(q) || a.founder.toLowerCase().includes(q)) {
          results.push({ id: a.id, title: a.ventureName, subtitle: `${a.founder} · ${a.status}`, section: 'applications' });
        }
      });
    } else if (workspaceId === 'academy') {
      state.courses.forEach((c) => {
        if (c.title.toLowerCase().includes(q) || c.track.toLowerCase().includes(q)) {
          results.push({ id: c.id, title: c.title, subtitle: `${c.track} · ${c.entityId}`, section: 'courses' });
        }
      });
      state.participants.forEach((p) => {
        if (p.name.toLowerCase().includes(q) || p.organisation.toLowerCase().includes(q)) {
          results.push({ id: p.id, title: p.name, subtitle: `${p.courseTitle}`, section: 'progress' });
        }
      });
    } else {
      state.employees.forEach((emp) => {
        if (emp.name.toLowerCase().includes(q) || emp.department.toLowerCase().includes(q)) {
          results.push({ id: emp.id, title: emp.name, subtitle: `${emp.title} · ${emp.entityId}`, section: 'hr' });
        }
      });
      state.approvals.forEach((ap) => {
        if (ap.title.toLowerCase().includes(q)) {
          results.push({ id: ap.id, title: ap.title, subtitle: `${ap.category} · ${ap.status}`, section: 'approvals' });
        }
      });
      state.decisions.forEach((d) => {
        if (d.title.toLowerCase().includes(q)) {
          results.push({ id: d.id, title: d.title, subtitle: `${d.category} · ${d.date}`, section: 'decisions' });
        }
      });
    }
    return results.slice(0, 10);
  }, [searchQuery, workspaceId, state]);

  const renderSidebar = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[var(--brand-primary)] text-white">
      {/* Workspace Brand Lockup */}
      <div
        className={`flex items-center justify-between px-4 h-16 border-b border-white/10 ${
          collapsed && !isMobile ? 'justify-center px-2' : ''
        }`}
      >
        {!collapsed || isMobile ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-[var(--brand-accent)]/60 flex items-center justify-center shrink-0">
              <CurrentWsIcon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[var(--brand-accent)] leading-tight truncate">
                Fayaz Nexus
              </div>
              <div className="text-[13px] font-semibold text-white leading-tight truncate">
                {def.shortTitle}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-[var(--brand-accent)]/60 flex items-center justify-center shrink-0">
            <CurrentWsIcon className="w-4 h-4 text-white" />
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close menu"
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

      {/* Entity Scope Selector (scoped inside this workspace) */}
      {(!collapsed || isMobile) && (
        <div className="px-3 py-3 border-b border-white/10">
          <div className="text-[11px] font-medium text-white/55 px-1 mb-1.5">Legal entity</div>
          <div className="grid grid-cols-3 gap-1 bg-white/6 p-1 rounded-lg">
            {(['ALL', 'TZ', 'UAE'] as EntityScope[]).map((sc) => {
              const allowed = activeUser.allowedEntities.includes(sc);
              const active = entityScope === sc;
              return (
                <button
                  key={sc}
                  type="button"
                  disabled={!allowed}
                  onClick={() => onEntityScopeChange(sc)}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--brand-accent)] text-white'
                      : allowed
                      ? 'text-white/75 hover:text-white hover:bg-white/10 cursor-pointer'
                      : 'text-white/25 cursor-not-allowed'
                  }`}
                >
                  {sc === 'ALL' ? 'Group' : sc}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] text-white/55 px-1 mt-1.5 truncate">
            {def.dataBoundaryLabel}
          </div>
        </div>
      )}

      {/* Workspace-ONLY Sidebar Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5" aria-label={`${def.title} navigation`}>
        {def.navSections.map((sec) => (
          <div key={sec.label}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-white/45">
                {sec.label}
              </div>
            )}
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = getItemIcon(item.id);
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      setMobileOpen(false);
                    }}
                    title={collapsed && !isMobile ? item.label : undefined}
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
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Return to Workspace Launcher */}
      <div className="p-2.5 border-t border-white/10">
        <button
          type="button"
          onClick={onOpenLauncher}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-white/75 hover:text-white hover:bg-white/8 transition-colors cursor-pointer ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
          title="All workspaces"
        >
          <LayoutGrid className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
          {(!collapsed || isMobile) && <span>All Workspaces</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div data-workspace={workspaceId} className="min-h-screen flex bg-[var(--surface-canvas)] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[272px] h-full shadow-xl">{renderSidebar(true)}</div>
          <div className="flex-1 bg-black/45" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar with Prominent Workspace Switcher */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E6EC] px-4 lg:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F3F6] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Workspace Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen((v) => !v);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D4DAE3] bg-[#FAFBFD] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Switch workspace"
              >
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                  style={{ backgroundColor: def.primaryColor }}
                >
                  <CurrentWsIcon className="w-3 h-3 text-white" />
                </span>
                <span className="text-xs font-semibold text-[#0F172A] max-w-[140px] truncate">
                  {def.shortTitle}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {switcherOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setSwitcherOpen(false)} />
                  <div className="absolute left-0 mt-2 w-72 bg-white border border-[#E2E6EC] rounded-xl shadow-lg z-40 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-[#EEF1F5] text-[11px] font-medium text-[#64748B]">
                      Switch Fayaz Nexus Workspace
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      {authorizedWorkspaces.map((wsId) => {
                        const item = WORKSPACE_DEFINITIONS[wsId];
                        const ItemIcon = WS_ICONS[wsId];
                        const current = wsId === workspaceId;
                        return (
                          <button
                            key={wsId}
                            type="button"
                            onClick={() => {
                              setSwitcherOpen(false);
                              onSwitchWorkspace(wsId);
                            }}
                            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                              current ? 'bg-[var(--brand-accent-soft)]' : 'hover:bg-[#F4F6F9]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                                style={{ backgroundColor: item.primaryColor }}
                              >
                                <ItemIcon className="w-3.5 h-3.5 text-white" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[#0F172A] truncate">
                                  {item.title}
                                </div>
                                <div className="text-[11px] text-[#64748B] truncate">
                                  {item.tagline}
                                </div>
                              </div>
                            </div>
                            {current && <Check className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="p-1.5 border-t border-[#EEF1F5]">
                      <button
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          onOpenLauncher();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9] rounded-lg cursor-pointer"
                      >
                        <LayoutGrid className="w-3.5 h-3.5 text-[#64748B]" />
                        View workspace selector screen
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">/</span>
            <span className="hidden sm:inline text-sm font-medium text-[#0F172A] truncate">
              {activeItemLabel}
            </span>
            {entityScope !== 'ALL' && (
              <span className="hidden md:inline text-xs text-[#64748B] whitespace-nowrap">
                · {LEGAL_ENTITIES[entityScope].code}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {entityScope !== 'ALL' && (
              <button
                type="button"
                onClick={onToggleCurrency}
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-xs font-num font-medium text-[#334155] bg-[#F1F3F6] hover:bg-[#E6EAF0] rounded-lg cursor-pointer"
                title="Toggle local currency vs USD"
              >
                {useLocalCurrency ? LEGAL_ENTITIES[entityScope].currency : 'USD'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-[#475569] bg-[#F4F6F9] hover:bg-[#E9EDF2] border border-[#E2E6EC] rounded-lg cursor-pointer"
              aria-label={`Search ${def.shortTitle}`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Scoped Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                  setSwitcherOpen(false);
                }}
                className="relative p-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F3F6] cursor-pointer"
                aria-label="Workspace notifications"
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
                      <span className="text-xs font-semibold text-[#0F172A]">{def.shortTitle} Alerts</span>
                      <button type="button" onClick={onMarkAllRead} className="text-xs font-medium text-[var(--brand-accent)] hover:underline cursor-pointer">
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF1F5]">
                      {workspaceNotifications.length === 0 ? (
                        <div className="p-5 text-xs text-[#64748B] text-center">No alerts for this workspace.</div>
                      ) : (
                        workspaceNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => onMarkNotificationRead(n.id)}
                            className={`w-full text-left px-4 py-3 hover:bg-[#F8F9FB] cursor-pointer ${n.read ? 'opacity-65' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0F172A]">
                              <span className="truncate">{n.title}</span>
                              <span className="text-[11px] font-normal text-[#64748B] shrink-0">{n.time}</span>
                            </div>
                            <p className="text-xs text-[#475569] mt-1">{n.body}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                  setSwitcherOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg hover:bg-[#F1F3F6] cursor-pointer"
              >
                {activeUser.avatarUrl ? (
                  <ResilientImage
                    src={activeUser.avatarUrl}
                    alt={activeUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-[#E2E6EC]"
                    fallbackLabel={activeUser.initials}
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[var(--brand-primary)] text-white text-[11px] font-semibold flex items-center justify-center">
                    {activeUser.initials}
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-[#0F172A] max-w-[120px] truncate">
                  {activeUser.name.split(' ')[0]}
                </span>
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E2E6EC] rounded-xl shadow-lg z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2E6EC]">
                      <div className="text-xs font-semibold text-[#0F172A]">{activeUser.name}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{activeUser.roleLabel}</div>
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
                        Switch demo role
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenLauncher();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9] rounded-lg cursor-pointer"
                      >
                        <LayoutGrid className="w-3.5 h-3.5 text-[#64748B]" />
                        Workspace selector
                      </button>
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
                          Return to CEO account
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-6">
          {children}
        </main>

        <footer className="px-4 lg:px-8 py-3.5 border-t border-[#E2E6EC] bg-white/70 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 no-print">
          <span>
            {def.title} · {def.dataBoundaryLabel} (sample data).
          </span>
          <span>Account: {activeUser.roleLabel} · Prototype mode</span>
        </footer>
      </div>

      {/* Workspace-Scoped Search */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={`Search ${def.shortTitle}`}
        subtitle={`Searches records strictly within ${def.title}`}
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${def.shortTitle}...`}
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)]"
            />
          </div>
          {!searchQuery.trim() ? (
            <p className="text-xs text-[#64748B] py-4 text-center">Enter a keyword to search inside {def.title}.</p>
          ) : searchResults.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4 text-center">No matches found in {def.shortTitle}.</p>
          ) : (
            <div className="divide-y divide-[#EEF1F5] border border-[#E2E6EC] rounded-lg">
              {searchResults.map((res) => (
                <button
                  key={`${res.section}-${res.id}`}
                  type="button"
                  onClick={() => {
                    onSelectSection(res.section);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F8F9FB] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0F172A] truncate">{res.title}</div>
                    <div className="text-xs text-[#64748B] truncate">{res.subtitle}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Role Switcher Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title="Switch demonstration account"
        subtitle="Workspace access updates immediately based on the selected role"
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
                  selected ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]' : 'border-[#E2E6EC] bg-white hover:bg-[#F8F9FB]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F172A] truncate">{user.roleLabel}</div>
                    <div className="text-xs text-[#475569] mt-0.5 truncate">{user.name}</div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />}
                </div>
                <div className="text-[11px] text-[#64748B] mt-2">
                  Workspaces: {user.allowedWorkspaces.map((w) => WORKSPACE_DEFINITIONS[w].shortTitle).join(', ')}
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
