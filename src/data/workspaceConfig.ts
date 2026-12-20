import type { DemoUser, WorkspaceId } from '../types';
import { ASSETS, DEMO_USERS } from './brandConfig';

export interface WorkspaceDefinition {
  id: WorkspaceId;
  shortTitle: string;
  title: string;
  tagline: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  accentSoft: string;
  coverImage: string;
  dataBoundaryLabel: string;
  entryLabel: string;
  navSections: {
    label: string;
    items: { id: string; label: string }[];
  }[];
}

export const WORKSPACE_ORDER: WorkspaceId[] = [
  'consultancy',
  'accelerator',
  'academy',
  'corporate_hq',
];

export const WORKSPACE_DEFINITIONS: Record<WorkspaceId, WorkspaceDefinition> = {
  consultancy: {
    id: 'consultancy',
    shortTitle: 'Consultancy',
    title: 'Fayaz Nexus Consultancy',
    tagline: 'External Client Advisory OS',
    description:
      'Independent consulting practice managing client mandates, assessments, proposals, contracts, delivery teams, KPIs and D3MI transformation workflows.',
    primaryColor: '#0B1F3A',
    accentColor: '#B68D40',
    accentSoft: '#F8F2E6',
    coverImage: ASSETS.dubaiHub,
    dataBoundaryLabel: 'External client engagements & advisory billing only',
    entryLabel: 'Open Consultancy',
    navSections: [
      {
        label: 'Practice Overview',
        items: [
          { id: 'overview', label: 'Consultancy Overview' },
          { id: 'workflow', label: 'D3MI Methodology' },
          { id: 'clients', label: 'Client Portfolio' },
          { id: 'crm', label: 'CRM & Opportunities' },
        ],
      },
      {
        label: 'Advisory Lifecycle',
        items: [
          { id: 'assessments', label: 'Diagnosis & Assessments' },
          { id: 'proposals', label: 'Proposals & Contracts' },
          { id: 'projects', label: 'Project Delivery' },
          { id: 'allocation', label: 'Consultant Allocation' },
          { id: 'deliverables', label: 'Deliverables & Reports' },
          { id: 'kpis', label: 'KPIs & Impact' },
        ],
      },
      {
        label: 'Practice Lines',
        items: [
          { id: 'practices', label: 'All Practice Areas' },
          { id: 'knowledge', label: 'Knowledge Centre' },
        ],
      },
      {
        label: 'Client & Support',
        items: [
          { id: 'client_portal', label: 'Client Portal Preview' },
          { id: 'ai_assistant', label: 'Advisory AI Assistant' },
        ],
      },
    ],
  },
  accelerator: {
    id: 'accelerator',
    shortTitle: 'Accelerator',
    title: 'Fayaz Nexus Accelerator',
    tagline: 'Venture & SME Programme OS',
    description:
      'Dedicated programme environment for Innovation Hub, SME Bootcamp Hub and Startup Growth Hub — cohorts, applications, mentorship, sponsors and impact.',
    primaryColor: '#0E2B26',
    accentColor: '#1B7F66',
    accentSoft: '#E7F5F1',
    coverImage: ASSETS.darHub,
    dataBoundaryLabel: 'Ventures, cohorts, sponsors & accelerator impact only',
    entryLabel: 'Open Accelerator',
    navSections: [
      {
        label: 'Programme Hubs',
        items: [
          { id: 'overview', label: 'Accelerator Overview' },
          { id: 'innovation', label: 'Innovation Hub' },
          { id: 'sme', label: 'SME Bootcamp Hub' },
          { id: 'startup', label: 'Startup Growth Hub' },
        ],
      },
      {
        label: 'Cohort Operations',
        items: [
          { id: 'applications', label: 'Applications' },
          { id: 'participants', label: 'Participants' },
          { id: 'cohorts', label: 'Cohort Management' },
          { id: 'mentorship', label: 'Mentorship' },
          { id: 'schedules', label: 'Programme Schedules' },
        ],
      },
      {
        label: 'Growth & Impact',
        items: [
          { id: 'bd_tracking', label: 'Business Dev Tracking' },
          { id: 'funding', label: 'Funding & Sponsors' },
          { id: 'impact', label: 'Impact Measurement' },
          { id: 'ai_assistant', label: 'Programme AI Assistant' },
        ],
      },
    ],
  },
  academy: {
    id: 'academy',
    shortTitle: 'Academy',
    title: 'Fayaz Nexus Academy',
    tagline: 'Learning Management OS',
    description:
      'Independent education & corporate training environment with courses, trainers, student registration, learning materials, assessments, certificates and tuition.',
    primaryColor: '#1A2347',
    accentColor: '#B87D28',
    accentSoft: '#FBF3E4',
    coverImage: ASSETS.dubaiHub,
    dataBoundaryLabel: 'Students, courses, assessments & tuition payments only',
    entryLabel: 'Open Academy',
    navSections: [
      {
        label: 'Academy Overview',
        items: [
          { id: 'dashboard', label: 'Academy Dashboard' },
          { id: 'courses', label: 'Course Management' },
          { id: 'trainers', label: 'Trainers & Faculty' },
        ],
      },
      {
        label: 'Delivery & Programmes',
        items: [
          { id: 'corporate_training', label: 'Corporate Training' },
          { id: 'online_courses', label: 'Online Courses' },
          { id: 'materials', label: 'Learning Materials' },
          { id: 'registration', label: 'Student Registration' },
        ],
      },
      {
        label: 'Outcomes & Tuition',
        items: [
          { id: 'assignments', label: 'Assignments' },
          { id: 'assessments', label: 'Assessments' },
          { id: 'certificates', label: 'Certificates' },
          { id: 'progress', label: 'Learning Progress' },
          { id: 'payments', label: 'Tuition Payments' },
          { id: 'ai_assistant', label: 'Learning AI Assistant' },
        ],
      },
    ],
  },
  corporate_hq: {
    id: 'corporate_hq',
    shortTitle: 'Corporate HQ',
    title: 'Fayaz Nexus Corporate HQ',
    tagline: 'Internal Governance & Operations',
    description:
      'Internal headquarters managing Fayaz Nexus itself — CEO Office, strategic planning, HR, internal finance, approvals, administration, documents and compliance.',
    primaryColor: '#181D26',
    accentColor: '#9E6E42',
    accentSoft: '#F6EFE8',
    coverImage: ASSETS.darHub,
    dataBoundaryLabel: 'Internal company records only (separate from client mandates)',
    entryLabel: 'Open Corporate HQ',
    navSections: [
      {
        label: 'Executive Office',
        items: [
          { id: 'ceo_office', label: 'CEO Office' },
          { id: 'strategy', label: 'Strategic Planning' },
          { id: 'performance', label: 'Company Performance' },
          { id: 'approvals', label: 'Approvals Queue' },
          { id: 'decisions', label: 'Decision Register' },
        ],
      },
      {
        label: 'Internal Management',
        items: [
          { id: 'hr', label: 'HR & Staff Management' },
          { id: 'leave', label: 'Leave & Attendance' },
          { id: 'finance', label: 'Internal Finance' },
          { id: 'invoices', label: 'Internal Invoices' },
          { id: 'internal_projects', label: 'Internal Projects' },
        ],
      },
      {
        label: 'Administration',
        items: [
          { id: 'documents', label: 'Internal Documents' },
          { id: 'compliance', label: 'Policies & Compliance' },
          { id: 'partners', label: 'Strategic Partners' },
          { id: 'reports', label: 'Executive Reports' },
          { id: 'settings', label: 'Entities & Settings' },
          { id: 'ai_assistant', label: 'Executive AI Assistant' },
        ],
      },
    ],
  },
};

