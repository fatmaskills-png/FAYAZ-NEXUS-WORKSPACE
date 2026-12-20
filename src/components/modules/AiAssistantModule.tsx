import React, { useEffect, useState } from 'react';
import { Send, FileText, Copy, Check, RotateCcw } from 'lucide-react';
import { LEGAL_ENTITIES } from '../../data/brandConfig';
import { uid } from '../../lib/format';
import type { AssistantMessage, DemoUser, EntityScope } from '../../types';
import { Panel, PrimaryButton, SecondaryButton, SectionHeader } from '../ui/Primitives';

interface AiAssistantModuleProps {
  activeUser: DemoUser;
  entityScope: EntityScope;
}

const TEMPLATES = [
  { id: 'Draft Proposal', prompt: 'Draft a structured 1-page consultancy proposal outline for an SME digital transformation engagement using the D3MI framework.' },
  { id: 'Executive Summary', prompt: 'Prepare a concise board-level executive summary highlighting cross-entity performance between Tanzania (FN-TZ) and UAE (FN-UAE).' },
  { id: 'Business Plan', prompt: 'Outline a bankable 5-year business plan structure suitable for DFI and commercial bank review in East Africa.' },
  { id: 'Project Update', prompt: 'Generate a weekly executive project status update covering milestones, budget health, open risks, and next actions.' },
  { id: 'Meeting Minutes', prompt: 'Create a structured steering committee meeting minutes template with decisions, action owners, and due dates.' },
  { id: 'Decision Brief', prompt: 'Prepare a management decision brief weighing options, financial impact, risks, and recommendation for expanding Academy courses.' },
  { id: 'Document Summary', prompt: 'Summarise key operational risks and recommended mitigations from a hypothetical logistics operations audit.' },
  { id: 'Financial Analysis', prompt: 'Provide a practical checklist for analysing monthly revenue, receivable ageing, and operating margin separately across two legal entities.' },
];

function buildSimulatedDraft(prompt: string, template: string | undefined, entityScope: EntityScope): string {
  const entityText = entityScope === 'ALL' ? 'Group Consolidated (FN-TZ Tanzania & FN-UAE Dubai)' : LEGAL_ENTITIES[entityScope].name;
  const heading = template ? `Simulated Draft — ${template}` : 'Simulated Executive Brief';
  return [
    `[SIMULATED PROTOTYPE RESPONSE — NO LIVE AI API USED]`,
    ``,
    `${heading}`,
    `Scope: ${entityText}`,
    `Request received: "${prompt.trim().slice(0, 140)}${prompt.trim().length > 140 ? '…' : ''}"`,
    ``,
    `1. Executive Context`,
    `This structured preview illustrates the intended output format for Fayaz AI Assistant. Connect a live server-side Gemini API key to generate tailored, dynamic analyses from your documents.`,
    ``,
    `2. Recommended Structure`,
    `• Objective & Scope: Define legal entity ownership (FN-TZ vs FN-UAE) and measurable KPIs upfront.`,
    `• Diagnostic Findings: Baseline current operations across Strategy, Operations, Finance, People, and Digital/AI.`,
    `• Execution Roadmap: Sequence workstreams across Diagnose → Design → Deliver → Measure → Improve.`,
    `• Governance & Risks: Assign named executive owners, review cadence, and mitigation thresholds.`,
    ``,
    `3. Suggested Next Actions`,
    `• Validate assumptions with the relevant department head and Finance Controller.`,
    `• Attach supporting engagement letters, financial schedules, or assessment data before board circulation.`,
  ].join('\n');
}

