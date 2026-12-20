import React, { useMemo } from 'react';
import { FileText } from 'lucide-react';
import { LEGAL_ENTITIES } from '../../data/brandConfig';
import { CORPORATE_INTERNAL_DOCUMENTS } from '../../data/workspaceConfig';
import { formatMoney, matchesEntity } from '../../lib/format';
import type {
  BrandThemeId,
  DecisionRecord,
  DemoUser,
  EntityScope,
  FinancialTransaction,
  InvoiceRecord,
  LeaveRequest,
  ModuleKey,
  PartnerRecord,
  ProjectItem,
  WorkspaceState,
} from '../../types';
import { MetricCard, Panel, ProgressBar, SectionHeader, StatusText } from '../ui/Primitives';
import { AiAssistantModule } from '../modules/AiAssistantModule';
import { CeoOfficeModule } from '../modules/CeoOfficeModule';
import { CorporateModule } from '../modules/CorporateModule';
import { PartnersModule } from '../modules/PartnersModule';
import { ProjectsModule } from '../modules/ProjectsModule';
import { ReportsModule } from '../modules/ReportsModule';
import { SettingsModule } from '../modules/SettingsModule';

interface CorporateHqWorkspaceProps {
  section: string;
  onSelectSection: (s: string) => void;
  state: WorkspaceState;
  activeUser: DemoUser;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onApprove: (id: string, status: 'Approved' | 'Rejected') => void;
  onAddDecision: (d: DecisionRecord) => void;
  onMarkAllRead: () => void;
  onAddInvoice: (inv: InvoiceRecord) => void;
  onMarkInvoicePaid: (id: string) => void;
  onAddTransaction: (tx: FinancialTransaction) => void;
  onUpdateLeaveStatus: (id: string, status: LeaveRequest['status']) => void;
  onAddPartner: (p: PartnerRecord) => void;
  onAddProject: (p: ProjectItem) => void;
  onToggleTask: (taskId: string) => void;
  onChangeTheme: (t: BrandThemeId) => void;
  onResetSampleData: () => void;
}

