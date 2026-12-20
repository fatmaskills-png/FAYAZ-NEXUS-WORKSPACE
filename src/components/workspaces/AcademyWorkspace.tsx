import React, { useMemo, useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { ACADEMY_ASSIGNMENTS, ACADEMY_MATERIALS, ACADEMY_PAYMENTS } from '../../data/workspaceConfig';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { AcademyCourse, AcademyParticipant, DemoUser, EntityId, EntityScope, WorkspaceState } from '../../types';
import { Field, MetricCard, Modal, Panel, PrimaryButton, ProgressBar, SecondaryButton, SectionHeader, StatusText, inputClass } from '../ui/Primitives';
import { AcademyModule } from '../modules/AcademyModule';
import { AiAssistantModule } from '../modules/AiAssistantModule';

interface AcademyWorkspaceProps {
  section: string;
  state: WorkspaceState;
  activeUser: DemoUser;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddCourse: (c: AcademyCourse) => void;
  onIssueCertificate: (participantId: string) => void;
  onRegisterParticipant: (p: AcademyParticipant) => void;
}

export const AcademyWorkspace: React.FC<AcademyWorkspaceProps> = ({
  section,
  state,
  activeUser,
  entityScope,
  useLocalCurrency,
  onAddCourse,
  onIssueCertificate,
  onRegisterParticipant,
}) => {
  const [regModal, setRegModal] = useState(false);
  const [stuName, setStuName] = useState('');
  const [stuOrg, setStuOrg] = useState('');
  const [stuCourse, setStuCourse] = useState(state.courses[0]?.title || '');
  const [stuEntity, setStuEntity] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);

  const materials = useMemo(() => ACADEMY_MATERIALS.filter((m) => matchesEntity(m.entityId, entityScope)), [entityScope]);
  const assignments = useMemo(() => ACADEMY_ASSIGNMENTS.filter((a) => matchesEntity(a.entityId, entityScope)), [entityScope]);
  const payments = useMemo(() => ACADEMY_PAYMENTS.filter((p) => matchesEntity(p.entityId, entityScope)), [entityScope]);
  const courses = useMemo(() => state.courses.filter((c) => matchesEntity(c.entityId, entityScope)), [state.courses, entityScope]);
  const participants = useMemo(() => state.participants.filter((p) => matchesEntity(p.entityId, entityScope)), [state.participants, entityScope]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim()) return;
    onRegisterParticipant({
      id: uid('par'),
      name: stuName.trim(),
      organisation: stuOrg.trim() || 'Independent Learner',
      courseTitle: stuCourse || courses[0]?.title || 'Academy Course',
      entityId: stuEntity,
      progressPct: 0,
      assessmentScore: 0,
      certificateStatus: 'In Progress',
    });
    setStuName('');
    setStuOrg('');
    setRegModal(false);
  };

  if (section === 'ai_assistant') {
    return <AiAssistantModule activeUser={activeUser} entityScope={entityScope} />;
  }

  if (section === 'materials') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Learning Materials"
          description="Workbooks, case packs, templates and recorded modules hosted in Fayaz Nexus Academy."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map((m) => (
            <Panel key={m.id} title={m.title} subtitle={`${m.course} · ${m.entityId}`}>
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5 text-[var(--brand-accent)]" /> {m.format}</span>
                <span>Updated {m.updated}</span>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'assignments' || section === 'assessments') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title={section === 'assignments' ? 'Assignments Tracker' : 'Assessments & Grading'}
          description="Monitor learner submissions, grading completion and capstone deadlines."
        />
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Assignment</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 w-44">Submissions</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {assignments.map((a) => {
                  const pct = Math.round((a.submissions / a.total) * 100);
                  return (
                    <tr key={a.id} className="hover:bg-[#F8F9FB]">
                      <td className="py-3.5 px-5 font-medium text-[#0F172A]">{a.title}</td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{a.course}</td>
                      <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{a.due}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={pct} tone="accent" />
                          <span className="font-num text-xs text-[#475569]">{a.submissions}/{a.total}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5"><StatusText status={a.status} /></td>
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

  if (section === 'payments') {
    const paid = payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amountUsd, 0);
    const pending = payments.filter((p) => p.status !== 'Paid').reduce((s, p) => s + p.amountUsd, 0);
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Academy Tuition Payments"
          description="Training fees and corporate cohort billing segregated cleanly from Consultancy and Corporate HQ ledgers."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard label="Tuition Collected" value={formatMoney(paid, entityScope, useLocalCurrency, true)} meta="Paid receipts" accent />
          <MetricCard label="Pending Tuition" value={formatMoney(pending, entityScope, useLocalCurrency, true)} meta="Awaiting settlement" />
          <MetricCard label="Total Receipts" value={String(payments.length)} meta="Corporate & open cohorts" />
        </div>
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Receipt</th>
                  <th className="py-3 px-4">Payer / Organisation</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Date & Entity</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-num text-xs font-semibold text-[#0F172A]">{p.receipt}</td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#0F172A]">{p.payer}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.course}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{p.date} · {p.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-semibold text-[#0F172A]">{formatMoney(p.amountUsd, p.entityId, useLocalCurrency)}</td>
                    <td className="py-3.5 px-5"><StatusText status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    );
  }

  if (section === 'registration') {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Student Registration"
          description="Register new corporate or individual learners into Fayaz Nexus Academy programmes."
          actions={
            <PrimaryButton onClick={() => setRegModal(true)}>
              <Plus className="w-3.5 h-3.5" />
              Register Learner
            </PrimaryButton>
          }
        />
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Learner</th>
                  <th className="py-3 px-4">Organisation</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-5">Certificate Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {participants.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{p.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.organisation}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.courseTitle}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{p.entityId}</td>
                    <td className="py-3.5 px-5"><StatusText status={p.certificateStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Modal open={regModal} onClose={() => setRegModal(false)} title="Register Academy learner">
          <form onSubmit={handleRegister} className="space-y-4">
            <Field label="Full name">
              <input type="text" required value={stuName} onChange={(e) => setStuName(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Organisation (optional)">
              <input type="text" value={stuOrg} onChange={(e) => setStuOrg(e.target.value)} className={inputClass} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Course">
                <select value={stuCourse} onChange={(e) => setStuCourse(e.target.value)} className={inputClass}>
                  {state.courses.map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
                </select>
              </Field>
              <Field label="Entity">
                <select value={stuEntity} onChange={(e) => setStuEntity(e.target.value as EntityId)} className={inputClass}>
                  <option value="TZ">FN-TZ Tanzania</option>
                  <option value="UAE">FN-UAE Dubai</option>
                </select>
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <SecondaryButton onClick={() => setRegModal(false)}>Cancel</SecondaryButton>
              <PrimaryButton type="submit">Complete Registration</PrimaryButton>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <AcademyModule
      state={state}
      entityScope={entityScope}
      onAddCourse={onAddCourse}
      onIssueCertificate={onIssueCertificate}
    />
  );
};
