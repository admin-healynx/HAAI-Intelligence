// ─── User & Auth ─────────────────────────────────────────────────────────
export interface User {
  id: string;
  phone: string;
  email?: string | null;
  name?: string | null;
  profile?: Profile | null;
}

// ─── Profile & CV ─────────────────────────────────────────────────────────
export interface Profile {
  id: string;
  userId: string;
  role?: string | null;
  location?: string | null;
  linkedin?: string | null;
  summary?: string | null;
  score: number;
  cvFileName?: string | null;
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location?: string | null;
  period: string;
  bullets: string[];
  sortOrder: number;
}

export interface Education {
  id: string;
  degree: string;
  institute: string;
  period: string;
  score?: string | null;
  sortOrder: number;
}

export interface Skill {
  id: string;
  category: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
  desc?: string | null;
  impact?: string | null;
  sortOrder: number;
}

export interface Certification {
  id: string;
  name: string;
  sortOrder: number;
}

// ─── Grouped skills (for UI) ──────────────────────────────────────────────
export type SkillsByCategory = Record<string, string[]>;

// ─── Template ─────────────────────────────────────────────────────────────
export interface Template {
  id: number;
  name: string;
  cat: string;
  accent: string;
  bg: string;
  tag?: string | null;
  layout: "single" | "sidebar" | "split" | "header" | "classic" | "dark" | "dark-bold";
}

// ─── API responses ────────────────────────────────────────────────────────
export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Parsed CV from AI ────────────────────────────────────────────────────
export interface ParsedCV {
  name: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedin?: string | null;
  role: string;
  summary: string;
  experiences: Omit<Experience, "id" | "sortOrder">[];
  education: Omit<Education, "id" | "sortOrder">[];
  skills: SkillsByCategory;
  projects: Omit<Project, "id" | "sortOrder">[];
  certifications: string[];
}
