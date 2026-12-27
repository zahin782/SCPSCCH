import pg from "pg";
import { isProductionRuntime } from "./security";

export interface EventRecord {
  id: number;
  title: string;
  date: string;
  time: string | null;
  location: string | null;
  attendees: string | null;
  description: string | null;
  type: string;
  status: string;
  featured: boolean;
  image: string | null;
  created_at: string;
}

export interface ProjectRecord {
  id: number;
  title: string;
  description: string | null;
  tech: string[];
  stars: number;
  forks: number;
  featured: boolean;
  category: string;
  github_url: string | null;
  demo_url: string | null;
  created_at: string;
}

export interface ApplicationRecord {
  id: number;
  name: string;
  email: string;
  track: string | null;
  experience: string | null;
  motivation: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface AdminSessionRecord {
  id: number;
  token_hash: string;
  csrf_token: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  ip_hint: string;
  user_agent: string;
}

export interface ActivityLogRecord {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  ip_hint: string;
  created_at: string;
}

const isProd = isProductionRuntime();

let pgPool: pg.Pool | null = null;
let usingDevMemoryStore = false;
let dbInitialized = false;
let dbInitError: Error | null = null;

// Strictly dev-only volatile fallback when NODE_ENV !== 'production' and DATABASE_URL is unset
const devStore = {
  nextIds: { events: 2, projects: 4, applications: 1, sessions: 1, activity: 1 },
  events: [
    {
      id: 1,
      title: "PORTFOLIATHON INTRA 1.0",
      date: "Dec 21-24, 2025",
      time: "72 Hours",
      location: "Devpost / SCPSC",
      attendees: "25+",
      description:
        "The intra-school portfolio building hackathon organized by SCPSC Cyber Hub.",
      type: "Competition",
      status: "archive",
      featured: false,
      image: "/portfoliathon-og.jpg",
      created_at: new Date().toISOString(),
    },
  ] as EventRecord[],
  projects: [
    {
      id: 1,
      title: "SCPSC Portal",
      description:
        "Official college portal built by Cyber Hub members featuring student management, event registration, and resource sharing.",
      tech: ["React", "Node.js", "PostgreSQL", "TailwindCSS"],
      stars: 45,
      forks: 12,
      featured: true,
      category: "Web Dev",
      github_url: "https://github.com/SCPSC-Cyber-Hub",
      demo_url: "https://scpscch.tech",
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      title: "CodeArena",
      description:
        "Competitive programming practice platform with problems curated by our CP team, featuring real-time contests.",
      tech: ["Next.js", "Python", "PostgreSQL", "Docker"],
      stars: 38,
      forks: 8,
      featured: true,
      category: "CP",
      github_url: "https://github.com/SCPSC-Cyber-Hub",
      demo_url: null,
      created_at: new Date().toISOString(),
    },
    {
      id: 3,
      title: "SmartAttendance",
      description:
        "AI-powered attendance system using facial recognition for seamless classroom attendance tracking.",
      tech: ["Python", "TensorFlow", "OpenCV", "Flask"],
      stars: 32,
      forks: 10,
      featured: false,
      category: "AI/ML",
      github_url: "https://github.com/SCPSC-Cyber-Hub",
      demo_url: null,
      created_at: new Date().toISOString(),
    },
  ] as ProjectRecord[],
  applications: [] as ApplicationRecord[],
  settings: new Map<string, { value: string; updated_at: string }>(),
  sessions: [] as AdminSessionRecord[],
  activity: [] as ActivityLogRecord[],
  loginAttempts: [] as Array<{ ip_key: string; attempted_at: number }>,
};

if (process.env.DATABASE_URL) {
  pgPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isProd ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 5000,
    max: 10,
  });
} else if (!isProd) {
  usingDevMemoryStore = true;
  console.warn("[DB] DATABASE_URL unset in development — using dev-only local store.");
} else {
  dbInitError = new Error("DATABASE_URL is required in production");
}

export function isPersistentDbActive(): boolean {
  return Boolean(pgPool && !usingDevMemoryStore && !dbInitError);
}

export function assertDatabaseReady(): void {
  if (isProd && !isPersistentDbActive()) {
    throw new Error("Persistent PostgreSQL storage is unavailable");
  }
}

