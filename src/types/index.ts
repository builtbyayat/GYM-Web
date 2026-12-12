export type Lang = "en" | "hi";

export type ProgramId =
  | "strength"
  | "cardio"
  | "functional"
  | "personal"
  | "nutrition"
  | "recovery";

export type ProgramCategory = "Strength" | "Cardio" | "Functional" | "Coaching" | "Recovery";

export type GoalValue = "fat_loss" | "muscle_gain" | "strength" | "general";
export type LevelValue = "beginner" | "intermediate" | "advanced";
export type PreferredTimeValue = "" | "morning" | "afternoon" | "evening";

export interface LocalizedProgramCopy {
  title: string;
  desc: string;
  catLabel: string;
  alt: string;
  features: string[];
  benefits: string[];
  who: string;
  bring: string;
}

export interface Program {
  id: ProgramId;
  cat: ProgramCategory;
  img: string;
  copy: Record<Lang, LocalizedProgramCopy>;
}

export interface Settings {
  brandName: string;
  address: string;
  mapLink: string;
  lat?: number;
  lng?: number;
  hours: string;
  phone: string;
  whatsapp: string;
  instagram: string;
}

export interface ReviewValue {
  name: string;
  program: string;
  rating: number;
  message: string;
  lang?: Lang;
  createdLabel?: string;
}

export interface ReviewRecord {
  id: string;
  value: ReviewValue;
}

export interface EnquiryForm {
  name: string;
  phone: string;
  goal: "" | GoalValue;
  time: PreferredTimeValue;
  message: string;
}

export interface EnquiryRecord {
  id: string;
  value: EnquiryForm & {
    programs: ProgramId[];
    messageText: string;
    createdAt: string;
  };
}

export interface ReviewForm {
  name: string;
  program: ProgramId;
  rating: number;
  message: string;
}
