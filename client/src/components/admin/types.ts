export type AdminSection =
  | "overview"
  | "events"
  | "projects"
  | "applications"
  | "activity"
  | "settings";

export interface AdminSessionInfo {
  idPrefix: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  csrfToken: string;
  ttlMinutes: number;
  userAgent: string;
}

export interface AdminSessionResponse {
  authenticated: boolean;
  setupRequired: boolean;
  unavailable: boolean;
  passwordManagedByEnv?: boolean;
  persistentStorage?: boolean;
  message?: string;
  session?: AdminSessionInfo;
}

export interface AdminEvent {
  id: number;
  title: string;
  date: string;
  time: string | null;
  location: string | null;
  attendees: string | null;
  description: string | null;
  type: "Workshop" | "Competition" | "Seminar" | "Meetup";
  status: "upcoming" | "archive";
  featured: boolean;
  image?: string | null;
}

export interface AdminProject {
  id: number;
  title: string;
  description: string | null;
  tech: string[];
  stars: number;
  forks: number;
  featured: boolean;
  category: "Web Dev" | "AI/ML" | "CP" | "Graphics" | "Video" | "Mobile";
  github_url: string | null;
  demo_url: string | null;
}

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface AdminApplication {
  id: number;
  name: string;
  email: string;
  track: string | null;
  experience: string | null;
  motivation: string | null;
  status: ApplicationStatus;
  created_at: string;
}

export interface PaginatedApplicationsResponse {
  items: AdminApplication[];
  total: number;
  page: number;
  pageSize: number;
  counts: {
    all: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface ActivityLogItem {
  id: number;
  action: string;
  entity_type: string;
  entity_id: number | null;
  description: string;
  ip_hint: string | null;
  created_at: string;
}

export interface PaginatedActivityResponse {
  items: ActivityLogItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminOverviewStats {
  totalEvents: number;
  upcomingEventsCount: number;
  archiveEventsCount: number;
  featuredEventsCount: number;
  totalProjects: number;
  featuredProjectsCount: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  activeSessionsCount: number;
}

export interface AdminOverviewResponse {
  stats: AdminOverviewStats;
  recentApplications: AdminApplication[];
  upcomingEvents: AdminEvent[];
  recentActivity: ActivityLogItem[];
}