export async function initializeDatabase(): Promise<void> {
  if (dbInitialized) return;

  if (isProd && !pgPool) {
    dbInitError = new Error("DATABASE_URL is required in production");
    console.error("[DB] Persistent database configuration missing in production.");
    return;
  }

  if (!pgPool || usingDevMemoryStore) {
    dbInitialized = true;
    return;
  }

  try {
    const client = await pgPool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS events (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          date VARCHAR(100) NOT NULL,
          time VARCHAR(100),
          location VARCHAR(255),
          attendees VARCHAR(50),
          description TEXT,
          type VARCHAR(50) DEFAULT 'Workshop',
          status VARCHAR(20) DEFAULT 'upcoming',
          featured BOOLEAN DEFAULT false,
          image VARCHAR(500),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Ensure image column exists on pre-existing tables
      await client.query(`ALTER TABLE events ADD COLUMN IF NOT EXISTS image VARCHAR(500)`);

      await client.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          tech TEXT[] DEFAULT '{}',
          stars INTEGER DEFAULT 0,
          forks INTEGER DEFAULT 0,
          featured BOOLEAN DEFAULT false,
          category VARCHAR(50) DEFAULT 'Web Dev',
          github_url VARCHAR(500),
          demo_url VARCHAR(500),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS applications (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          track VARCHAR(100),
          experience VARCHAR(100),
          motivation TEXT,
          status VARCHAR(20) DEFAULT 'pending',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS admin_settings (
          key VARCHAR(100) PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS admin_sessions (
          id SERIAL PRIMARY KEY,
          token_hash VARCHAR(128) UNIQUE NOT NULL,
          csrf_token VARCHAR(128) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          ip_hint VARCHAR(64) DEFAULT 'unknown',
          user_agent VARCHAR(255) DEFAULT 'unknown'
        )
      `);

      await client.query(
        `CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions (expires_at)`
      );

      await client.query(`
        CREATE TABLE IF NOT EXISTS activity_logs (
          id SERIAL PRIMARY KEY,
          action VARCHAR(80) NOT NULL,
          entity_type VARCHAR(40) NOT NULL,
          entity_id VARCHAR(64),
          description VARCHAR(500) NOT NULL,
          ip_hint VARCHAR(64) DEFAULT 'unknown',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(
        `CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs (created_at DESC)`
      );

      await client.query(`
        CREATE TABLE IF NOT EXISTS login_attempts (
          id SERIAL PRIMARY KEY,
          ip_key VARCHAR(128) NOT NULL,
          attempted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(
        `CREATE INDEX IF NOT EXISTS idx_login_attempts_lookup ON login_attempts (ip_key, attempted_at DESC)`
      );

      const { rows } = await client.query("SELECT COUNT(*)::int AS count FROM events");
      if (rows[0]?.count === 0) {
        await client.query(
          `INSERT INTO events (title, date, time, location, attendees, description, type, status, featured, image)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            "PORTFOLIATHON INTRA 1.0",
            "Dec 21-24, 2025",
            "72 Hours",
            "Devpost / SCPSC",
            "25+",
            "The intra-school portfolio building hackathon organized by SCPSC Cyber Hub.",
            "Competition",
            "archive",
            false,
            "/portfoliathon-og.jpg",
          ]
        );
      }

      dbInitialized = true;
      dbInitError = null;
    } finally {
      client.release();
    }
  } catch (err) {
    if (isProd) {
      dbInitError = err instanceof Error ? err : new Error("Database initialization failed");
      console.error("[DB] PostgreSQL initialization failed in production.");
      return;
    }
    console.warn("[DB] PostgreSQL unavailable in development — using dev-only local store.");
    usingDevMemoryStore = true;
    dbInitialized = true;
  }
}

async function queryPg<T>(text: string, params: unknown[] = []): Promise<{ rows: T[]; rowCount: number }> {
  if (!pgPool || usingDevMemoryStore) {
    throw new Error("PostgreSQL pool unavailable");
  }
  const res = await pgPool.query(text, params);
  return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
}

export const eventsRepo = {
  async list(): Promise<EventRecord[]> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<EventRecord>("SELECT * FROM events ORDER BY id DESC");
      return rows;
    }
    assertDatabaseReady();
    return [...devStore.events].sort((a, b) => b.id - a.id);
  },

  async findById(id: number): Promise<EventRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<EventRecord>("SELECT * FROM events WHERE id = $1", [id]);
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    return devStore.events.find((e) => e.id === id) ?? null;
  },

  async create(data: Omit<EventRecord, "id" | "created_at">): Promise<EventRecord> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<EventRecord>(
        `INSERT INTO events (title, date, time, location, attendees, description, type, status, featured, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [
          data.title,
          data.date,
          data.time,
          data.location,
          data.attendees,
          data.description,
          data.type,
          data.status,
          data.featured,
          data.image,
        ]
      );
      return rows[0];
    }
    assertDatabaseReady();
    const record: EventRecord = {
      ...data,
      id: devStore.nextIds.events++,
      created_at: new Date().toISOString(),
    };
    devStore.events.push(record);
    return record;
  },

  async update(id: number, data: Omit<EventRecord, "id" | "created_at">): Promise<EventRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<EventRecord>(
        `UPDATE events
         SET title = $1, date = $2, time = $3, location = $4, attendees = $5,
             description = $6, type = $7, status = $8, featured = $9, image = $10
         WHERE id = $11 RETURNING *`,
        [
          data.title,
          data.date,
          data.time,
          data.location,
          data.attendees,
          data.description,
          data.type,
          data.status,
          data.featured,
          data.image,
          id,
        ]
      );
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const idx = devStore.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    devStore.events[idx] = { ...devStore.events[idx], ...data };
    return devStore.events[idx];
  },

  async remove(id: number): Promise<EventRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<EventRecord>("DELETE FROM events WHERE id = $1 RETURNING *", [id]);
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const idx = devStore.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const [removed] = devStore.events.splice(idx, 1);
    return removed;
  },
};

export const projectsRepo = {
  async list(): Promise<ProjectRecord[]> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ProjectRecord>("SELECT * FROM projects ORDER BY id DESC");
      return rows;
    }
    assertDatabaseReady();
    return [...devStore.projects].sort((a, b) => b.id - a.id);
  },

  async findById(id: number): Promise<ProjectRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ProjectRecord>("SELECT * FROM projects WHERE id = $1", [id]);
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    return devStore.projects.find((p) => p.id === id) ?? null;
  },

  async create(data: Omit<ProjectRecord, "id" | "created_at">): Promise<ProjectRecord> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ProjectRecord>(
        `INSERT INTO projects (title, description, tech, stars, forks, featured, category, github_url, demo_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          data.title,
          data.description,
          data.tech,
          data.stars,
          data.forks,
          data.featured,
          data.category,
          data.github_url,
          data.demo_url,
        ]
      );
      return rows[0];
    }
    assertDatabaseReady();
    const record: ProjectRecord = {
      ...data,
      id: devStore.nextIds.projects++,
      created_at: new Date().toISOString(),
    };
    devStore.projects.push(record);
    return record;
  },

  async update(id: number, data: Omit<ProjectRecord, "id" | "created_at">): Promise<ProjectRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ProjectRecord>(
        `UPDATE projects
         SET title = $1, description = $2, tech = $3, stars = $4, forks = $5,
             featured = $6, category = $7, github_url = $8, demo_url = $9
         WHERE id = $10 RETURNING *`,
        [
          data.title,
          data.description,
          data.tech,
          data.stars,
          data.forks,
          data.featured,
          data.category,
          data.github_url,
          data.demo_url,
          id,
        ]
      );
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const idx = devStore.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    devStore.projects[idx] = { ...devStore.projects[idx], ...data };
    return devStore.projects[idx];
  },

  async remove(id: number): Promise<ProjectRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ProjectRecord>("DELETE FROM projects WHERE id = $1 RETURNING *", [id]);
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const idx = devStore.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const [removed] = devStore.projects.splice(idx, 1);
    return removed;
  },
};

