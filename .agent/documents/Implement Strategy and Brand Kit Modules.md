## Implementation Plan for Strategy & Brand Kit Modules

### Phase 1: Database Migration
1. Create migration file `supabase/migrations/20260117000000_create_strategies_brandkits.sql` with:
   - `strategies` table (SOSTAC model with buyer_personas JSONB)
   - `brand_kits` table (visual identity with voice_sliders, colors, typography JSONB)
   - Both tables include `workspace_id` for multi-tenancy
   - RLS policies for authenticated users

### Phase 2: Frontend Implementation

#### Strategies Page (`src/features/strategy/pages/StrategyPage.tsx`)
- **Data Fetching**: Create `useStrategies` hook with Supabase queries (join clients)
- **List View**: Use existing `DataTable` component to display Title, Client, Status
- **Create/Edit Modal**: 
  - Tabs component for SOSTAC sections (Situation, Objectives, Strategy, Tactics, Action, Control)
  - Dynamic buyer personas management (add/remove)
  - Status selector
- **Integration**: Replace current placeholder content with functional implementation

#### Brand Kits Page (`src/features/brand-kit/pages/BrandKitPage.tsx`)
- **Data Fetching**: Create `useBrandKits` hook with Supabase queries (join clients)
- **List View**: Grid of cards showing Client Name & Color Palette preview
- **Detail View**:
  - Readonly Range Sliders for tone of voice (0-100 scales)
  - Color palette with copy-to-clipboard functionality
  - Typography listing
  - Guidelines image gallery
- **Create/Edit Modal**: Form for all brand kit fields with JSONB handling

### Phase 3: TypeScript Types & Utilities
- Update `database.types.ts` with new table types
- Create utility functions for JSONB validation/parsing
- Add clipboard utility for color hex codes

### Phase 4: Testing & Verification
- Run migration via Supabase MCP
- Test CRUD operations
- Verify TypeScript compilation