import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { CONSULTANCY_STAGES, LEGAL_ENTITIES, PRACTICE_AREAS } from '../../data/brandConfig';
import { formatMoney, matchesEntity } from '../../lib/format';
import type {
  AssessmentRecord,
  ClientFeedback,
  ClientMessage,
  ClientServiceRequest,
  ConsultancyEngagement,
  CrmLead,
  DemoUser,
  EntityScope,
  ProjectItem,
  ProposalRecord,
  WorkspaceState,
} from '../../types';
import { MetricCard, Panel, PrimaryButton, ProgressBar, SecondaryButton, SectionHeader, StatusText } from '../ui/Primitives';
import { AiAssistantModule } from '../modules/AiAssistantModule';
import { ClientPortalModule } from '../modules/ClientPortalModule';
import { ConsultancyModule } from '../modules/ConsultancyModule';
import { CrmModule } from '../modules/CrmModule';
import { ProjectsModule } from '../modules/ProjectsModule';

interface ConsultancyWorkspaceProps {
  section: string;
  onSelectSection: (s: string) => void;
  state: WorkspaceState;
  activeUser: DemoUser;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddEngagement: (e: ConsultancyEngagement) => void;
  onUpdateEngagement: (e: ConsultancyEngagement) => void;
  onAddProposal: (p: ProposalRecord) => void;
  onAddAssessment: (a: AssessmentRecord) => void;
  onAddLead: (l: CrmLead) => void;
  onUpdateLeadStage: (id: string, stage: CrmLead['stage']) => void;
  onAddProject: (p: ProjectItem) => void;
  onToggleTask: (taskId: string) => void;
  onAddClientRequest: (r: ClientServiceRequest) => void;
  onAddClientMessage: (m: ClientMessage) => void;
  onAddClientFeedback: (f: ClientFeedback) => void;
}