export const applicationsRepo = {
  async list(): Promise<ApplicationRecord[]> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ApplicationRecord>(
        "SELECT * FROM applications ORDER BY created_at DESC, id DESC"
      );
      return rows;
    }
    assertDatabaseReady();
    return [...devStore.applications].sort((a, b) => b.id - a.id);
  },

  async create(
    data: Omit<ApplicationRecord, "id" | "status" | "created_at">
  ): Promise<ApplicationRecord> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ApplicationRecord>(
        `INSERT INTO applications (name, email, track, experience, motivation, status)
         VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *`,
        [data.name, data.email, data.track, data.experience, data.motivation]
      );
      return rows[0];
    }
    assertDatabaseReady();
    const record: ApplicationRecord = {
      ...data,
      id: devStore.nextIds.applications++,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    devStore.applications.push(record);
    return record;
  },

  async updateStatus(
    id: number,
    status: "pending" | "approved" | "rejected"
  ): Promise<ApplicationRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ApplicationRecord>(
        "UPDATE applications SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const item = devStore.applications.find((a) => a.id === id);
    if (!item) return null;
    item.status = status;
    return item;
  },

  async remove(id: number): Promise<ApplicationRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<ApplicationRecord>(
        "DELETE FROM applications WHERE id = $1 RETURNING *",
        [id]
      );
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const idx = devStore.applications.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const [removed] = devStore.applications.splice(idx, 1);
    return removed;
  },
};

