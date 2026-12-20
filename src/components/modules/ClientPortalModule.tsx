import React, { useMemo, useState } from 'react';
import { Send, FileText, Plus } from 'lucide-react';
import { PRACTICE_AREAS } from '../../data/brandConfig';
import { formatMoney, uid } from '../../lib/format';
import type {
  ClientFeedback,
  ClientMessage,
  ClientServiceRequest,
  DemoUser,
  PracticeArea,
  WorkspaceState,
} from '../../types';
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

interface ClientPortalModuleProps {
  state: WorkspaceState;
  activeUser: DemoUser;
  onAddRequest: (req: ClientServiceRequest) => void;
  onAddMessage: (msg: ClientMessage) => void;
  onAddFeedback: (fb: ClientFeedback) => void;
}

export const ClientPortalModule: React.FC<ClientPortalModuleProps> = ({
  state,
  activeUser,
  onAddRequest,
  onAddMessage,
  onAddFeedback,
}) => {
  const clientId = activeUser.clientOrgId || 'cl-uae-1';
  const client = state.clients.find((c) => c.id === clientId) || state.clients[0];

  const [tab, setTab] = useState('engagements');
  const [reqModal, setReqModal] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [reqSubject, setReqSubject] = useState('');
  const [reqPractice, setReqPractice] = useState<PracticeArea>('Digital Transformation & AI');
  const [reqPriority, setReqPriority] = useState<ClientServiceRequest['priority']>('Standard');
  const [reqDetails, setReqDetails] = useState('');

  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  const engagements = useMemo(() => state.engagements.filter((e) => e.clientId === client.id), [state.engagements, client.id]);
  const invoices = useMemo(() => state.invoices.filter((i) => i.clientId === client.id), [state.invoices, client.id]);
  const requests = useMemo(() => state.clientRequests.filter((r) => r.clientId === client.id), [state.clientRequests, client.id]);
  const messages = useMemo(() => state.clientMessages.filter((m) => m.clientId === client.id), [state.clientMessages, client.id]);
  const feedbackList = useMemo(() => state.clientFeedback.filter((f) => f.clientId === client.id), [state.clientFeedback, client.id]);

  const sharedDocs = [
    { id: 'doc-1', name: 'As-Is Operations Diagnostic Report.pdf', date: '2026-08-15', size: '4.2 MB' },
    { id: 'doc-2', name: 'Target AI Operating Model Blueprint.pdf', date: '2026-10-01', size: '6.8 MB' },
    { id: 'doc-3', name: 'Steering Committee Pack — December 2026.pptx', date: '2026-12-17', size: '3.1 MB' },
  ];

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqSubject.trim()) return;
    onAddRequest({
      id: uid('creq'),
      clientId: client.id,
      clientName: client.name,
      entityId: client.entityId,
      subject: reqSubject.trim(),
      practiceArea: reqPractice,
      priority: reqPriority,
      details: reqDetails.trim() || 'Submitted via Client Portal.',
      submittedDate: new Date().toISOString().slice(0, 10),
      status: 'Submitted',
    });
    setReqSubject('');
    setReqDetails('');
    setReqModal(false);
    setTab('requests');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    onAddMessage({
      id: uid('cm'),
      clientId: client.id,
      senderName: activeUser.name,
      senderRole: activeUser.roleId === 'client' ? 'Client' : 'Consultant',
      body: msgText.trim(),
      timestamp: 'Just now',
    });
    setMsgText('');
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbComment.trim()) return;
    onAddFeedback({
      id: uid('cfb'),
      clientId: client.id,
      engagementTitle: engagements[0]?.title || 'Advisory Mandate',
      rating: fbRating,
      comment: fbComment.trim(),
      submittedDate: new Date().toISOString().slice(0, 10),
    });
    setFbComment('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Client Portal — ${client.name}`}
        description={`External client workspace (${client.entityId === 'TZ' ? 'Fayaz Nexus Tanzania Ltd' : 'Fayaz Nexus Holdings LLC · Dubai'}). Track progress, review deliverables, communicate with consultants and manage invoices.`}
        actions={
          <PrimaryButton onClick={() => setReqModal(true)}>
            <Plus className="w-3.5 h-3.5" />
            New Service Request
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Active Engagements" value={String(engagements.length)} meta={`Entity: ${client.entityId}`} />
        <MetricCard label="Deliverables Approved" value={`${engagements.flatMap((e) => e.deliverables).filter((d) => d.status === 'Approved').length}/${engagements.flatMap((e) => e.deliverables).length}`} meta="Across active mandates" />
        <MetricCard label="Open Invoices" value={formatMoney(invoices.filter((i) => i.status !== 'Paid').reduce((s, i) => s + i.amountUsd, 0), client.entityId, false, true)} meta={`${invoices.filter((i) => i.status === 'Paid').length} paid`} accent />
        <MetricCard label="Service Requests" value={String(requests.length)} meta="Submitted to advisory team" />
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'engagements', label: 'Engagements & Deliverables' },
          { id: 'documents', label: 'Shared Documents', count: sharedDocs.length },
          { id: 'requests', label: 'Service Requests', count: requests.length },
          { id: 'messages', label: 'Consultant Messages', count: messages.length },
          { id: 'invoices', label: 'Invoices & Payments', count: invoices.length },
          { id: 'feedback', label: 'Feedback', count: feedbackList.length },
        ]}
      />

      {tab === 'engagements' && (
        <div className="space-y-4">
          {engagements.map((eng) => (
            <Panel key={eng.id} title={eng.title} subtitle={`${eng.code} · Lead: ${eng.leadConsultant} · Stage: ${eng.stage}`} actions={<StatusText status={eng.health} />}>
              <div className="flex items-center gap-3 mb-4">
                <ProgressBar value={eng.progressPct} tone="accent" />
                <span className="font-num text-xs font-semibold text-[#0F172A]">{eng.progressPct}%</span>
              </div>
              <p className="text-xs text-[#475569] mb-4">{eng.kpiSummary}</p>
              <div className="divide-y divide-[#EEF1F5] border border-[#E2E6EC] rounded-lg">
                {eng.deliverables.map((d) => (
                  <div key={d.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-medium text-[#0F172A]">{d.title}</div>
                      <div className="text-[#64748B] mt-0.5">Stage: {d.stage} · Due {d.dueDate}</div>
                    </div>
                    <StatusText status={d.status} />
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === 'documents' && (
        <Panel title="Shared Engagement Documents" subtitle="Reports, board packs and deliverables shared by your consulting team" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {sharedDocs.map((doc) => (
              <div key={doc.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-[var(--brand-accent)]" />
                  <div>
                    <div className="text-sm font-medium text-[#0F172A]">{doc.name}</div>
                    <div className="text-xs text-[#64748B]">Uploaded {doc.date} · {doc.size}</div>
                  </div>
                </div>
                <span className="text-xs text-[#64748B]">Available (sample)</span>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'requests' && (
        <Panel title="Submitted Service Requests" subtitle="Requests go straight into the advisory triage queue" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {requests.map((r) => (
              <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">{r.subject}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">{r.practiceArea} · Priority: {r.priority} · {r.submittedDate}</div>
                  <p className="text-xs text-[#475569] mt-1">{r.details}</p>
                </div>
                <StatusText status={r.status} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'messages' && (
        <Panel title="Direct Communication Thread" subtitle="Assigned consulting team channel" noPadding>
          <div className="p-5 space-y-3 bg-[#FAFBFD] max-h-[360px] overflow-y-auto">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.senderRole === 'Client' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-xl px-4 py-3 border text-xs ${m.senderRole === 'Client' ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]' : 'bg-white text-[#0F172A] border-[#E2E6EC]'}`}>
                  <div className={`font-semibold mb-1 ${m.senderRole === 'Client' ? 'text-white/80' : 'text-[#64748B]'}`}>
                    {m.senderName} ({m.senderRole}) · {m.timestamp}
                  </div>
                  <div className="leading-relaxed">{m.body}</div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSendMessage} className="p-4 border-t border-[#E2E6EC] flex gap-2 bg-white">
            <input type="text" value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Write a message to your consultant..." className={inputClass} />
            <PrimaryButton type="submit">
              <Send className="w-3.5 h-3.5" />
              Send
            </PrimaryButton>
          </form>
        </Panel>
      )}

      {tab === 'invoices' && (
        <Panel title="Invoices & Payment Status" subtitle="Billing issued strictly under your contracting legal entity" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Invoice</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Issued / Due</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {invoices.map((i) => (
                  <tr key={i.id}>
                    <td className="py-3.5 px-5 font-num text-xs font-semibold text-[#0F172A]">{i.invoiceNo}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{i.description}</td>
                    <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{i.issueDate} → {i.dueDate}</td>
                    <td className="py-3.5 px-4 text-right font-num text-xs font-semibold text-[#0F172A]">{formatMoney(i.amountUsd, i.entityId)}</td>
                    <td className="py-3.5 px-5"><StatusText status={i.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'feedback' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Panel title="Submit Engagement Feedback" className="lg:col-span-5">
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <Field label="Satisfaction rating (1–5)">
                <select value={fbRating} onChange={(e) => setFbRating(Number(e.target.value))} className={inputClass}>
                  <option value={5}>5 — Exceptional</option>
                  <option value={4}>4 — Very Satisfied</option>
                  <option value={3}>3 — Satisfactory</option>
                  <option value={2}>2 — Needs Improvement</option>
                  <option value={1}>1 — Unsatisfied</option>
                </select>
              </Field>
              <Field label="Comments">
                <textarea rows={3} required value={fbComment} onChange={(e) => setFbComment(e.target.value)} placeholder="Share feedback on delivery quality and outcomes..." className={inputClass} />
              </Field>
              <PrimaryButton type="submit">Submit Feedback</PrimaryButton>
            </form>
          </Panel>
          <Panel title="Past Feedback" className="lg:col-span-7" noPadding>
            <div className="divide-y divide-[#EEF1F5]">
              {feedbackList.map((f) => (
                <div key={f.id} className="p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{f.engagementTitle}</span>
                    <span className="font-num text-[var(--brand-accent)] font-semibold">{f.rating} / 5</span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1.5">{f.comment}</p>
                  <div className="text-[11px] text-[#64748B] mt-1">{f.submittedDate}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      <Modal open={reqModal} onClose={() => setReqModal(false)} title="Submit advisory service request">
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <Field label="Subject">
            <input type="text" required value={reqSubject} onChange={(e) => setReqSubject(e.target.value)} placeholder="e.g. Board Strategy Workshop" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Practice area">
              <select value={reqPractice} onChange={(e) => setReqPractice(e.target.value as PracticeArea)} className={inputClass}>
                {PRACTICE_AREAS.map((pa) => <option key={pa} value={pa}>{pa}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={reqPriority} onChange={(e) => setReqPriority(e.target.value as ClientServiceRequest['priority'])} className={inputClass}>
                <option value="Standard">Standard</option>
                <option value="Priority">Priority</option>
                <option value="Urgent">Urgent</option>
              </select>
            </Field>
          </div>
          <Field label="Request details">
            <textarea rows={3} value={reqDetails} onChange={(e) => setReqDetails(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setReqModal(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Submit Request</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
