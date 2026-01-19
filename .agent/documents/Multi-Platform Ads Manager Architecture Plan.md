# Universal Ads Manager Execution Plan

We will execute the implementation of the Ads Manager module, starting with the Database and Meta Adapter as specified.

## Part 1: Database Migration

**File:** `supabase/migrations/20260117000001_create_ad_integrations.sql`

We will create the `ad_integrations` table to store credentials and settings, linked strictly to clients.

```sql
CREATE TABLE ad_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'meta',
  credentials JSONB NOT NULL,
  settings JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS policies
```

## Part 2: Meta Adapter (The Logic)

**File:** `src/lib/adapters/meta-adapter.ts`

We will implement the `fetchMetaCampaigns` function with the specific business logic for result calculation.

*   **API Call:** `GET /{ad_account_id}/campaigns` with `insights` fields.
*   **Normalization:**
    *   `spend`, `impressions`, `cpm`, `cpc`, `ctr`, `frequency` -> Direct mapping.
    *   `result` -> Calculated using the `getResult` logic (Leads vs Traffic vs Awareness).
    *   `cost_per_result` -> `spend / result`.

## Part 3: UI Implementation

Once the backend foundation is ready, we will build the Client-Centric UI:

1.  **Ads Landing (`/ads`)**: A grid of Client Cards showing integration status.
2.  **Client Dashboard (`/ads/:clientId`)**:
    *   **Connect Button**: To input Meta credentials.
    *   **Live Data Table**: Renders the normalized data fetched by the adapter, with columns controlled by the user's "Customize View" settings.
