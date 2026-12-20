import React, { useMemo, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { LEGAL_ENTITIES } from '../../data/brandConfig';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { EntityId, EntityScope, FinancialTransaction, InvoiceRecord, LeaveRequest, WorkspaceState } from '../../types';
import {
  Field,
  MetricCard,
  Modal,
  Panel,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SegmentedTabs,
  StatusText,
  inputClass,
} from '../ui/Primitives';

interface CorporateModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddInvoice: (inv: InvoiceRecord) => void;
  onMarkInvoicePaid: (id: string) => void;
  onAddTransaction: (tx: FinancialTransaction) => void;
  onUpdateLeaveStatus: (id: string, status: LeaveRequest['status']) => void;
}

export const CorporateModule: React.FC<CorporateModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddInvoice,
  onMarkInvoicePaid,
  onAddTransaction,
  onUpdateLeaveStatus,
}) => {
  const [tab, setTab] = useState('finance');
  const [invModal, setInvModal] = useState(false);
  const [txModal, setTxModal] = useState(false);

  const [invClient, setInvClient] = useState('');
  const [invDesc, setInvDesc] = useState('');
  const [invAmount, setInvAmount] = useState('25000');
  const [invEntity, setInvEntity] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);

  const [txDesc, setTxDesc] = useState('');
  const [txType, setTxType] = useState<'Income' | 'Expenditure'>('Income');
  const [txCat, setTxCat] = useState('Consultancy Fees');
  const [txAmount, setTxAmount] = useState('15000');
  const [txEntity, setTxEntity] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);

  const transactions = useMemo(
    () => state.transactions.filter((t) => matchesEntity(t.entityId, entityScope)),
    [state.transactions, entityScope]
  );
  const invoices = useMemo(
    () => state.invoices.filter((i) => matchesEntity(i.entityId, entityScope)),
    [state.invoices, entityScope]
  );
  const employees = useMemo(
    () => state.employees.filter((e) => matchesEntity(e.entityId, entityScope)),
    [state.employees, entityScope]
  );
  const leaveRequests = useMemo(
    () => state.leaveRequests.filter((l) => matchesEntity(l.entityId, entityScope)),
    [state.leaveRequests, entityScope]
  );
  const compliance = useMemo(
    () => state.compliance.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.compliance, entityScope]
  );

  const totalIncome = transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amountUsd, 0);
  const totalExp = transactions.filter((t) => t.type === 'Expenditure').reduce((s, t) => s + t.amountUsd, 0);
  const outstanding = invoices.filter((i) => i.status === 'Sent' || i.status === 'Overdue').reduce((s, i) => s + i.amountUsd, 0);

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invClient.trim() || !invDesc.trim()) return;
    onAddInvoice({
      id: uid('inv'),
      invoiceNo: `INV-${invEntity}-${Math.floor(920 + Math.random() * 79)}`,
      clientName: invClient.trim(),
      entityId: invEntity,
      description: invDesc.trim(),
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: '2027-01-31',
      amountUsd: Math.max(100, Number(invAmount) || 0),
      status: 'Sent',
    });
    setInvClient('');
    setInvDesc('');
    setInvModal(false);
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txDesc.trim()) return;
    onAddTransaction({
      id: uid('tr'),
      date: new Date().toISOString().slice(0, 10),
      description: txDesc.trim(),
      category: txCat,
      type: txType,
      entityId: txEntity,
      amountUsd: Math.max(50, Number(txAmount) || 0),
      reference: `${txType === 'Income' ? 'INC' : 'EXP'}-${txEntity}-${Math.floor(300 + Math.random() * 99)}`,
    });
    setTxDesc('');
    setTxModal(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Corporate Management"
        description="Human resources, finance & accounting, invoices, leave governance, policies and legal entity compliance."
        actions={
          <>
            <SecondaryButton onClick={() => setTxModal(true)}>Record Ledger Entry</SecondaryButton>
            <PrimaryButton onClick={() => setInvModal(true)}>
              <Plus className="w-3.5 h-3.5" />
              Issue Invoice
            </PrimaryButton>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Income (Period)" value={formatMoney(totalIncome, entityScope, useLocalCurrency, true)} meta="Segregated by entity" accent />
        <MetricCard label="Expenditure (Period)" value={formatMoney(totalExp, entityScope, useLocalCurrency, true)} meta={`Surplus: ${formatMoney(totalIncome - totalExp, entityScope, useLocalCurrency, true)}`} />
        <MetricCard label="Outstanding Receivables" value={formatMoney(outstanding, entityScope, useLocalCurrency, true)} meta={`${invoices.filter((i) => i.status === 'Overdue').length} overdue invoices`} />
        <MetricCard label="Active Workforce" value={String(employees.length)} meta={`${leaveRequests.filter((l) => l.status === 'Pending').length} pending leave requests`} />
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'finance', label: 'Finance & Accounting', count: transactions.length },
          { id: 'invoices', label: 'Invoices & Payments', count: invoices.length },
          { id: 'hr', label: 'HR & Employees', count: employees.length },
          { id: 'leave', label: 'Leave Management', count: leaveRequests.length },
          { id: 'compliance', label: 'Policies & Compliance', count: compliance.length },
        ]}
      />

      {tab === 'finance' && (
        <Panel title="Income & Expenditure Ledger" subtitle="Separate accounting entries tagged by legal entity (FN-TZ / FN-UAE)" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category & Ref</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3 px-5 font-num text-xs text-[#64748B]">{t.date}</td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{t.description}</td>
                    <td className="py-3 px-4 text-xs text-[#475569]">{t.category} · <span className="font-num">{t.reference}</span></td>
                    <td className="py-3 px-4 font-num text-xs text-[#475569]">{LEGAL_ENTITIES[t.entityId].code}</td>
                    <td className="py-3 px-4 text-xs font-medium text-[#334155]">{t.type}</td>
                    <td className={`py-3 px-5 text-right font-num text-xs font-semibold ${t.type === 'Income' ? 'text-[#15803D]' : 'text-[#0F172A]'}`}>
                      {t.type === 'Income' ? '+' : '-'}{formatMoney(t.amountUsd, t.entityId, useLocalCurrency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'invoices' && (
        <Panel title="Invoices & Payment Status" subtitle="Issue entity-specific invoices and reconcile paid receivables" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Invoice No</th>
                  <th className="py-3 px-4">Client & Description</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-num text-xs font-semibold text-[#0F172A]">{inv.invoiceNo}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F172A]">{inv.clientName}</div>
                      <div className="text-xs text-[#64748B]">{inv.description}</div>
                    </td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{LEGAL_ENTITIES[inv.entityId].code}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{inv.dueDate}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-semibold text-[#0F172A]">{formatMoney(inv.amountUsd, inv.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-4"><StatusText status={inv.status} /></td>
                    <td className="py-3.5 px-5 text-right">
                      {inv.status !== 'Paid' && (
                        <SecondaryButton onClick={() => onMarkInvoicePaid(inv.id)}>Mark Paid</SecondaryButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'hr' && (
        <Panel title="Employee Directory & Performance" subtitle="Sample workforce records — not real employee data" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Employee</th>
                  <th className="py-3 px-4">Role & Department</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Attendance</th>
                  <th className="py-3 px-4 text-right">Rating</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {employees.map((e) => (
                  <tr key={e.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{e.name}</div>
                      <div className="text-xs text-[#64748B]">{e.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{e.title} · {e.department}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{e.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{e.attendancePct}%</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{e.performanceRating.toFixed(1)}</td>
                    <td className="py-3.5 px-5"><StatusText status={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'leave' && (
        <Panel title="Leave Requests" subtitle="Approve or reject staff leave applications" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {leaveRequests.map((l) => (
              <div key={l.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">{l.employeeName} · {l.type} Leave ({l.days} days)</div>
                  <div className="text-xs text-[#64748B] mt-0.5">{l.department} · {l.entityId} · {l.startDate} to {l.endDate}</div>
                </div>
                <div className="flex items-center gap-2">
                  {l.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateLeaveStatus(l.id, 'Approved')}
                        className="p-1.5 rounded-md bg-[#EBF7EE] text-[#15803D] hover:bg-[#D9F0DF] cursor-pointer"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateLeaveStatus(l.id, 'Rejected')}
                        className="p-1.5 rounded-md bg-[#FEECEC] text-[#B91C1C] hover:bg-[#FCD8D8] cursor-pointer"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <StatusText status={l.status} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'compliance' && (
        <Panel title="Policies, Regulatory & Tax Compliance" subtitle="Entity-specific obligations for Tanzania (TRA) and UAE (FTA / DIFC)" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Obligation / Policy</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Review Due</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {compliance.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{c.title}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{c.category}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{LEGAL_ENTITIES[c.entityId].code}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{c.owner}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{c.reviewDue}</td>
                    <td className="py-3.5 px-5"><StatusText status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal open={invModal} onClose={() => setInvModal(false)} title="Issue entity invoice">
        <form onSubmit={handleSaveInvoice} className="space-y-4">
          <Field label="Client name">
            <input type="text" required value={invClient} onChange={(e) => setInvClient(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Description">
            <input type="text" required value={invDesc} onChange={(e) => setInvDesc(e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Issuing entity">
              <select value={invEntity} onChange={(e) => setInvEntity(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ Tanzania</option>
                <option value="UAE">FN-UAE Dubai</option>
              </select>
            </Field>
            <Field label="Amount (USD equiv.)">
              <input type="number" min="100" value={invAmount} onChange={(e) => setInvAmount(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setInvModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Issue Invoice</PrimaryButton>
          </div>
        </form>
      </Modal>

      <Modal open={txModal} onClose={() => setTxModal(false)} title="Record ledger transaction">
        <form onSubmit={handleSaveTx} className="space-y-4">
          <Field label="Description">
            <input type="text" required value={txDesc} onChange={(e) => setTxDesc(e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select value={txType} onChange={(e) => setTxType(e.target.value as 'Income' | 'Expenditure')} className={inputClass}>
                <option value="Income">Income</option>
                <option value="Expenditure">Expenditure</option>
              </select>
            </Field>
            <Field label="Entity">
              <select value={txEntity} onChange={(e) => setTxEntity(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <input type="text" value={txCat} onChange={(e) => setTxCat(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Amount (USD equiv.)">
              <input type="number" min="50" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setTxModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Save Entry</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
