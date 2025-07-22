export interface Evidence {
  id: string;
  title: string;
  type: "pdf" | "email" | "image";
  src: string;
  pages?: number[];
  content?: string; // For email content
}

export interface Event {
  id: string;
  date: string;
  title: string;
  summary: string;
  evidenceIds: string[];
}

export interface Claim {
  id: string;
  title: string;
  oneLiner: string;
  bodyMd: string;
  eventIds: string[];
  evidenceIds: string[];
}

export interface CaseData {
  title: string;
  plaintiff: string;
  defendant: string;
  caseNumber: string;
  events: Event[];
  claims: Claim[];
  evidence: Evidence[];
}