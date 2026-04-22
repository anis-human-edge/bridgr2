-- ============================================================================
-- Bridgr — Migration 002 — Row-Level Security Policies
-- ============================================================================
-- SPEC-004: RLS policies for all 25 tables.
--
-- Principles:
--   - Managers (current_user_role() = 'manager') bypass all restrictions.
--   - Fail closed: return empty, never 403.
--   - auth.uid() is the authenticated user UUID.
--   - Multiple SELECT policies per table combine with OR.
--   - Policies named: {table}_{operation}_{who}
--
-- Split into sections matching the schema:
--   1. Core identity (users, brands, creators)
--   2. Creator sub-tables (platform_links, featured_content)
--   3. Products
--   4. Cycles + AI audits + scores
--   5. Reactions + signals
--   6. Deals + content + affiliate
--   7. Messaging
--   8. Subscriptions + payouts
--   9. Disputes
--  10. Manager audit trail
--  11. Events
-- ============================================================================


-- ============================================================================
-- 1. USERS
-- ============================================================================

-- SELECT: own row
create policy users_select_own
  on public.users for select
  using (id = auth.uid());

-- SELECT: managers see all
create policy users_select_manager
  on public.users for select
  using (current_user_role() = 'manager');

-- INSERT: authenticated users can insert their own row (onboarding)
create policy users_insert_own
  on public.users for insert
  with check (id = auth.uid());

-- UPDATE: own row, but role and suspended are protected at app layer
create policy users_update_own
  on public.users for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- UPDATE: managers can update any user
create policy users_update_manager
  on public.users for update
  using (current_user_role() = 'manager');

-- No DELETE policy: cascades from auth.users


-- ============================================================================
-- 2. BRANDS
-- ============================================================================

-- SELECT: manager sees all
create policy brands_select_manager
  on public.brands for select
  using (current_user_role() = 'manager');

-- SELECT: own brand
create policy brands_select_own
  on public.brands for select
  using (user_id = auth.uid());

-- SELECT: open_all and product_only visible to all authenticated
create policy brands_select_open
  on public.brands for select
  using (
    visibility_level in ('open_all', 'product_only')
    and application_status = 'approved'
  );

-- SELECT: selective visible to recognised-tier creators in matching category
create policy brands_select_selective
  on public.brands for select
  using (
    visibility_level = 'selective'
    and application_status = 'approved'
    and exists (
      select 1 from public.creators c
      join public.creator_cycle_scores ccs on ccs.creator_id = c.id
      where c.user_id = auth.uid()
        and ccs.tier = 'recognised'
        and c.product_categories && array[brands.category]
    )
  );

-- INSERT: brand-role users, own user_id
create policy brands_insert_own
  on public.brands for insert
  with check (
    user_id = auth.uid()
    and current_user_role() = 'brand'
  );

-- UPDATE: own brand
create policy brands_update_own
  on public.brands for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- UPDATE: manager
create policy brands_update_manager
  on public.brands for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 3. CREATORS
-- ============================================================================

-- SELECT: manager sees all
create policy creators_select_manager
  on public.creators for select
  using (current_user_role() = 'manager');

-- SELECT: own creator profile
create policy creators_select_own
  on public.creators for select
  using (user_id = auth.uid());

-- SELECT: open_all visible to everyone authenticated
create policy creators_select_open_all
  on public.creators for select
  using (
    visibility_level = 'open_all'
    and application_status = 'approved'
  );

-- SELECT: open_to_brands visible to brand-role users
create policy creators_select_open_to_brands
  on public.creators for select
  using (
    visibility_level = 'open_to_brands'
    and application_status = 'approved'
    and current_user_role() = 'brand'
  );

-- SELECT: selective visible to brands whose products the creator has engaged with
create policy creators_select_selective
  on public.creators for select
  using (
    visibility_level = 'selective'
    and application_status = 'approved'
    and exists (
      select 1 from public.product_reactions pr
      join public.products p on p.id = pr.product_id
      join public.brands b on b.id = p.brand_id
      where pr.creator_id = creators.id
        and b.user_id = auth.uid()
    )
  );

