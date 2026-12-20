import React, { useMemo, useState } from 'react';
import { Plus, Award, Printer } from 'lucide-react';
import { matchesEntity, uid } from '../../lib/format';
import type { AcademyCourse, AcademyParticipant, EntityId, EntityScope, WorkspaceState } from '../../types';
import { BrandMark } from '../ui/BrandMark';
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

interface AcademyModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  onAddCourse: (c: AcademyCourse) => void;
  onIssueCertificate: (participantId: string) => void;
}

const TRACKS: AcademyCourse['track'][] = [
  'Corporate Training',
  'Leadership & Management',
  'AI & Digital Skills',
  'Online Learning',
];

export const AcademyModule: React.FC<AcademyModuleProps> = ({
  state,
  entityScope,
  onAddCourse,
  onIssueCertificate,
}) => {
  const [tab, setTab] = useState('courses');
  const [trackFilter, setTrackFilter] = useState<AcademyCourse['track'] | 'ALL'>('ALL');
  const [courseModal, setCourseModal] = useState(false);
  const [certPreview, setCertPreview] = useState<AcademyParticipant | null>(null);

  const [title, setTitle] = useState('');
  const [track, setTrack] = useState<AcademyCourse['track']>('AI & Digital Skills');
  const [entityId, setEntityId] = useState<EntityId>(entityScope === 'ALL' ? 'TZ' : entityScope);
  const [trainer, setTrainer] = useState('Grace Mwakasege');
  const [mode, setMode] = useState<AcademyCourse['deliveryMode']>('Hybrid');
  const [hours, setHours] = useState('16');

  const courses = useMemo(
    () =>
      state.courses.filter(
        (c) => matchesEntity(c.entityId, entityScope) && (trackFilter === 'ALL' || c.track === trackFilter)
      ),
    [state.courses, entityScope, trackFilter]
  );

  const participants = useMemo(
    () => state.participants.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.participants, entityScope]
  );

  const totalEnrolled = courses.reduce((s, c) => s + c.enrolled, 0);
  const totalCerts = courses.reduce((s, c) => s + c.certificatesIssued, 0);
  const activeCourses = courses.filter((c) => c.completionRatePct > 0);
  const avgCompletion = activeCourses.length
    ? Math.round(activeCourses.reduce((s, c) => s + c.completionRatePct, 0) / activeCourses.length)
    : 0;
  const avgScore = activeCourses.length
    ? Math.round(activeCourses.reduce((s, c) => s + c.avgAssessmentScore, 0) / activeCourses.length)
    : 0;

  const trainers = useMemo(() => {
    const map = new Map<string, { name: string; courses: number; learners: number }>();
    courses.forEach((c) => {
      const prev = map.get(c.trainer) || { name: c.trainer, courses: 0, learners: 0 };
      map.set(c.trainer, { name: c.trainer, courses: prev.courses + 1, learners: prev.learners + c.enrolled });
    });
    return Array.from(map.values());
  }, [courses]);

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCourse({
      id: uid('crs'),
      code: `ACA-${Math.floor(400 + Math.random() * 99)}`,
      title: title.trim(),
      track,
      entityId,
      trainer,
      deliveryMode: mode,
      durationHours: Number(hours) || 12,
      enrolled: 0,
      completionRatePct: 0,
      avgAssessmentScore: 0,
      certificatesIssued: 0,
      nextSession: '2027-03-01',
      status: 'Upcoming',
    });
    setTitle('');
    setCourseModal(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Fayaz Nexus Academy"
        description="Corporate training, leadership programmes, AI & digital skills, online learning, assessments and verifiable certificates."
        actions={
          <PrimaryButton onClick={() => setCourseModal(true)}>
            <Plus className="w-3.5 h-3.5" />
            Create Course
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Enrolled Learners" value={String(totalEnrolled)} meta={`${courses.length} active & upcoming courses`} />
        <MetricCard label="Avg Completion Rate" value={`${avgCompletion}%`} meta="Across running cohorts" />
        <MetricCard label="Avg Assessment Score" value={`${avgScore}%`} meta="Graded assignments & capstones" />
        <MetricCard label="Certificates Issued" value={String(totalCerts)} meta="Verified Academy credentials" accent />
      </div>

      {/* Track Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTrackFilter('ALL')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            trackFilter === 'ALL' ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]' : 'bg-white text-[#334155] border-[#D4DAE3]'
          }`}
        >
          All Tracks
        </button>
        {TRACKS.map((tr) => (
          <button
            key={tr}
            type="button"
            onClick={() => setTrackFilter(tr)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              trackFilter === tr ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]' : 'bg-white text-[#334155] border-[#D4DAE3]'
            }`}
          >
            {tr}
          </button>
        ))}
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'courses', label: 'Course Management', count: courses.length },
          { id: 'participants', label: 'Participants & Certificates', count: participants.length },
          { id: 'trainers', label: 'Faculty & Trainers', count: trainers.length },
        ]}
      />

      {tab === 'courses' && (
        <Panel noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-4">Track & Mode</th>
                  <th className="py-3 px-4">Trainer</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4 text-right">Learners</th>
                  <th className="py-3 px-4 w-36">Completion</th>
                  <th className="py-3 px-4 text-right">Certs</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{c.title}</div>
                      <div className="text-xs text-[#64748B]"><span className="font-num">{c.code}</span> · {c.durationHours} hrs · Next: {c.nextSession}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{c.track} · {c.deliveryMode}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{c.trainer}</td>
                    <td className="py-3.5 px-4 text-xs font-num text-[#475569]">{c.entityId}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{c.enrolled}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={c.completionRatePct} tone="accent" />
                        <span className="font-num text-xs text-[#475569]">{c.completionRatePct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{c.certificatesIssued}</td>
                    <td className="py-3.5 px-5"><StatusText status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'participants' && (
        <Panel title="Learner Progress, Assessments & Certificates" subtitle="Issue certificates directly or open printable preview" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Participant</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4 w-36">Progress</th>
                  <th className="py-3 px-4 text-right">Assessment</th>
                  <th className="py-3 px-4">Certificate</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {participants.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-[#0F172A]">{p.name}</div>
                      <div className="text-xs text-[#64748B]">{p.organisation} · {p.entityId}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{p.courseTitle}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={p.progressPct} tone="positive" />
                        <span className="font-num text-xs text-[#475569]">{p.progressPct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{p.assessmentScore}%</td>
                    <td className="py-3.5 px-4">
                      <StatusText status={p.certificateStatus} />
                      {p.certificateCode && <div className="font-num text-[11px] text-[#64748B]">{p.certificateCode}</div>}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {p.certificateStatus === 'Issued' ? (
                        <SecondaryButton onClick={() => setCertPreview(p)}>
                          <Award className="w-3.5 h-3.5" />
                          View
                        </SecondaryButton>
                      ) : (
                        <PrimaryButton onClick={() => onIssueCertificate(p.id)}>Issue Cert</PrimaryButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'trainers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trainers.map((t) => (
            <Panel key={t.name} title={t.name} subtitle="Fayaz Nexus Academy Faculty">
              <div className="flex justify-between text-xs py-1">
                <span className="text-[#64748B]">Courses Assigned</span>
                <span className="font-num font-semibold text-[#0F172A]">{t.courses}</span>
              </div>
              <div className="flex justify-between text-xs py-1">
                <span className="text-[#64748B]">Total Learners Taught</span>
                <span className="font-num font-semibold text-[#0F172A]">{t.learners}</span>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {/* Certificate Preview Modal */}
      <Modal
        open={Boolean(certPreview)}
        onClose={() => setCertPreview(null)}
        title="Academy Certificate Preview"
        subtitle="Sample printable credential — Fayaz Nexus Academy"
        wide
      >
        {certPreview && (
          <div className="space-y-4">
            <div className="border-2 border-[var(--brand-accent)] bg-white p-10 rounded-lg text-center space-y-5">
              <div className="flex justify-center">
                <BrandMark inverted={false} />
              </div>
              <div className="text-xs font-medium text-[var(--brand-accent)]">Certificate of Executive Completion</div>
              <div className="text-sm text-[#475569]">This certifies that</div>
              <div className="text-3xl font-semibold tracking-tight text-[#0B1F3A]">{certPreview.name}</div>
              <div className="text-xs text-[#64748B]">{certPreview.organisation}</div>
              <div className="text-sm text-[#475569] max-w-md mx-auto">
                has successfully completed the programme <span className="font-semibold text-[#0F172A]">{certPreview.courseTitle}</span> with an assessment score of <span className="font-num font-semibold">{certPreview.assessmentScore}%</span>.
              </div>
              <div className="pt-6 flex items-center justify-between text-xs text-[#64748B] border-t border-[#E2E6EC]">
                <span>Credential ID: <span className="font-num text-[#0F172A]">{certPreview.certificateCode || 'FN-ACA-SAMPLE'}</span></span>
                <span>Fayaz Nexus Academy · {certPreview.entityId === 'TZ' ? 'Dar es Salaam' : 'Dubai'}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <SecondaryButton onClick={() => setCertPreview(null)}>Close</SecondaryButton>
              <PrimaryButton onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" />
                Print Certificate
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Course Modal */}
      <Modal open={courseModal} onClose={() => setCourseModal(false)} title="Create Academy course">
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <Field label="Course title">
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Executive Change Management" className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Track">
              <select value={track} onChange={(e) => setTrack(e.target.value as AcademyCourse['track'])} className={inputClass}>
                {TRACKS.map((tr) => <option key={tr} value={tr}>{tr}</option>)}
              </select>
            </Field>
            <Field label="Delivery mode">
              <select value={mode} onChange={(e) => setMode(e.target.value as AcademyCourse['deliveryMode'])} className={inputClass}>
                <option value="Hybrid">Hybrid</option>
                <option value="In-Person">In-Person</option>
                <option value="Live Online">Live Online</option>
                <option value="Self-Paced">Self-Paced</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Entity">
              <select value={entityId} onChange={(e) => setEntityId(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
            <Field label="Duration (hrs)">
              <input type="number" min="1" value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Trainer">
              <input type="text" value={trainer} onChange={(e) => setTrainer(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setCourseModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Create Course</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
