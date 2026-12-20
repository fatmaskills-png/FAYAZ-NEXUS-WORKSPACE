export type EntityId = 'TZ' | 'UAE';
export type EntityScope = EntityId | 'ALL';

export type WorkspaceId = 'consultancy' | 'accelerator' | 'academy' | 'corporate_hq';

export type BrandThemeId = 'navy-gold' | 'slate-emerald' | 'charcoal-bronze' | 'indigo-amber';

export type UserRoleId =
  | 'ceo'
  | 'executive'
  | 'dept_head'
  | 'finance'
  | 'hr'
  | 'marketing'
  | 'pm'
  | 'consultant'
  | 'trainer'
  | 'employee'
  | 'client'
  | 'partner';

export type ModuleKey =
  | 'ceo_office'
  | 'consultancy'
  | 'accelerator'
  | 'academy'
  | 'crm'
  | 'projects'
  | 'corporate'
  | 'partners'
  | 'ai_assistant'
  | 'client_portal'
  | 'reports'
  | 'settings';

export type ConsultancyStage = 'DIAGNOSE' | 'DESIGN' | 'DELIVER' | 'MEASURE' | 'IMPROVE';

export type PracticeArea =
  | 'Business Transformation'
  | 'Management Consultancy'
  | 'Business Development'
  | 'Financial & Performance'
  | 'Marketing, Sales & Growth'
  | 'Digital Transformation & AI'
  | 'Law & Business Services'
  | 'Project Management'
  | 'Feasibility Studies'
  | 'Business & Strategic Plans'
  | 'Market Entry & Investment'
  | 'Organisational Assessments';

export interface LegalEntity {
  id: EntityId;
  code: string;
  name: string;
  country: string;
  city: string;
  currency: 'TZS' | 'AED';
  reportingCurrency: 'USD';
  usdRate: number; // 1 USD = usdRate local currency
  taxIdLabel: string;
  taxId: string;
  address: string;
  hubImage: string;
  managingDirector: string;
}

export interface DemoUser {
  id: string;
  name: string;
  title: string;
  email: string;
  roleId: UserRoleId;
  roleLabel: string;
  department: string;
  allowedEntities: EntityScope[];
  defaultEntity: EntityScope;
  allowedWorkspaces: WorkspaceId[];
  defaultWorkspace: WorkspaceId;
  allowedModules: ModuleKey[];
  avatarUrl?: string;
  initials: string;
  clientOrgId?: string;
  partnerId?: string;
}

export interface ClientOrg {
  id: string;
  name: string;
  sector: string;
  country: 'Tanzania' | 'UAE' | 'Regional';
  entityId: EntityId;
  tier: 'Enterprise' | 'Mid-Market' | 'SME' | 'Public Sector' | 'Startup';
  primaryContact: string;
  contactEmail: string;
  retainerValueUsd: number;
  status: 'Active' | 'Onboarding' | 'Completed' | 'Dormant';
  satisfactionScore: number; // 1-5
  since: string;
}

export interface ConsultancyDeliverable {
  id: string;
  title: string;
  stage: ConsultancyStage;
  dueDate: string;
  owner: string;
  status: 'Pending' | 'In Review' | 'Approved' | 'Submitted';
}

export interface ConsultancyEngagement {
  id: string;
  code: string;
  title: string;
  clientId: string;
  clientName: string;
  entityId: EntityId;
  practiceArea: PracticeArea;
  stage: ConsultancyStage;
  leadConsultant: string;
  team: string[];
  valueUsd: number;
  startDate: string;
  targetEndDate: string;
  progressPct: number;
  health: 'On Track' | 'Watch' | 'At Risk';
  kpiSummary: string;
  deliverables: ConsultancyDeliverable[];
  diagnosisScore: number; // 0-100 readiness index from assessment
  notes: string[];
}

export interface AssessmentRecord {
  id: string;
  clientName: string;
  entityId: EntityId;
  type: 'Business Diagnosis' | 'Organisational Assessment' | 'Digital & AI Readiness' | 'Financial Health Check';
  date: string;
  assessor: string;
  strategyScore: number;
  operationsScore: number;
  financeScore: number;
  peopleScore: number;
  digitalScore: number;
  recommendation: string;
  status: 'Completed' | 'In Progress' | 'Draft';
}

