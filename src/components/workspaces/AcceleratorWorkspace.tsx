import React, { useMemo } from 'react';
import { Calendar, Users } from 'lucide-react';
import { ACCELERATOR_FUNDING, ACCELERATOR_SCHEDULES } from '../../data/workspaceConfig';
import { formatMoney, matchesEntity } from '../../lib/format';
import type {
  AcceleratorApplication,
  AcceleratorProgramme,
  DemoUser,
  EntityScope,
  WorkspaceState,
} from '../../types';
import { MetricCard, Panel, ProgressBar, SectionHeader, StatusText } from '../ui/Primitives';
import { AcceleratorModule } from '../modules/AcceleratorModule';
import { AiAssistantModule } from '../modules/AiAssistantModule';

interface AcceleratorWorkspaceProps {
  section: string;
  state: WorkspaceState;
  activeUser: DemoUser;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddProgramme: (p: AcceleratorProgramme) => void;
  onUpdateApplicationStatus: (id: string, status: AcceleratorApplication['status']) => void;
}

export const AcceleratorWorkspace: React.FC<AcceleratorWorkspaceProps> = ({
  section,
  state,
  activeUser,
  entityScope,
  useLocalCurrency,
  onAddProgramme,
  onUpdateApplicationStatus,
}) => {
  const programmes = useMemo(
    () => state.programmes.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.programmes, entityScope]
  );
  const applications = useMemo(
    () => state.applications.filter((a) => matchesEntity(a.entityId, entityScope)),
    [state.applications, entityScope]
  );
  const schedules = useMemo(
    () => ACCELERATOR_SCHEDULES.filter((s) => matchesEntity(s.entityId, entityScope)),
    [entityScope]
  );
  const funding = useMemo(
    () => ACCELERATOR_FUNDING.filter((f) => matchesEntity(f.entityId, entityScope)),
    [entityScope]
  );

  if (section === 'ai_assistant') {
    return <AiAssistantModule activeUser={activeUser} entityScope={entityScope} />;
  }

  if (section === 'schedules') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Programme Schedules"
          description="Upcoming workshops, investor readiness clinics, demo rehearsals and orientation dates across hubs."
        />
        <Panel noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {schedules.map((s) => (
              <div key={s.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A]">{s.title}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {s.cohort} · {s.facilitator} · {s.location}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-num text-xs font-semibold text-[var(--brand-primary)]">{s.date}</div>
                  <div className="text-[11px] text-[#64748B]">{s.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'funding') {
    const committed = funding.reduce((s, f) => s + f.committedUsd, 0);
    const disbursed = funding.reduce((s, f) => s + f.disbursedUsd, 0);
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Funding & Sponsorship Tracking"
          description="Dedicated grant, sponsor and co-funding ledger for Fayaz Nexus Accelerator programmes."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard label="Committed Sponsorship" value={formatMoney(committed, entityScope, useLocalCurrency, true)} meta={`${funding.length} active agreements`} accent />
          <MetricCard label="Disbursed to Date" value={formatMoney(disbursed, entityScope, useLocalCurrency, true)} meta={`${committed ? Math.round((disbursed / committed) * 100) : 0}% utilisation`} />
          <MetricCard label="Remaining Balance" value={formatMoney(committed - disbursed, entityScope, useLocalCurrency, true)} meta="Available for cohort delivery" />
        </div>
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Sponsor / Partner</th>
                  <th className="py-3 px-4">Hub & Type</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Committed</th>
                  <th className="py-3 px-4 text-right">Disbursed</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {funding.map((f) => (
                  <tr key={f.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{f.sponsor}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{f.programme} · {f.type}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{f.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(f.committedUsd, f.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(f.disbursedUsd, f.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-5"><StatusText status={f.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'mentorship') {
    const paired = applications.filter((a) => a.mentorAssigned);
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Mentorship Matching"
          description="Track mentor-to-venture assignments and coaching progress across Accelerator hubs."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paired.map((a) => (
            <Panel key={a.id} title={a.ventureName} subtitle={`${a.hub} · Founder: ${a.founder}`} actions={<StatusText status={a.status} />}>
              <div className="flex items-center gap-2 text-xs text-[#475569] mb-3">
                <Users className="w-4 h-4 text-[var(--brand-accent)]" />
                <span>Assigned Mentor: <strong className="text-[#0F172A]">{a.mentorAssigned}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <ProgressBar value={a.progressPct} tone="accent" />
                <span className="font-num text-xs text-[#475569]">{a.progressPct}%</span>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'bd_tracking' || section === 'participants') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title={section === 'bd_tracking' ? 'Business Development Tracking' : 'Participant & Venture Directory'}
          description="Monitor commercial traction, venture stage readiness and cohort milestones."
        />
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Venture / SME</th>
                  <th className="py-3 px-4">Founder & Sector</th>
                  <th className="py-3 px-4">Hub & Entity</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 w-40">Milestone Progress</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {applications.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{a.ventureName}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{a.founder} · {a.sector}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{a.hub} · {a.entityId}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{a.stage}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={a.progressPct} tone="accent" />
                        <span className="font-num text-xs text-[#475569]">{a.progressPct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5"><StatusText status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'innovation' || section === 'sme' || section === 'startup') {
    const hubName =
      section === 'innovation'
        ? 'Innovation Hub'
        : section === 'sme'
        ? 'SME Bootcamp Hub'
        : 'Startup Growth Hub';
    const filtered = programmes.filter((p) => p.hub === hubName);
    return (
      <div className="space-y-6">
        <SectionHeader
          title={hubName}
          description={`Dedicated view for cohorts, funding and venture outcomes within ${hubName}.`}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <Panel key={p.id} title={p.name} subtitle={`${p.cohort} · ${p.entityId}`} actions={<StatusText status={p.status} />}>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-[#64748B]">Participants</div>
                  <div className="font-num text-lg font-semibold text-[#0F172A] mt-0.5">{p.participantsCount}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Capital Raised</div>
                  <div className="font-num text-lg font-semibold text-[#0F172A] mt-0.5">{formatMoney(p.fundingRaisedUsd, p.entityId, useLocalCurrency, true)}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Jobs Created</div>
                  <div className="font-num text-lg font-semibold text-[#0F172A] mt-0.5">{p.jobsCreated}</div>
                </div>
              </div>
              <div className="text-xs text-[#64748B] mt-4 pt-3 border-t border-[#EEF1F5]">
                Lead: {p.leadManager} · {p.mentorsCount} mentors · {p.startDate} → {p.endDate}
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  return (
    <AcceleratorModule
      state={state}
      entityScope={entityScope}
      useLocalCurrency={useLocalCurrency}
      onAddProgramme={onAddProgramme}
      onUpdateApplicationStatus={onUpdateApplicationStatus}
    />
  );
};