export const settingsRepo = {
  async get(key: string): Promise<string | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<{ value: string }>(
        "SELECT value FROM admin_settings WHERE key = $1",
        [key]
      );
      return rows[0]?.value ?? null;
    }
    assertDatabaseReady();
    return devStore.settings.get(key)?.value ?? null;
  },

  async set(key: string, value: string): Promise<void> {
    if (isPersistentDbActive()) {
      await queryPg(
        `INSERT INTO admin_settings (key, value, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
        [key, value]
      );
      return;
    }
    assertDatabaseReady();
    devStore.settings.set(key, { value, updated_at: new Date().toISOString() });
  },

  /** Atomically claim first-run admin password hash only if unset */
  async claimIfUnset(key: string, value: string): Promise<boolean> {
    if (isPersistentDbActive()) {
      const { rowCount } = await queryPg(
        `INSERT INTO admin_settings (key, value, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO NOTHING`,
        [key, value]
      );
      return rowCount > 0;
    }
    assertDatabaseReady();
    if (devStore.settings.has(key)) return false;
    devStore.settings.set(key, { value, updated_at: new Date().toISOString() });
    return true;
  },
};

export const sessionsRepo = {
  async cleanupExpired(): Promise<void> {
    if (isPersistentDbActive()) {
      await queryPg("DELETE FROM admin_sessions WHERE expires_at <= CURRENT_TIMESTAMP");
      return;
    }
    assertDatabaseReady();
    const now = Date.now();
    devStore.sessions = devStore.sessions.filter((s) => new Date(s.expires_at).getTime() > now);
  },

  async create(data: {
    tokenHash: string;
    csrfToken: string;
    expiresAt: Date;
    ipHint: string;
    userAgent: string;
  }): Promise<AdminSessionRecord> {
    await this.cleanupExpired();
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<AdminSessionRecord>(
        `INSERT INTO admin_sessions (token_hash, csrf_token, expires_at, ip_hint, user_agent)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [
          data.tokenHash,
          data.csrfToken,
          data.expiresAt.toISOString(),
          data.ipHint,
          data.userAgent.slice(0, 250),
        ]
      );
      return rows[0];
    }
    assertDatabaseReady();
    const now = new Date().toISOString();
    const record: AdminSessionRecord = {
      id: devStore.nextIds.sessions++,
      token_hash: data.tokenHash,
      csrf_token: data.csrfToken,
      created_at: now,
      last_seen_at: now,
      expires_at: data.expiresAt.toISOString(),
      ip_hint: data.ipHint,
      user_agent: data.userAgent.slice(0, 250),
    };
    devStore.sessions.push(record);
    return record;
  },

  async findActiveByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<AdminSessionRecord>(
        `SELECT * FROM admin_sessions
         WHERE token_hash = $1 AND expires_at > CURRENT_TIMESTAMP`,
        [tokenHash]
      );
      return rows[0] ?? null;
    }
    assertDatabaseReady();
    const now = Date.now();
    const found = devStore.sessions.find(
      (s) => s.token_hash === tokenHash && new Date(s.expires_at).getTime() > now
    );
    return found ?? null;
  },

  async touch(id: number): Promise<void> {
    if (isPersistentDbActive()) {
      await queryPg(
        "UPDATE admin_sessions SET last_seen_at = CURRENT_TIMESTAMP WHERE id = $1",
        [id]
      );
      return;
    }
    assertDatabaseReady();
    const session = devStore.sessions.find((s) => s.id === id);
    if (session) session.last_seen_at = new Date().toISOString();
  },

  async deleteByTokenHash(tokenHash: string): Promise<boolean> {
    if (isPersistentDbActive()) {
      const { rowCount } = await queryPg("DELETE FROM admin_sessions WHERE token_hash = $1", [
        tokenHash,
      ]);
      return rowCount > 0;
    }
    assertDatabaseReady();
    const before = devStore.sessions.length;
    devStore.sessions = devStore.sessions.filter((s) => s.token_hash !== tokenHash);
    return devStore.sessions.length < before;
  },

  async deleteAllExcept(keepSessionId?: number): Promise<void> {
    if (isPersistentDbActive()) {
      if (keepSessionId) {
        await queryPg("DELETE FROM admin_sessions WHERE id <> $1", [keepSessionId]);
      } else {
        await queryPg("DELETE FROM admin_sessions");
      }
      return;
    }
    assertDatabaseReady();
    devStore.sessions = keepSessionId
      ? devStore.sessions.filter((s) => s.id === keepSessionId)
      : [];
  },

  async countActive(): Promise<number> {
    await this.cleanupExpired();
    if (isPersistentDbActive()) {
      const { rows } = await queryPg<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM admin_sessions WHERE expires_at > CURRENT_TIMESTAMP"
      );
      return rows[0]?.count ?? 0;
    }
    assertDatabaseReady();
    return devStore.sessions.length;
  },
};

