export enum BudgetCategory {
  CAPITAL = "Capital",
  SERVICES = "Serviços",
  CONSUMPTION = "Consumo"
}

export interface BudgetLine {
  id: string;
  category: BudgetCategory;
  item: string;
  quantity: number;
  months: number;
  unitValue: number;
}

export interface Stage {
  id: string;
  description: string;
  startMonth: number;
  endMonth: number;
  unit: string;
  quantity: number;
  verification: string;
}

export interface Goal {
  id: string;
  title: string;
  stages: Stage[];
}

export interface ProjectData {
  title: string;
  area: string;
  executiveSummary: string;
  justification: string;
  generalObjective: string;
  specificObjectives: string;
  directPublic: string;
  indirectPublic: string;
  goals: Goal[];
  budget: BudgetLine[];
}
