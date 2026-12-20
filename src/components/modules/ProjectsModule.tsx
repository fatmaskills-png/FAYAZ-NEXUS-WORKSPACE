import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Plus, CheckSquare, Square } from 'lucide-react';
import { formatMoney, matchesEntity, uid } from '../../lib/format';
import type { EntityId, EntityScope, ProjectItem, WorkspaceState } from '../../types';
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

interface ProjectsModuleProps {
  state: WorkspaceState;
  entityScope: EntityScope;
  useLocalCurrency: boolean;
  onAddProject: (p: ProjectItem) => void;
  onToggleTask: (taskId: string) => void;
}

export const ProjectsModule: React.FC<ProjectsModuleProps> = ({
  state,
  entityScope,
  useLocalCurrency,
  onAddProject,
  onToggleTask,
}) => {
  const [tab, setTab] = useState('portfolio');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [manager, setManager] = useState('Omar Al-Suwaidi');
  const [entityId, setEntityId] = useState<EntityId>(entityScope === 'ALL' ? 'UAE' : entityScope);
  const [budget, setBudget] = useState('85000');
  const [deadline, setDeadline] = useState('2027-06-30');

  const projects = useMemo(
    () => state.projects.filter((p) => matchesEntity(p.entityId, entityScope)),
    [state.projects, entityScope]
  );
  const tasks = useMemo(
    () => state.tasks.filter((t) => matchesEntity(t.entityId, entityScope)),
    [state.tasks, entityScope]
  );

  const totalBudget = projects.reduce((s, p) => s + p.budgetUsd, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spentUsd, 0);
  const risks = projects.flatMap((p) => p.risks.map((r) => ({ ...r, projectName: p.name, entityId: p.entityId })));

  const budgetData = projects.map((p) => ({
    name: p.code,
    Budget: p.budgetUsd,
    Spent: p.spentUsd,
  }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddProject({
      id: uid('prj'),
      code: `PRJ-${entityId}-${Math.floor(10 + Math.random() * 89)}`,
      name: name.trim(),
      entityId,
      clientOrUnit: client.trim() || 'Internal Strategic Initiative',
      manager,
      budgetUsd: Math.max(1000, Number(budget) || 0),
      spentUsd: 0,
      startDate: new Date().toISOString().slice(0, 10),
      deadline,
      progressPct: 0,
      status: 'On Track',
      tasksDone: 0,
      tasksTotal: 1,
      milestones: [{ id: uid('m'), title: 'Project Charter Approved', due: deadline, done: false }],
      risks: [],
    });
    setName('');
    setClient('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Project Management"
        description="Portfolio execution, milestones, tasks, budget utilisation and risk registers."
        actions={
          <PrimaryButton onClick={() => setCreateOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Create Project
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Active Projects" value={String(projects.length)} meta={`${projects.filter((p) => p.status === 'On Track').length} on track`} />
        <MetricCard label="Total Project Budget" value={formatMoney(totalBudget, entityScope, useLocalCurrency, true)} meta="Approved delivery budget" />
        <MetricCard label="Spend Utilisation" value={`${totalBudget ? Math.round((totalSpent / totalBudget) * 100) : 0}%`} meta={`${formatMoney(totalSpent, entityScope, useLocalCurrency, true)} incurred`} accent />
        <MetricCard label="Open Risks" value={String(risks.length)} meta={`${risks.filter((r) => r.severity === 'High').length} high severity`} />
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'portfolio', label: 'Portfolio & Budgets', count: projects.length },
          { id: 'tasks', label: 'Task Assignments', count: tasks.length },
          { id: 'risks', label: 'Risk Register', count: risks.length },
        ]}
      />

      {tab === 'portfolio' && (
        <div className="space-y-5">
          <Panel title="Budget vs. Actual Expenditure" subtitle="Comparison across active projects (USD equivalent)">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val: unknown) => [formatMoney(Number(val), 'ALL'), '']} contentStyle={{ borderRadius: 8, border: '1px solid #E2E6EC', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Budget" fill="#0B1F3A" radius={[4, 4, 0, 0]} barSize={28} />
                  <Bar dataKey="Spent" fill="#B68D40" radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                    <th className="py-3 px-5">Project</th>
                    <th className="py-3 px-4">Manager & Entity</th>
                    <th className="py-3 px-4 text-right">Budget</th>
                    <th className="py-3 px-4 text-right">Spent</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4 w-36">Progress</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8F9FB]">
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-[#0F172A]">{p.name}</div>
                        <div className="text-xs text-[#64748B]"><span className="font-num">{p.code}</span> · {p.clientOrUnit}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{p.manager} · {p.entityId}</td>
                      <td className="py-3.5 px-4 text-right font-num text-xs text-[#0F172A]">{formatMoney(p.budgetUsd, p.entityId, useLocalCurrency)}</td>
                      <td className="py-3.5 px-4 text-right font-num text-xs text-[#475569]">{formatMoney(p.spentUsd, p.entityId, useLocalCurrency)}</td>
                      <td className="py-3.5 px-4 font-num text-xs text-[#475569]">{p.deadline}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={p.progressPct} tone={p.status === 'At Risk' ? 'danger' : 'primary'} />
                          <span className="font-num text-xs text-[#475569]">{p.progressPct}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5"><StatusText status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'tasks' && (
        <Panel title="Task Assignments" subtitle="Click checkbox to toggle completion" noPadding>
          <div className="divide-y divide-[#EEF1F5]">
            {tasks.map((t) => {
              const done = t.status === 'Done';
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onToggleTask(t.id)}
                  className="w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8F9FB] cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className={`text-sm font-medium ${done ? 'line-through text-[#64748B]' : 'text-[#0F172A]'}`}>{t.title}</div>
                      <div className="text-xs text-[#64748B] mt-0.5">{t.projectName} · {t.assignee} · {t.entityId}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-xs">
                    <span className="font-num text-[#64748B]">Due {t.dueDate}</span>
                    <StatusText status={t.priority} />
                    <StatusText status={t.status} />
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>
      )}

      {tab === 'risks' && (
        <Panel title="Project Risk Register" subtitle="Tracked delivery, data and resource risks with mitigations" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-left text-xs font-medium text-[#64748B] bg-[#FAFBFD]">
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-4">Risk Description</th>
                  <th className="py-3 px-4">Mitigation Plan</th>
                  <th className="py-3 px-5">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {risks.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8F9FB]">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A]">{r.projectName}</td>
                    <td className="py-3.5 px-4 text-xs text-[#0F172A]">{r.description}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{r.mitigation}</td>
                    <td className="py-3.5 px-5"><StatusText status={r.severity} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create project">
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Project name">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Client or internal unit">
            <input type="text" value={client} onChange={(e) => setClient(e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Entity">
              <select value={entityId} onChange={(e) => setEntityId(e.target.value as EntityId)} className={inputClass}>
                <option value="TZ">FN-TZ</option>
                <option value="UAE">FN-UAE</option>
              </select>
            </Field>
            <Field label="Budget (USD)">
              <input type="number" min="1000" value={budget} onChange={(e) => setBudget(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Deadline">
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label="Project manager">
            <input type="text" value={manager} onChange={(e) => setManager(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setCreateOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit">Create Project</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