export const ROLE_WORKSPACE_ACCESS: Record<string, { allowed: WorkspaceId[]; defaultWs: WorkspaceId }> = {
  ceo: { allowed: ['consultancy', 'accelerator', 'academy', 'corporate_hq'], defaultWs: 'corporate_hq' },
  executive: { allowed: ['consultancy', 'accelerator', 'academy', 'corporate_hq'], defaultWs: 'corporate_hq' },
  dept_head: { allowed: ['consultancy', 'accelerator', 'academy'], defaultWs: 'consultancy' },
  finance: { allowed: ['corporate_hq', 'consultancy'], defaultWs: 'corporate_hq' },
  hr: { allowed: ['corporate_hq', 'academy'], defaultWs: 'corporate_hq' },
  marketing: { allowed: ['consultancy', 'accelerator', 'academy'], defaultWs: 'consultancy' },
  pm: { allowed: ['consultancy', 'corporate_hq'], defaultWs: 'consultancy' },
  consultant: { allowed: ['consultancy'], defaultWs: 'consultancy' },
  trainer: { allowed: ['academy', 'accelerator'], defaultWs: 'academy' },
  employee: { allowed: ['corporate_hq', 'academy'], defaultWs: 'corporate_hq' },
  client: { allowed: ['consultancy'], defaultWs: 'consultancy' },
  partner: { allowed: ['consultancy', 'accelerator'], defaultWs: 'consultancy' },
};

