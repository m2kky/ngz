# Client-Side Filtering & Analytics Implementation Plan

We will upgrade the Ads Dashboard with local filtering and visual analytics.

## 1. Install Dependencies
*   **Action:** Install `recharts` to enable data visualization.

## 2. Component Implementation

### A. `AdsFilters` Component
**File:** `src/features/ads/components/AdsFilters.tsx`
A control bar for filtering the campaign list.

*   **Props:** `filters`, `onFilterChange`, `availableAccounts`.
*   **Elements:**
    *   `Input` for text search.
    *   `Select` for Status (All, ACTIVE, PAUSED, ARCHIVED).
    *   `Select` for Ad Account filtering.

### B. `AdsAnalytics` Component
**File:** `src/features/ads/components/AdsAnalytics.tsx`
A visual dashboard summarizing the filtered dataset.

*   **Calculations:** Dynamic aggregation of Spend, Results, CPC, CTR.
*   **Visuals:**
    *   **Summary Cards:** Key metrics at a glance.
    *   **Charts:**
        *   Bar Chart: Top 5 Campaigns.
        *   Line/Composed Chart: Spend vs Results.
        *   Pie Chart: Spend by Account.
*   **Interaction:** Collapsible section to save space.

### C. Page Integration (`ClientAdsPage.tsx`)
*   **State:** Manage filter state locally.
*   **Logic:**
    *   `useMemo` to filter the raw API data based on search text, status, and account ID.
    *   Extract unique accounts for the filter dropdown.
*   **Render:**
    *   Show Analytics (top) -> Filters (middle) -> Table (bottom).
    *   Pass the *filtered* data to both Analytics and Table components.

## 3. Execution Order
1.  `npm install recharts`
2.  Create `AdsFilters.tsx`
3.  Create `AdsAnalytics.tsx`
4.  Refactor `ClientAdsPage.tsx`