export interface ProposalRecord {
  id: string;
  code: string;
  title: string;
  clientName: string;
  entityId: EntityId;
  practiceArea: PracticeArea;
  valueUsd: number;
  validUntil: string;
  status: 'Draft' | 'Sent' | 'Under Review' | 'Accepted' | 'Declined';
  owner: string;
  submittedDate: string;
}

export interface KnowledgeAsset {
  id: string;
  title: string;
  category: 'Framework' | 'Playbook' | 'Template' | 'Case Study' | 'Policy Guide';
  practiceArea: string;
  format: string;
  updatedAt: string;
  author: string;
  summary: string;
}

export interface AcceleratorProgramme {
  id: string;
  name: string;
  hub: 'Innovation Hub' | 'SME Bootcamp Hub' | 'Startup Growth Hub' | 'Business Incubation';
  entityId: EntityId;
  cohort: string;
  startDate: string;
  endDate: string;
  participantsCount: number;
  mentorsCount: number;
  fundingRaisedUsd: number;
  jobsCreated: number;
  avgRevenueGrowthPct: number;
  status: 'Active' | 'Recruiting' | 'Graduated' | 'Planned';
  leadManager: string;
}

export interface AcceleratorApplication {
  id: string;
  ventureName: string;
  founder: string;
  hub: AcceleratorProgramme['hub'];
  entityId: EntityId;
  sector: string;
  stage: 'Idea' | 'MVP' | 'Revenue' | 'Scaling';
  submittedDate: string;
  status: 'New' | 'Shortlisted' | 'Interview' | 'Accepted' | 'Waitlisted';
  mentorAssigned?: string;
  progressPct: number;
}

export interface AcademyCourse {
  id: string;
  code: string;
  title: string;
  track: 'Corporate Training' | 'Leadership & Management' | 'AI & Digital Skills' | 'Online Learning';
  entityId: EntityId;
  trainer: string;
  deliveryMode: 'In-Person' | 'Live Online' | 'Hybrid' | 'Self-Paced';
  durationHours: number;
  enrolled: number;
  completionRatePct: number;
  avgAssessmentScore: number;
  certificatesIssued: number;
  nextSession: string;
  status: 'Active' | 'Upcoming' | 'Completed';
}

export interface AcademyParticipant {
  id: string;
  name: string;
  organisation: string;
  courseTitle: string;
  entityId: EntityId;
  progressPct: number;
  assessmentScore: number;
  certificateStatus: 'Issued' | 'Pending' | 'In Progress';
  certificateCode?: string;
}

export interface CrmLead {
  id: string;
  company: string;
  contactName: string;
  email: string;
  source: 'Referral' | 'Website' | 'Event' | 'Partner' | 'Campaign' | 'Direct';
  entityId: EntityId;
  interest: string;
  estimatedValueUsd: number;
  stage: 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won';
  owner: string;
  nextFollowUp: string;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  channel: 'LinkedIn' | 'Executive Event' | 'Email' | 'Partner Webinar' | 'Search';
  entityId: EntityId;
  budgetUsd: number;
  leadsGenerated: number;
  conversions: number;
  status: 'Active' | 'Planned' | 'Completed';
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  entityId: EntityId;
  clientOrUnit: string;
  manager: string;
  budgetUsd: number;
  spentUsd: number;
  startDate: string;
  deadline: string;
  progressPct: number;
  status: 'On Track' | 'At Risk' | 'Delayed' | 'Completed';
  tasksDone: number;
  tasksTotal: number;
  milestones: { id: string; title: string; due: string; done: boolean }[];
  risks: { id: string; description: string; severity: 'Low' | 'Medium' | 'High'; mitigation: string }[];
}

export interface ProjectTask {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  assignee: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Done';
  entityId: EntityId;
}

