/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BottomNavigation, DesktopSidebar } from './components/Navigation';
import { NewBudgetModal } from './components/NewBudgetModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { UndoToast } from './components/UndoToast';
import { useExpenseStore } from './store/useExpenseStore';
import { AppRoute } from './types';
import { HistoryView } from './views/HistoryView';
import { HomeView } from './views/HomeView';
import { QuartersView } from './views/QuartersView';
import { SettingsView } from './views/SettingsView';

const VALID_ROUTES: AppRoute[] = ['home', 'quarters', 'history', 'settings'];

function getRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_ROUTES.includes(hash as AppRoute) ? (hash as AppRoute) : 'home';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() => getRouteFromHash());
  const [newBudgetModalOpen, setNewBudgetModalOpen] = useState(false);

  const {
    settings,
    transactions,
    activeCycle,
    cycles,
    activeCycleTransactions,
    archivedCycles,
    weeklyShareSYP,
    weekSummaries,
    activeWeekSummary,
    leakTodaySYP,
    lastDeleted,
    addTransaction,
    deleteTransaction,
    undoDelete,
    dismissUndo,
    updateSettings,
    setActiveWeek,
    startNewBudgetCycle,
    resetDemoData,
    clearAllTransactions,
  } = useExpenseStore();

  const currentSpentSYP = weekSummaries.reduce((sum, w) => sum + w.spentSYP, 0);

  useEffect(() => {
    const syncFromHistory = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash === 'new-budget') {
        setNewBudgetModalOpen(true);
        return;
      }
      setNewBudgetModalOpen(false);
      setActiveRoute(VALID_ROUTES.includes(hash as AppRoute) ? (hash as AppRoute) : 'home');
    };

    window.addEventListener('popstate', syncFromHistory);
    window.addEventListener('hashchange', syncFromHistory);
    return () => {
      window.removeEventListener('popstate', syncFromHistory);
      window.removeEventListener('hashchange', syncFromHistory);
    };
  }, []);

  const handleNavigate = useCallback((route: AppRoute) => {
    setNewBudgetModalOpen(false);
    setActiveRoute(route);
    const targetHash = `#${route}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState({ route }, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenNewBudgetModal = useCallback(() => {
    setNewBudgetModalOpen(true);
    if (window.location.hash !== '#new-budget') {
      window.history.pushState({ modal: 'new-budget', route: activeRoute }, '', '#new-budget');
    }
  }, [activeRoute]);

  const handleCloseNewBudgetModal = useCallback(() => {
    setNewBudgetModalOpen(false);
    if (window.location.hash === '#new-budget') {
      window.history.back();
    }
  }, []);

  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-app-canvas text-app-text flex flex-col lg:flex-row transition-colors duration-200 pt-safe px-safe"
    >
      <OfflineIndicator />
      {/* Desktop RTL Sidebar Rail */}
      <DesktopSidebar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        activeWeek={settings.activeWeek}
        remainingSYP={activeWeekSummary.remainingSYP}
        useEasternDigits={settings.useEasternDigits}
      />

      {/* Main Content Container */}
      <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-3.5 min-[380px]:px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 sm:pt-6 lg:pt-8 pb-24 sm:pb-28 lg:pb-10">
        {activeRoute === 'home' && (
          <HomeView
            settings={settings}
            activeWeekSummary={activeWeekSummary}
            leakTodaySYP={leakTodaySYP}
            recentTransactions={activeCycleTransactions.slice(0, 4)}
            onAddTransaction={addTransaction}
            onDeleteTransaction={deleteTransaction}
            onNavigate={handleNavigate}
          />
        )}

        {activeRoute === 'quarters' && (
          <QuartersView
            settings={settings}
            activeCycle={activeCycle}
            archivedCycles={archivedCycles}
            weeklyShareSYP={weeklyShareSYP}
            weekSummaries={weekSummaries}
            onSetActiveWeek={setActiveWeek}
            onOpenNewBudgetModal={handleOpenNewBudgetModal}
          />
        )}

        {activeRoute === 'history' && (
          <HistoryView
            settings={settings}
            transactions={transactions}
            cycles={cycles}
            activeCycleId={activeCycle.id}
            onDeleteTransaction={deleteTransaction}
          />
        )}

        {activeRoute === 'settings' && (
          <SettingsView
            settings={settings}
            transactionCount={transactions.length}
            onUpdateSettings={updateSettings}
            onOpenNewBudgetModal={handleOpenNewBudgetModal}
            onResetDemoData={resetDemoData}
            onClearAllTransactions={clearAllTransactions}
          />
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <BottomNavigation activeRoute={activeRoute} onNavigate={handleNavigate} />

      {/* New Budget Cycle Modal */}
      <NewBudgetModal
        open={newBudgetModalOpen}
        onClose={handleCloseNewBudgetModal}
        activeCycle={activeCycle}
        nextCycleIndex={cycles.length + 1}
        currentMonthlyBudgetSYP={settings.monthlyBudgetSYP}
        currentSpentSYP={currentSpentSYP}
        currentTransactionCount={activeCycleTransactions.length}
        useEasternDigits={settings.useEasternDigits}
        onConfirm={(input) => {
          startNewBudgetCycle(input);
          setNewBudgetModalOpen(false);
          setActiveRoute('quarters');
          window.history.replaceState({ route: 'quarters' }, '', '#quarters');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Undo Delete Toast */}
      <UndoToast
        transaction={lastDeleted}
        useEasternDigits={settings.useEasternDigits}
        onUndo={undoDelete}
        onDismiss={dismissUndo}
      />
    </div>
  );
}
