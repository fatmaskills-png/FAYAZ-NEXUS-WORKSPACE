import React, { useState } from 'react';
import {
  Briefcase,
  Rocket,
  GraduationCap,
  Building2,
  ArrowRight,
  UserCheck,
  Check,
  Globe,
} from 'lucide-react';
import { DEMO_USERS, LEGAL_ENTITIES } from '../data/brandConfig';
import { WORKSPACE_DEFINITIONS, WORKSPACE_ORDER } from '../data/workspaceConfig';
import { formatMoney } from '../lib/format';
import type { DemoUser, EntityScope, WorkspaceId, WorkspaceState } from '../types';
import { BrandMark } from './ui/BrandMark';
import { Modal, ResilientImage } from './ui/Primitives';

const WS_ICONS: Record<WorkspaceId, React.FC<{ className?: string }>> = {
  consultancy: Briefcase,
  accelerator: Rocket,
  academy: GraduationCap,
  corporate_hq: Building2,
};

interface WorkspaceSelectorProps {
  activeUser: DemoUser;
  onSelectUser: (user: DemoUser) => void;
  entityScope: EntityScope;
  onEntityScopeChange: (scope: EntityScope) => void;
  state: WorkspaceState;
  onEnterWorkspace: (ws: WorkspaceId) => void;
}