-- INSERT: creator-role users, own user_id
create policy creators_insert_own
  on public.creators for insert
  with check (
    user_id = auth.uid()
    and current_user_role() = 'creator'
  );

-- UPDATE: own profile
create policy creators_update_own
  on public.creators for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- UPDATE: manager
create policy creators_update_manager
  on public.creators for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 4. PLATFORM LINKS
-- ============================================================================

-- SELECT: all authenticated (visibility filtering at creator level)
create policy platform_links_select_authenticated
  on public.platform_links for select
  using (auth.uid() is not null);

-- INSERT: creator who owns it
create policy platform_links_insert_own
  on public.platform_links for insert
  with check (
    exists (
      select 1 from public.creators c
      where c.id = platform_links.creator_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: creator who owns it
create policy platform_links_update_own
  on public.platform_links for update
  using (
    exists (
      select 1 from public.creators c
      where c.id = platform_links.creator_id
        and c.user_id = auth.uid()
    )
  );

-- DELETE: creator who owns it
create policy platform_links_delete_own
  on public.platform_links for delete
  using (
    exists (
      select 1 from public.creators c
      where c.id = platform_links.creator_id
        and c.user_id = auth.uid()
    )
  );


-- ============================================================================
-- 5. FEATURED CONTENT
-- ============================================================================

-- SELECT: all authenticated (visibility filtering at creator level)
create policy featured_content_select_authenticated
  on public.featured_content for select
  using (auth.uid() is not null);

-- INSERT: creator who owns it
create policy featured_content_insert_own
  on public.featured_content for insert
  with check (
    exists (
      select 1 from public.creators c
      where c.id = featured_content.creator_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: creator who owns it
create policy featured_content_update_own
  on public.featured_content for update
  using (
    exists (
      select 1 from public.creators c
      where c.id = featured_content.creator_id
        and c.user_id = auth.uid()
    )
  );

-- DELETE: creator who owns it
create policy featured_content_delete_own
  on public.featured_content for delete
  using (
    exists (
      select 1 from public.creators c
      where c.id = featured_content.creator_id
        and c.user_id = auth.uid()
    )
  );


-- ============================================================================
-- 6. PRODUCTS
-- ============================================================================

-- SELECT: manager sees all
create policy products_select_manager
  on public.products for select
  using (current_user_role() = 'manager');

-- SELECT: brand owner sees own products (all statuses)
create policy products_select_brand_owner
  on public.products for select
  using (
    exists (
      select 1 from public.brands b
      where b.id = products.brand_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: public products visible to all authenticated (must be approved)
create policy products_select_public
  on public.products for select
  using (
    visibility_level = 'public'
    and status = 'approved'
  );

-- SELECT: registered_creators visible to creator-role (must be approved)
create policy products_select_registered_creators
  on public.products for select
  using (
    visibility_level = 'registered_creators'
    and status = 'approved'
    and current_user_role() = 'creator'
  );

-- invite_only: only brand owner + managers (covered above)

-- INSERT: brand role, must own the brand
create policy products_insert_brand_owner
  on public.products for insert
  with check (
    current_user_role() = 'brand'
    and exists (
      select 1 from public.brands b
      where b.id = products.brand_id
        and b.user_id = auth.uid()
    )
  );

-- UPDATE: brand owner
create policy products_update_brand_owner
  on public.products for update
  using (
    exists (
      select 1 from public.brands b
      where b.id = products.brand_id
        and b.user_id = auth.uid()
    )
  );

-- UPDATE: manager
create policy products_update_manager
  on public.products for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 7. CYCLES
-- ============================================================================

-- SELECT: all authenticated
create policy cycles_select_authenticated
  on public.cycles for select
  using (auth.uid() is not null);

-- INSERT: managers only
create policy cycles_insert_manager
  on public.cycles for insert
  with check (current_user_role() = 'manager');

-- UPDATE: managers only
create policy cycles_update_manager
  on public.cycles for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 8. AI AUDITS
-- ============================================================================

-- SELECT: brand owner of audited product
create policy ai_audits_select_brand_owner
  on public.ai_audits for select
  using (
    exists (
      select 1 from public.products p
      join public.brands b on b.id = p.brand_id
      where p.id = ai_audits.product_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy ai_audits_select_manager
  on public.ai_audits for select
  using (current_user_role() = 'manager');

-- No INSERT policy for users: service role only (Inngest jobs)


-- ============================================================================
-- 9. PRODUCT CYCLE SCORES
-- ============================================================================

-- SELECT: brand owner of the product
create policy product_cycle_scores_select_brand_owner
  on public.product_cycle_scores for select
  using (
    exists (
      select 1 from public.products p
      join public.brands b on b.id = p.brand_id
      where p.id = product_cycle_scores.product_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy product_cycle_scores_select_manager
  on public.product_cycle_scores for select
  using (current_user_role() = 'manager');

-- INSERT/UPDATE: service role / managers only
create policy product_cycle_scores_insert_manager
  on public.product_cycle_scores for insert
  with check (current_user_role() = 'manager');

create policy product_cycle_scores_update_manager
  on public.product_cycle_scores for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 10. CREATOR CYCLE SCORES
-- ============================================================================

-- SELECT: creator who owns the score
create policy creator_cycle_scores_select_own
  on public.creator_cycle_scores for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = creator_cycle_scores.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy creator_cycle_scores_select_manager
  on public.creator_cycle_scores for select
  using (current_user_role() = 'manager');

-- INSERT/UPDATE: service role / managers only
create policy creator_cycle_scores_insert_manager
  on public.creator_cycle_scores for insert
  with check (current_user_role() = 'manager');

create policy creator_cycle_scores_update_manager
  on public.creator_cycle_scores for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 11. PRODUCT REACTIONS
-- ============================================================================

-- SELECT: brand owner of the product
create policy product_reactions_select_brand_owner
  on public.product_reactions for select
  using (
    exists (
      select 1 from public.products p
      join public.brands b on b.id = p.brand_id
      where p.id = product_reactions.product_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: creator who created the reaction
create policy product_reactions_select_own
  on public.product_reactions for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = product_reactions.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy product_reactions_select_manager
  on public.product_reactions for select
  using (current_user_role() = 'manager');

-- INSERT: creator role only
create policy product_reactions_insert_creator
  on public.product_reactions for insert
  with check (
    current_user_role() = 'creator'
    and exists (
      select 1 from public.creators c
      where c.id = product_reactions.creator_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: creator who created it (for toggling likes)
create policy product_reactions_update_own
  on public.product_reactions for update
  using (
    exists (
      select 1 from public.creators c
      where c.id = product_reactions.creator_id
        and c.user_id = auth.uid()
    )
  );


-- ============================================================================
-- 12. BRAND CREATOR SIGNALS
-- ============================================================================

-- SELECT: brand who created the signal
create policy brand_creator_signals_select_brand_owner
  on public.brand_creator_signals for select
  using (
    exists (
      select 1 from public.brands b
      where b.id = brand_creator_signals.brand_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy brand_creator_signals_select_manager
  on public.brand_creator_signals for select
  using (current_user_role() = 'manager');

-- INSERT: brand role, own brand_id
create policy brand_creator_signals_insert_brand_owner
  on public.brand_creator_signals for insert
  with check (
    current_user_role() = 'brand'
    and exists (
      select 1 from public.brands b
      where b.id = brand_creator_signals.brand_id
        and b.user_id = auth.uid()
    )
  );


-- ============================================================================
-- 13. DEALS
-- ============================================================================

-- SELECT: brand party to the deal
create policy deals_select_brand_party
  on public.deals for select
  using (
    exists (
      select 1 from public.brands b
      where b.id = deals.brand_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: creator party to the deal
create policy deals_select_creator_party
  on public.deals for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = deals.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy deals_select_manager
  on public.deals for select
  using (current_user_role() = 'manager');

-- INSERT: brand or creator party
create policy deals_insert_brand_party
  on public.deals for insert
  with check (
    exists (
      select 1 from public.brands b
      where b.id = deals.brand_id
        and b.user_id = auth.uid()
    )
  );

create policy deals_insert_creator_party
  on public.deals for insert
  with check (
    exists (
      select 1 from public.creators c
      where c.id = deals.creator_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: brand party
create policy deals_update_brand_party
  on public.deals for update
  using (
    exists (
      select 1 from public.brands b
      where b.id = deals.brand_id
        and b.user_id = auth.uid()
    )
  );

-- UPDATE: creator party
create policy deals_update_creator_party
  on public.deals for update
  using (
    exists (
      select 1 from public.creators c
      where c.id = deals.creator_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: manager
create policy deals_update_manager
  on public.deals for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 14. DEAL CONTENT
-- ============================================================================

-- SELECT: brand or creator party to parent deal
create policy deal_content_select_brand_party
  on public.deal_content for select
  using (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = deal_content.deal_id
        and b.user_id = auth.uid()
    )
  );

create policy deal_content_select_creator_party
  on public.deal_content for select
  using (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = deal_content.deal_id
        and c.user_id = auth.uid()
    )
  );

create policy deal_content_select_manager
  on public.deal_content for select
  using (current_user_role() = 'manager');

-- INSERT: creator party (submits content)
create policy deal_content_insert_creator_party
  on public.deal_content for insert
  with check (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = deal_content.deal_id
        and c.user_id = auth.uid()
    )
  );

-- INSERT: brand party (can also create content entries)
create policy deal_content_insert_brand_party
  on public.deal_content for insert
  with check (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = deal_content.deal_id
        and b.user_id = auth.uid()
    )
  );

-- UPDATE: creator party (submit content)
create policy deal_content_update_creator_party
  on public.deal_content for update
  using (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = deal_content.deal_id
        and c.user_id = auth.uid()
    )
  );

-- UPDATE: brand party (rate content)
create policy deal_content_update_brand_party
  on public.deal_content for update
  using (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = deal_content.deal_id
        and b.user_id = auth.uid()
    )
  );

-- UPDATE: manager
create policy deal_content_update_manager
  on public.deal_content for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 15. AFFILIATE LINKS
-- ============================================================================

-- SELECT: brand or creator party to parent deal
create policy affiliate_links_select_brand_party
  on public.affiliate_links for select
  using (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = affiliate_links.deal_id
        and b.user_id = auth.uid()
    )
  );

create policy affiliate_links_select_creator_party
  on public.affiliate_links for select
  using (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = affiliate_links.deal_id
        and c.user_id = auth.uid()
    )
  );

create policy affiliate_links_select_manager
  on public.affiliate_links for select
  using (current_user_role() = 'manager');

-- No INSERT/UPDATE for users: service role only


-- ============================================================================
-- 16. AFFILIATE EVENTS
-- ============================================================================

-- SELECT: brand or creator party to parent deal
create policy affiliate_events_select_brand_party
  on public.affiliate_events for select
  using (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = affiliate_events.deal_id
        and b.user_id = auth.uid()
    )
  );

create policy affiliate_events_select_creator_party
  on public.affiliate_events for select
  using (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = affiliate_events.deal_id
        and c.user_id = auth.uid()
    )
  );

create policy affiliate_events_select_manager
  on public.affiliate_events for select
  using (current_user_role() = 'manager');

-- No INSERT/UPDATE for users: service role only


-- ============================================================================
-- 17. MESSAGE THREADS
-- ============================================================================

-- SELECT: brand party
create policy message_threads_select_brand_party
  on public.message_threads for select
  using (
    exists (
      select 1 from public.brands b
      where b.id = message_threads.brand_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: creator party
create policy message_threads_select_creator_party
  on public.message_threads for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = message_threads.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy message_threads_select_manager
  on public.message_threads for select
  using (current_user_role() = 'manager');

-- INSERT: gated by deal/match/promote_intent existence
-- Helper function to validate message thread creation
create or replace function public.can_create_message_thread(
  p_brand_id uuid,
  p_creator_id uuid,
  p_unlock_source text
) returns boolean as $$
begin
  -- deal: must have an active or completed deal between brand and creator
  if p_unlock_source = 'deal' then
    return exists (
      select 1 from public.deals d
      where d.brand_id = p_brand_id
        and d.creator_id = p_creator_id
        and d.status in ('active', 'completed')
    );
  end if;

  -- match: must have a confirmed event match
  if p_unlock_source = 'match' then
    return exists (
      select 1 from public.event_matches em
      where em.brand_id = p_brand_id
        and em.creator_id = p_creator_id
        and em.status = 'confirmed'
    );
  end if;

  -- promote_intent: must have a recent promote_intent reaction (30 days)
  if p_unlock_source = 'promote_intent' then
    return exists (
      select 1 from public.product_reactions pr
      join public.products p on p.id = pr.product_id
      where pr.creator_id = p_creator_id
        and pr.type = 'promote_intent'
        and p.brand_id = p_brand_id
        and pr.created_at >= now() - interval '30 days'
    );
  end if;

  -- pro_dm: creator must have pro subscription
  if p_unlock_source = 'pro_dm' then
    return exists (
      select 1 from public.creators c
      join public.subscriptions s on s.user_id = c.user_id
      where c.id = p_creator_id
        and s.tier = 'pro'
        and s.status = 'active'
    );
  end if;

  return false;
end;
$$ language plpgsql stable security definer;

-- INSERT: brand or creator party, must pass thread creation validation
create policy message_threads_insert_brand_party
  on public.message_threads for insert
  with check (
    exists (
      select 1 from public.brands b
      where b.id = message_threads.brand_id
        and b.user_id = auth.uid()
    )
    and public.can_create_message_thread(
      message_threads.brand_id,
      message_threads.creator_id,
      message_threads.unlock_source
    )
  );

create policy message_threads_insert_creator_party
  on public.message_threads for insert
  with check (
    exists (
      select 1 from public.creators c
      where c.id = message_threads.creator_id
        and c.user_id = auth.uid()
    )
    and public.can_create_message_thread(
      message_threads.brand_id,
      message_threads.creator_id,
      message_threads.unlock_source
    )
  );


-- ============================================================================
-- 18. MESSAGES
-- ============================================================================

-- SELECT: sender or recipient
create policy messages_select_participant
  on public.messages for select
  using (
    from_user_id = auth.uid()
    or to_user_id = auth.uid()
  );

-- SELECT: manager
create policy messages_select_manager
  on public.messages for select
  using (current_user_role() = 'manager');

-- INSERT: only into threads the user is party to, from_user_id must match auth.uid()
create policy messages_insert_own
  on public.messages for insert
  with check (
    from_user_id = auth.uid()
    and exists (
      select 1 from public.message_threads mt
      where mt.id = messages.thread_id
        and (
          exists (
            select 1 from public.brands b
            where b.id = mt.brand_id and b.user_id = auth.uid()
          )
          or exists (
            select 1 from public.creators c
            where c.id = mt.creator_id and c.user_id = auth.uid()
          )
        )
    )
  );


-- ============================================================================
-- 19. SUBSCRIPTIONS
-- ============================================================================

-- SELECT: own subscription
create policy subscriptions_select_own
  on public.subscriptions for select
  using (user_id = auth.uid());

-- SELECT: manager
create policy subscriptions_select_manager
  on public.subscriptions for select
  using (current_user_role() = 'manager');

-- INSERT: own only
create policy subscriptions_insert_own
  on public.subscriptions for insert
  with check (user_id = auth.uid());

-- UPDATE: own only
create policy subscriptions_update_own
  on public.subscriptions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- UPDATE: manager
create policy subscriptions_update_manager
  on public.subscriptions for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 20. PAYOUTS
-- ============================================================================

-- SELECT: creator who owns it
create policy payouts_select_creator_owner
  on public.payouts for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = payouts.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy payouts_select_manager
  on public.payouts for select
  using (current_user_role() = 'manager');

-- INSERT/UPDATE: managers / service role only
create policy payouts_insert_manager
  on public.payouts for insert
  with check (current_user_role() = 'manager');

create policy payouts_update_manager
  on public.payouts for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 21. DISPUTES
-- ============================================================================

-- SELECT: brand or creator party to parent deal
create policy disputes_select_brand_party
  on public.disputes for select
  using (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = disputes.deal_id
        and b.user_id = auth.uid()
    )
  );

create policy disputes_select_creator_party
  on public.disputes for select
  using (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = disputes.deal_id
        and c.user_id = auth.uid()
    )
  );

create policy disputes_select_manager
  on public.disputes for select
  using (current_user_role() = 'manager');

-- INSERT: brand or creator party to the deal
create policy disputes_insert_brand_party
  on public.disputes for insert
  with check (
    exists (
      select 1 from public.deals d
      join public.brands b on b.id = d.brand_id
      where d.id = disputes.deal_id
        and b.user_id = auth.uid()
    )
    and raised_by = auth.uid()
  );

create policy disputes_insert_creator_party
  on public.disputes for insert
  with check (
    exists (
      select 1 from public.deals d
      join public.creators c on c.id = d.creator_id
      where d.id = disputes.deal_id
        and c.user_id = auth.uid()
    )
    and raised_by = auth.uid()
  );

-- UPDATE: managers only (resolution)
create policy disputes_update_manager
  on public.disputes for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 22. MANAGER ACTIONS (immutable audit log)
-- ============================================================================

-- SELECT: managers only
create policy manager_actions_select_manager
  on public.manager_actions for select
  using (current_user_role() = 'manager');

-- INSERT: managers only
create policy manager_actions_insert_manager
  on public.manager_actions for insert
  with check (
    current_user_role() = 'manager'
    and manager_id = auth.uid()
  );

-- UPDATE/DELETE blocked by trigger (prevent_modify_audit_log)


-- ============================================================================
-- 23. SCORE OVERRIDES
-- ============================================================================

-- SELECT: managers only
create policy score_overrides_select_manager
  on public.score_overrides for select
  using (current_user_role() = 'manager');

-- INSERT: managers only
create policy score_overrides_insert_manager
  on public.score_overrides for insert
  with check (
    current_user_role() = 'manager'
    and manager_id = auth.uid()
  );


-- ============================================================================
-- 24. EVENT ATTENDEES
-- ============================================================================

-- SELECT: own attendance
create policy event_attendees_select_own
  on public.event_attendees for select
  using (user_id = auth.uid());

-- SELECT: manager
create policy event_attendees_select_manager
  on public.event_attendees for select
  using (current_user_role() = 'manager');

-- INSERT: own user_id only
create policy event_attendees_insert_own
  on public.event_attendees for insert
  with check (user_id = auth.uid());

-- UPDATE: managers only (check-in status)
create policy event_attendees_update_manager
  on public.event_attendees for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- 25. EVENT MATCHES
-- ============================================================================

-- SELECT: brand party
create policy event_matches_select_brand_party
  on public.event_matches for select
  using (
    exists (
      select 1 from public.brands b
      where b.id = event_matches.brand_id
        and b.user_id = auth.uid()
    )
  );

-- SELECT: creator party
create policy event_matches_select_creator_party
  on public.event_matches for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = event_matches.creator_id
        and c.user_id = auth.uid()
    )
  );

-- SELECT: manager
create policy event_matches_select_manager
  on public.event_matches for select
  using (current_user_role() = 'manager');

-- INSERT: managers only
create policy event_matches_insert_manager
  on public.event_matches for insert
  with check (current_user_role() = 'manager');

-- UPDATE: managers only
create policy event_matches_update_manager
  on public.event_matches for update
  using (current_user_role() = 'manager');


-- ============================================================================
-- END OF MIGRATION 002 — RLS POLICIES
-- ============================================================================