export const activityRepo = {
  async log(data: {
    action: string;
    entityType: string;
    entityId?: string | number | null;
    description: string;
    ipHint: string;
  }): Promise<void> {
    const safeDescription = data.description.slice(0, 480);
    const entityId = data.entityId === null || data.entityId === undefined ? null : String(data.entityId);
    if (isPersistentDbActive()) {
      await queryPg(
        `INSERT INTO activity_logs (action, entity_type, entity_id, description, ip_hint)
         VALUES ($1, $2, $3, $4, $5)`,
        [data.action, data.entityType, entityId, safeDescription, data.ipHint]
      );
      return;
    }
    assertDatabaseReady();
    devStore.activity.push({
      id: devStore.nextIds.activity++,
      action: data.action,
      entity_type: data.entityType,
      entity_id: entityId,
      description: safeDescription,
      ip_hint: data.ipHint,
      created_at: new Date().toISOString(),
    });
  },

  async list(options: {
    page: number;
    pageSize: number;
    entityType?: string;
    search?: string;
  }): Promise<{ items: ActivityLogRecord[]; total: number }> {
    const offset = (options.page - 1) * options.pageSize;
    if (isPersistentDbActive()) {
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (options.entityType && options.entityType !== "all") {
        params.push(options.entityType);
        conditions.push(`entity_type = $${params.length}`);
      }
      if (options.search) {
        params.push(`%${options.search.toLowerCase()}%`);
        conditions.push(
          `(LOWER(description) LIKE $${params.length} OR LOWER(action) LIKE $${params.length})`
        );
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
      const countRes = await queryPg<{ count: number }>(
        `SELECT COUNT(*)::int AS count FROM activity_logs ${whereClause}`,
        params
      );
      const dataParams = [...params, options.pageSize, offset];
      const dataRes = await queryPg<ActivityLogRecord>(
        `SELECT * FROM activity_logs ${whereClause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
        dataParams
      );
      return { items: dataRes.rows, total: countRes.rows[0]?.count ?? 0 };
    }

    assertDatabaseReady();
    let filtered = [...devStore.activity].sort((a, b) => b.id - a.id);
    if (options.entityType && options.entityType !== "all") {
      filtered = filtered.filter((a) => a.entity_type === options.entityType);
    }
    if (options.search) {
      const q = options.search.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.description.toLowerCase().includes(q) || a.action.toLowerCase().includes(q)
      );
    }
    return {
      items: filtered.slice(offset, offset + options.pageSize),
      total: filtered.length,
    };
  },
};

export const loginAttemptsRepo = {
  async countRecent(ipKey: string, windowMs: number): Promise<number> {
    const cutoff = new Date(Date.now() - windowMs);
    if (isPersistentDbActive()) {
      await queryPg("DELETE FROM login_attempts WHERE attempted_at < $1", [cutoff.toISOString()]);
      const { rows } = await queryPg<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM login_attempts WHERE ip_key = $1 AND attempted_at >= $2",
        [ipKey, cutoff.toISOString()]
      );
      return rows[0]?.count ?? 0;
    }
    assertDatabaseReady();
    const cutoffMs = cutoff.getTime();
    devStore.loginAttempts = devStore.loginAttempts.filter((a) => a.attempted_at >= cutoffMs);
    return devStore.loginAttempts.filter((a) => a.ip_key === ipKey).length;
  },

  async recordFailure(ipKey: string): Promise<void> {
    if (isPersistentDbActive()) {
      await queryPg("INSERT INTO login_attempts (ip_key) VALUES ($1)", [ipKey]);
      return;
    }
    assertDatabaseReady();
    devStore.loginAttempts.push({ ip_key: ipKey, attempted_at: Date.now() });
  },

  async clear(ipKey: string): Promise<void> {
    if (isPersistentDbActive()) {
      await queryPg("DELETE FROM login_attempts WHERE ip_key = $1", [ipKey]);
      return;
    }
    assertDatabaseReady();
    devStore.loginAttempts = devStore.loginAttempts.filter((a) => a.ip_key !== ipKey);
  },
};