export const AiAssistantModule: React.FC<AiAssistantModuleProps> = ({ activeUser, entityScope }) => {
  const [liveConfigured, setLiveConfigured] = useState<boolean | null>(null);
  const [mode, setMode] = useState<'live' | 'simulated'>('simulated');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('Draft Proposal');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'm-welcome',
      role: 'assistant',
      mode: 'simulated',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content:
        'Welcome to Fayaz AI Assistant. Select a quick prompt template on the left or write your own brief to draft proposals, executive summaries, business plans, meeting minutes, or decision papers.',
    },
  ]);

  useEffect(() => {
    let active = true;
    fetch('/api/assistant/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const ok = Boolean(data?.configured);
        setLiveConfigured(ok);
        setMode(ok ? 'live' : 'simulated');
      })
      .catch(() => {
        if (!active) return;
        setLiveConfigured(false);
        setMode('simulated');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSend = async (promptOverride?: string, templateOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || loading) return;

    const activeTpl = templateOverride ?? selectedTemplate;
    const userMsg: AssistantMessage = {
      id: uid('msg'),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
      template: activeTpl,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setErrorMsg(null);
    setLoading(true);

    if (mode === 'simulated') {
      await new Promise((r) => setTimeout(r, 450));
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          mode: 'simulated',
          template: activeTpl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: buildSimulatedDraft(text, activeTpl, entityScope),
        },
      ]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          template: activeTpl,
          roleLabel: activeUser.roleLabel,
          entityContext:
            entityScope === 'ALL'
              ? 'Group Consolidated (FN-TZ Tanzania & FN-UAE Dubai)'
              : LEGAL_ENTITIES[entityScope].name,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Live assistant request failed.');
        setLoading(false);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: uid('msg'),
          role: 'assistant',
          mode: 'live',
          template: activeTpl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: String(data.text || ''),
        },
      ]);
    } catch {
      setErrorMsg('Could not reach the server assistant endpoint. You can switch to clearly labelled Simulated Preview mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Fayaz AI Assistant"
        description="Executive drafting & business analysis workspace. Transparently indicates Live AI API vs. Simulated Prototype Mode."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 bg-[#ECEFF4] rounded-lg">
              <button
                type="button"
                onClick={() => setMode('simulated')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  mode === 'simulated' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
                }`}
              >
                Simulated Preview
              </button>
              <button
                type="button"
                disabled={!liveConfigured}
                onClick={() => setMode('live')}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  mode === 'live'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : liveConfigured
                    ? 'text-[#475569] cursor-pointer'
                    : 'text-[#94A3B8] cursor-not-allowed'
                }`}
                title={liveConfigured ? 'Use live server-side Gemini API' : 'Live AI API not configured'}
              >
                Live API {liveConfigured === false ? '(Unavailable)' : ''}
              </button>
            </div>
            <SecondaryButton
              onClick={() =>
                setMessages([
                  {
                    id: 'm-reset',
                    role: 'assistant',
                    mode,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    content: 'Conversation cleared. Ready for your next executive draft or analysis.',
                  },
                ])
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </SecondaryButton>
          </div>
        }
      />

      {/* Transparent Mode Notice */}
      <div
        className={`px-4 py-3 rounded-lg border text-xs ${
          mode === 'live'
            ? 'bg-[#EEF6F0] border-[#C6E4CE] text-[#14532D]'
            : 'bg-[#FCF6E8] border-[#E8D5A8] text-[#78350F]'
        }`}
      >
        {mode === 'live' ? (
          <span>
            <strong>Live AI Mode Active:</strong> Responses are generated server-side via the configured AI endpoint. Avoid submitting confidential personal data.
          </span>
        ) : (
          <span>
            <strong>Simulated Assistant Mode (Prototype):</strong>{' '}
            {liveConfigured
              ? 'You selected Simulated Preview — responses below are structured local templates, not live AI output.'
              : 'No live AI API key is detected in this environment — responses below are clearly labelled simulated prototype drafts, not real AI output.'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Templates sidebar */}
        <Panel title="Quick Executive Templates" subtitle="Click to run immediately" className="lg:col-span-4" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setSelectedTemplate(tpl.id);
                  handleSend(tpl.prompt, tpl.id);
                }}
                className="w-full text-left px-4 py-3 hover:bg-[#F8F9FB] transition-colors flex items-start gap-2.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F172A]">{tpl.id}</div>
                  <div className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5">{tpl.prompt}</div>
                </div>
              </button>
            ))}
          </div>
        </Panel>

        {/* Conversation pane */}
        <Panel
          title="Assistant Workspace"
          subtitle={`Context: ${entityScope === 'ALL' ? 'Group (TZ + UAE)' : LEGAL_ENTITIES[entityScope].name} · Role: ${activeUser.roleLabel}`}
          className="lg:col-span-8 flex flex-col"
          noPadding
        >
          <div className="p-5 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto bg-[#FAFBFD]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 border text-sm ${
                    m.role === 'user'
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                      : 'bg-white text-[#0F172A] border-[#E2E6EC]'
                  }`}
                >
                  <div className={`flex items-center justify-between gap-4 text-[11px] mb-1.5 ${m.role === 'user' ? 'text-white/70' : 'text-[#64748B]'}`}>
                    <span>
                      {m.role === 'user'
                        ? activeUser.name
                        : m.mode === 'live'
                        ? 'Fayaz AI Assistant · Live API'
                        : 'Fayaz AI Assistant · Simulated'}
                      {m.template ? ` · ${m.template}` : ''}
                    </span>
                    <span className="font-num">{m.timestamp}</span>
                  </div>
                  <div className="whitespace-pre-wrap text-[13px] leading-relaxed">{m.content}</div>
                  {m.role === 'assistant' && (
                    <div className="mt-2 pt-2 border-t border-[#EEF1F5] flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopy(m.id, m.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {copiedId === m.id ? <Check className="w-3 h-3 text-[#15803D]" /> : <Copy className="w-3 h-3" />}
                        {copiedId === m.id ? 'Copied' : 'Copy text'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#64748B] px-2">Preparing response…</div>
            )}
            {errorMsg && (
              <div className="p-3 rounded-lg bg-[#FEECEC] border border-[#F8C6C6] text-xs text-[#991B1B]">
                {errorMsg}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-[#E2E6EC] bg-white flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Fayaz AI Assistant to draft a proposal, report, summary or decision brief..."
              className="flex-1 px-3.5 py-2.5 text-sm border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)]"
            />
            <PrimaryButton type="submit" disabled={loading || !input.trim()}>
              <Send className="w-3.5 h-3.5" />
              Send
            </PrimaryButton>
          </form>
        </Panel>
      </div>
    </div>
  );
};
