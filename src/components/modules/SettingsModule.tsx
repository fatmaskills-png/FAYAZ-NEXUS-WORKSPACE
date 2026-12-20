import React from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { BRAND_THEMES, LEGAL_ENTITIES } from '../../data/brandConfig';
import type { BrandThemeId, WorkspaceState } from '../../types';
import { Panel, ResilientImage, SecondaryButton, SectionHeader } from '../ui/Primitives';

interface SettingsModuleProps {
  state: WorkspaceState;
  onChangeTheme: (theme: BrandThemeId) => void;
  onResetSampleData: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  state,
  onChangeTheme,
  onResetSampleData,
}) => {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Platform Settings & Architecture"
        description="Configure brand colors, review legal entity registries, and inspect backend readiness for production deployment."
        actions={
          <SecondaryButton onClick={onResetSampleData}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Sample Data
          </SecondaryButton>
        }
      />

      {/* Configurable Brand Theme */}
      <Panel title="Configurable Brand Colour System" subtitle="Provisional palettes — update immediately across sidebar, buttons and executive highlights">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BRAND_THEMES.map((theme) => {
            const active = state.brandTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChangeTheme(theme.id)}
                className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                  active ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]' : 'border-[#E2E6EC] bg-white hover:bg-[#FAFBFD]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md border border-black/10" style={{ backgroundColor: theme.primary }} />
                    <span className="w-5 h-5 rounded-md border border-black/10" style={{ backgroundColor: theme.accent }} />
                  </div>
                  {active && <Check className="w-4 h-4 text-[var(--brand-accent)]" />}
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">{theme.label}</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">{theme.description}</div>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* Multi-Entity Legal Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {(['TZ', 'UAE'] as const).map((eid) => {
          const ent = LEGAL_ENTITIES[eid];
          return (
            <Panel key={eid} title={ent.name} subtitle={`${ent.code} · ${ent.country}`} noPadding>
              <div className="h-44 overflow-hidden">
                <ResilientImage
                  src={ent.hubImage}
                  alt={`${ent.name} office`}
                  className="w-full h-full object-cover"
                  fallbackLabel={ent.city}
                />
              </div>
              <div className="p-5 space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#EEF1F5]">
                  <span className="text-[#64748B]">Operating City</span>
                  <span className="font-medium text-[#0F172A]">{ent.city}, {ent.country}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#EEF1F5]">
                  <span className="text-[#64748B]">Functional Currency</span>
                  <span className="font-num font-medium text-[#0F172A]">{ent.currency} (1 USD ≈ {ent.usdRate} {ent.currency})</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#EEF1F5]">
                  <span className="text-[#64748B]">{ent.taxIdLabel}</span>
                  <span className="font-num text-[#0F172A]">{ent.taxId}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#64748B]">Managing Director</span>
                  <span className="font-medium text-[#0F172A]">{ent.managingDirector}</span>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Prototype & Backend Readiness Disclosure */}
      <Panel title="Backend & Security Readiness" subtitle="Transparent status for this first prototype version">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#475569]">
          <div className="space-y-2">
            <div className="font-semibold text-[#0F172A]">Active in This Prototype</div>
            <p>Browser-local state persistence (via isolated repository adapter ready for Firestore or Supabase swap).</p>
            <p>12 simulated RBAC demonstration accounts with filtered navigation and entity scopes (FN-TZ & FN-UAE).</p>
            <p>Server-side Express proxy route for optional AI API integration with transparent simulated fallback mode.</p>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-[#0F172A]">Required for Production Release</div>
            <p>Firebase Auth / Supabase Auth with verified server-side session tokens and enforced RBAC rules.</p>
            <p>Cloud database tables partitioned by `entityId` with audit trails and encrypted file storage.</p>
            <p>Live accounting/ERP reconciliation, e-invoicing integration, and automated backups.</p>
          </div>
        </div>
      </Panel>
    </div>
  );
};
