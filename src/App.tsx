import { useEffect, useState } from 'react';
import { WorkspaceSelector } from './components/WorkspaceSelector';
import { WorkspaceShell } from './components/layout/WorkspaceShell';
import { AcademyWorkspace } from './components/workspaces/AcademyWorkspace';
import { AcceleratorWorkspace } from './components/workspaces/AcceleratorWorkspace';
import { ConsultancyWorkspace } from './components/workspaces/ConsultancyWorkspace';
import { CorporateHqWorkspace } from './components/workspaces/CorporateHqWorkspace';
import { DEMO_USERS } from './data/brandConfig';
import { WORKSPACE_DEFINITIONS } from './data/workspaceConfig';
import { uid } from './lib/format';
import { loadWorkspaceState, resetWorkspaceState, saveWorkspaceState } from './lib/workspaceStore';
import type { DemoUser, EntityId, EntityScope, WorkspaceId, WorkspaceState } from './types';

function defaultSectionFor(ws: WorkspaceId): string {
  return WORKSPACE_DEFINITIONS[ws].navSections[0]?.items[0]?.id || 'overview';
}

export default function App() {
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspaceState());
  const [activeUser, setActiveUser] = useState<DemoUser>(DEMO_USERS[0]);
  // null shows the Main Workspace Selector screen first
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId | null>(null);
  const [sectionByWorkspace, setSectionByWorkspace] = useState<Record<WorkspaceId, string>>({
    consultancy: defaultSectionFor('consultancy'),
    accelerator: defaultSectionFor('accelerator'),
    academy: defaultSectionFor('academy'),
    corporate_hq: defaultSectionFor('corporate_hq'),
  });
  const [entityScope, setEntityScope] = useState<EntityScope>(DEMO_USERS[0].defaultEntity);
  const [useLocalCurrency, setUseLocalCurrency] = useState(false);

  // Sync brand theme attribute to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = state.brandTheme;
  }, [state.brandTheme]);

  // Persist workspace mutations locally (prototype adapter ready for Firebase/Supabase)
  useEffect(() => {
    saveWorkspaceState(state);
  }, [state]);

  const appendActivity = (
    prev: WorkspaceState,
    action: string,
    entityId: EntityId,
    moduleName: string
  ): WorkspaceState['activities'] => [
    {
      id: uid('act'),
      timestamp: 'Just now',
      actor: activeUser.name,
      action,
      entityId,
      module: moduleName,
    },
    ...prev.activities.slice(0, 19),
  ];

  const handleSelectUser = (user: DemoUser) => {
    setActiveUser(user);
    if (!user.allowedEntities.includes(entityScope)) {
      setEntityScope(user.defaultEntity);
    }
    if (activeWorkspace && !user.allowedWorkspaces.includes(activeWorkspace)) {
      setActiveWorkspace(null);
    }
  };

  const handleEnterWorkspace = (ws: WorkspaceId) => {
    if (!activeUser.allowedWorkspaces.includes(ws)) return;
    setActiveWorkspace(ws);
    if (activeUser.roleId === 'client' && ws === 'consultancy') {
      setSectionByWorkspace((prev) => ({ ...prev, consultancy: 'client_portal' }));
    }
  };

  const handleSelectSection = (sectionId: string) => {
    if (!activeWorkspace) return;
    setSectionByWorkspace((prev) => ({ ...prev, [activeWorkspace]: sectionId }));
  };

  const handleApprove = (id: string, status: 'Approved' | 'Rejected') => {
    setState((prev) => {
      const target = prev.approvals.find((a) => a.id === id);
      return {
        ...prev,
        approvals: prev.approvals.map((a) => (a.id === id ? { ...a, status } : a)),
        activities: target
          ? appendActivity(prev, `${status} request: ${target.title}`, target.entityId, 'Corporate HQ')
          : prev.activities,
      };
    });
  };

  const handleIssueCertificate = (participantId: string) => {
    setState((prev) => {
      const p = prev.participants.find((x) => x.id === participantId);
      const code = `FN-ACA-2026-${Math.floor(8850 + Math.random() * 999)}`;
      return {
        ...prev,
        participants: prev.participants.map((x) =>
          x.id === participantId ? { ...x, certificateStatus: 'Issued', certificateCode: code, progressPct: 100 } : x
        ),
        activities: p
          ? appendActivity(prev, `Issued Academy certificate ${code} to ${p.name}`, p.entityId, 'Academy')
          : prev.activities,
      };
    });
  };

  const handleMarkInvoicePaid = (id: string) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === id);
      if (!inv) return prev;
      return {
        ...prev,
        invoices: prev.invoices.map((i) => (i.id === id ? { ...i, status: 'Paid' } : i)),
        transactions: [
          {
            id: uid('tr'),
            date: new Date().toISOString().slice(0, 10),
            description: `Payment received — ${inv.clientName}`,
            category: 'Internal Settlement',
            type: 'Income',
            entityId: inv.entityId,
            amountUsd: inv.amountUsd,
            reference: inv.invoiceNo,
          },
          ...prev.transactions,
        ],
        activities: appendActivity(prev, `Marked invoice ${inv.invoiceNo} as Paid`, inv.entityId, 'Corporate HQ'),
      };
    });
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: t.status === 'Done' ? 'In Progress' : 'Done' } : t
      ),
    }));
  };

  // Show the dedicated Main Workspace Selector Screen first
  if (!activeWorkspace) {
    return (
      <WorkspaceSelector
        activeUser={activeUser}
        onSelectUser={handleSelectUser}
        entityScope={entityScope}
        onEntityScopeChange={setEntityScope}
        state={state}
        onEnterWorkspace={handleEnterWorkspace}
      />
    );
  }

  const currentSection = sectionByWorkspace[activeWorkspace];

  const renderWorkspaceContent = () => {
    switch (activeWorkspace) {
      case 'consultancy':
        return (
          <ConsultancyWorkspace
            section={currentSection}
            onSelectSection={handleSelectSection}
            state={state}
            activeUser={activeUser}
            entityScope={entityScope}
            useLocalCurrency={useLocalCurrency}
            onAddEngagement={(eng) =>
              setState((prev) => ({
                ...prev,
                engagements: [eng, ...prev.engagements],
                activities: appendActivity(prev, `Created mandate ${eng.code}: ${eng.title}`, eng.entityId, 'Consultancy'),
              }))
            }
            onUpdateEngagement={(eng) =>
              setState((prev) => ({
                ...prev,
                engagements: prev.engagements.map((x) => (x.id === eng.id ? eng : x)),
                activities: appendActivity(prev, `Updated mandate ${eng.code} (${eng.stage})`, eng.entityId, 'Consultancy'),
              }))
            }
            onAddProposal={(p) =>
              setState((prev) => ({
                ...prev,
                proposals: [p, ...prev.proposals],
                activities: appendActivity(prev, `Drafted proposal ${p.code}`, p.entityId, 'Consultancy'),
              }))
            }
            onAddAssessment={(a) =>
              setState((prev) => ({
                ...prev,
                assessments: [a, ...prev.assessments],
                activities: appendActivity(prev, `Saved ${a.type} for ${a.clientName}`, a.entityId, 'Consultancy'),
              }))
            }
            onAddLead={(lead) =>
              setState((prev) => ({
                ...prev,
                leads: [lead, ...prev.leads],
                activities: appendActivity(prev, `Added opportunity: ${lead.company}`, lead.entityId, 'Consultancy'),
              }))
            }
            onUpdateLeadStage={(id, stage) =>
              setState((prev) => ({
                ...prev,
                leads: prev.leads.map((l) => (l.id === id ? { ...l, stage } : l)),
              }))
            }
            onAddProject={(proj) =>
              setState((prev) => ({
                ...prev,
                projects: [proj, ...prev.projects],
                activities: appendActivity(prev, `Created delivery project ${proj.code}`, proj.entityId, 'Consultancy'),
              }))
            }
            onToggleTask={handleToggleTask}
            onAddClientRequest={(req) =>
              setState((prev) => ({
                ...prev,
                clientRequests: [req, ...prev.clientRequests],
                activities: appendActivity(prev, `Client request: ${req.subject}`, req.entityId, 'Consultancy'),
              }))
            }
            onAddClientMessage={(msg) =>
              setState((prev) => ({
                ...prev,
                clientMessages: [...prev.clientMessages, msg],
              }))
            }
            onAddClientFeedback={(fb) =>
              setState((prev) => ({
                ...prev,
                clientFeedback: [fb, ...prev.clientFeedback],
              }))
            }
          />
        );
      case 'accelerator':
        return (
          <AcceleratorWorkspace
            section={currentSection}
            state={state}
            activeUser={activeUser}
            entityScope={entityScope}
            useLocalCurrency={useLocalCurrency}
            onAddProgramme={(prog) =>
              setState((prev) => ({
                ...prev,
                programmes: [prog, ...prev.programmes],
                activities: appendActivity(prev, `Launched programme: ${prog.name}`, prog.entityId, 'Accelerator'),
              }))
            }
            onUpdateApplicationStatus={(id, status) =>
              setState((prev) => ({
                ...prev,
                applications: prev.applications.map((a) => (a.id === id ? { ...a, status } : a)),
              }))
            }
          />
        );
      case 'academy':
        return (
          <AcademyWorkspace
            section={currentSection}
            state={state}
            activeUser={activeUser}
            entityScope={entityScope}
            useLocalCurrency={useLocalCurrency}
            onAddCourse={(course) =>
              setState((prev) => ({
                ...prev,
                courses: [course, ...prev.courses],
                activities: appendActivity(prev, `Created course: ${course.title}`, course.entityId, 'Academy'),
              }))
            }
            onIssueCertificate={handleIssueCertificate}
            onRegisterParticipant={(participant) =>
              setState((prev) => ({
                ...prev,
                participants: [participant, ...prev.participants],
                activities: appendActivity(prev, `Registered learner: ${participant.name}`, participant.entityId, 'Academy'),
              }))
            }
          />
        );
      case 'corporate_hq':
        return (
          <CorporateHqWorkspace
            section={currentSection}
            onSelectSection={handleSelectSection}
            state={state}
            activeUser={activeUser}
            entityScope={entityScope}
            useLocalCurrency={useLocalCurrency}
            onApprove={handleApprove}
            onAddDecision={(dec) =>
              setState((prev) => ({
                ...prev,
                decisions: [dec, ...prev.decisions],
                activities: appendActivity(
                  prev,
                  `Recorded decision: ${dec.title}`,
                  dec.entityScope === 'ALL' ? 'UAE' : dec.entityScope,
                  'Corporate HQ'
                ),
              }))
            }
            onMarkAllRead={() =>
              setState((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, read: true })),
              }))
            }
            onAddInvoice={(inv) =>
              setState((prev) => ({
                ...prev,
                invoices: [inv, ...prev.invoices],
                activities: appendActivity(prev, `Issued invoice ${inv.invoiceNo}`, inv.entityId, 'Corporate HQ'),
              }))
            }
            onMarkInvoicePaid={handleMarkInvoicePaid}
            onAddTransaction={(tx) =>
              setState((prev) => ({
                ...prev,
                transactions: [tx, ...prev.transactions],
                activities: appendActivity(prev, `Logged ${tx.type.toLowerCase()}: ${tx.description}`, tx.entityId, 'Corporate HQ'),
              }))
            }
            onUpdateLeaveStatus={(id, status) =>
              setState((prev) => ({
                ...prev,
                leaveRequests: prev.leaveRequests.map((l) => (l.id === id ? { ...l, status } : l)),
              }))
            }
            onAddPartner={(partner) =>
              setState((prev) => ({
                ...prev,
                partners: [partner, ...prev.partners],
                activities: appendActivity(prev, `Registered partner: ${partner.name}`, partner.entityId, 'Corporate HQ'),
              }))
            }
            onAddProject={(proj) =>
              setState((prev) => ({
                ...prev,
                projects: [proj, ...prev.projects],
                activities: appendActivity(prev, `Created internal project ${proj.code}`, proj.entityId, 'Corporate HQ'),
              }))
            }
            onToggleTask={handleToggleTask}
            onChangeTheme={(brandTheme) => setState((prev) => ({ ...prev, brandTheme }))}
            onResetSampleData={() => setState(resetWorkspaceState())}
          />
        );
    }
  };

  return (
    <WorkspaceShell
      workspaceId={activeWorkspace}
      activeSection={currentSection}
      onSelectSection={handleSelectSection}
      onSwitchWorkspace={handleEnterWorkspace}
      onOpenLauncher={() => setActiveWorkspace(null)}
      activeUser={activeUser}
      onSelectUser={handleSelectUser}
      entityScope={entityScope}
      onEntityScopeChange={setEntityScope}
      useLocalCurrency={useLocalCurrency}
      onToggleCurrency={() => setUseLocalCurrency((v) => !v)}
      state={state}
      onMarkAllRead={() =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        }))
      }
      onMarkNotificationRead={(id) =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }))
      }
    >
      {renderWorkspaceContent()}
    </WorkspaceShell>
  );
}