export const ConsultancyWorkspace: React.FC<ConsultancyWorkspaceProps> = ({
  section,
  onSelectSection,
  state,
  activeUser,
  entityScope,
  useLocalCurrency,
  onAddEngagement,
  onUpdateEngagement,
  onAddProposal,
  onAddAssessment,
  onAddLead,
  onUpdateLeadStage,
  onAddProject,
  onToggleTask,
  onAddClientRequest,
  onAddClientMessage,
  onAddClientFeedback,
}) => {
  const engagements = useMemo(() => state.engagements.filter((e) => matchesEntity(e.entityId, entityScope)), [state.engagements, entityScope]);
  const clients = useMemo(() => state.clients.filter((c) => matchesEntity(c.entityId, entityScope)), [state.clients, entityScope]);
  const proposals = useMemo(() => state.proposals.filter((p) => matchesEntity(p.entityId, entityScope)), [state.proposals, entityScope]);
  const leads = useMemo(() => state.leads.filter((l) => matchesEntity(l.entityId, entityScope)), [state.leads, entityScope]);

  // Consultant Allocation view computed from engagements
  const consultantAllocation = useMemo(() => {
    const map = new Map<string, { name: string; count: number; valueUsd: number; stages: Set<string> }>();
    engagements.forEach((eng) => {
      eng.team.forEach((member) => {
        const cur = map.get(member) || { name: member, count: 0, valueUsd: 0, stages: new Set() };
        cur.count += 1;
        cur.valueUsd += Math.round(eng.valueUsd / Math.max(1, eng.team.length));
        cur.stages.add(eng.stage);
        map.set(member, cur);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [engagements]);

  if (section === 'crm') {
    return (
      <CrmModule
        state={state}
        entityScope={entityScope}
        useLocalCurrency={useLocalCurrency}
        onAddLead={onAddLead}
        onUpdateLeadStage={onUpdateLeadStage}
      />
    );
  }

  if (section === 'projects') {
    return (
      <ProjectsModule
        state={state}
        entityScope={entityScope}
        useLocalCurrency={useLocalCurrency}
        onAddProject={onAddProject}
        onToggleTask={onToggleTask}
      />
    );
  }

  if (section === 'client_portal') {
    return (
      <ClientPortalModule
        state={state}
        activeUser={activeUser}
        onAddRequest={onAddClientRequest}
        onAddMessage={onAddClientMessage}
        onAddFeedback={onAddClientFeedback}
      />
    );
  }

  if (section === 'ai_assistant') {
    return <AiAssistantModule activeUser={activeUser} entityScope={entityScope} />;
  }

  if (section === 'allocation') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Consultant Allocation"
          description="Staffing load across active external client mandates (D3MI lifecycle)."
        />
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Consultant</th>
                  <th className="py-3 px-4 text-right">Assigned Mandates</th>
                  <th className="py-3 px-4 text-right">Weighted Portfolio</th>
                  <th className="py-3 px-4">Active Stages</th>
                  <th className="py-3 px-5 w-44">Utilisation Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {consultantAllocation.map((c) => {
                  const util = Math.min(100, c.count * 28);
                  return (
                    <tr key={c.name} className="hover:bg-[#F8F9FB]">
                      <td className="py-3.5 px-5 font-medium text-[#0F172A]">{c.name}</td>
                      <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{c.count}</td>
                      <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(c.valueUsd, entityScope, useLocalCurrency, true)}</td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{Array.from(c.stages).join(' · ')}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={util} tone={util > 85 ? 'warning' : 'accent'} />
                          <span className="font-num text-xs text-[#475569]">{util}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'kpis') {
    const kpiData = clients.map((cl) => ({
      name: cl.name.split(' ').slice(0, 2).join(' '),
      Score: cl.satisfactionScore,
    }));
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Client KPIs & Impact Measurement"
          description="Satisfaction scores and verified business outcomes delivered for external consultancy clients."
        />
        <Panel title="Client Satisfaction by Account" subtitle="Scale 1.0 to 5.0 (sample data)">
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpiData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                <Bar dataKey="Score" fill="#B68D40" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Verified Mandate Outcome Targets" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {engagements.map((e) => (
              <div key={e.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-[#0F172A]">{e.clientName} — {e.title}</div>
                  <div className="text-xs text-[#475569] mt-0.5">{e.kpiSummary}</div>
                </div>
                <StatusText status={e.health} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'overview') {
    const stageData = CONSULTANCY_STAGES.map((st) => ({
      Stage: st.label,
      Mandates: engagements.filter((e) => e.stage === st.id).length,
      Value: engagements.filter((e) => e.stage === st.id).reduce((s, e) => s + e.valueUsd, 0),
    }));
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Consultancy Practice Overview"
          description={`Dedicated external advisory environment · ${entityScope === 'ALL' ? 'FN-TZ & FN-UAE separate books' : LEGAL_ENTITIES[entityScope].name} (sample data).`}
          actions={
            <>
              <SecondaryButton onClick={() => onSelectSection('crm')}>Open CRM Pipeline</SecondaryButton>
              <PrimaryButton onClick={() => onSelectSection('workflow')}>
                Open D3MI Workflow
                <ArrowRight className="w-3.5 h-3.5" />
              </PrimaryButton>
            </>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Active Client Mandates"
            value={String(engagements.length)}
            meta={`${clients.length} client accounts`}
            onClick={() => onSelectSection('workflow')}
          />
          <MetricCard
            label="Contracted Portfolio"
            value={formatMoney(engagements.reduce((s, e) => s + e.valueUsd, 0), entityScope, useLocalCurrency, true)}
            meta={`${PRACTICE_AREAS.length} advisory practice areas`}
            accent
            onClick={() => onSelectSection('practices')}
          />
          <MetricCard
            label="Open Proposals"
            value={String(proposals.length)}
            meta={formatMoney(proposals.reduce((s, p) => s + p.valueUsd, 0), entityScope, useLocalCurrency, true) + ' quoted'}
            onClick={() => onSelectSection('proposals')}
          />
          <MetricCard
            label="Sales Opportunities"
            value={String(leads.filter((l) => l.stage !== 'Won').length)}
            meta={formatMoney(leads.filter((l) => l.stage !== 'Won').reduce((s, l) => s + l.estimatedValueUsd, 0), entityScope, useLocalCurrency, true) + ' pipeline'}
            onClick={() => onSelectSection('crm')}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Panel title="D3MI Mandate Distribution" subtitle="Active client engagements across Diagnose → Improve" className="lg:col-span-7">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                  <XAxis dataKey="Stage" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                  <Bar dataKey="Mandates" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Recent Client Engagements" subtitle="Click to manage inside D3MI workflow" className="lg:col-span-5" noPadding>
            <div className="divide-y divide-[#EEF1F5]">
              {engagements.slice(0, 5).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onSelectSection('workflow')}
                  className="w-full text-left px-5 py-3 hover:bg-[#F8F9FB] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A] truncate">{e.title}</span>
                    <span className="font-num text-[11px] text-[var(--brand-accent)] shrink-0">{e.stage}</span>
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">{e.clientName} · {e.entityId} · {e.progressPct}%</div>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    );
  }

  // Remaining advisory sections use our full-featured ConsultancyModule
  return (
    <ConsultancyModule
      state={state}
      entityScope={entityScope}
      useLocalCurrency={useLocalCurrency}
      onAddEngagement={onAddEngagement}
      onUpdateEngagement={onUpdateEngagement}
      onAddProposal={onAddProposal}
      onAddAssessment={onAddAssessment}
    />
  );
};
