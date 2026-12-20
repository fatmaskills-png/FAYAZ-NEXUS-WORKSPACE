import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { LEGAL_ENTITIES } from '../../data/brandConfig';
import { exportToCsv, formatMoney, matchesEntity } from '../../lib/format';
import type { EntityScope, WorkspaceState } from '../../types';
import { MetricCard, Panel, PrimaryButton, SectionHeader, SegmentedTabs } from '../ui/Primitives';

interface ReportsModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
}) => {
  const [reportType, setReportType] = useState('executive');

  const engagements = useMemo(() => state.engagements.filter((e) => matchesEntity(e.entityId, entityScope)), [state.engagements, entityScope]);
  const transactions = useMemo(() => state.transactions.filter((t) => matchesEntity(t.entityId, entityScope)), [state.transactions, entityScope]);
  const invoices = useMemo(() => state.invoices.filter((i) => matchesEntity(i.entityId, entityScope)), [state.invoices, entityScope]);
  const courses = useMemo(() => state.courses.filter((c) => matchesEntity(c.entityId, entityScope)), [state.courses, entityScope]);
  const programmes = useMemo(() => state.programmes.filter((p) => matchesEntity(p.entityId, entityScope)), [state.programmes, entityScope]);
  const projects = useMemo(() => state.projects.filter((p) => matchesEntity(p.entityId, entityScope)), [state.projects, entityScope]);
  const employees = useMemo(() => state.employees.filter((e) => matchesEntity(e.entityId, entityScope)), [state.employees, entityScope]);
  const leads = useMemo(() => state.leads.filter((l) => matchesEntity(l.entityId, entityScope)), [state.leads, entityScope]);

  const handleExport = () => {
    const scopeTag = entityScope.toLowerCase();
    if (reportType === 'financial') {
      exportToCsv(`fayaz-nexus-financials-${scopeTag}.csv`, transactions.map((t) => ({
        Date: t.date,
        Entity: LEGAL_ENTITIES[t.entityId].code,
        Type: t.type,
        Category: t.category,
        Description: t.description,
        Reference: t.reference,
        AmountUSD: t.amountUsd,
      })));
    } else if (reportType === 'consultancy') {
      exportToCsv(`fayaz-nexus-consultancy-${scopeTag}.csv`, engagements.map((e) => ({
        Code: e.code,
        Title: e.title,
        Client: e.clientName,
        Entity: e.entityId,
        PracticeArea: e.practiceArea,
        Stage: e.stage,
        ProgressPct: e.progressPct,
        ValueUSD: e.valueUsd,
      })));
    } else if (reportType === 'academy') {
      exportToCsv(`fayaz-nexus-academy-${scopeTag}.csv`, courses.map((c) => ({
        Code: c.code,
        Title: c.title,
        Track: c.track,
        Entity: c.entityId,
        Enrolled: c.enrolled,
        CompletionPct: c.completionRatePct,
        CertificatesIssued: c.certificatesIssued,
      })));
    } else {
      exportToCsv(`fayaz-nexus-executive-summary-${scopeTag}.csv`, [
        { Metric: 'Active Clients', Value: state.clients.filter((c) => matchesEntity(c.entityId, entityScope)).length },
        { Metric: 'Consultancy Portfolio (USD)', Value: engagements.reduce((s, e) => s + e.valueUsd, 0) },
        { Metric: 'Period Income (USD)', Value: transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0) },
        { Metric: 'Period Expenditure (USD)', Value: transactions.filter((t) => t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0) },
        { Metric: 'Academy Learners', Value: courses.reduce((s, c) => s + c.enrolled, 0) },
        { Metric: 'Accelerator Jobs Created', Value: programmes.reduce((s, p) => s + p.jobsCreated, 0) },
      ]);
    }
  };

  const chartData = [
    {
      name: 'Consultancy',
      TZ: state.engagements.filter((e) => e.entityId === 'TZ').reduce((s, e) => s + e.valueUsd, 0),
      UAE: state.engagements.filter((e) => e.entityId === 'UAE').reduce((s, e) => s + e.valueUsd, 0),
    },
    {
      name: 'CRM Pipeline',
      TZ: state.leads.filter((l) => l.entityId === 'TZ').reduce((s, l) => s + l.estimatedValueUsd, 0),
      UAE: state.leads.filter((l) => l.entityId === 'UAE').reduce((s, l) => s + l.estimatedValueUsd, 0),
    },
    {
      name: 'Project Budget',
      TZ: state.projects.filter((p) => p.entityId === 'TZ').reduce((s, p) => s + p.budgetUsd, 0),
      UAE: state.projects.filter((p) => p.entityId === 'UAE').reduce((s, p) => s + p.budgetUsd, 0),
    },
  ];

  const income = transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0);
  const exp = transactions.filter((t) => t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reports & Analytics"
        description={`Cross-pillar executive, financial, consultancy, project, HR, sales, academy and accelerator reports (${entityScope === 'ALL' ? 'Group Consolidated USD' : LEGAL_ENTITIES[entityScope].name}).`}
        actions={
          <PrimaryButton onClick={handleExport}>
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </PrimaryButton>
        }
      />

      <SegmentedTabs
        active={reportType}
        onChange={setReportType}
        tabs={[
          { id: 'executive', label: 'Executive' },
          { id: 'financial', label: 'Financial' },
          { id: 'consultancy', label: 'Consultancy' },
          { id: 'projects', label: 'Projects' },
          { id: 'hr', label: 'HR' },
          { id: 'sales', label: 'Sales' },
          { id: 'academy', label: 'Academy' },
          { id: 'accelerator', label: 'Accelerator Impact' },
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Period Income" value={formatMoney(income, entityScope, useLocalCurrency, true)} meta="USD equivalent" accent />
        <MetricCard label="Net Operating Surplus" value={formatMoney(income - exp, entityScope, useLocalCurrency, true)} meta={`Margin ${income ? Math.round(((income - exp) / income) * 100) : 0}%`} />
        <MetricCard label="Consultancy Portfolio" value={formatMoney(engagements.reduce((s, e) => s + e.valueUsd, 0), entityScope, useLocalCurrency, true)} meta={`${engagements.length} active mandates`} />
        <MetricCard label="Invoices Outstanding" value={formatMoney(invoices.filter((i) => i.status !== 'Paid').reduce((s, i) => s + i.amountUsd, 0), entityScope, useLocalCurrency, true)} meta={`${invoices.length} invoices in ledger`} />
      </div>

      <Panel
        title="Entity-Separated Portfolio Comparison (TZ vs. UAE)"
        subtitle="Demonstrates independent scale of Tanzania (FN-TZ) and UAE (FN-UAE) operations in USD equivalent"
      >
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(val: unknown) => [formatMoney(Number(val), 'ALL'), '']} contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="TZ" name="FN-TZ Tanzania" fill="#B68D40" radius={[4, 4, 0, 0]} barSize={36} />
              <Bar dataKey="UAE" name="FN-UAE Dubai" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel
        title={`Active Report Summary — ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`}
        subtitle="Real-time aggregation from workspace records (illustrative sample data)"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#0F172A]">Consultancy & Delivery</div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Active mandates</span><span className="font-num">{engagements.length}</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Tracked projects</span><span className="font-num">{projects.length}</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Open CRM leads</span><span className="font-num">{leads.length}</span></div>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#0F172A]">Academy & Accelerator</div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Academy learners</span><span className="font-num">{courses.reduce((s, c) => s + c.enrolled, 0)}</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Certificates issued</span><span className="font-num">{courses.reduce((s, c) => s + c.certificatesIssued, 0)}</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Accelerator jobs created</span><span className="font-num">{programmes.reduce((s, p) => s + p.jobsCreated, 0)}</span></div>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#0F172A]">People & Compliance</div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Active employees</span><span className="font-num">{employees.length}</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Avg attendance</span><span className="font-num">{employees.length ? Math.round(employees.reduce((s, e) => s + e.attendancePct, 0) / employees.length) : 0}%</span></div>
            <div className="flex justify-between text-xs"><span className="text-[#64748B]">Avg rating</span><span className="font-num">{employees.length ? (employees.reduce((s, e) => s + e.performanceRating, 0) / employees.length).toFixed(1) : '0.0'} / 5.0</span></div>
          </div>
        </div>
      </Panel>
    </div>
  );
};
