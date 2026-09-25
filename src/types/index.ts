export type ServiceCategory = 
  | 'Desenvolvimento Web/App'
  | 'Cloud & DevOps'
  | 'Inteligência Artificial'
  | 'Cybersecurity & Infra'
  | 'Consultoria & UI/UX'
  | 'Suporte & Manutenção';

export type PaymentStatus = 'pago' | 'pendente' | 'em_faturamento' | 'atrasado';
export type ProjectStatus = 'planejamento' | 'em_andamento' | 'em_revisao' | 'concluido' | 'pausado';

export interface ServiceContract {
  id: string;
  code: string;
  client: string;
  title: string;
  category: ServiceCategory;
  grossValue: number; // R$
  taxRate: number; // % (e.g. 6%)
  costAttributed: number; // R$ (custo direto alocado)
  estimatedHours: number;
  actualHours: number;
  startDate: string;
  deadline: string;
  completionDate?: string;
  paymentStatus: PaymentStatus;
  projectStatus: ProjectStatus;
  leadEngineer: string;
  notes: string;
  installments?: {
    number: number;
    value: number;
    dueDate: string;
    paid: boolean;
  }[];
}

export type ExpenseCategory = 
  | 'Infraestrutura Cloud'
  | 'Licenças & SaaS'
  | 'Equipe & Terceirizados'
  | 'Impostos & Tributos'
  | 'Marketing & Comercial'
  | 'Operacional & Escritório';

export type RecurrenceType = 'mensal' | 'anual' | 'pontual';
export type ExpenseStatus = 'pago' | 'pendente' | 'agendado';
export type PaymentMethod = 'PIX' | 'Boleto' | 'Cartão Corporativo' | 'Débito Automático' | 'Transferência';

export interface ExpenseItem {
  id: string;
  description: string;
  category: ExpenseCategory;
  supplier: string;
  amount: number; // R$
  recurrence: RecurrenceType;
  dueDate: string;
  paidDate?: string;
  status: ExpenseStatus;
  paymentMethod: PaymentMethod;
  linkedServiceId?: string;
  notes?: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'urgente' | 'alta' | 'media' | 'baixa';

export interface TaskAssignee {
  name: string;
  role: string;
  avatarBg: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  client: string;
  serviceId?: string;
  assignee: TaskAssignee;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  loggedHours: number;
  isTimerRunning: boolean;
  timerStartedAt?: number; // timestamp in ms
  dueDate: string;
  billable: boolean;
  tags: string[];
  subtasks: {
    id: string;
    text: string;
    completed: boolean;
  }[];
}

export interface ProjectMilestone {
  id: string;
  serviceId: string;
  title: string;
  client: string;
  phase: string;
  startDate: string;
  endDate: string;
  progress: number; // 0 - 100
  status: 'em_dia' | 'atencao' | 'atrasado' | 'concluido';
  responsible: string;
  deliverables: string[];
}

export interface SpreadsheetCell {
  raw: string; // formula or value, e.g. "=SUM(B2:B5)" or "15000" or "Banco Safra"
  type?: 'text' | 'number' | 'currency' | 'percent' | 'formula';
  bgColor?: string;
  isBold?: boolean;
}

export interface SpreadsheetColumn {
  id: string;
  title: string;
  width: number;
  type: 'text' | 'number' | 'currency' | 'percent';
}

export interface SpreadsheetTab {
  id: string;
  name: string;
  description: string;
  columns: SpreadsheetColumn[];
  rows: Record<string, SpreadsheetCell>[]; // array of row objects where key is column id
}

export interface ClientProfile {
  id: string;
  name: string;
  industry: string;
  contactName: string;
  email: string;
  phone: string;
  status: 'ativo' | 'prospect' | 'inativo';
  rating: number; // 1 to 5
}

// ================= PRONTUÁRIO DE SERVIÇOS DATECHNOLOGIA ================= //

export type ProntuarioEntryType = 
  | 'diagnostico' 
  | 'intervencao' 
  | 'deploy' 
  | 'hotfix' 
  | 'performance' 
  | 'arquitetura' 
  | 'reuniao_alinhamento';

export interface ProntuarioEvolution {
  id: string;
  date: string;
  author: string; // Ex: 'Lucas Mendes (Tech Lead)', 'Gabriel Dev (Backend)'
  type: ProntuarioEntryType;
  title: string;
  description: string;
  actionTaken: string;
  hoursSpent: number;
  healthImpact: 'positivo' | 'neutro' | 'alerta';
  commitOrPr?: string;
}

export interface ServicePrescription {
  id: string;
  title: string;
  category: 'seguranca' | 'performance' | 'infra' | 'refatoracao' | 'documentacao';
  priority: 'baixa' | 'media' | 'alta' | 'urgente';
  completed: boolean;
  dueDate?: string;
  assignedDev?: string;
}

export interface ServiceProntuario {
  serviceId: string;
  healthScore: number; // 0 a 100%
  healthStatus: 'estavel' | 'atencao' | 'critico';
  techStack: string[];
  repositoryUrl?: string;
  stagingUrl?: string;
  productionUrl?: string;
  databaseEngine?: string;
  cloudProvider?: string;
  squadMembers: string[];
  testCoveragePercent?: number;
  technicalDebtLevel: 'baixo' | 'moderado' | 'alto';
  clinicalSummary: string; // Parecer do estado geral do sistema / projeto
  evolutions: ProntuarioEvolution[];
  prescriptions: ServicePrescription[];
  lastExamDate?: string;
}

