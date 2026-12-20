import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { EntityId, EntityScope, PartnerRecord, WorkspaceState } from '../../types';
import {
  Field,
  MetricCard,
  Modal,
  Panel,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  StatusText,
  inputClass,
} from '../ui/Primitives';

interface PartnersModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddPartner: (p: PartnerRecord) => void;
}

export const PartnersModule: React.FC<PartnersModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddPartner,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<PartnerRecord['type']>('Strategic Partner');
  const [entityId, setEntityId] = useState<EntityId>(entityScope === 'ALL' ? 'UAE' : entityScope);
  const [focus, setFocus] = useState('');

  const partners = useMemo(
    () => state.partners.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.partners, entityScope]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddPartner({
      id: uid('pt'),
      name: name.trim(),
      type,
      entityId,
      focus: focus.trim() || 'Cross-border advisory & delivery',
      agreementExpiry: '2027-12-31',
      referralsCount: 0,
      jointProjects: 0,
      revenueGeneratedUsd: 0,
      rating: 4.5,
      status: 'Onboarding',
    });
    setName('');
    setFocus('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Partner Management"
        description="Strategic alliances, external specialist consultants, suppliers, referrals and joint delivery performance."
        actions={
          <PrimaryButton onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add Partner
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Active Partners" value={String(partners.length)} meta={`${partners.filter((p) => p.type === 'Strategic Partner').length} strategic alliances`} />
        <MetricCard label="Referrals Received" value={String(partners.reduce((s, p) => s + p.referralsCount, 0))} meta="Qualified commercial introductions" />
        <MetricCard label="Joint Projects" value={String(partners.reduce((s, p) => s + p.jointProjects, 0))} meta="Active co-delivery mandates" />
        <MetricCard label="Partner-Attributed Revenue" value={formatMoney(partners.reduce((s, p) => s + p.revenueGeneratedUsd, 0), entityScope, useLocalCurrency, true)} meta="Cumulative attribution" accent />
      </div>

      <Panel title="Partner & Supplier Register" subtitle="Agreements, referrals & performance ratings" noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                <th className="py-3 px-5">Partner Organisation</th>
                <th className="py-3 px-4">Type & Entity</th>
                <th className="py-3 px-4">Focus Area</th>
                <th className="py-3 px-4 text-right">Referrals</th>
                <th className="py-3 px-4 text-right">Joint Projects</th>
                <th className="py-3 px-4 text-right">Revenue</th>
                <th className="py-3 px-4">Agreement Expiry</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1F5]">
              {partners.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F9FB]">
                  <td className="py-3.5 px-5 font-medium text-[#0F172A]">{p.name}</td>
                  <td className="py-3.5 px-4 text-xs text-[#475569]">{p.type} · {p.entityId}</td>
                  <td className="py-3.5 px-4 text-xs text-[#475569]">{p.focus}</td>
                  <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{p.referralsCount}</td>
                  <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{p.jointProjects}</td>
                  <td className="py-3.5 px-4 text-right font-num text-xs font-medium text-[#0F172A]">
                    {formatMoney(p.revenueGeneratedUsd, p.entityId, useLocalCurrency)}
                  </td>
                  <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{p.agreementExpiry}</td>
                  <td className="py-3.5 px-5"><StatusText status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register partner or supplier">
        <form onSubmit={handleAdd} className="space-y-4">
          <Field label="Organisation / specialist name">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <select value={type} onChange={(e) => setType(e.target.value as PartnerRecord['type'])} className={inputClass}>
                <option value="Strategic Partner">Strategic Partner</option>
                <option value="External Consultant">External Consultant</option>
                <option value="Supplier">Supplier</option>
              </select>
            </Field>
            <Field label="Entity">
              <select value={entityId} onChange={(e) => setEntityId(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
          </div>
          <Field label="Focus area">
            <input type="text" value={focus} onChange={(e) => setFocus(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Add Partner</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
