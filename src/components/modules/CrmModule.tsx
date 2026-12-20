import React, { useMemo, useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { CrmLead, EntityId, EntityScope, WorkspaceState } from '../../types';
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

interface CrmModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddLead: (lead: CrmLead) => void;
  onUpdateLeadStage: (id: string, stage: CrmLead['stage']) => void;
}

const STAGES: CrmLead['stage'][] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won'];

export const CrmModule: React.FC<CrmModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddLead,
  onUpdateLeadStage,
}) => {
  const [tab, setTab] = useState('pipeline');
  const [modalOpen, setModalOpen] = useState(false);

  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('');
  const [value, setValue] = useState('65000');
  const [entityId, setEntityId] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);
  const [source, setSource] = useState<CrmLead['source']>('Referral');

  const leads = useMemo(
    () => state.leads.filter((l) => matchesEntity(l.entityId, entityScope)),
    [state.leads, entityScope]
  );
  const campaigns = useMemo(
    () => state.campaigns.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.campaigns, entityScope]
  );
  const clients = useMemo(
    () => state.clients.filter((c) => matchesEntity(c.entityId, entityScope)),
    [state.clients, entityScope]
  );

  const pipelineValue = leads.filter((l) => l.stage !== 'Won').reduce((s, l) => s + l.estimatedValueUsd, 0);
  const wonValue = leads.filter((l) => l.stage === 'Won').reduce((s, l) => s + l.estimatedValueUsd, 0);

  const advance = (l: CrmLead) => {
    const idx = STAGES.indexOf(l.stage);
    if (idx < STAGES.length - 1) onUpdateLeadStage(l.id, STAGES[idx + 1]);
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim()) return;
    onAddLead({
      id: uid('ld'),
      company: company.trim(),
      contactName: contactName.trim(),
      email: email.trim() || 'contact@example.com',
      source,
      entityId,
      interest: interest.trim() || 'Advisory mandate enquiry',
      estimatedValueUsd: Math.max(1000, Number(value) || 0),
      stage: 'Lead',
      owner: 'Juma Bakari',
      nextFollowUp: '2027-01-06',
    });
    setCompany('');
    setContactName('');
    setEmail('');
    setInterest('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Business Development & CRM"
        description="Leads, prospective clients, sales pipeline, follow-ups, campaigns and commercial opportunities."
        actions={
          <PrimaryButton onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Open Pipeline Value" value={formatMoney(pipelineValue, entityScope, useLocalCurrency, true)} meta={`${leads.filter((l) => l.stage !== 'Won').length} active opportunities`} accent />
        <MetricCard label="Won Opportunities" value={formatMoney(wonValue, entityScope, useLocalCurrency, true)} meta={`${leads.filter((l) => l.stage === 'Won').length} closed won`} />
        <MetricCard label="Client Database" value={String(clients.length)} meta="Active & onboarding accounts" />
        <MetricCard label="Campaign Leads" value={String(campaigns.reduce((s, c) => s + c.leadsGenerated, 0))} meta={`${campaigns.reduce((s, c) => s + c.conversions, 0)} conversions`} />
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'pipeline', label: 'Sales Pipeline Board', count: leads.length },
          { id: 'leads', label: 'Leads & Follow-ups', count: leads.length },
          { id: 'campaigns', label: 'Marketing Campaigns', count: campaigns.length },
          { id: 'clients', label: 'Client Database', count: clients.length },
        ]}
      />

      {tab === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {STAGES.map((stage) => {
            const items = leads.filter((l) => l.stage === stage);
            const sum = items.reduce((s, l) => s + l.estimatedValueUsd, 0);
            return (
              <div key={stage} className="bg-[#EEF1F5] rounded-lg p-3 space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#0F172A]">{stage}</span>
                  <span className="font-num text-[11px] text-[#64748B]">{items.length}</span>
                </div>
                <div className="font-num text-[11px] text-[#475569] px-1">
                  {formatMoney(sum, entityScope, useLocalCurrency, true)}
                </div>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="bg-white border border-[#E2E6EC] rounded-lg p-3 space-y-2">
                      <div className="text-xs font-semibold text-[#0F172A] leading-snug">{item.company}</div>
                      <div className="text-[11px] text-[#64748B]">{item.contactName} · {item.entityId}</div>
                      <div className="text-[11px] text-[#475569] line-clamp-2">{item.interest}</div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#F1F3F6]">
                        <span className="font-num text-xs font-semibold text-[#0F172A]">
                          {formatMoney(item.estimatedValueUsd, item.entityId, useLocalCurrency, true)}
                        </span>
                        {stage !== 'Won' && (
                          <button
                            type="button"
                            onClick={() => advance(item)}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--brand-accent)] hover:underline cursor-pointer"
                            title="Move to next stage"
                          >
                            Next
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <div className="text-[11px] text-[#94A3B8] text-center py-6 border border-dashed border-[#CBD5E1] rounded-lg">
                      No records
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'leads' && (
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Company & Contact</th>
                  <th className="py-3 px-4">Interest</th>
                  <th className="py-3 px-4">Source / Entity</th>
                  <th className="py-3 px-4 text-right">Est. Value</th>
                  <th className="py-3 px-4">Next Follow-up</th>
                  <th className="py-3 px-5">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{l.company}</div>
                      <div className="text-xs text-[#64748B]">{l.contactName} · {l.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{l.interest}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{l.source} · {l.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-medium text-[#0F172A]">
                      {formatMoney(l.estimatedValueUsd, l.entityId, useLocalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{l.nextFollowUp}</td>
                    <td className="py-3.5 px-5"><StatusText status={l.stage} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'campaigns' && (
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Campaign</th>
                  <th className="py-3 px-4">Channel & Entity</th>
                  <th className="py-3 px-4 text-right">Budget</th>
                  <th className="py-3 px-4 text-right">Leads</th>
                  <th className="py-3 px-4 text-right">Conversions</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{c.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{c.channel} · {c.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(c.budgetUsd, c.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{c.leadsGenerated}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{c.conversions}</td>
                    <td className="py-3.5 px-5"><StatusText status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'clients' && (
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Organisation</th>
                  <th className="py-3 px-4">Sector</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Retainer</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {clients.map((cl) => (
                  <tr key={cl.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{cl.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{cl.sector}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{cl.primaryContact} · {cl.contactEmail}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{cl.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(cl.retainerValueUsd, cl.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-5"><StatusText status={cl.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add CRM lead">
        <form onSubmit={handleAddLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Company name">
              <input type="text" required value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Primary contact">
              <input type="text" required value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label="Contact email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Service interest">
            <input type="text" value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="e.g. Digital transformation advisory" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Entity">
              <select value={entityId} onChange={(e) => setEntityId(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
            <Field label="Source">
              <select value={source} onChange={(e) => setSource(e.target.value as CrmLead['source'])} className={inputClass}>
                <option value="Referral">Referral</option>
                <option value="Website">Website</option>
                <option value="Partner">Partner</option>
                <option value="Event">Event</option>
                <option value="Campaign">Campaign</option>
                <option value="Direct">Direct</option>
              </select>
            </Field>
            <Field label="Est. Value (USD)">
              <input type="number" min="1000" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Add Lead</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
