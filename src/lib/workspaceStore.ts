import { INITIAL_WORKSPACE_STATE } from '../data/sampleData';
import type { WorkspaceState } from '../types';

const STORAGE_KEY = 'fayaz_nexus_workspace_v1';

/**
 * Prototype persistence adapter.
 * Structured as a repository interface so Firebase Firestore or Supabase
 * can replace these localStorage operations without altering UI components.
 */
export function loadWorkspaceState(): WorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      ...INITIAL_WORKSPACE_STATE,
      ...parsed,
    };
  } catch {
    return INITIAL_WORKSPACE_STATE;
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function resetWorkspaceState(): WorkspaceState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return INITIAL_WORKSPACE_STATE;
}
