import React, { useState } from 'react';
import { DataProvider } from './context/DataContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';

// Views
import { OverviewView } from './components/views/OverviewView';
import { SpreadsheetView } from './components/views/SpreadsheetView';
import { ServicesView } from './components/views/ServicesView';
import { ExpensesView } from './components/views/ExpensesView';
import { TasksView } from './components/views/TasksView';
import { ScheduleView } from './components/views/ScheduleView';
import { ClientsView } from './components/views/ClientsView';
import { FinancialReportView } from './components/views/FinancialReportView';
import { ProntuarioView } from './components/views/ProntuarioView';
import { DevProfitCalculatorView } from './components/views/DevProfitCalculatorView';

// Modals
import { ServiceModal } from './components/modals/ServiceModal';
import { ExpenseModal } from './components/modals/ExpenseModal';
import { TaskModal } from './components/modals/TaskModal';
import { InvoiceModal } from './components/modals/InvoiceModal';
import { MilestoneModal } from './components/modals/MilestoneModal';
import { ProntuarioEvolutionModal } from './components/modals/ProntuarioEvolutionModal';

import { ServiceContract, ExpenseItem, TaskItem, ProjectMilestone } from './types';

function DashboardContent() {
  const [currentView, setCurrentView] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected Service for Prontuario deep-link
  const [selectedProntuarioServiceId, setSelectedProntuarioServiceId] = useState<string | undefined>(undefined);

  // Modal states
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<ServiceContract | undefined>(undefined);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<ExpenseItem | undefined>(undefined);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskItem | undefined>(undefined);

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceService, setInvoiceService] = useState<ServiceContract | null>(null);

  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [milestoneToEdit, setMilestoneToEdit] = useState<ProjectMilestone | undefined>(undefined);

  const [isEvolutionModalOpen, setIsEvolutionModalOpen] = useState(false);
  const [evolutionServiceId, setEvolutionServiceId] = useState<string | undefined>(undefined);

  // Handlers for opening modals
  const handleOpenServiceModal = (service?: ServiceContract) => {
    setServiceToEdit(service);
    setIsServiceModalOpen(true);
  };

  const handleOpenExpenseModal = (expense?: ExpenseItem) => {
    setExpenseToEdit(expense);
    setIsExpenseModalOpen(true);
  };

  const handleOpenTaskModal = (task?: TaskItem) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenInvoiceModal = (service: ServiceContract) => {
    setInvoiceService(service);
    setIsInvoiceModalOpen(true);
  };

  const handleOpenMilestoneModal = (milestone?: ProjectMilestone) => {
    setMilestoneToEdit(milestone);
    setIsMilestoneModalOpen(true);
  };

  const handleOpenEvolutionModal = (serviceId?: string) => {
    setEvolutionServiceId(serviceId);
    setIsEvolutionModalOpen(true);
  };

  const handleNavigateToProntuario = (serviceId: string) => {
    setSelectedProntuarioServiceId(serviceId);
    setCurrentView('prontuario');
  };

  return (
    <div className="flex min-h-screen bg-slate-950 font-sans text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} onSelectView={setCurrentView} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentView={currentView}
          onSelectView={setCurrentView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenServiceModal={() => handleOpenServiceModal()}
          onOpenExpenseModal={() => handleOpenExpenseModal()}
          onOpenTaskModal={() => handleOpenTaskModal()}
          onOpenEvolutionModal={() => handleOpenEvolutionModal()}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {currentView === 'overview' && (
            <OverviewView
              onSelectView={setCurrentView}
              onOpenServiceModal={() => handleOpenServiceModal()}
              onOpenExpenseModal={() => handleOpenExpenseModal()}
              onOpenTaskModal={() => handleOpenTaskModal()}
              onOpenProntuario={handleNavigateToProntuario}
            />
          )}

          {currentView === 'prontuario' && (
            <ProntuarioView
              initialServiceId={selectedProntuarioServiceId}
              onOpenEvolutionModal={handleOpenEvolutionModal}
            />
          )}

          {currentView === 'calculator' && (
            <DevProfitCalculatorView
              onNavigateToProntuario={handleNavigateToProntuario}
            />
          )}

          {currentView === 'spreadsheet' && <SpreadsheetView />}

          {currentView === 'services' && (
            <ServicesView
              onOpenServiceModal={handleOpenServiceModal}
              onOpenInvoiceModal={handleOpenInvoiceModal}
              onOpenProntuario={handleNavigateToProntuario}
            />
          )}

          {currentView === 'expenses' && (
            <ExpensesView onOpenExpenseModal={handleOpenExpenseModal} />
          )}

          {currentView === 'tasks' && (
            <TasksView onOpenTaskModal={handleOpenTaskModal} />
          )}

          {currentView === 'schedule' && (
            <ScheduleView onOpenMilestoneModal={handleOpenMilestoneModal} />
          )}

          {currentView === 'clients' && (
            <ClientsView onSelectView={setCurrentView} />
          )}

          {currentView === 'reports' && <FinancialReportView />}
        </main>
      </div>

      {/* Interactive Modals */}
      <ServiceModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        serviceToEdit={serviceToEdit}
      />

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        expenseToEdit={expenseToEdit}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        taskToEdit={taskToEdit}
      />

      <InvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        service={invoiceService}
      />

      <MilestoneModal
        isOpen={isMilestoneModalOpen}
        onClose={() => setIsMilestoneModalOpen(false)}
        milestoneToEdit={milestoneToEdit}
      />

      <ProntuarioEvolutionModal
        isOpen={isEvolutionModalOpen}
        onClose={() => setIsEvolutionModalOpen(false)}
        defaultServiceId={evolutionServiceId}
      />
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <DashboardContent />
    </DataProvider>
  );
}