export interface EmployeeRecord {
  id: string;
  name: string;
  title: string;
  department: string;
  entityId: EntityId;
  email: string;
  status: 'Active' | 'On Leave' | 'Onboarding';
  attendancePct: number;
  performanceRating: number;
  joinedDate: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  department: string;
  entityId: EntityId;
  type: 'Annual' | 'Sick' | 'Study' | 'Compassionate';
  startDate: string;
  endDate: string;
  days: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface FinancialTransaction {
  id: string;
  date: string;
  description: string;
  category: string;
  type: 'Income' | 'Expenditure';
  entityId: EntityId;
  amountUsd: number;
  reference: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNo: string;
  clientName: string;
  clientId?: string;
  entityId: EntityId;
  description: string;
  issueDate: string;
  dueDate: string;
  amountUsd: number;
  status: 'Paid' | 'Sent' | 'Overdue' | 'Draft';
}

export interface ComplianceItem {
  id: string;
  title: string;
  category: 'Policy' | 'Regulatory' | 'Procurement' | 'Tax & Audit' | 'Data Privacy';
  entityId: EntityId;
  owner: string;
  reviewDue: string;
  status: 'Compliant' | 'Due Soon' | 'Action Required';
}

export interface PartnerRecord {
  id: string;
  name: string;
  type: 'Strategic Partner' | 'External Consultant' | 'Supplier';
  entityId: EntityId;
  focus: string;
  agreementExpiry: string;
  referralsCount: number;
  jointProjects: number;
  revenueGeneratedUsd: number;
  rating: number;
  status: 'Active' | 'Under Review' | 'Onboarding';
}

export interface ExecutiveObjective {
  id: string;
  title: string;
  pillar: 'Growth' | 'Consultancy' | 'Accelerator' | 'Academy' | 'Operations';
  entityScope: EntityScope;
  owner: string;
  targetLabel: string;
  progressPct: number;
  quarter: string;
  status: 'On Track' | 'Watch' | 'Achieved';
}

export interface DecisionRecord {
  id: string;
  date: string;
  title: string;
  entityScope: EntityScope;
  category: 'Strategic' | 'Financial' | 'Governance' | 'Commercial' | 'Talent';
  owner: string;
  summary: string;
  impact: 'High' | 'Medium' | 'Low';
  status: 'Ratified' | 'In Execution' | 'Under Review';
}

export interface ApprovalItem {
  id: string;
  title: string;
  category: 'Engagement' | 'Procurement' | 'Leave' | 'Proposal' | 'Investment' | 'Policy';
  requestedBy: string;
  entityId: EntityId;
  amountUsd?: number;
  submittedDate: string;
  summary: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface MeetingItem {
  id: string;
  title: string;
  date: string;
  time: string;
  entityScope: EntityScope;
  location: string;
  attendees: string[];
  agenda: string;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entityId: EntityId;
  module: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  entityScope: EntityScope;
  category: 'Approval' | 'Finance' | 'Project' | 'Client' | 'Academy' | 'System';
  read: boolean;
}

export interface ClientServiceRequest {
  id: string;
  clientId: string;
  clientName: string;
  entityId: EntityId;
  subject: string;
  practiceArea: PracticeArea;
  priority: 'Standard' | 'Priority' | 'Urgent';
  details: string;
  submittedDate: string;
  status: 'Submitted' | 'In Review' | 'Assigned' | 'Completed';
}

export interface ClientMessage {
  id: string;
  clientId: string;
  senderName: string;
  senderRole: 'Client' | 'Consultant';
  body: string;
  timestamp: string;
}

export interface ClientFeedback {
  id: string;
  clientId: string;
  engagementTitle: string;
  rating: number;
  comment: string;
  submittedDate: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: 'live' | 'simulated';
  template?: string;
}

export interface WorkspaceState {
  brandTheme: BrandThemeId;
  brandName: string;
  productName: string;
  clients: ClientOrg[];
  engagements: ConsultancyEngagement[];
  assessments: AssessmentRecord[];
  proposals: ProposalRecord[];
  knowledgeAssets: KnowledgeAsset[];
  programmes: AcceleratorProgramme[];
  applications: AcceleratorApplication[];
  courses: AcademyCourse[];
  participants: AcademyParticipant[];
  leads: CrmLead[];
  campaigns: MarketingCampaign[];
  projects: ProjectItem[];
  tasks: ProjectTask[];
  employees: EmployeeRecord[];
  leaveRequests: LeaveRequest[];
  transactions: FinancialTransaction[];
  invoices: InvoiceRecord[];
  compliance: ComplianceItem[];
  partners: PartnerRecord[];
  objectives: ExecutiveObjective[];
  decisions: DecisionRecord[];
  approvals: ApprovalItem[];
  meetings: MeetingItem[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  clientRequests: ClientServiceRequest[];
  clientMessages: ClientMessage[];
  clientFeedback: ClientFeedback[];
}