export const CorporateHqWorkspace: React.FC<CorporateHqWorkspaceProps> = ({
  section,
  onSelectSection,
  state,
  activeUser,
  entityScope,
  useLocalCurrency,
  onApprove,
  onAddDecision,
  onMarkAllRead,
  onAddInvoice,
  onMarkInvoicePaid,
  onAddTransaction,
  onUpdateLeaveStatus,
  onAddPartner,
  onAddProject,
  onToggleTask,
  onChangeTheme,
  onResetSampleData,
}) => {
  const internalDocs = useMemo(
    () => CORPORATE_INTERNAL_DOCUMENTS.filter((d) => matchesEntity(d.entityId, entityScope)),
    [entityScope]
  );

  const handleLegacyNavigate = (mod: ModuleKey) => {
    if (mod === 'corporate') onSelectSection('finance');
    else if (mod === 'reports') onSelectSection('reports');
    else if (mod === 'projects') onSelectSection('internal_projects');
    else if (mod === 'partners') onSelectSection('partners');
    else onSelectSection('ceo_office');
  };

  if (section === 'ai_assistant') {
    return <AiAssistantModule activeUser={activeUser} entityScope={entityScope} />;
  }
  if (section === 'partners') {
    return (
      <PartnersModule
        state={state}
        entityScope={entityScope}
        useLocalCurrency={useLocalCurrency}
        onAddPartner={onAddPartner}
      />
    );
  }
  if (section === 'internal_projects') {
    return (
      <div className="space-y-4">
        <div className="px-4 py-2.5 rounded-lg bg-[#F6EFE8] border border-[#E6D3C1] text-xs text-[#6B4423]">
          Internal Projects manages Fayaz Nexus organisational initiatives — separate from external client consultancy projects.
        </div>
        <ProjectsModule
          state={state}
          entityScope={entityScope}
          useLocalCurrency={useLocalCurrency}
          onAddProject={onAddProject}
          onToggleTask={onToggleTask}
        />
      </div>
    );
  }
  if (section === 'reports') {
    return <ReportsModule state={state} entityScope={entityScope} useLocalCurrency={useLocalCurrency} />;
  }
  if (section === 'settings') {
    return (
      <SettingsModule
        state={state}
        onChangeTheme={onChangeTheme}
        onResetSampleData={onResetSampleData}
      />
    );
  }
  if (section === 'documents') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Internal Corporate Documents"
          description="Governance charters, entity handbooks, internal procurement matrices and strategic plans for Fayaz Nexus."
        />
        <Panel noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {internalDocs.map((doc) => (
              <div key={doc.id} className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F8F9FB]">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0F172A] truncate">{doc.title}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {doc.category} · {LEGAL_ENTITIES[doc.entityId].code} · Owner: {doc.owner} · Updated {doc.updated}
                    </div>
                  </div>
                </div>
                <StatusText status={doc.version} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    );
  }
  if (section === 'strategy') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Strategic Planning"
          description="Corporate-level objectives, annual milestones and cross-entity governance goals."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.objectives.map((obj) => (
            <Panel key={obj.id} title={obj.pillar} subtitle={obj.quarter} actions={<StatusText status={obj.status} />}>
              <div className="text-sm font-medium text-[#0F172A] mb-3">{obj.title}</div>
              <div className="flex items-center gap-2 mb-2">
                <ProgressBar value={obj.progressPct} tone="accent" />
                <span className="font-num text-xs text-[#475569]">{obj.progressPct}%</span>
              </div>
              <div className="text-xs text-[#64748B]">{obj.owner} · {obj.targetLabel}</div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }
  if (section === 'hr' || section === 'leave' || section === 'finance' || section === 'invoices' || section === 'compliance') {
    return (
      <CorporateModule
        state={state}
        entityScope={entityScope}
        useLocalCurrency={useLocalCurrency}
        onAddInvoice={onAddInvoice}
        onMarkInvoicePaid={onMarkInvoicePaid}
        onAddTransaction={onAddTransaction}
        onUpdateLeaveStatus={onUpdateLeaveStatus}
      />
    );
  }
  if (section === 'performance') {
    const income = state.transactions.filter((t) => t.type === 'Income' && matchesEntity(t.entityId, entityScope)).reduce((s, t) => s + t.amountUsd, 0);
    const expense = state.transactions.filter((t) => t.type === 'Expenditure' && matchesEntity(t.entityId, entityScope)).reduce((s, t) => s + t.amountUsd, 0);
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Company Performance"
          description="Internal financial health and legal entity comparison for Fayaz Nexus (sample data)."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Internal Income (Dec)" value={formatMoney(income, entityScope, useLocalCurrency, true)} meta="Recognised entity income" accent />
          <MetricCard label="Internal Expenditure (Dec)" value={formatMoney(expense, entityScope, useLocalCurrency, true)} meta="Payroll, offices & ops" />
          <MetricCard label="Operating Surplus" value={formatMoney(income - expense, entityScope, useLocalCurrency, true)} meta={`Margin ${income ? Math.round(((income - expense) / income) * 100) : 0}%`} />
          <MetricCard label="Internal Staff" value={String(state.employees.filter((e) => matchesEntity(e.entityId, entityScope)).length)} meta="Active employees" />
        </div>
        <CeoOfficeModule
          state={state}
          activeUser={activeUser}
          entityScope={entityScope}
          useLocalCurrency={useLocalCurrency}
          onNavigate={handleLegacyNavigate}
          onApprove={onApprove}
          onAddDecision={onAddDecision}
          onMarkAllRead={onMarkAllRead}
        />
      </div>
    );
  }

  return (
    <CeoOfficeModule
      state={state}
      activeUser={activeUser}
      entityScope={entityScope}
      useLocalCurrency={useLocalCurrency}
      onNavigate={handleLegacyNavigate}
      onApprove={onApprove}
      onAddDecision={onAddDecision}
      onMarkAllRead={onMarkAllRead}
    />
  );
};
