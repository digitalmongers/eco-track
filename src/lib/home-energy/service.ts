import { buildSeededEnergyLogs, calculateHomeEnergy } from "./calculator";
import { homeEnergyInputSchema, type EnergyLogEntry, type HomeEnergyInput } from "./types";

/**
 * Frontend API Service Contract.
 * Swap LocalHomeEnergyAdapter for HttpHomeEnergyAdapter by setting
 * NEXT_PUBLIC_API_BASE_URL when connecting your separate backend repository.
 */
export interface HomeEnergyService {
  readonly mode: "local" | "remote";
  listLogs(): Promise<EnergyLogEntry[]>;
  createLog(input: HomeEnergyInput): Promise<EnergyLogEntry>;
  updateLog(id: string, input: HomeEnergyInput): Promise<EnergyLogEntry>;
  deleteLog(id: string): Promise<void>;
  resetToSampleData(): Promise<EnergyLogEntry[]>;
  clearAllLogs(): Promise<void>;
}

const STORAGE_KEY = "ecotrack.home-energy.logs.v1";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readLocalLogs(): EnergyLogEntry[] {
  if (typeof window === "undefined") {
    return buildSeededEnergyLogs();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = buildSeededEnergyLogs();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as EnergyLogEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => a.input.month.localeCompare(b.input.month));
  } catch {
    return buildSeededEnergyLogs();
  }
}

function writeLocalLogs(entries: EnergyLogEntry[]): void {
  if (typeof window === "undefined") return;
  const sorted = [...entries].sort((a, b) =>
    a.input.month.localeCompare(b.input.month)
  );
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
}

class LocalHomeEnergyAdapter implements HomeEnergyService {
  readonly mode = "local" as const;

  async listLogs(): Promise<EnergyLogEntry[]> {
    await delay(140);
    return readLocalLogs();
  }

  async createLog(input: HomeEnergyInput): Promise<EnergyLogEntry> {
    const validated = homeEnergyInputSchema.parse(input);
    await delay(180);

    const now = new Date().toISOString();
    const entry: EnergyLogEntry = {
      id: `energy-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
      input: validated,
      result: calculateHomeEnergy(validated),
    };

    const existing = readLocalLogs();
    writeLocalLogs([...existing, entry]);
    return entry;
  }

  async updateLog(id: string, input: HomeEnergyInput): Promise<EnergyLogEntry> {
    const validated = homeEnergyInputSchema.parse(input);
    await delay(180);

    const existing = readLocalLogs();
    const target = existing.find((item) => item.id === id);
    if (!target) {
      throw new Error("Energy log entry not found.");
    }

    const updated: EnergyLogEntry = {
      ...target,
      updatedAt: new Date().toISOString(),
      input: validated,
      result: calculateHomeEnergy(validated),
    };

    writeLocalLogs(existing.map((item) => (item.id === id ? updated : item)));
    return updated;
  }

  async deleteLog(id: string): Promise<void> {
    await delay(150);
    const existing = readLocalLogs();
    writeLocalLogs(existing.filter((item) => item.id !== id));
  }

  async resetToSampleData(): Promise<EnergyLogEntry[]> {
    await delay(160);
    const seeded = buildSeededEnergyLogs();
    writeLocalLogs(seeded);
    return seeded;
  }

  async clearAllLogs(): Promise<void> {
    await delay(150);
    writeLocalLogs([]);
  }
}

class HttpHomeEnergyAdapter implements HomeEnergyService {
  readonly mode = "remote" as const;
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Request failed");
      throw new Error(errorText || `Backend responded with ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  async listLogs(): Promise<EnergyLogEntry[]> {
    return this.request<EnergyLogEntry[]>("/v1/home-energy/logs");
  }

  async createLog(input: HomeEnergyInput): Promise<EnergyLogEntry> {
    const validated = homeEnergyInputSchema.parse(input);
    return this.request<EnergyLogEntry>("/v1/home-energy/logs", {
      method: "POST",
      body: JSON.stringify(validated),
    });
  }

  async updateLog(id: string, input: HomeEnergyInput): Promise<EnergyLogEntry> {
    const validated = homeEnergyInputSchema.parse(input);
    return this.request<EnergyLogEntry>(`/v1/home-energy/logs/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(validated),
    });
  }

  async deleteLog(id: string): Promise<void> {
    await this.request<void>(`/v1/home-energy/logs/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  async resetToSampleData(): Promise<EnergyLogEntry[]> {
    return this.request<EnergyLogEntry[]>("/v1/home-energy/logs/reset", {
      method: "POST",
    });
  }

  async clearAllLogs(): Promise<void> {
    await this.request<void>("/v1/home-energy/logs", {
      method: "DELETE",
    });
  }
}

const configuredApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

export const homeEnergyService: HomeEnergyService = configuredApiBase
  ? new HttpHomeEnergyAdapter(configuredApiBase)
  : new LocalHomeEnergyAdapter();
