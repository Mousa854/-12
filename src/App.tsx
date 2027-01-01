/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BottomNavigation, DesktopSidebar } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { UndoToast } from './components/UndoToast';
import { useExpenseStore } from './store/useExpenseStore';
import { AppRoute } from './types';
import { HomeView } from './views/HomeView';

const QuartersView = lazy(() =>
  import('./views/QuartersView').then((m) => ({ default: m.QuartersView }))
);
const HistoryView = lazy(() =>
  import('./views/HistoryView').then((m) => ({ default: m.HistoryView }))
);
const SettingsView = lazy(() =>
  import('./views/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const NewBudgetModal = lazy(() =>
  import('./components/NewBudgetModal').then((m) => ({ default: m.NewBudgetModal }))
);

function ViewFallback() {
  return (
    <div className="flex flex-col gap-4 animate-pulse" aria-hidden="true">
      <div className="h-8 w-44 rounded-xl bg-app-surface-high/70" />
      <div className="h-36 w-full rounded-[20px] bg-app-surface-high/60" />
      <div className="h-24 w-full rounded-[20px] bg-app-surface-high/50" />
    </div>
  );
}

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

        <Suspense fallback={<ViewFallback />}>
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
        </Suspense>
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <BottomNavigation activeRoute={activeRoute} onNavigate={handleNavigate} />

      {/* New Budget Cycle Modal */}
      {newBudgetModalOpen && (
        <Suspense fallback={null}>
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
        </Suspense>
      )}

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
