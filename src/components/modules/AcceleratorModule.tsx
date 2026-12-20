import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Plus } from 'lucide-react';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { AcceleratorApplication, AcceleratorProgramme, EntityId, EntityScope, WorkspaceState } from '../../types';
import {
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

interface AcceleratorModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddProgramme: (p: AcceleratorProgramme) => void;
  onUpdateApplicationStatus: (id: string, status: AcceleratorApplication['status']) => void;
}

const HUBS: AcceleratorProgramme['hub'][] = [
  'Innovation Hub',
  'SME Bootcamp Hub',
  'Startup Growth Hub',
  'Business Incubation',
];

export const AcceleratorModule: React.FC<AcceleratorModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddProgramme,
  onUpdateApplicationStatus,
}) => {
  const [tab, setTab] = useState('programmes');
  const [hubFilter, setHubFilter] = useState<AcceleratorProgramme['hub'] | 'ALL'>('ALL');
  const [createOpen, setCreateOpen] = useState(false);

  const [progName, setProgName] = useState('');
  const [progHub, setProgHub] = useState<AcceleratorProgramme['hub']>('SME Bootcamp Hub');
  const [progEntity, setProgEntity] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);
  const [progCohort, setProgCohort] = useState('Cohort 2027-Q1');
  const [progLead, setProgLead] = useState('Grace Mwakasege');

  const programmes = useMemo(
    () =>
      state.programmes.filter(
        (p) => matchesEntity(p.entityId, entityScope) && (hubFilter === 'ALL' || p.hub === hubFilter)
      ),
    [state.programmes, entityScope, hubFilter]
  );
  const applications = useMemo(
    () =>
      state.applications.filter(
        (a) => matchesEntity(a.entityId, entityScope) && (hubFilter === 'ALL' || a.hub === hubFilter)
      ),
    [state.applications, entityScope, hubFilter]
  );

  const totalVentures = programmes.reduce((s, p) => s + p.participantsCount, 0);
  const totalFunding = programmes.reduce((s, p) => s + p.fundingRaisedUsd, 0);
  const totalJobs = programmes.reduce((s, p) => s + p.jobsCreated, 0);
  const totalMentors = programmes.reduce((s, p) => s + p.mentorsCount, 0);

  const impactData = programmes.map((p) => ({
    name: p.name.length > 22 ? p.name.slice(0, 20) + '…' : p.name,
    Jobs: p.jobsCreated,
    GrowthPct: p.avgRevenueGrowthPct,
  }));

  const cycleStatus = (app: AcceleratorApplication) => {
    const order: AcceleratorApplication['status'][] = ['New', 'Shortlisted', 'Interview', 'Accepted', 'Waitlisted'];
    const next = order[(order.indexOf(app.status) + 1) % order.length];
    onUpdateApplicationStatus(app.id, next);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progName.trim()) return;
    onAddProgramme({
      id: uid('acc'),
      name: progName.trim(),
      hub: progHub,
      entityId: progEntity,
      cohort: progCohort,
      startDate: '2027-02-01',
      endDate: '2027-07-31',
      participantsCount: 25,
      mentorsCount: 8,
      fundingRaisedUsd: 0,
      jobsCreated: 0,
      avgRevenueGrowthPct: 0,
      status: 'Recruiting',
      leadManager: progLead,
    });
    setProgName('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Accelerator & Venture Hubs"
        description="Operating Innovation Hub, SME Bootcamp Hub, Startup Growth Hub and Business Incubation programmes across Tanzania and UAE."
        actions={
          <PrimaryButton onClick={() => setCreateOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Launch Cohort
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Enrolled Ventures & SMEs" value={String(totalVentures)} meta={`${programmes.length} cohorts in view`} />
        <MetricCard label="Capital Raised by Alumni" value={formatMoney(totalFunding, entityScope, useLocalCurrency, true)} meta="Cumulative cohort impact" accent />
        <MetricCard label="Jobs Created" value={String(totalJobs)} meta="Verified self-reported total" />
        <MetricCard label="Active Mentors" value={String(totalMentors)} meta={`${applications.length} applications in pipeline`} />
      </div>

      {/* Hub Filter Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => setHubFilter('ALL')}
          className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
            hubFilter === 'ALL' ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]' : 'border-[#E2E6EC] bg-white hover:bg-[#FAFBFD]'
          }`}
        >
          <div className="text-xs font-semibold text-[#0F172A]">All Hubs</div>
          <div className="text-[11px] text-[#64748B] mt-0.5">{state.programmes.filter((p) => matchesEntity(p.entityId, entityScope)).length} programmes</div>
        </button>
        {HUBS.map((hub) => {
          const count = state.programmes.filter((p) => matchesEntity(p.entityId, entityScope) && p.hub === hub).length;
          const active = hubFilter === hub;
          return (
            <button
              key={hub}
              type="button"
              onClick={() => setHubFilter(hub)}
              className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                active ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]' : 'border-[#E2E6EC] bg-white hover:bg-[#FAFBFD]'
              }`}
            >
              <div className="text-xs font-semibold text-[#0F172A] truncate">{hub}</div>
              <div className="text-[11px] text-[#64748B] mt-0.5">{count} programme{count === 1 ? '' : 's'}</div>
            </button>
          );
        })}
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'programmes', label: 'Programme Portfolio', count: programmes.length },
          { id: 'applications', label: 'Applications & Registration', count: applications.length },
          { id: 'impact', label: 'Impact Measurement' },
        ]}
      />

      {tab === 'programmes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {programmes.map((p) => (
            <Panel
              key={p.id}
              title={p.name}
              subtitle={`${p.hub} · ${p.cohort} · ${p.entityId}`}
              actions={<StatusText status={p.status} />}
            >
              <div className="grid grid-cols-3 gap-4 text-xs pb-4 border-b border-[#EEF1F5]">
                <div>
                  <div className="text-[#64748B]">Participants</div>
                  <div className="font-num text-base font-semibold text-[#0F172A] mt-0.5">{p.participantsCount}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Funding Raised</div>
                  <div className="font-num text-base font-semibold text-[#0F172A] mt-0.5">
                    {formatMoney(p.fundingRaisedUsd, p.entityId, useLocalCurrency, true)}
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Jobs Created</div>
                  <div className="font-num text-base font-semibold text-[#0F172A] mt-0.5">{p.jobsCreated}</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-[#64748B] pt-3">
                <span>Lead: {p.leadManager} · {p.mentorsCount} mentors</span>
                <span className="font-num">{p.startDate} → {p.endDate}</span>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === 'applications' && (
        <Panel title="Venture Applications & Mentorship Pipeline" subtitle="Click status to advance screening decision" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Venture & Founder</th>
                  <th className="py-3 px-4">Hub & Entity</th>
                  <th className="py-3 px-4">Sector / Stage</th>
                  <th className="py-3 px-4">Mentor</th>
                  <th className="py-3 px-4 w-36">Progress</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{app.ventureName}</div>
                      <div className="text-xs text-[#64748B]">{app.founder} · Submitted {app.submittedDate}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{app.hub} · {app.entityId}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{app.sector} · {app.stage}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{app.mentorAssigned || 'Unassigned'}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={app.progressPct} tone="accent" />
                        <span className="font-num text-xs text-[#475569]">{app.progressPct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <button type="button" onClick={() => cycleStatus(app)} className="hover:underline cursor-pointer">
                        <StatusText status={app.status} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'impact' && (
        <Panel title="Programme Impact Comparison" subtitle="Jobs created and average revenue growth across active cohorts">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impactData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                <Bar dataKey="Jobs" name="Jobs Created" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="GrowthPct" name="Avg Revenue Growth %" fill="#B68D40" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Launch accelerator cohort">
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Programme name">
            <input type="text" required value={progName} onChange={(e) => setProgName(e.target.value)} placeholder="e.g. Arusha Agri-Tech Growth Cohort" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Hub">
              <select value={progHub} onChange={(e) => setProgHub(e.target.value as AcceleratorProgramme['hub'])} className={inputClass}>
                {HUBS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </Field>
            <Field label="Legal entity">
              <select value={progEntity} onChange={(e) => setProgEntity(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ Tanzania</option>
                <option value="UAE">FN-UAE Dubai</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Cohort label">
              <input type="text" value={progCohort} onChange={(e) => setProgCohort(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Lead manager">
              <input type="text" value={progLead} onChange={(e) => setProgLead(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setCreateOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Create Cohort</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