export function getDemoUsersWithWorkspaces(): DemoUser[] {
  return DEMO_USERS.map((u) => {
    const access = ROLE_WORKSPACE_ACCESS[u.roleId] || { allowed: ['corporate_hq'], defaultWs: 'corporate_hq' };
    return {
      ...u,
      allowedWorkspaces: access.allowed,
      defaultWorkspace: access.defaultWs,
    };
  });
}

export const ACCELERATOR_SCHEDULES = [
  { id: 'sch-1', cohort: 'SME Bootcamp Cohort 07', title: 'Unit Economics & Pricing Clinic', date: '2026-12-22', time: '09:30 – 12:30 EAT', facilitator: 'David Kimaro', entityId: 'TZ' as const, location: 'Oysterbay Hub, Dar es Salaam' },
  { id: 'sch-2', cohort: 'DIFC Startup Accelerator 04', title: 'Investor Data Room & Term Sheet Review', date: '2026-12-23', time: '14:00 – 16:30 GST', facilitator: 'Tariq Al-Mansoor', entityId: 'UAE' as const, location: 'Gate Avenue, DIFC Dubai' },
  { id: 'sch-3', cohort: 'Applied AI Innovation Lab', title: 'Enterprise Pilot Demo Rehearsal', date: '2027-01-08', time: '10:00 – 13:00 GST', facilitator: 'Dr. Leyla Hassan', entityId: 'UAE' as const, location: 'Hybrid · Zoom & Dubai Lab' },
  { id: 'sch-4', cohort: 'Coastal Women Incubator 03', title: 'Orientation & Baseline Diagnostic', date: '2027-01-20', time: '09:00 – 15:00 EAT', facilitator: 'Amina Mwangi', entityId: 'TZ' as const, location: 'Oysterbay Hub, Dar es Salaam' },
];

export const ACCELERATOR_FUNDING = [
  { id: 'fd-1', sponsor: 'East Africa Enterprise Fund', programme: 'SME Bootcamp Hub', entityId: 'TZ' as const, committedUsd: 250000, disbursedUsd: 185000, type: 'Grant', status: 'Active' },
  { id: 'fd-2', sponsor: 'Gulf Innovation Partners', programme: 'Startup Growth Hub', entityId: 'UAE' as const, committedUsd: 600000, disbursedUsd: 420000, type: 'Sponsorship', status: 'Active' },
  { id: 'fd-3', sponsor: 'Horizon Impact Foundation', programme: 'Business Incubation', entityId: 'TZ' as const, committedUsd: 140000, disbursedUsd: 90000, type: 'Grant', status: 'Active' },
  { id: 'fd-4', sponsor: 'DIFC FinTech Catalyst', programme: 'Innovation Hub', entityId: 'UAE' as const, committedUsd: 320000, disbursedUsd: 320000, type: 'Co-Funding', status: 'Completed' },
];

