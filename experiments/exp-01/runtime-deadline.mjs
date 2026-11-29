export function remainingBudgetMs(startedAtMs, budgetMs, nowMs = Date.now()) {
  return Math.max(0, budgetMs - Math.max(0, nowMs - startedAtMs));
}
