import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  ServiceContract,
  ExpenseItem,
  TaskItem,
  ProjectMilestone,
  SpreadsheetTab,
  SpreadsheetCell,
  ClientProfile,
  ServiceProntuario,
  ProntuarioEvolution,
  ServicePrescription
} from '../types';
import {
  initialClients,
  initialServices,
  initialExpenses,
  initialTasks,
  initialMilestones,
  initialSpreadsheetTabs,
  initialProntuarios
} from '../data/initialData';

interface DataContextType {
  // Services
  services: ServiceContract[];
  addService: (service: Omit<ServiceContract, 'id'>) => void;
  updateService: (id: string, service: Partial<ServiceContract>) => void;
  deleteService: (id: string) => void;

  // Expenses
  expenses: ExpenseItem[];
  addExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  updateExpense: (id: string, expense: Partial<ExpenseItem>) => void;
  deleteExpense: (id: string) => void;

  // Tasks
  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  updateTask: (id: string, task: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskTimer: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;

  // Milestones
  milestones: ProjectMilestone[];
  addMilestone: (milestone: Omit<ProjectMilestone, 'id'>) => void;
  updateMilestone: (id: string, milestone: Partial<ProjectMilestone>) => void;
  deleteMilestone: (id: string) => void;

  // Spreadsheets
  spreadsheetTabs: SpreadsheetTab[];
  activeSheetId: string;
  setActiveSheetId: (id: string) => void;
  updateCell: (sheetId: string, rowIndex: number, columnId: string, cell: Partial<SpreadsheetCell>) => void;
  addRow: (sheetId: string) => void;
  deleteRow: (sheetId: string, rowIndex: number) => void;
  addColumn: (sheetId: string, title: string, type: 'text' | 'number' | 'currency' | 'percent') => void;
  addSheet: (name: string, description: string) => void;
  deleteSheet: (sheetId: string) => void;
  importCsvToSheet: (sheetId: string, csvContent: string) => void;

  // Clients
  clients: ClientProfile[];
  addClient: (client: Omit<ClientProfile, 'id'>) => void;
  updateClient: (id: string, client: Partial<ClientProfile>) => void;

  // Prontuários de Serviços
  prontuarios: Record<string, ServiceProntuario>;
  getProntuario: (serviceId: string) => ServiceProntuario;
  addProntuarioEvolution: (serviceId: string, evolution: Omit<ProntuarioEvolution, 'id'>) => void;
  deleteProntuarioEvolution: (serviceId: string, evolutionId: string) => void;
  addProntuarioPrescription: (serviceId: string, prescription: Omit<ServicePrescription, 'id'>) => void;
  toggleProntuarioPrescription: (serviceId: string, prescriptionId: string) => void;
  updateProntuarioDetails: (serviceId: string, details: Partial<ServiceProntuario>) => void;

  // Computed Financials & Dev Metrics
  metrics: {
    totalRevenue: number;
    totalReceived: number;
    totalPendingRevenue: number;
    totalExpenses: number;
    paidExpenses: number;
    pendingExpenses: number;
    netProfit: number;
    profitMargin: number;
    totalEstimatedHours: number;
    totalActualHours: number;
    totalDevHourlyRateEffective: number;
    hoursEfficiencyRatio: number;
    burnOverrunServicesCount: number;
    averageProjectProfit: number;
    activeProjectsCount: number;
    completedProjectsCount: number;
    activeClientsCount: number;
    tasksCount: {
      total: number;
      todo: number;
      inProgress: number;
      review: number;
      done: number;
    };
  };

  // Reset & Backup
  resetToDefault: () => void;
  exportBackupJson: () => void;
  importBackupJson: (jsonData: string) => boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SERVICES: 'datech_services_v1',
  EXPENSES: 'datech_expenses_v1',
  TASKS: 'datech_tasks_v1',
  MILESTONES: 'datech_milestones_v1',
  SHEETS: 'datech_sheets_v1',
  CLIENTS: 'datech_clients_v1',
  PRONTUARIOS: 'datech_prontuarios_v1',
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<ServiceContract[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SERVICES);
    return saved ? JSON.parse(saved) : initialServices;
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [milestones, setMilestones] = useState<ProjectMilestone[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MILESTONES);
    return saved ? JSON.parse(saved) : initialMilestones;
  });

  const [spreadsheetTabs, setSpreadsheetTabs] = useState<SpreadsheetTab[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SHEETS);
    return saved ? JSON.parse(saved) : initialSpreadsheetTabs;
  });

  const [clients, setClients] = useState<ClientProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return saved ? JSON.parse(saved) : initialClients;
  });

  const [prontuarios, setProntuarios] = useState<Record<string, ServiceProntuario>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRONTUARIOS);
    return saved ? JSON.parse(saved) : initialProntuarios;
  });

  const [activeSheetId, setActiveSheetId] = useState<string>(() => spreadsheetTabs[0]?.id || 'sheet-1');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SHEETS, JSON.stringify(spreadsheetTabs));
  }, [spreadsheetTabs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRONTUARIOS, JSON.stringify(prontuarios));
  }, [prontuarios]);

  // Live timer interval for active tasks
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prev => {
        let changed = false;
        const next = prev.map(task => {
          if (task.isTimerRunning && task.timerStartedAt) {
            changed = true;
            const now = Date.now();
            const elapsedHours = (now - task.timerStartedAt) / (1000 * 60 * 60);
            return {
              ...task,
              loggedHours: Math.round((task.loggedHours + elapsedHours) * 100) / 100,
              timerStartedAt: now,
            };
          }
          return task;
        });
        return changed ? next : prev;
      });
    }, 60000); // update every minute

    return () => clearInterval(interval);
  }, []);

  // Services CRUD
  const addService = (service: Omit<ServiceContract, 'id'>) => {
    const id = 'srv-' + Date.now();
    setServices(prev => [ { ...service, id }, ...prev ]);
  };

  const updateService = (id: string, updated: Partial<ServiceContract>) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  // Expenses CRUD
  const addExpense = (expense: Omit<ExpenseItem, 'id'>) => {
    const id = 'exp-' + Date.now();
    setExpenses(prev => [ { ...expense, id }, ...prev ]);
  };

  const updateExpense = (id: string, updated: Partial<ExpenseItem>) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updated } : e));
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  // Tasks CRUD & Actions
  const addTask = (task: Omit<TaskItem, 'id'>) => {
    const id = 'tsk-' + Date.now();
    setTasks(prev => [ { ...task, id }, ...prev ]);
  };

  const updateTask = (id: string, updated: Partial<TaskItem>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTaskTimer = (id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        if (!task.isTimerRunning) {
          return {
            ...task,
            isTimerRunning: true,
            timerStartedAt: Date.now()
          };
        } else {
          const now = Date.now();
          const elapsedHours = task.timerStartedAt ? (now - task.timerStartedAt) / (1000 * 60 * 60) : 0;
          return {
            ...task,
            isTimerRunning: false,
            loggedHours: Math.round((task.loggedHours + elapsedHours) * 100) / 100,
            timerStartedAt: undefined
          };
        }
      }
      return task;
    }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          subtasks: task.subtasks.map(st => st.id === subtaskId ? { ...st, completed: !st.completed } : st)
        };
      }
      return task;
    }));
  };

  // Milestones CRUD
  const addMilestone = (milestone: Omit<ProjectMilestone, 'id'>) => {
    const id = 'mls-' + Date.now();
    setMilestones(prev => [ ...prev, { ...milestone, id } ]);
  };

  const updateMilestone = (id: string, updated: Partial<ProjectMilestone>) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
  };

  const deleteMilestone = (id: string) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
  };

  // Spreadsheet Updates
  const updateCell = (sheetId: string, rowIndex: number, columnId: string, cellData: Partial<SpreadsheetCell>) => {
    setSpreadsheetTabs(prev => prev.map(sheet => {
      if (sheet.id === sheetId) {
        const nextRows = [...sheet.rows];
        const currentRow = { ...nextRows[rowIndex] };
        const currentCell = currentRow[columnId] || { raw: '' };
        currentRow[columnId] = { ...currentCell, ...cellData };
        nextRows[rowIndex] = currentRow;
        return { ...sheet, rows: nextRows };
      }
      return sheet;
    }));
  };

  const addRow = (sheetId: string) => {
    setSpreadsheetTabs(prev => prev.map(sheet => {
      if (sheet.id === sheetId) {
        const emptyRow: Record<string, SpreadsheetCell> = {};
        sheet.columns.forEach(col => {
          emptyRow[col.id] = { raw: '', type: col.type };
        });
        return { ...sheet, rows: [...sheet.rows, emptyRow] };
      }
      return sheet;
    }));
  };

  const deleteRow = (sheetId: string, rowIndex: number) => {
    setSpreadsheetTabs(prev => prev.map(sheet => {
      if (sheet.id === sheetId) {
        const nextRows = sheet.rows.filter((_, idx) => idx !== rowIndex);
        return { ...sheet, rows: nextRows };
      }
      return sheet;
    }));
  };

  const addColumn = (sheetId: string, title: string, type: 'text' | 'number' | 'currency' | 'percent') => {
    setSpreadsheetTabs(prev => prev.map(sheet => {
      if (sheet.id === sheetId) {
        // Find next letter ID
        const nextColIndex = sheet.columns.length;
        let letter = '';
        let temp = nextColIndex;
        while (temp >= 0) {
          letter = String.fromCharCode((temp % 26) + 65) + letter;
          temp = Math.floor(temp / 26) - 1;
        }
        const newCol = { id: letter, title, width: 160, type };
        return {
          ...sheet,
          columns: [...sheet.columns, newCol],
          rows: sheet.rows.map(row => ({ ...row, [letter]: { raw: '', type } }))
        };
      }
      return sheet;
    }));
  };

  const addSheet = (name: string, description: string) => {
    const id = 'sheet-' + Date.now();
    const newSheet: SpreadsheetTab = {
      id,
      name,
      description,
      columns: [
        { id: 'A', title: 'Item / Descrição', width: 220, type: 'text' },
        { id: 'B', title: 'Categoria', width: 160, type: 'text' },
        { id: 'C', title: 'Valor Planejado', width: 160, type: 'currency' },
        { id: 'D', title: 'Valor Executado', width: 160, type: 'currency' },
        { id: 'E', title: 'Diferença', width: 160, type: 'currency' },
      ],
      rows: [
        {
          A: { raw: 'Item Exemplo 01' },
          B: { raw: 'Desenvolvimento' },
          C: { raw: '10000.00', type: 'currency' },
          D: { raw: '9200.00', type: 'currency' },
          E: { raw: '=C1-D1', type: 'currency' },
        }
      ]
    };
    setSpreadsheetTabs(prev => [...prev, newSheet]);
    setActiveSheetId(id);
  };

  const deleteSheet = (sheetId: string) => {
    if (spreadsheetTabs.length <= 1) return;
    setSpreadsheetTabs(prev => {
      const filtered = prev.filter(s => s.id !== sheetId);
      if (activeSheetId === sheetId && filtered.length > 0) {
        setActiveSheetId(filtered[0].id);
      }
      return filtered;
    });
  };

  const importCsvToSheet = (sheetId: string, csvContent: string) => {
    const lines = csvContent.trim().split(/\r?\n/);
    if (lines.length === 0) return;

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const columns = headers.map((header, idx) => {
      let letter = '';
      let temp = idx;
      while (temp >= 0) {
        letter = String.fromCharCode((temp % 26) + 65) + letter;
        temp = Math.floor(temp / 26) - 1;
      }
      return {
        id: letter,
        title: header || `Coluna ${letter}`,
        width: 170,
        type: 'text' as const
      };
    });

    const rows = lines.slice(1).map(line => {
      const cells = line.split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
      const rowObj: Record<string, SpreadsheetCell> = {};
      columns.forEach((col, idx) => {
        rowObj[col.id] = { raw: cells[idx] || '', type: 'text' };
      });
      return rowObj;
    });

    setSpreadsheetTabs(prev => prev.map(s => {
      if (s.id === sheetId) {
        return {
          ...s,
          columns,
          rows: rows.length > 0 ? rows : s.rows
        };
      }
      return s;
    }));
  };

  // Clients
  const addClient = (client: Omit<ClientProfile, 'id'>) => {
    const id = 'cli-' + Date.now();
    setClients(prev => [ ...prev, { ...client, id } ]);
  };

  const updateClient = (id: string, updated: Partial<ClientProfile>) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  // Prontuários dos Serviços
  const defaultProntuario = (serviceId: string): ServiceProntuario => {
    const s = services.find(x => x.id === serviceId);
    return {
      serviceId,
      healthScore: 90,
      healthStatus: 'estavel',
      techStack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
      repositoryUrl: 'https://github.com/datechnologia/' + (s ? s.code.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'projeto-dev'),
      databaseEngine: 'PostgreSQL 16',
      cloudProvider: 'AWS / Cloud Host',
      squadMembers: s?.leadEngineer ? [s.leadEngineer] : ['Datechnologia Squad Dev'],
      testCoveragePercent: 85,
      technicalDebtLevel: 'baixo',
      clinicalSummary: `Acompanhamento técnico contínuo do serviço "${s?.title || 'Contrato'}". Sistema monitorado pela squad da Datechnologia com foco em resiliência e performance.`,
      lastExamDate: s?.startDate || new Date().toISOString().slice(0, 10),
      evolutions: [
        {
          id: 'evo-init-' + Date.now(),
          date: s?.startDate || new Date().toISOString().slice(0, 10),
          author: s?.leadEngineer || 'Dev Lead',
          type: 'diagnostico',
          title: 'Abertura de Prontuário & Kickoff Arquitetural',
          description: 'Definição das diretrizes de desenvolvimento, ambiente de deploy e esteira de CI/CD.',
          actionTaken: 'Provisionamento de repositório, branches de staging/main e regras de PR.',
          hoursSpent: 4,
          healthImpact: 'positivo',
        }
      ],
      prescriptions: [
        {
          id: 'prx-init-' + Date.now(),
          title: 'Garantir pipeline de testes automatizados e linters ativos',
          category: 'infra',
          priority: 'media',
          completed: false,
          dueDate: s?.deadline,
          assignedDev: s?.leadEngineer
        }
      ]
    };
  };

  const getProntuario = (serviceId: string): ServiceProntuario => {
    if (prontuarios[serviceId]) {
      return prontuarios[serviceId];
    }
    return defaultProntuario(serviceId);
  };

  const addProntuarioEvolution = (serviceId: string, evolution: Omit<ProntuarioEvolution, 'id'>) => {
    const current = getProntuario(serviceId);
    const newEvo: ProntuarioEvolution = {
      ...evolution,
      id: 'evo-' + Date.now()
    };
    
    // Auto-update hours in service actualHours if hoursSpent is passed
    if (evolution.hoursSpent && evolution.hoursSpent > 0) {
      updateService(serviceId, {
        actualHours: Math.round(((services.find(s => s.id === serviceId)?.actualHours || 0) + evolution.hoursSpent) * 10) / 10
      });
    }

    setProntuarios(prev => ({
      ...prev,
      [serviceId]: {
        ...current,
        lastExamDate: evolution.date,
        evolutions: [newEvo, ...current.evolutions]
      }
    }));
  };

  const deleteProntuarioEvolution = (serviceId: string, evolutionId: string) => {
    const current = getProntuario(serviceId);
    setProntuarios(prev => ({
      ...prev,
      [serviceId]: {
        ...current,
        evolutions: current.evolutions.filter(e => e.id !== evolutionId)
      }
    }));
  };

  const addProntuarioPrescription = (serviceId: string, prescription: Omit<ServicePrescription, 'id'>) => {
    const current = getProntuario(serviceId);
    const newPrx: ServicePrescription = {
      ...prescription,
      id: 'prx-' + Date.now()
    };
    setProntuarios(prev => ({
      ...prev,
      [serviceId]: {
        ...current,
        prescriptions: [...current.prescriptions, newPrx]
      }
    }));
  };

  const toggleProntuarioPrescription = (serviceId: string, prescriptionId: string) => {
    const current = getProntuario(serviceId);
    setProntuarios(prev => ({
      ...prev,
      [serviceId]: {
        ...current,
        prescriptions: current.prescriptions.map(p => 
          p.id === prescriptionId ? { ...p, completed: !p.completed } : p
        )
      }
    }));
  };

  const updateProntuarioDetails = (serviceId: string, details: Partial<ServiceProntuario>) => {
    const current = getProntuario(serviceId);
    setProntuarios(prev => ({
      ...prev,
      [serviceId]: {
        ...current,
        ...details
      }
    }));
  };

  // Metrics computation & Dev Calculations
  const metrics = useMemo(() => {
    const totalRevenue = services.reduce((acc, s) => acc + s.grossValue, 0);
    const totalReceived = services.reduce((acc, s) => {
      if (s.paymentStatus === 'pago') return acc + s.grossValue;
      if (s.installments) {
        const paidInstallments = s.installments.filter(i => i.paid).reduce((sum, i) => sum + i.value, 0);
        return acc + paidInstallments;
      }
      return acc;
    }, 0);
    const totalPendingRevenue = totalRevenue - totalReceived;

    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const paidExpenses = expenses.filter(e => e.status === 'pago').reduce((acc, e) => acc + e.amount, 0);
    const pendingExpenses = totalExpenses - paidExpenses;

    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const totalEstimatedHours = services.reduce((acc, s) => acc + s.estimatedHours, 0);
    const totalActualHours = services.reduce((acc, s) => acc + s.actualHours, 0);

    // Dev specific metrics
    const totalDevHourlyRateEffective = totalActualHours > 0 ? netProfit / totalActualHours : 0;
    const hoursEfficiencyRatio = totalActualHours > 0 ? (totalEstimatedHours / totalActualHours) * 100 : 100;
    const burnOverrunServicesCount = services.filter(s => s.actualHours > s.estimatedHours).length;
    const averageProjectProfit = services.length > 0 ? netProfit / services.length : 0;

    const activeProjectsCount = services.filter(s => s.projectStatus === 'em_andamento' || s.projectStatus === 'em_revisao').length;
    const completedProjectsCount = services.filter(s => s.projectStatus === 'concluido').length;
    const activeClientsCount = clients.filter(c => c.status === 'ativo').length;

    const tasksCount = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'todo').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      review: tasks.filter(t => t.status === 'review').length,
      done: tasks.filter(t => t.status === 'done').length,
    };

    return {
      totalRevenue,
      totalReceived,
      totalPendingRevenue,
      totalExpenses,
      paidExpenses,
      pendingExpenses,
      netProfit,
      profitMargin,
      totalEstimatedHours,
      totalActualHours,
      totalDevHourlyRateEffective,
      hoursEfficiencyRatio,
      burnOverrunServicesCount,
      averageProjectProfit,
      activeProjectsCount,
      completedProjectsCount,
      activeClientsCount,
      tasksCount,
    };
  }, [services, expenses, tasks, clients]);

  // Reset & Backup
  const resetToDefault = () => {
    setServices(initialServices);
    setExpenses(initialExpenses);
    setTasks(initialTasks);
    setMilestones(initialMilestones);
    setSpreadsheetTabs(initialSpreadsheetTabs);
    setClients(initialClients);
    setProntuarios(initialProntuarios);
    setActiveSheetId(initialSpreadsheetTabs[0].id);
    localStorage.clear();
  };

  const exportBackupJson = () => {
    const data = {
      date: new Date().toISOString(),
      services,
      expenses,
      tasks,
      milestones,
      spreadsheetTabs,
      clients,
      prontuarios
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datechnologia-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.services) setServices(parsed.services);
      if (parsed.expenses) setExpenses(parsed.expenses);
      if (parsed.tasks) setTasks(parsed.tasks);
      if (parsed.milestones) setMilestones(parsed.milestones);
      if (parsed.spreadsheetTabs) setSpreadsheetTabs(parsed.spreadsheetTabs);
      if (parsed.clients) setClients(parsed.clients);
      if (parsed.prontuarios) setProntuarios(parsed.prontuarios);
      return true;
    } catch (e) {
      console.error('Failed to import backup json:', e);
      return false;
    }
  };

  return (
    <DataContext.Provider
      value={{
        services,
        addService,
        updateService,
        deleteService,
        expenses,
        addExpense,
        updateExpense,
        deleteExpense,
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskTimer,
        toggleSubtask,
        milestones,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        spreadsheetTabs,
        activeSheetId,
        setActiveSheetId,
        updateCell,
        addRow,
        deleteRow,
        addColumn,
        addSheet,
        deleteSheet,
        importCsvToSheet,
        clients,
        addClient,
        updateClient,
        prontuarios,
        getProntuario,
        addProntuarioEvolution,
        deleteProntuarioEvolution,
        addProntuarioPrescription,
        toggleProntuarioPrescription,
        updateProntuarioDetails,
        metrics,
        resetToDefault,
        exportBackupJson,
        importBackupJson
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

