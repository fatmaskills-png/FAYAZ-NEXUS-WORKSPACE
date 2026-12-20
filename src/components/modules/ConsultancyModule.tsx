import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { Plus, ArrowRight, ChevronRight, FileText, Search } from 'lucide-react';
import { CONSULTANCY_STAGES, LEGAL_ENTITIES, PRACTICE_AREAS } from '../../data/brandConfig';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type {
  AssessmentRecord,
  ConsultancyEngagement,
  ConsultancyStage,
  EntityId,
  EntityScope,
  PracticeArea,
  ProposalRecord,
  WorkspaceState,
} from '../../types';
import {
  EmptyState,
  Field,
  MetricCard,
  Modal,
  Panel,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  StatusText,
  inputClass,
} from '../ui/Primitives';

interface ConsultancyModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddEngagement: (e: ConsultancyEngagement) => void;
  onUpdateEngagement: (e: ConsultancyEngagement) => void;
  onAddProposal: (p: ProposalRecord) => void;
  onAddAssessment: (a: AssessmentRecord) => void;
}

export const ConsultancyModule: React.FC<ConsultancyModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddEngagement,
  onUpdateEngagement,
  onAddProposal,
  onAddAssessment,
}) => {
  const [tab, setTab] = useState('workflow');
  const [stageFilter, setStageFilter] = useState<ConsultancyStage | 'ALL'>('ALL');
  const [practiceFilter, setPracticeFilter] = useState<PracticeArea | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedEngId, setSelectedEngId] = useState<string | null>(null);
  const [newEngModal, setNewEngModal] = useState(false);
  const [newPropModal, setNewPropModal] = useState(false);
  const [newAssessmentModal, setNewAssessmentModal] = useState(false);

  // New Engagement form
  const [engTitle, setEngTitle] = useState('');
  const [engClientId, setEngClientId] = useState(state.clients[0]?.id || '');
  const [engPractice, setEngPractice] = useState<PracticeArea>('Business Transformation');
  const [engEntity, setEngEntity] = useState<EntityId>(entityScope === 'ALL' ? 'UAE' : entityScope);
  const [engValue, setEngValue] = useState('120000');
  const [engLead, setEngLead] = useState('Dr. Leyla Hassan');

  // New Deliverable / Note inside engagement detail
  const [delivTitle, setDelivTitle] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // New Proposal form
  const [propTitle, setPropTitle] = useState('');
  const [propClient, setPropClient] = useState('');
  const [propPractice, setPropPractice] = useState<PracticeArea>('Management Consultancy');
  const [propValue, setPropValue] = useState('85000');
  const [propEntity, setPropEntity] = useState<EntityId>(entityScope === 'ALL' ? 'UAE' : entityScope);

  // New Assessment form
  const [assClient, setAssClient] = useState('');
  const [assType, setAssType] = useState<AssessmentRecord['type']>('Business Diagnosis');
  const [assScores, setAssScores] = useState({ strategy: 65, ops: 58, finance: 70, people: 60, digital: 52 });
  const [assRec, setAssRec] = useState('');

  const engagements = useMemo(() => {
    return state.engagements.filter((e) => {
      if (!matchesEntity(e.entityId, entityScope)) return false;
      if (stageFilter !== 'ALL' && e.stage !== stageFilter) return false;
      if (practiceFilter !== 'ALL' && e.practiceArea !== practiceFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.clientName.toLowerCase().includes(q) ||
          e.practiceArea.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.engagements, entityScope, stageFilter, practiceFilter, search]);

  const allScopedEngagements = useMemo(
    () => state.engagements.filter((e) => matchesEntity(e.entityId, entityScope)),
    [state.engagements, entityScope]
  );

  const clients = useMemo(
    () => state.clients.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.clients, entityScope]
  );

  const assessments = useMemo(
    () => state.assessments.filter((a) => matchesEntity(a.entityId, entityScope)),
    [state.assessments, entityScope]
  );

  const proposals = useMemo(
    () => state.proposals.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.proposals, entityScope]
  );

  const selectedEng = useMemo(
    () => state.engagements.find((e) => e.id === selectedEngId) || null,
    [state.engagements, selectedEngId]
  );

  const totalPortfolioUsd = allScopedEngagements.reduce((s, e) => s + e.valueUsd, 0);
  const avgSatisfaction = clients.length
    ? (clients.reduce((s, c) => s + c.satisfactionScore, 0) / clients.length).toFixed(1)
    : '0.0';
  const allDeliverables = allScopedEngagements.flatMap((e) =>
    e.deliverables.map((d) => ({ ...d, engagementTitle: e.title, clientName: e.clientName, entityId: e.entityId, engagementId: e.id }))
  );

  const practiceChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    allScopedEngagements.forEach((e) => {
      counts[e.practiceArea] = (counts[e.practiceArea] || 0) + e.valueUsd;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name: name.length > 20 ? name.slice(0, 18) + '…' : name, Value: value }))
      .sort((a, b) => b.Value - a.Value);
  }, [allScopedEngagements]);

  const advanceStage = (eng: ConsultancyEngagement) => {
    const idx = CONSULTANCY_STAGES.findIndex((s) => s.id === eng.stage);
    if (idx < CONSULTANCY_STAGES.length - 1) {
      const nextStage = CONSULTANCY_STAGES[idx + 1].id;
      const nextProgress = Math.min(100, Math.max(eng.progressPct, (idx + 2) * 20));
      onUpdateEngagement({ ...eng, stage: nextStage, progressPct: nextProgress });
    }
  };

  const handleCreateEngagement = (ev: React.FormEvent) => {
    ev.preventDefault();
    const client = state.clients.find((c) => c.id === engClientId) || state.clients[0];
    if (!engTitle.trim() || !client) return;
    onAddEngagement({
      id: uid('eng'),
      code: `CON-${engEntity}-${Math.floor(230 + Math.random() * 90)}`,
      title: engTitle.trim(),
      clientId: client.id,
      clientName: client.name,
      entityId: engEntity,
      practiceArea: engPractice,
      stage: 'DIAGNOSE',
      leadConsultant: engLead,
      team: [engLead],
      valueUsd: Math.max(5000, Number(engValue) || 0),
      startDate: new Date().toISOString().slice(0, 10),
      targetEndDate: '2027-06-30',
      progressPct: 12,
      health: 'On Track',
      kpiSummary: 'Baseline KPI framework to be established during Diagnose stage.',
      diagnosisScore: 55,
      deliverables: [
        {
          id: uid('d'),
          title: 'Kickoff & Diagnostic Scope Charter',
          stage: 'DIAGNOSE',
          dueDate: '2027-01-15',
          owner: engLead,
          status: 'Pending',
        },
      ],
      notes: ['Mandate created in Fayaz Nexus Workspace.'],
    });
    setEngTitle('');
    setNewEngModal(false);
  };

  const handleCreateProposal = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!propTitle.trim() || !propClient.trim()) return;
    onAddProposal({
      id: uid('prp'),
      code: `PRP-${propEntity}-${Math.floor(310 + Math.random() * 89)}`,
      title: propTitle.trim(),
      clientName: propClient.trim(),
      entityId: propEntity,
      practiceArea: propPractice,
      valueUsd: Math.max(5000, Number(propValue) || 0),
      validUntil: '2027-02-28',
      status: 'Draft',
      owner: 'Amina Mwangi',
      submittedDate: new Date().toISOString().slice(0, 10),
    });
    setPropTitle('');
    setPropClient('');
    setNewPropModal(false);
  };

  const handleCreateAssessment = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!assClient.trim()) return;
    onAddAssessment({
      id: uid('as'),
      clientName: assClient.trim(),
      entityId: entityScope === 'ALL' ? 'TZ' : entityScope,
      type: assType,
      date: new Date().toISOString().slice(0, 10),
      assessor: 'Dr. Leyla Hassan',
      strategyScore: assScores.strategy,
      operationsScore: assScores.ops,
      financeScore: assScores.finance,
      peopleScore: assScores.people,
      digitalScore: assScores.digital,
      recommendation: assRec.trim() || 'Follow-up transformation roadmap recommended based on diagnostic scores.',
      status: 'Completed',
    });
    setAssClient('');
    setAssRec('');
    setNewAssessmentModal(false);
  };

  const handleAddDeliverable = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!selectedEng || !delivTitle.trim()) return;
    onUpdateEngagement({
      ...selectedEng,
      deliverables: [
        ...selectedEng.deliverables,
        {
          id: uid('d'),
          title: delivTitle.trim(),
          stage: selectedEng.stage,
          dueDate: '2027-02-15',
          owner: selectedEng.leadConsultant,
          status: 'Pending',
        },
      ],
    });
    setDelivTitle('');
  };

  const handleToggleDeliverableStatus = (eng: ConsultancyEngagement, delivId: string) => {
    const order: ('Pending' | 'In Review' | 'Submitted' | 'Approved')[] = ['Pending', 'In Review', 'Submitted', 'Approved'];
    const updated = eng.deliverables.map((d) => {
      if (d.id !== delivId) return d;
      const next = order[(order.indexOf(d.status) + 1) % order.length];
      return { ...d, status: next };
    });
    const approvedCount = updated.filter((d) => d.status === 'Approved').length;
    const progressPct = updated.length ? Math.max(eng.progressPct, Math.round((approvedCount / updated.length) * 100)) : eng.progressPct;
    onUpdateEngagement({ ...eng, deliverables: updated, progressPct });
  };

  const handleAddNote = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!selectedEng || !noteInput.trim()) return;
    onUpdateEngagement({
      ...selectedEng,
      notes: [noteInput.trim(), ...selectedEng.notes],
    });
    setNoteInput('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Consultancy Practice"
        description="End-to-end advisory operating system across Diagnose, Design, Deliver, Measure & Improve."
        actions={
          <>
            <SecondaryButton onClick={() => setNewPropModal(true)}>New Proposal</SecondaryButton>
            <PrimaryButton onClick={() => setNewEngModal(true)}>
              <Plus className="w-3.5 h-3.5" />
              New Engagement
            </PrimaryButton>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Active Engagements"
          value={String(allScopedEngagements.length)}
          meta={`${new Set(allScopedEngagements.map((e) => e.practiceArea)).size} practice areas active`}
        />
        <MetricCard
          label="Mandate Portfolio Value"
          value={formatMoney(totalPortfolioUsd, entityScope, useLocalCurrency, true)}
          meta={`${allScopedEngagements.filter((e) => e.health === 'On Track').length} on track · ${allScopedEngagements.filter((e) => e.health !== 'On Track').length} watch/risk`}
          accent
        />
        <MetricCard
          label="Open Proposals & Quotes"
          value={String(proposals.length)}
          meta={formatMoney(proposals.reduce((s, p) => s + p.valueUsd, 0), entityScope, useLocalCurrency, true) + ' pipeline'}
        />
        <MetricCard
          label="Client Satisfaction"
          value={`${avgSatisfaction} / 5.0`}
          meta={`${allDeliverables.filter((d) => d.status === 'Approved').length}/${allDeliverables.length} deliverables approved`}
        />
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <SegmentedTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'workflow', label: 'D3MI Workflow & Mandates', count: allScopedEngagements.length },
            { id: 'practices', label: 'Practice Areas', count: PRACTICE_AREAS.length },
            { id: 'assessments', label: 'Diagnosis & Assessments', count: assessments.length },
            { id: 'clients', label: 'Client Portfolio', count: clients.length },
            { id: 'proposals', label: 'Proposals & Contracts', count: proposals.length },
            { id: 'deliverables', label: 'Deliverables & KPIs', count: allDeliverables.length },
            { id: 'knowledge', label: 'Knowledge Centre', count: state.knowledgeAssets.length },
          ]}
        />
      </div>

      {tab === 'workflow' && (
        <div className="space-y-5">
          {/* Interactive 5-Stage D3MI Workflow Ribbon */}
          <Panel
            title="Consultancy Delivery Workflow"
            subtitle="Select any stage to filter engagements or inspect a mandate to advance it through the lifecycle"
          >
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {CONSULTANCY_STAGES.map((st, idx) => {
                const count = allScopedEngagements.filter((e) => e.stage === st.id).length;
                const value = allScopedEngagements
                  .filter((e) => e.stage === st.id)
                  .reduce((s, e) => s + e.valueUsd, 0);
                const active = stageFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStageFilter(active ? 'ALL' : st.id)}
                    className={`relative text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]'
                        : 'border-[#E2E6EC] bg-[#FAFBFD] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-num text-[11px] font-semibold text-[var(--brand-accent)]">
                        0{idx + 1}
                      </span>
                      <span className="font-num text-xs font-semibold text-[#0F172A]">{count}</span>
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A] mt-1">{st.label}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{st.shortDesc}</div>
                    <div className="font-num text-xs text-[#475569] mt-2">
                      {formatMoney(value, entityScope, useLocalCurrency, true)}
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          {/* Search & Practice Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by client, code, engagement title..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={practiceFilter}
                onChange={(e) => setPracticeFilter(e.target.value as PracticeArea | 'ALL')}
                className="px-3 py-2 text-xs bg-white border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)]"
              >
                <option value="ALL">All practice areas</option>
                {PRACTICE_AREAS.map((pa) => (
                  <option key={pa} value={pa}>{pa}</option>
                ))}
              </select>
              {(stageFilter !== 'ALL' || practiceFilter !== 'ALL' || search) && (
                <SecondaryButton
                  onClick={() => {
                    setStageFilter('ALL');
                    setPracticeFilter('ALL');
                    setSearch('');
                  }}
                >
                  Clear filters
                </SecondaryButton>
              )}
            </div>
          </div>

          {/* Engagements Table */}
          <Panel noPadding>
            {engagements.length === 0 ? (
              <EmptyState
                title="No engagements match your filters"
                description="Reset the stage or practice filter, or launch a new consultancy mandate."
                action={<SecondaryButton onClick={() => { setStageFilter('ALL'); setPracticeFilter('ALL'); setSearch(''); }}>Reset filters</SecondaryButton>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                      <th className="py-3 px-5">Mandate</th>
                      <th className="py-3 px-4">Practice Area</th>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4">Entity</th>
                      <th className="py-3 px-4 text-right">Value</th>
                      <th className="py-3 px-4 w-36">Progress</th>
                      <th className="py-3 px-4">Health</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1F5]">
                    {engagements.map((eng) => (
                      <tr
                        key={eng.id}
                        className="hover:bg-[#F8F9FB] cursor-pointer"
                        onClick={() => setSelectedEngId(eng.id)}
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-[#0F172A]">{eng.title}</div>
                          <div className="text-xs text-[#64748B] mt-0.5">
                            <span className="font-num">{eng.code}</span> · {eng.clientName} · Lead: {eng.leadConsultant}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">{eng.practiceArea}</td>
                        <td className="py-3.5 px-4 text-xs font-num font-semibold text-[var(--brand-primary)]">{eng.stage}</td>
                        <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{eng.entityId}</td>
                        <td className="py-3.5 px-4 text-right font-num text-xs font-medium text-[#0F172A]">
                          {formatMoney(eng.valueUsd, eng.entityId, useLocalCurrency)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <ProgressBar value={eng.progressPct} tone="accent" />
                            <span className="font-num text-xs text-[#475569]">{eng.progressPct}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4"><StatusText status={eng.health} /></td>
                        <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setSelectedEngId(eng.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] cursor-pointer"
                          >
                            Manage
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      )}

      {tab === 'practices' && (
        <div className="space-y-5">
          <Panel title="Portfolio Value by Advisory Practice Area" subtitle={`Active mandates · ${entityScope === 'ALL' ? 'Group USD' : LEGAL_ENTITIES[entityScope].name}`}>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={practiceChartData} margin={{ top: 8, right: 16, left: 0, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} interval={0} angle={-12} textAnchor="end" height={48} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val: unknown) => [formatMoney(Number(val), 'ALL'), '']} contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                  <Bar dataKey="Value" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRACTICE_AREAS.map((pa, idx) => {
              const matching = allScopedEngagements.filter((e) => e.practiceArea === pa);
              const val = matching.reduce((s, e) => s + e.valueUsd, 0);
              return (
                <button
                  key={pa}
                  type="button"
                  onClick={() => {
                    setPracticeFilter(pa);
                    setTab('workflow');
                  }}
                  className="text-left bg-white border border-[#E2E6EC] hover:border-[var(--brand-accent)] rounded-lg p-5 transition-colors cursor-pointer"
                >
                  <div className="font-num text-xs text-[var(--brand-accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-1">{pa}</div>
                  <div className="text-xs text-[#64748B] mt-2">
                    {matching.length} active mandate{matching.length === 1 ? '' : 's'} · {formatMoney(val, entityScope, useLocalCurrency, true)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'assessments' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <p className="text-sm text-[#475569]">Structured five-pillar business diagnosis, organisational health and AI readiness assessments.</p>
            <PrimaryButton onClick={() => setNewAssessmentModal(true)}>
              <Plus className="w-3.5 h-3.5" />
              New Assessment
            </PrimaryButton>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {assessments.map((ass) => {
              const radarData = [
                { axis: 'Strategy', score: ass.strategyScore },
                { axis: 'Operations', score: ass.operationsScore },
                { axis: 'Finance', score: ass.financeScore },
                { axis: 'People', score: ass.peopleScore },
                { axis: 'Digital/AI', score: ass.digitalScore },
              ];
              const avg = Math.round(
                (ass.strategyScore + ass.operationsScore + ass.financeScore + ass.peopleScore + ass.digitalScore) / 5
              );
              return (
                <Panel
                  key={ass.id}
                  title={ass.clientName}
                  subtitle={`${ass.type} · ${ass.entityId} · ${ass.date}`}
                  actions={<StatusText status={ass.status} />}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-6 h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#E2E6EC" />
                          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: '#475569' }} />
                          <Radar dataKey="score" stroke="#0B1F3A" fill="#B68D40" fillOpacity={0.35} strokeWidth={2} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="sm:col-span-6 space-y-2">
                      <div>
                        <div className="text-xs text-[#64748B]">Composite Readiness</div>
                        <div className="font-num text-2xl font-semibold text-[#0F172A]">{avg} / 100</div>
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">{ass.recommendation}</p>
                      <div className="text-[11px] text-[#64748B]">Lead assessor: {ass.assessor}</div>
                    </div>
                  </div>
                </Panel>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'clients' && (
        <Panel title="Consultancy Client Portfolio" subtitle="Segregated by legal entity (FN-TZ / FN-UAE)" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Client Organisation</th>
                  <th className="py-3 px-4">Sector & Tier</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Primary Contact</th>
                  <th className="py-3 px-4 text-right">Annual Retainer</th>
                  <th className="py-3 px-4 text-right">Satisfaction</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {clients.map((cl) => (
                  <tr key={cl.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{cl.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{cl.sector} · {cl.tier}</td>
                    <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{cl.entityId}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{cl.primaryContact}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-medium text-[#0F172A]">
                      {formatMoney(cl.retainerValueUsd, cl.entityId, useLocalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{cl.satisfactionScore.toFixed(1)}</td>
                    <td className="py-3.5 px-5"><StatusText status={cl.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'proposals' && (
        <Panel
          title="Proposals, Quotations & Engagement Letters"
          subtitle="Commercial mandates prior to active delivery"
          actions={<PrimaryButton onClick={() => setNewPropModal(true)}><Plus className="w-3.5 h-3.5" />Create Proposal</PrimaryButton>}
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Proposal</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Practice Area</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Fee Quote</th>
                  <th className="py-3 px-4">Valid Until</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {proposals.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{p.title}</div>
                      <div className="font-num text-xs text-[#64748B]">{p.code} · {p.owner}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.clientName}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.practiceArea}</td>
                    <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{p.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-medium text-[#0F172A]">
                      {formatMoney(p.valueUsd, p.entityId, useLocalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{p.validUntil}</td>
                    <td className="py-3.5 px-5"><StatusText status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'deliverables' && (
        <Panel title="Deliverables & KPI Tracking" subtitle="Click status to cycle Pending → In Review → Submitted → Approved" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Deliverable</th>
                  <th className="py-3 px-4">Client & Engagement</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {allDeliverables.map((d) => {
                  const parent = state.engagements.find((e) => e.id === d.engagementId);
                  return (
                    <tr key={d.id} className="hover:bg-[#F8F9FB]">
                      <td className="py-3.5 px-5 font-medium text-[#0F172A]">{d.title}</td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{d.clientName} · {d.engagementTitle}</td>
                      <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{d.stage}</td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{d.owner}</td>
                      <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{d.dueDate}</td>
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => parent && handleToggleDeliverableStatus(parent, d.id)}
                          className="hover:underline cursor-pointer"
                          title="Advance deliverable status"
                        >
                          <StatusText status={d.status} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'knowledge' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.knowledgeAssets.map((ka) => (
            <div key={ka.id} className="bg-white border border-[#E2E6EC] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>{ka.category} · {ka.practiceArea}</span>
                  <FileText className="w-4 h-4 text-[var(--brand-accent)]" />
                </div>
                <h3 className="text-sm font-semibold text-[#0F172A] mt-2">{ka.title}</h3>
                <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">{ka.summary}</p>
              </div>
              <div className="pt-3 border-t border-[#EEF1F5] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{ka.format}</span>
                <span>Updated {ka.updatedAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Engagement Detail Modal */}
      <Modal
        open={Boolean(selectedEng)}
        onClose={() => setSelectedEngId(null)}
        title={selectedEng ? `${selectedEng.code} — ${selectedEng.title}` : ''}
        subtitle={selectedEng ? `${selectedEng.clientName} · ${selectedEng.practiceArea} · ${LEGAL_ENTITIES[selectedEng.entityId].name}` : ''}
        wide
      >
        {selectedEng && (
          <div className="space-y-6">
            {/* Stage progression */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0F172A]">Workflow stage</span>
                {selectedEng.stage !== 'IMPROVE' && (
                  <PrimaryButton onClick={() => advanceStage(selectedEng)}>
                    Advance to next stage
                    <ArrowRight className="w-3.5 h-3.5" />
                  </PrimaryButton>
                )}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {CONSULTANCY_STAGES.map((st, idx) => {
                  const currentIdx = CONSULTANCY_STAGES.findIndex((s) => s.id === selectedEng.stage);
                  const isDone = idx < currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div
                      key={st.id}
                      className={`py-2 px-2 rounded-md text-center text-[11px] font-medium border ${
                        isCurrent
                          ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                          : isDone
                          ? 'bg-[var(--brand-accent-soft)] text-[#0F172A] border-[var(--brand-accent)]'
                          : 'bg-[#FAFBFD] text-[#64748B] border-[#E2E6EC]'
                      }`}
                    >
                      {st.label}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-y border-[#EEF1F5] py-4">
              <div>
                <div className="text-[#64748B]">Mandate Value</div>
                <div className="font-num font-semibold text-[#0F172A] mt-0.5">{formatMoney(selectedEng.valueUsd, selectedEng.entityId, useLocalCurrency)}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Lead Consultant</div>
                <div className="font-medium text-[#0F172A] mt-0.5">{selectedEng.leadConsultant}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Target Completion</div>
                <div className="font-num font-medium text-[#0F172A] mt-0.5">{selectedEng.targetEndDate}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Readiness Index</div>
                <div className="font-num font-semibold text-[#0F172A] mt-0.5">{selectedEng.diagnosisScore} / 100</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#0F172A] mb-1">KPI Outcome Target</div>
              <p className="text-xs text-[#475569]">{selectedEng.kpiSummary}</p>
            </div>

            {/* Deliverables list + quick add */}
            <div>
              <div className="text-xs font-semibold text-[#0F172A] mb-2">Deliverables (click status to update)</div>
              <div className="divide-y divide-[#EEF1F5] border border-[#E2E6EC] rounded-lg">
                {selectedEng.deliverables.map((d) => (
                  <div key={d.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-[#0F172A]">{d.title}</div>
                      <div className="text-[11px] text-[#64748B]">{d.stage} · {d.owner} · Due {d.dueDate}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleDeliverableStatus(selectedEng, d.id)}
                      className="cursor-pointer hover:underline"
                    >
                      <StatusText status={d.status} />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddDeliverable} className="flex gap-2 mt-2.5">
                <input
                  type="text"
                  value={delivTitle}
                  onChange={(e) => setDelivTitle(e.target.value)}
                  placeholder="Add new deliverable..."
                  className={inputClass}
                />
                <SecondaryButton type="submit">Add</SecondaryButton>
              </form>
            </div>

            {/* Engagement Notes */}
            <div>
              <div className="text-xs font-semibold text-[#0F172A] mb-2">Engagement Notes</div>
              <ul className="space-y-1.5 mb-2.5">
                {selectedEng.notes.map((n, i) => (
                  <li key={i} className="text-xs text-[#475569] bg-[#FAFBFD] border border-[#EEF1F5] rounded-md px-3 py-2">
                    {n}
                  </li>
                ))}
              </ul>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Log steering note or update..."
                  className={inputClass}
                />
                <SecondaryButton type="submit">Post Note</SecondaryButton>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* New Engagement Modal */}
      <Modal open={newEngModal} onClose={() => setNewEngModal(false)} title="Create consultancy engagement" subtitle="Starts in DIAGNOSE stage on the D3MI workflow">
        <form onSubmit={handleCreateEngagement} className="space-y-4">
          <Field label="Engagement title">
            <input type="text" required value={engTitle} onChange={(e) => setEngTitle(e.target.value)} placeholder="e.g. Digital Operations Transformation" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Client">
              <select value={engClientId} onChange={(e) => setEngClientId(e.target.value)} className={inputClass}>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.entityId})</option>
                ))}
              </select>
            </Field>
            <Field label="Legal entity">
              <select value={engEntity} onChange={(e) => setEngEntity(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ Tanzania Ltd</option>
                <option value="UAE">FN-UAE Holdings LLC</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Practice area">
              <select value={engPractice} onChange={(e) => setEngPractice(e.target.value as PracticeArea)} className={inputClass}>
                {PRACTICE_AREAS.map((pa) => <option key={pa} value={pa}>{pa}</option>)}
              </select>
            </Field>
            <Field label="Contract value (USD)">
              <input type="number" min="1000" value={engValue} onChange={(e) => setEngValue(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label="Lead consultant">
            <input type="text" value={engLead} onChange={(e) => setEngLead(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setNewEngModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Create Mandate</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* New Proposal Modal */}
      <Modal open={newPropModal} onClose={() => setNewPropModal(false)} title="Create consultancy proposal">
        <form onSubmit={handleCreateProposal} className="space-y-4">
          <Field label="Proposal title">
            <input type="text" required value={propTitle} onChange={(e) => setPropTitle(e.target.value)} placeholder="e.g. Regional Expansion Feasibility Study" className={inputClass} />
          </Field>
          <Field label="Prospective client">
            <input type="text" required value={propClient} onChange={(e) => setPropClient(e.target.value)} placeholder="Client organisation name" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Entity">
              <select value={propEntity} onChange={(e) => setPropEntity(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
            <Field label="Practice area">
              <select value={propPractice} onChange={(e) => setPropPractice(e.target.value as PracticeArea)} className={inputClass}>
                {PRACTICE_AREAS.map((pa) => <option key={pa} value={pa}>{pa}</option>)}
              </select>
            </Field>
            <Field label="Fee (USD)">
              <input type="number" min="1000" value={propValue} onChange={(e) => setPropValue(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setNewPropModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Draft Proposal</PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* New Assessment Modal */}
      <Modal open={newAssessmentModal} onClose={() => setNewAssessmentModal(false)} title="New business diagnosis & assessment">
        <form onSubmit={handleCreateAssessment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Client organisation">
              <input type="text" required value={assClient} onChange={(e) => setAssClient(e.target.value)} placeholder="e.g. Zanzibar Freight Ltd" className={inputClass} />
            </Field>
            <Field label="Assessment type">
              <select value={assType} onChange={(e) => setAssType(e.target.value as AssessmentRecord['type'])} className={inputClass}>
                <option value="Business Diagnosis">Business Diagnosis</option>
                <option value="Organisational Assessment">Organisational Assessment</option>
                <option value="Digital & AI Readiness">Digital & AI Readiness</option>
                <option value="Financial Health Check">Financial Health Check</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(
              [
                ['strategy', 'Strategy'],
                ['ops', 'Ops'],
                ['finance', 'Finance'],
                ['people', 'People'],
                ['digital', 'Digital'],
              ] as const
            ).map(([k, lbl]) => (
              <Field key={k} label={lbl}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={assScores[k]}
                  onChange={(e) => setAssScores({ ...assScores, [k]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
          <Field label="Key recommendation">
            <textarea rows={3} value={assRec} onChange={(e) => setAssRec(e.target.value)} placeholder="Outline top priorities for the Design stage..." className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setNewAssessmentModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Assessment</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