export const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({
  activeUser,
  onSelectUser,
  entityScope,
  onEntityScopeChange,
  state,
  onEnterWorkspace,
}) => {
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const authorizedWorkspaces = WORKSPACE_ORDER.filter((id) =>
    activeUser.allowedWorkspaces.includes(id)
  );

  const getMetricSummary = (ws: WorkspaceId) => {
    const scopeFilter = (eid: 'TZ' | 'UAE') => entityScope === 'ALL' || eid === entityScope;
    if (ws === 'consultancy') {
      const mand = state.engagements.filter((e) => scopeFilter(e.entityId));
      const val = mand.reduce((s, e) => s + e.valueUsd, 0);
      return `${mand.length} active mandates · ${formatMoney(val, entityScope, false, true)} portfolio`;
    }
    if (ws === 'accelerator') {
      const progs = state.programmes.filter((p) => scopeFilter(p.entityId));
      const founders = progs.reduce((s, p) => s + p.participantsCount, 0);
      return `${progs.length} programmes · ${founders} ventures & SMEs`;
    }
    if (ws === 'academy') {
      const courses = state.courses.filter((c) => scopeFilter(c.entityId));
      const learners = courses.reduce((s, c) => s + c.enrolled, 0);
      return `${courses.length} courses · ${learners} learners enrolled`;
    }
    const staff = state.employees.filter((e) => scopeFilter(e.entityId));
    const pending = state.approvals.filter((a) => a.status === 'Pending' && scopeFilter(a.entityId));
    return `${staff.length} internal staff · ${pending.length} pending approvals`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#0F172A]">
      {/* Clean Three-Zone Master Header */}
      <header className="h-16 bg-[#0B1F3A] text-white border-b border-white/10 px-5 lg:px-10 flex items-center justify-between gap-6">
        <BrandMark inverted />

        <div className="hidden md:flex items-center gap-2 text-xs text-white/70">
          <Globe className="w-3.5 h-3.5 text-[#B68D40]" />
          <span>
            {entityScope === 'ALL'
              ? 'Group View · FN-TZ & FN-UAE'
              : `${LEGAL_ENTITIES[entityScope].name} (${LEGAL_ENTITIES[entityScope].code})`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setRoleModalOpen(true)}
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 transition-colors cursor-pointer shrink-0"
        >
          {activeUser.avatarUrl ? (
            <ResilientImage
              src={activeUser.avatarUrl}
              alt={activeUser.name}
              className="w-6 h-6 rounded-full object-cover border border-white/25"
              fallbackLabel={activeUser.initials}
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-semibold">
              {activeUser.initials}
            </div>
          )}
          <span className="text-xs font-medium whitespace-nowrap">
            {activeUser.name} · Switch Role
          </span>
        </button>
      </header>

      {/* Main Selector Canvas */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 lg:px-10 py-10 lg:py-14 flex flex-col justify-center">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#B68D40]">
              Fayaz Nexus Platform · Workspace Launcher
            </div>
            <h1 className="text-3xl lg:text-[34px] font-semibold tracking-tight text-[#0F172A] mt-2 [text-wrap:balance]">
              Select your workspace
            </h1>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              Welcome, <span className="font-medium text-[#0F172A]">{activeUser.name}</span> ({activeUser.roleLabel}).
              Each Fayaz Nexus environment operates as an independent application with its own dashboard, navigation, workflows and logically separated records.
            </p>
          </div>

          {/* Entity Context Selector */}
          <div className="flex flex-col items-start lg:items-end gap-1.5 shrink-0">
            <span className="text-xs text-[#64748B]">Operating legal entity</span>
            <div className="flex items-center gap-1 p-1 bg-[#E7ECF2] rounded-lg">
              {(['ALL', 'TZ', 'UAE'] as EntityScope[]).map((sc) => {
                const allowed = activeUser.allowedEntities.includes(sc);
                const active = entityScope === sc;
                return (
                  <button
                    key={sc}
                    type="button"
                    disabled={!allowed}
                    onClick={() => onEntityScopeChange(sc)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : allowed
                        ? 'text-[#475569] hover:text-[#0F172A] cursor-pointer'
                        : 'text-[#94A3B8] cursor-not-allowed'
                    }`}
                  >
                    {sc === 'ALL' ? 'Group (TZ + UAE)' : sc === 'TZ' ? 'Tanzania · FN-TZ' : 'UAE · FN-UAE'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Authorised Workspace Grid */}
        <div
          className={`grid gap-6 ${
            authorizedWorkspaces.length === 1
              ? 'grid-cols-1 max-w-xl'
              : authorizedWorkspaces.length === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {authorizedWorkspaces.map((wsId) => {
            const def = WORKSPACE_DEFINITIONS[wsId];
            const Icon = WS_ICONS[wsId];
            return (
              <div
                key={wsId}
                className="group bg-white border border-[#E2E6EC] hover:border-[#C5CDD9] rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                {/* Distinct Workspace Visual Header Band */}
                <div
                  className="px-6 py-5 flex items-start justify-between gap-4"
                  style={{ backgroundColor: def.primaryColor }}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border border-white/15"
                      style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium" style={{ color: def.accentColor }}>
                        {def.tagline}
                      </div>
                      <h2 className="text-lg font-semibold text-white tracking-tight mt-0.5 truncate">
                        {def.title}
                      </h2>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {def.description}
                    </p>

                    <div className="pt-3 border-t border-[#EEF1F5] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#64748B]">Current scope (sample)</span>
                        <span className="font-num font-medium text-[#0F172A]">
                          {getMetricSummary(wsId)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#64748B]">Data separation</span>
                        <span className="text-[#475569] text-right">{def.dataBoundaryLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-[#64748B]">
                      {def.navSections.reduce((s, sec) => s + sec.items.length, 0)} modules · Independent nav
                    </span>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace(wsId)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      style={{ backgroundColor: def.primaryColor }}
                    >
                      {def.entryLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Role Scope Helper */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-[#E2E6EC] text-xs text-[#64748B]">
          <span>
            Showing {authorizedWorkspaces.length} of 4 workspaces assigned to <strong className="text-[#0F172A]">{activeUser.roleLabel}</strong>. Unauthorised workspaces are hidden from this account.
          </span>
          <button
            type="button"
            onClick={() => setRoleModalOpen(true)}
            className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A] hover:text-[#B68D40] transition-colors cursor-pointer shrink-0"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Test another role (12 demo accounts)
          </button>
        </div>
      </main>

      <footer className="px-5 lg:px-10 py-4 border-t border-[#E2E6EC] bg-white text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>Fayaz Nexus Platform · Multi-workspace prototype using illustrative sample data (not real client or employee records).</span>
        <span>Demo authentication & local persistence — not production security.</span>
      </footer>

      {/* Role Switcher Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title="Switch demonstration account"
        subtitle="See how each role only accesses its assigned Fayaz Nexus workspaces (simulated demo auth)"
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
                    ? 'border-[#B68D40] bg-[#F8F2E6]'
                    : 'border-[#E2E6EC] bg-white hover:bg-[#F8F9FB]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F172A] truncate">{user.roleLabel}</div>
                    <div className="text-xs text-[#475569] mt-0.5 truncate">{user.name} · {user.title}</div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />}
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