export const ACADEMY_MATERIALS = [
  { id: 'mat-1', title: 'Module 1: Executive AI Strategy Workbook', course: 'Executive AI Strategy & Productivity', format: 'PDF · 42 pp', updated: '2026-12-08', entityId: 'UAE' as const },
  { id: 'mat-2', title: 'Leadership Case Pack — East Africa Growth Firms', course: 'Strategic Leadership for Growth Executives', format: 'PDF + Slides', updated: '2026-11-29', entityId: 'TZ' as const },
  { id: 'mat-3', title: 'Board Financial Governance Checklist & Template', course: 'Financial Governance for Board Directors', format: 'Excel + Guide', updated: '2026-12-02', entityId: 'UAE' as const },
  { id: 'mat-4', title: 'SME 13-Week Cashflow Forecast Video & Sheet', course: 'SME Business Model & Cashflow Essentials', format: 'Video (28 min)', updated: '2026-12-10', entityId: 'TZ' as const },
];

export const ACADEMY_ASSIGNMENTS = [
  { id: 'asg-1', title: 'AI Use-Case Prioritisation Memo', course: 'Executive AI Strategy & Productivity', due: '2027-01-10', submissions: 74, total: 86, status: 'Open', entityId: 'UAE' as const },
  { id: 'asg-2', title: '90-Day Organisational Turnaround Charter', course: 'Strategic Leadership for Growth Executives', due: '2027-01-18', submissions: 58, total: 64, status: 'Open', entityId: 'TZ' as const },
  { id: 'asg-3', title: 'Board Risk Committee Simulation Brief', course: 'Financial Governance for Board Directors', due: '2026-12-20', submissions: 52, total: 52, status: 'Graded', entityId: 'UAE' as const },
  { id: 'asg-4', title: 'Unit Economics Worksheet', course: 'SME Business Model & Cashflow Essentials', due: '2027-01-05', submissions: 112, total: 148, status: 'Open', entityId: 'TZ' as const },
];

export const ACADEMY_PAYMENTS = [
  { id: 'pay-1', receipt: 'ACA-UAE-410', payer: 'Meridian Gulf Logistics (12 seats)', course: 'Executive AI Strategy & Productivity', entityId: 'UAE' as const, amountUsd: 18500, date: '2026-12-06', status: 'Paid' },
  { id: 'pay-2', receipt: 'ACA-TZ-218', payer: 'Rift Valley Commercial Bank (8 seats)', course: 'Strategic Leadership for Growth Executives', entityId: 'TZ' as const, amountUsd: 9600, date: '2026-12-09', status: 'Paid' },
  { id: 'pay-3', receipt: 'ACA-UAE-414', payer: 'Al Noor Healthcare Group (6 seats)', course: 'Financial Governance for Board Directors', entityId: 'UAE' as const, amountUsd: 11400, date: '2026-12-12', status: 'Pending' },
  { id: 'pay-4', receipt: 'ACA-TZ-224', payer: 'Open Cohort Retail Tuition (24 learners)', course: 'SME Business Model & Cashflow Essentials', entityId: 'TZ' as const, amountUsd: 4800, date: '2026-12-15', status: 'Paid' },
];

export const CORPORATE_INTERNAL_DOCUMENTS = [
  { id: 'idoc-1', title: 'Group Governance Charter & Entity Separation Policy', category: 'Governance', entityId: 'UAE' as const, updated: '2026-12-12', owner: 'Salim Fayaz', version: 'Approved' },
  { id: 'idoc-2', title: 'Employee Handbook — Tanzania Operations (FN-TZ)', category: 'HR Policy', entityId: 'TZ' as const, updated: '2026-11-04', owner: 'Reema Haddad', version: 'Approved' },
  { id: 'idoc-3', title: 'Employee Handbook — UAE DIFC Operations (FN-UAE)', category: 'HR Policy', entityId: 'UAE' as const, updated: '2026-11-04', owner: 'Reema Haddad', version: 'Approved' },
  { id: 'idoc-4', title: 'Internal Procurement & Approval Thresholds Matrix', category: 'Finance', entityId: 'TZ' as const, updated: '2026-10-19', owner: 'David Kimaro', version: 'Active' },
  { id: 'idoc-5', title: 'FY 2026/27 Group Strategic Operating Plan', category: 'Strategy', entityId: 'UAE' as const, updated: '2026-12-01', owner: 'Salim Fayaz', version: 'Confidential' },
];
