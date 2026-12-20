import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Plus, ArrowRight, Check, X } from 'lucide-react';
import { ASSETS, LEGAL_ENTITIES } from '../../data/brandConfig';
import { MONTHLY_PERFORMANCE_DATA } from '../../data/sampleData';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { DecisionRecord, DemoUser, EntityScope, ModuleKey, WorkspaceState } from '../../types';
import {
  Field,
  MetricCard,
  Modal,
  Panel,
  PrimaryButton,
  ProgressBar,
  ResilientImage,
  SecondaryButton,
  SegmentedTabs,
  StatusText,
  inputClass,
} from '../ui/Primitives';

interface CeoOfficeProps {
  state: WorkspaceState;
  activeUser: DemoUser;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onNavigate: (module: ModuleKey) => void;
  onApprove: (id: string, status: 'Approved' | 'Rejected') => void;
  onAddDecision: (decision: DecisionRecord) => void;
  onMarkAllRead: () => void;
}

export const CeoOfficeModule: React.FC<CeoOfficeProps> = ({
  state,
  activeUser,
  entityScope,
  useLocalCurrency,
  onNavigate,
  onApprove,
  onAddDecision,
  onMarkAllRead,
}) => {
  const [subTab, setSubTab] = useState('dashboard');
  const [decisionModal, setDecisionModal] = useState(false);
  const [decisionTitle, setDecisionTitle] = useState('');
  const [decisionSummary, setDecisionSummary] = useState('');
  const [decisionCategory, setDecisionCategory] = useState<DecisionRecord['category']>('Strategic');
  const [decisionImpact, setDecisionImpact] = useState<DecisionRecord['impact']>('Medium');
  const [decisionEntity, setDecisionEntity] = useState<EntityScope>(entityScope);

  const clients = useMemo(
    () => state.clients.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.clients, entityScope]
  );
  const engagements = useMemo(
    () => state.engagements.filter((e) => matchesEntity(e.entityId, entityScope)),
    [state.engagements, entityScope]
  );
  const programmes = useMemo(
    () => state.programmes.filter((p) => matchesEntity(p.entityId, entityScope) && p.status !== 'Graduated'),
    [state.programmes, entityScope]
  );
  const courses = useMemo(
    () => state.courses.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.courses, entityScope]
  );
  const academyParticipants = useMemo(
    () => courses.reduce((sum, c) => sum + c.enrolled, 0),
    [courses]
  );
  const monthlyIncome = useMemo(
    () =>
      state.transactions
        .filter((t) => t.type === 'Income' && matchesEntity(t.entityId, entityScope))
        .reduce((sum, t) => sum + t.amountUsd, 0),
    [state.transactions, entityScope]
  );
  const monthlyExpense = useMemo(
    () =>
      state.transactions
        .filter((t) => t.type === 'Expenditure' && matchesEntity(t.entityId, entityScope))
        .reduce((sum, t) => sum + t.amountUsd, 0),
    [state.transactions, entityScope]
  );
  const outstandingInvoices = useMemo(
    () =>
      state.invoices
        .filter((i) => (i.status === 'Sent' || i.status === 'Overdue') && matchesEntity(i.entityId, entityScope))
        .reduce((sum, i) => sum + i.amountUsd, 0),
    [state.invoices, entityScope]
  );
  const pendingApprovals = useMemo(
    () => state.approvals.filter((a) => a.status === 'Pending' && matchesEntity(a.entityId, entityScope)),
    [state.approvals, entityScope]
  );
  const employees = useMemo(
    () => state.employees.filter((e) => matchesEntity(e.entityId, entityScope)),
    [state.employees, entityScope]
  );
  const projects = useMemo(
    () => state.projects.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.projects, entityScope]
  );

  const revenueChartData = useMemo(
    () =>
      MONTHLY_PERFORMANCE_DATA.map((row) => ({
        month: row.month,
        Revenue:
          entityScope === 'TZ' ? row.TZ_rev * 1000 : entityScope === 'UAE' ? row.UAE_rev * 1000 : (row.TZ_rev + row.UAE_rev) * 1000,
        Expenditure:
          entityScope === 'TZ' ? row.TZ_exp * 1000 : entityScope === 'UAE' ? row.UAE_exp * 1000 : (row.TZ_exp + row.UAE_exp) * 1000,
      })),
    [entityScope]
  );

  const entityComparisonData = useMemo(() => {
    const tzRev = state.transactions.filter((t) => t.entityId === 'TZ' && t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0);
    const uaeRev = state.transactions.filter((t) => t.entityId === 'UAE' && t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0);
    const tzExp = state.transactions.filter((t) => t.entityId === 'TZ' && t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0);
    const uaeExp = state.transactions.filter((t) => t.entityId === 'UAE' && t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0);
    return [
      { entity: 'Tanzania (FN-TZ)', Income: tzRev, Expenditure: tzExp },
      { entity: 'UAE (FN-UAE)', Income: uaeRev, Expenditure: uaeExp },
    ];
  }, [state.transactions]);

  const projectStatusData = useMemo(() => {
    const statuses = ['On Track', 'At Risk', 'Delayed', 'Completed'] as const;
    return statuses.map((st) => ({
      name: st,
      Count: projects.filter((p) => p.status === st).length,
    }));
  }, [projects]);

  const pillarStats = useMemo(
    () => [
      {
        pillar: 'Consultancy',
        activeCount: `${engagements.length} active mandates`,
        value: formatMoney(engagements.reduce((s, e) => s + e.valueUsd, 0), entityScope, useLocalCurrency, true),
        avgProgress: engagements.length ? Math.round(engagements.reduce((s, e) => s + e.progressPct, 0) / engagements.length) : 0,
        target: 'consultancy' as ModuleKey,
      },
      {
        pillar: 'Accelerator',
        activeCount: `${programmes.length} active programmes`,
        value: formatMoney(programmes.reduce((s, p) => s + p.fundingRaisedUsd, 0), entityScope, useLocalCurrency, true) + ' raised',
        avgProgress: 74,
        target: 'accelerator' as ModuleKey,
      },
      {
        pillar: 'Academy',
        activeCount: `${courses.length} courses · ${academyParticipants} learners`,
        value: `${courses.reduce((s, c) => s + c.certificatesIssued, 0)} certs`,
        avgProgress: courses.length ? Math.round(courses.filter((c) => c.completionRatePct > 0).reduce((s, c) => s + c.completionRatePct, 0) / Math.max(1, courses.filter((c) => c.completionRatePct > 0).length)) : 0,
        target: 'academy' as ModuleKey,
      },
    ],
    [engagements, programmes, courses, academyParticipants, entityScope, useLocalCurrency]
  );

  const handleSaveDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionTitle.trim()) return;
    onAddDecision({
      id: uid('dec'),
      date: new Date().toISOString().slice(0, 10),
      title: decisionTitle.trim(),
      entityScope: decisionEntity,
      category: decisionCategory,
      owner: activeUser.name,
      summary: decisionSummary.trim() || 'Recorded during executive office review.',
      impact: decisionImpact,
      status: 'Ratified',
    });
    setDecisionTitle('');
    setDecisionSummary('');
    setDecisionModal(false);
  };

  const heroImage = entityScope === 'TZ' ? ASSETS.darHub : ASSETS.dubaiHub;

  return (
    <div className="space-y-6">
      {/* Executive Welcome Split Banner */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <ResilientImage
              src={activeUser.avatarUrl || ASSETS.ceoAvatar}
              alt={activeUser.name}
              className="w-14 h-14 rounded-full object-cover border border-[#E2E6EC] shrink-0"
              fallbackLabel={activeUser.initials}
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-[var(--brand-accent)]">
                {entityScope === 'ALL'
                  ? 'Group Consolidated Overview · Sample Data'
                  : `${LEGAL_ENTITIES[entityScope].name} · Sample Data`}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] mt-0.5 [text-wrap:balance]">
                Welcome back, {activeUser.name.split(' ')[0]}
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                {activeUser.title} · {activeUser.roleLabel}. Tanzania and UAE legal entities remain strictly separated in reporting and invoicing.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <PrimaryButton onClick={() => onNavigate('consultancy')}>
              Open Consultancy Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </PrimaryButton>
            <SecondaryButton onClick={() => setSubTab('approvals')}>
              Review Approvals ({pendingApprovals.length})
            </SecondaryButton>
            <SecondaryButton onClick={() => onNavigate('reports')}>
              Executive Reports
            </SecondaryButton>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[190px] lg:min-h-0">
          <ResilientImage
            src={heroImage}
            alt={entityScope === 'TZ' ? 'Fayaz Nexus Dar es Salaam Strategy Hub' : 'Fayaz Nexus Dubai DIFC Boardroom'}
            className="w-full h-full object-cover"
            fallbackLabel="Fayaz Nexus Executive Hub"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/80 via-[#0B1F3A]/20 to-transparent flex items-end p-5">
            <div className="text-white">
              <div className="text-xs font-medium text-white/80">
                {entityScope === 'ALL' ? 'Dual-Hub Operating Footprint' : `${LEGAL_ENTITIES[entityScope].city}, ${LEGAL_ENTITIES[entityScope].country}`}
              </div>
              <div className="text-sm font-semibold mt-0.5">
                {entityScope === 'ALL' ? 'Dar es Salaam (FN-TZ) · Dubai DIFC (FN-UAE)' : LEGAL_ENTITIES[entityScope].address}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <SegmentedTabs
          active={subTab}
          onChange={setSubTab}
          tabs={[
            { id: 'dashboard', label: 'Executive Dashboard' },
            { id: 'performance', label: 'Business Performance' },
            { id: 'objectives', label: 'Strategic Objectives', count: state.objectives.length },
            { id: 'decisions', label: 'Decision Register', count: state.decisions.length },
            { id: 'approvals', label: 'Approvals', count: pendingApprovals.length },
            { id: 'notifications', label: 'Notifications', count: state.notifications.filter((n) => !n.read).length },
          ]}
        />
        {subTab === 'decisions' && (
          <PrimaryButton onClick={() => setDecisionModal(true)}>
            <Plus className="w-3.5 h-3.5" />
            Record Decision
          </PrimaryButton>
        )}
      </div>

      {subTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Primary 8 KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total Clients"
              value={String(clients.length)}
              meta={`${clients.filter((c) => c.status === 'Active').length} active accounts`}
              onClick={() => onNavigate('consultancy')}
            />
            <MetricCard
              label="Active Consultancy Projects"
              value={String(engagements.length)}
              meta={`${formatMoney(engagements.reduce((s, e) => s + e.valueUsd, 0), entityScope, useLocalCurrency, true)} mandate value`}
              onClick={() => onNavigate('consultancy')}
            />
            <MetricCard
              label="Active Accelerator Programmes"
              value={String(programmes.length)}
              meta={`${programmes.reduce((s, p) => s + p.participantsCount, 0)} founders & SMEs`}
              onClick={() => onNavigate('accelerator')}
            />
            <MetricCard
              label="Academy Participants"
              value={String(academyParticipants)}
              meta={`${courses.reduce((s, c) => s + c.certificatesIssued, 0)} certificates issued`}
              onClick={() => onNavigate('academy')}
            />
            <MetricCard
              label="Monthly Revenue (Dec)"
              value={formatMoney(monthlyIncome, entityScope, useLocalCurrency, true)}
              meta={entityScope === 'ALL' ? 'TZ + UAE consolidated (USD)' : `Entity ledger (${LEGAL_ENTITIES[entityScope].code})`}
              accent
              onClick={() => onNavigate('corporate')}
            />
            <MetricCard
              label="Monthly Expenditure (Dec)"
              value={formatMoney(monthlyExpense, entityScope, useLocalCurrency, true)}
              meta={`Net margin ${monthlyIncome ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0}%`}
              onClick={() => onNavigate('corporate')}
            />
            <MetricCard
              label="Outstanding Invoices"
              value={formatMoney(outstandingInvoices, entityScope, useLocalCurrency, true)}
              meta={`${state.invoices.filter((i) => i.status === 'Overdue' && matchesEntity(i.entityId, entityScope)).length} overdue receivables`}
              onClick={() => onNavigate('corporate')}
            />
            <MetricCard
              label="Pending Approvals"
              value={String(pendingApprovals.length)}
              meta="Click to review executive queue"
              onClick={() => setSubTab('approvals')}
            />
          </div>

          {/* Revenue Trend & Project Status Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Panel
              title="Revenue & Expenditure Trend"
              subtitle={`Six-month trajectory · ${entityScope === 'ALL' ? 'Consolidated USD' : LEGAL_ENTITIES[entityScope].name + ' (USD equivalent)'}`}
              className="lg:col-span-8"
            >
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: unknown) => [formatMoney(Number(val), 'ALL'), '']}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="Revenue" stroke="#0B1F3A" strokeWidth={2} fill="#0B1F3A" fillOpacity={0.08} />
                    <Area type="monotone" dataKey="Expenditure" stroke="#B68D40" strokeWidth={2} fill="#B68D40" fillOpacity={0.12} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel
              title="Project Delivery Status"
              subtitle={`${projects.length} active & tracked projects`}
              className="lg:col-span-4"
            >
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectStatusData} layout="vertical" margin={{ top: 8, right: 16, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" width={74} tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                    <Bar dataKey="Count" fill="#0B1F3A" radius={[0, 4, 4, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>

          {/* Core Pillar Performance + Pending Approvals */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Panel
              title="Core Business Pillars"
              subtitle="Live portfolio summary across Consultancy, Accelerator & Academy"
              className="lg:col-span-7"
              noPadding
            >
              <div className="divide-y divide-[#EEF1F5]">
                {pillarStats.map((p) => (
                  <button
                    key={p.pillar}
                    type="button"
                    onClick={() => onNavigate(p.target)}
                    className="w-full text-left px-5 py-4 hover:bg-[#F8F9FB] transition-colors flex flex-col sm:flex-row sm:items-center gap-3 cursor-pointer"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">{p.pillar}</span>
                        <span className="text-xs text-[#64748B]">· {p.activeCount}</span>
                      </div>
                      <div className="mt-2 max-w-md flex items-center gap-3">
                        <ProgressBar value={p.avgProgress} tone="accent" />
                        <span className="font-num text-xs text-[#475569] shrink-0">{p.avgProgress}%</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-num text-sm font-semibold text-[#0F172A]">{p.value}</div>
                      <div className="text-xs text-[var(--brand-accent)] mt-0.5">Open workspace</div>
                    </div>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel
              title="Executive Approvals"
              subtitle="Action pending governance & commercial requests"
              className="lg:col-span-5"
              noPadding
            >
              {pendingApprovals.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#64748B]">
                  All approvals within this entity view have been actioned.
                </div>
              ) : (
                <div className="divide-y divide-[#EEF1F5]">
                  {pendingApprovals.slice(0, 4).map((item) => (
                    <div key={item.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0F172A] truncate">{item.title}</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          {item.category} · {item.entityId} · {item.requestedBy}
                          {item.amountUsd ? ` · ${formatMoney(item.amountUsd, item.entityId, useLocalCurrency, true)}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onApprove(item.id, 'Approved')}
                          className="p-1.5 rounded-md bg-[#EBF7EE] text-[#15803D] hover:bg-[#D9F0DF] cursor-pointer"
                          title="Approve"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onApprove(item.id, 'Rejected')}
                          className="p-1.5 rounded-md bg-[#FEECEC] text-[#B91C1C] hover:bg-[#FCD8D8] cursor-pointer"
                          title="Reject"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          {/* Strategic Objectives, Upcoming Meetings & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Panel title="Strategic Objectives" subtitle="Executive scorecard · FY 2026/27" className="lg:col-span-5" noPadding>
              <div className="divide-y divide-[#EEF1F5]">
                {state.objectives.slice(0, 4).map((obj) => (
                  <div key={obj.id} className="px-5 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-[#0F172A]">{obj.title}</span>
                      <StatusText status={obj.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <ProgressBar value={obj.progressPct} tone={obj.status === 'Achieved' ? 'positive' : 'primary'} />
                      <span className="font-num text-xs text-[#475569] shrink-0">{obj.progressPct}%</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-1">
                      {obj.pillar} · {obj.owner} · {obj.targetLabel}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Upcoming Meetings" subtitle="Boardroom & steering committees" className="lg:col-span-4" noPadding>
              <div className="divide-y divide-[#EEF1F5]">
                {state.meetings
                  .filter((m) => entityScope === 'ALL' || m.entityScope === 'ALL' || m.entityScope === entityScope)
                  .map((m) => (
                    <div key={m.id} className="px-5 py-3.5">
                      <div className="text-xs font-semibold text-[#0F172A]">{m.title}</div>
                      <div className="font-num text-[11px] text-[var(--brand-accent)] mt-0.5">
                        {m.date} · {m.time}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-1">{m.location}</div>
                    </div>
                  ))}
              </div>
            </Panel>

            <Panel title="Recent Activity" subtitle="Latest workspace events" className="lg:col-span-3" noPadding>
              <div className="divide-y divide-[#EEF1F5]">
                {state.activities
                  .filter((a) => matchesEntity(a.entityId, entityScope))
                  .slice(0, 5)
                  .map((act) => (
                    <div key={act.id} className="px-4 py-3">
                      <div className="text-xs text-[#0F172A] leading-snug">{act.action}</div>
                      <div className="text-[11px] text-[#64748B] mt-1">
                        {act.actor} · {act.entityId} · {act.timestamp}
                      </div>
                    </div>
                  ))}
              </div>
            </Panel>
          </div>

          {/* Team Performance Table */}
          <Panel
            title="Team Performance Snapshot"
            subtitle="Attendance & performance index across active staff (sample data)"
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-4">Role & Department</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4 text-right">Attendance</th>
                    <th className="py-3 px-4 text-right">Performance</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {employees.slice(0, 6).map((emp) => (
                    <tr key={emp.id} className="hover:bg-[#F8F9FB]">
                      <td className="py-3 px-5 font-medium text-[#0F172A] whitespace-nowrap">{emp.name}</td>
                      <td className="py-3 px-4 text-xs text-[#475569]">{emp.title} · {emp.department}</td>
                      <td className="py-3 px-4 text-xs font-num text-[#475569]">{LEGAL_ENTITIES[emp.entityId].code}</td>
                      <td className="py-3 px-4 text-right font-num text-xs text-[#0F172A]">{emp.attendancePct}%</td>
                      <td className="py-3 px-4 text-right font-num text-xs text-[#0F172A]">{emp.performanceRating.toFixed(1)} / 5.0</td>
                      <td className="py-3 px-5"><StatusText status={emp.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {subTab === 'performance' && (
        <div className="space-y-5">
          <Panel
            title="Entity Separation Comparison (December 2026)"
            subtitle="Tanzania (FN-TZ) and UAE (FN-UAE) operating financials displayed separately in USD equivalent"
          >
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={entityComparisonData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                  <XAxis dataKey="entity" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val: unknown) => [formatMoney(Number(val), 'ALL'), '']} contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Income" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={48} />
                  <Bar dataKey="Expenditure" fill="#B68D40" radius={[4, 4, 0, 0]} barSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(['TZ', 'UAE'] as const).map((eid) => {
              const ent = LEGAL_ENTITIES[eid];
              const inc = state.transactions.filter((t) => t.entityId === eid && t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0);
              const exp = state.transactions.filter((t) => t.entityId === eid && t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0);
              const cl = state.clients.filter((c) => c.entityId === eid).length;
              return (
                <Panel key={eid} title={ent.name} subtitle={`${ent.city}, ${ent.country} · ${ent.taxIdLabel}: ${ent.taxId}`}>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-2 border-b border-[#EEF1F5]">
                      <span className="text-[#64748B]">Monthly Revenue</span>
                      <span className="font-num font-semibold text-[#0F172A]">{formatMoney(inc, eid, true)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#EEF1F5]">
                      <span className="text-[#64748B]">Monthly Expenditure</span>
                      <span className="font-num font-medium text-[#0F172A]">{formatMoney(exp, eid, true)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#EEF1F5]">
                      <span className="text-[#64748B]">Net Operating Surplus</span>
                      <span className="font-num font-semibold text-[#15803D]">{formatMoney(inc - exp, eid, true)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-[#64748B]">Registered Entity Clients</span>
                      <span className="font-num font-medium text-[#0F172A]">{cl}</span>
                    </div>
                  </div>
                </Panel>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'objectives' && (
        <Panel title="Strategic Objectives Register" subtitle="Group & pillar OKRs tracked quarterly" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Objective</th>
                  <th className="py-3 px-4">Pillar</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4 w-44">Progress</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {state.objectives.map((obj) => (
                  <tr key={obj.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{obj.title}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{obj.pillar}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{obj.owner}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{obj.targetLabel}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={obj.progressPct} tone={obj.status === 'Achieved' ? 'positive' : 'accent'} />
                        <span className="font-num text-xs text-[#0F172A]">{obj.progressPct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5"><StatusText status={obj.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {subTab === 'decisions' && (
        <Panel title="Executive Decision Register" subtitle="Board, governance, commercial & entity decisions" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {state.decisions.map((dec) => (
              <div key={dec.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-num">{dec.date}</span>
                    <span>·</span>
                    <span>{dec.category}</span>
                    <span>·</span>
                    <span>{dec.entityScope === 'ALL' ? 'Group' : LEGAL_ENTITIES[dec.entityScope].code}</span>
                    <span>·</span>
                    <span>Owner: {dec.owner}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A] mt-1">{dec.title}</h3>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">{dec.summary}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-[#64748B]">Impact: {dec.impact}</span>
                  <StatusText status={dec.status} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {subTab === 'approvals' && (
        <Panel title="Approvals Queue" subtitle="Approve or reject engagement, procurement, policy & investment requests" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {state.approvals
              .filter((a) => matchesEntity(a.entityId, entityScope))
              .map((item) => (
                <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span>{item.category}</span>
                      <span>·</span>
                      <span className="font-num">{LEGAL_ENTITIES[item.entityId].code}</span>
                      <span>·</span>
                      <span>Requested by {item.requestedBy}</span>
                      <span>·</span>
                      <span className="font-num">{item.submittedDate}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#0F172A] mt-1">{item.title}</h3>
                    <p className="text-xs text-[#475569] mt-1">{item.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.amountUsd && (
                      <span className="font-num text-sm font-semibold text-[#0F172A] mr-2">
                        {formatMoney(item.amountUsd, item.entityId, useLocalCurrency)}
                      </span>
                    )}
                    {item.status === 'Pending' ? (
                      <>
                        <PrimaryButton onClick={() => onApprove(item.id, 'Approved')}>Approve</PrimaryButton>
                        <SecondaryButton onClick={() => onApprove(item.id, 'Rejected')}>Reject</SecondaryButton>
                      </>
                    ) : (
                      <StatusText status={item.status} />
                    )}
                  </div>
                </div>
              ))}
          </div>
        </Panel>
      )}

      {subTab === 'notifications' && (
        <Panel
          title="Executive Notifications"
          subtitle="Operational, financial & governance alerts"
          actions={<SecondaryButton onClick={onMarkAllRead}>Mark all read</SecondaryButton>}
          noPadding
        >
          <div className="divide-y divide-[#EEF1F5]">
            {state.notifications.map((n) => (
              <div key={n.id} className={`p-5 ${n.read ? 'opacity-65' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#0F172A]">{n.title}</span>
                  <span className="text-xs text-[#64748B]">{n.time}</span>
                </div>
                <p className="text-xs text-[#475569] mt-1">{n.body}</p>
                <div className="text-[11px] text-[#64748B] mt-1.5">
                  {n.category} · Scope: {n.entityScope === 'ALL' ? 'Group' : n.entityScope}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Add Decision Modal */}
      <Modal
        open={decisionModal}
        onClose={() => setDecisionModal(false)}
        title="Record executive decision"
        subtitle="Log a ratified strategic, financial or governance decision"
      >
        <form onSubmit={handleSaveDecision} className="space-y-4">
          <Field label="Decision title">
            <input
              type="text"
              required
              value={decisionTitle}
              onChange={(e) => setDecisionTitle(e.target.value)}
              placeholder="e.g. Expand SME Bootcamp Hub to Arusha"
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Category">
              <select
                value={decisionCategory}
                onChange={(e) => setDecisionCategory(e.target.value as DecisionRecord['category'])}
                className={inputClass}
              >
                <option value="Strategic">Strategic</option>
                <option value="Financial">Financial</option>
                <option value="Governance">Governance</option>
                <option value="Commercial">Commercial</option>
                <option value="Talent">Talent</option>
              </select>
            </Field>
            <Field label="Impact">
              <select
                value={decisionImpact}
                onChange={(e) => setDecisionImpact(e.target.value as DecisionRecord['impact'])}
                className={inputClass}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </Field>
            <Field label="Entity scope">
              <select
                value={decisionEntity}
                onChange={(e) => setDecisionEntity(e.target.value as EntityScope)}
                className={inputClass}
              >
                <option value="ALL">Group (TZ + UAE)</option>
                <option value="TZ">FN-TZ Tanzania</option>
                <option value="UAE">FN-UAE Dubai</option>
              </select>
            </Field>
          </div>
          <Field label="Decision summary & rationale">
            <textarea
              rows={3}
              required
              value={decisionSummary}
              onChange={(e) => setDecisionSummary(e.target.value)}
              placeholder="Capture the rationale, owners and expected impact..."
              className={inputClass}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setDecisionModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Decision</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
