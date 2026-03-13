export interface DashboardResponse {
  town_name: string;
  overseer: string;
  stats: DashboardStats;
  infrastructure: InfraStatus;
  rigs: RigSummary[];
  recent_beads: BeadSummary[];
  recent_events: EventSummary[];
}

export interface DashboardStats {
  rigs: number;
  agents_running: number;
  agents_total: number;
  polecats: number;
  active_hooks: number;
  beads_total: number;
  beads_in_progress: number;
  beads_open: number;
  unread_mail: number;
  convoys_total: number;
  convoys_active: number;
}

export interface InfraStatus {
  daemon_running: boolean;
  dolt_running: boolean;
  dolt_port: number | null;
  tmux_running: boolean;
  tmux_sessions: number;
  workspace: string | null;
}

export interface RigSummary {
  name: string;
  polecats: number;
  crews: number;
  has_witness: boolean;
  has_refinery: boolean;
  hooks_active: number;
  hooks_total: number;
  mq_health: string | null;
}

export interface BeadSummary {
  id: string;
  title: string;
  status: string;
  priority: number;
  rig: string;
  assignee: string | null;
  issue_type: string;
}

export interface EventSummary {
  timestamp: string | null;
  event_type: string | null;
  actor: string | null;
  detail: string | null;
  rig: string | null;
}

export interface AgentsResponse {
  agents: AgentInfo[];
  total: number;
  running: number;
  with_work: number;
}

export interface AgentInfo {
  name: string;
  address: string;
  role: string | null;
  state: string | null;
  running: boolean;
  has_work: boolean;
  work_title: string | null;
  hook_bead: string | null;
  unread_mail: number;
  runtime: string | null;
}

export interface ConvoysResponse {
  convoys: ConvoyInfo[];
  total: number;
  active: number;
}

export interface ConvoyInfo {
  id: string;
  title: string;
  status: string;
  created_at: string | null;
  completed: number;
  total: number;
  progress: number;
  workers: WorkerInfo[];
}

export interface WorkerInfo {
  name: string;
  blocked: boolean;
}

export interface BeadsResponse {
  beads: BeadSummary[];
  total: number;
  by_status: Record<string, number>;
}

export interface ReposResponse {
  repos: RepoSummary[];
  total: number;
  dirty: number;
}

export interface RepoSummary {
  name: string;
  path: string;
  branch: string;
  dirty: boolean;
  ahead: number;
  behind: number;
  last_commit: string;
}

export interface MailResponse {
  messages: MailSummary[];
  total: number;
  unread: number;
}

export interface MailSummary {
  id: string;
  from: string;
  subject: string;
  timestamp: string | null;
  read: boolean;
  priority: string | null;
}

export interface ActionResponse {
  success: boolean;
  message: string;
}

export interface CreateBeadRequest {
  rig: string;
  title: string;
  issue_type?: string;
  priority?: number;
}

export interface SpawnRequest {
  rig: string;
  bead_id: string;
}
