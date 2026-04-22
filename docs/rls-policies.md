# RLS Policy Reference

SPEC-004. Every table with RLS enabled has policies listed below.
Manager role bypasses all restrictions via dedicated `*_manager` policies.

---

## users

| Policy | Op | Who | Rule |
|---|---|---|---|
| `users_select_own` | SELECT | Self | `id = auth.uid()` |
| `users_select_manager` | SELECT | Manager | `current_user_role() = 'manager'` |
| `users_insert_own` | INSERT | Self | `id = auth.uid()` (onboarding) |
| `users_update_own` | UPDATE | Self | `id = auth.uid()` (role/suspended protected at app layer) |
| `users_update_manager` | UPDATE | Manager | Full access |

No DELETE policy. Row cascades from `auth.users`.

---

## brands

| Policy | Op | Who | Rule |
|---|---|---|---|
| `brands_select_manager` | SELECT | Manager | Full access |
| `brands_select_own` | SELECT | Brand owner | `user_id = auth.uid()` |
| `brands_select_open` | SELECT | Authenticated | `visibility_level IN ('open_all','product_only')` and approved |
| `brands_select_selective` | SELECT | Recognised creator | Selective visibility, creator has `recognised` tier, matching category |
| `brands_insert_own` | INSERT | Brand role | Own `user_id`, role = brand |
| `brands_update_own` | UPDATE | Brand owner | Own row |
| `brands_update_manager` | UPDATE | Manager | Full access |

Private brands visible only to owner + managers.

---

## creators

| Policy | Op | Who | Rule |
|---|---|---|---|
| `creators_select_manager` | SELECT | Manager | Full access |
| `creators_select_own` | SELECT | Self | `user_id = auth.uid()` |
| `creators_select_open_all` | SELECT | Authenticated | `open_all` + approved |
| `creators_select_open_to_brands` | SELECT | Brand role | `open_to_brands` + approved |
| `creators_select_selective` | SELECT | Engaged brand | Creator has reacted to the brand's products |
| `creators_insert_own` | INSERT | Creator role | Own `user_id`, role = creator |
| `creators_update_own` | UPDATE | Self | Own row |
| `creators_update_manager` | UPDATE | Manager | Full access |

Private creators visible only to self + managers.

---

## platform_links

| Policy | Op | Who | Rule |
|---|---|---|---|
| `platform_links_select_authenticated` | SELECT | Authenticated | `auth.uid() IS NOT NULL` (visibility at creator level) |
| `platform_links_insert_own` | INSERT | Creator owner | Creator's `user_id = auth.uid()` |
| `platform_links_update_own` | UPDATE | Creator owner | Same |
| `platform_links_delete_own` | DELETE | Creator owner | Same |

---

## featured_content

| Policy | Op | Who | Rule |
|---|---|---|---|
| `featured_content_select_authenticated` | SELECT | Authenticated | `auth.uid() IS NOT NULL` |
| `featured_content_insert_own` | INSERT | Creator owner | Creator's `user_id = auth.uid()` |
| `featured_content_update_own` | UPDATE | Creator owner | Same |
| `featured_content_delete_own` | DELETE | Creator owner | Same |

---

## products

| Policy | Op | Who | Rule |
|---|---|---|---|
| `products_select_manager` | SELECT | Manager | Full access |
| `products_select_brand_owner` | SELECT | Brand owner | Owns the brand (all statuses) |
| `products_select_public` | SELECT | Authenticated | `public` visibility + `approved` status |
| `products_select_registered_creators` | SELECT | Creator role | `registered_creators` visibility + `approved` |
| `products_insert_brand_owner` | INSERT | Brand owner | Role = brand, owns the brand |
| `products_update_brand_owner` | UPDATE | Brand owner | Owns the brand |
| `products_update_manager` | UPDATE | Manager | Full access |

`invite_only` products visible only to brand owner + managers. Draft/pending/paused/removed products invisible to non-owners.

---

## cycles

| Policy | Op | Who | Rule |
|---|---|---|---|
| `cycles_select_authenticated` | SELECT | Authenticated | All auth'd users see cycles |
| `cycles_insert_manager` | INSERT | Manager | Only |
| `cycles_update_manager` | UPDATE | Manager | Only |

---

## ai_audits

| Policy | Op | Who | Rule |
|---|---|---|---|
| `ai_audits_select_brand_owner` | SELECT | Brand owner | Owns the audited product's brand |
| `ai_audits_select_manager` | SELECT | Manager | Full access |

Never visible to creators. INSERT is service-role only (Inngest jobs).

---

## product_cycle_scores

| Policy | Op | Who | Rule |
|---|---|---|---|
| `product_cycle_scores_select_brand_owner` | SELECT | Brand owner | Owns the product's brand |
| `product_cycle_scores_select_manager` | SELECT | Manager | Full access |
| `product_cycle_scores_insert_manager` | INSERT | Manager | Only |
| `product_cycle_scores_update_manager` | UPDATE | Manager | Only |

Never visible to creators. Service role also writes (Inngest).

---

## creator_cycle_scores

| Policy | Op | Who | Rule |
|---|---|---|---|
| `creator_cycle_scores_select_own` | SELECT | Creator owner | Own scores (column restriction at app layer) |
| `creator_cycle_scores_select_manager` | SELECT | Manager | Full access |
| `creator_cycle_scores_insert_manager` | INSERT | Manager | Only |
| `creator_cycle_scores_update_manager` | UPDATE | Manager | Only |

Never visible to brands. Creators see tier label only (app layer hides composite_score).

---

## product_reactions

| Policy | Op | Who | Rule |
|---|---|---|---|
| `product_reactions_select_brand_owner` | SELECT | Brand owner | Product belongs to their brand |
| `product_reactions_select_own` | SELECT | Creator | Own reactions |
| `product_reactions_select_manager` | SELECT | Manager | Full access |
| `product_reactions_insert_creator` | INSERT | Creator | Role = creator, own creator_id |
| `product_reactions_update_own` | UPDATE | Creator | Own reactions (like toggle) |

---

## brand_creator_signals

| Policy | Op | Who | Rule |
|---|---|---|---|
| `brand_creator_signals_select_brand_owner` | SELECT | Brand | Own brand signals |
| `brand_creator_signals_select_manager` | SELECT | Manager | Full access |
| `brand_creator_signals_insert_brand_owner` | INSERT | Brand | Role = brand, own brand_id |

Not visible to creators.

---

## deals

| Policy | Op | Who | Rule |
|---|---|---|---|
| `deals_select_brand_party` | SELECT | Brand party | Owns the brand |
| `deals_select_creator_party` | SELECT | Creator party | Owns the creator profile |
| `deals_select_manager` | SELECT | Manager | Full access |
| `deals_insert_brand_party` | INSERT | Brand party | Owns the brand |
| `deals_insert_creator_party` | INSERT | Creator party | Owns the creator profile |
| `deals_update_brand_party` | UPDATE | Brand party | Owns the brand |
| `deals_update_creator_party` | UPDATE | Creator party | Owns the creator profile |
| `deals_update_manager` | UPDATE | Manager | Full access |

---

## deal_content

| Policy | Op | Who | Rule |
|---|---|---|---|
| `deal_content_select_brand_party` | SELECT | Brand party | Via parent deal |
| `deal_content_select_creator_party` | SELECT | Creator party | Via parent deal |
| `deal_content_select_manager` | SELECT | Manager | Full access |
| `deal_content_insert_creator_party` | INSERT | Creator party | Submits content |
| `deal_content_insert_brand_party` | INSERT | Brand party | Creates entries |
| `deal_content_update_creator_party` | UPDATE | Creator party | Submits content |
| `deal_content_update_brand_party` | UPDATE | Brand party | Rates content |
| `deal_content_update_manager` | UPDATE | Manager | Full access |

---

## affiliate_links

| Policy | Op | Who | Rule |
|---|---|---|---|
| `affiliate_links_select_brand_party` | SELECT | Brand party | Via parent deal |
| `affiliate_links_select_creator_party` | SELECT | Creator party | Via parent deal |
| `affiliate_links_select_manager` | SELECT | Manager | Full access |

INSERT/UPDATE is service-role only (system-generated).

---

## affiliate_events

| Policy | Op | Who | Rule |
|---|---|---|---|
| `affiliate_events_select_brand_party` | SELECT | Brand party | Via parent deal |
| `affiliate_events_select_creator_party` | SELECT | Creator party | Via parent deal |
| `affiliate_events_select_manager` | SELECT | Manager | Full access |

INSERT/UPDATE is service-role only.

---

## message_threads

| Policy | Op | Who | Rule |
|---|---|---|---|
| `message_threads_select_brand_party` | SELECT | Brand party | Owns the brand |
| `message_threads_select_creator_party` | SELECT | Creator party | Owns the creator profile |
| `message_threads_select_manager` | SELECT | Manager | Full access |
| `message_threads_insert_brand_party` | INSERT | Brand party | + `can_create_message_thread()` validation |
| `message_threads_insert_creator_party` | INSERT | Creator party | + `can_create_message_thread()` validation |

Thread creation gated by `can_create_message_thread()` DB function. Requires one of:
- Active/completed deal between the parties
- Confirmed event match
- `promote_intent` reaction in the last 30 days
- Creator has active pro subscription

---

## messages

| Policy | Op | Who | Rule |
|---|---|---|---|
| `messages_select_participant` | SELECT | Sender/Recipient | `from_user_id` or `to_user_id = auth.uid()` |
| `messages_select_manager` | SELECT | Manager | Full access |
| `messages_insert_own` | INSERT | Self | `from_user_id = auth.uid()`, must be party to thread |

---

## subscriptions

| Policy | Op | Who | Rule |
|---|---|---|---|
| `subscriptions_select_own` | SELECT | Self | `user_id = auth.uid()` |
| `subscriptions_select_manager` | SELECT | Manager | Full access |
| `subscriptions_insert_own` | INSERT | Self | Own user_id |
| `subscriptions_update_own` | UPDATE | Self | Own user_id |
| `subscriptions_update_manager` | UPDATE | Manager | Full access |

---

## payouts

| Policy | Op | Who | Rule |
|---|---|---|---|
| `payouts_select_creator_owner` | SELECT | Creator | Owns the creator profile |
| `payouts_select_manager` | SELECT | Manager | Full access |
| `payouts_insert_manager` | INSERT | Manager | Only |
| `payouts_update_manager` | UPDATE | Manager | Only |

---

## disputes

| Policy | Op | Who | Rule |
|---|---|---|---|
| `disputes_select_brand_party` | SELECT | Brand party | Via parent deal |
| `disputes_select_creator_party` | SELECT | Creator party | Via parent deal |
| `disputes_select_manager` | SELECT | Manager | Full access |
| `disputes_insert_brand_party` | INSERT | Brand party | Via parent deal + `raised_by = auth.uid()` |
| `disputes_insert_creator_party` | INSERT | Creator party | Via parent deal + `raised_by = auth.uid()` |
| `disputes_update_manager` | UPDATE | Manager | Resolution only |

---

## manager_actions

| Policy | Op | Who | Rule |
|---|---|---|---|
| `manager_actions_select_manager` | SELECT | Manager | Only |
| `manager_actions_insert_manager` | INSERT | Manager | `manager_id = auth.uid()` |

UPDATE/DELETE blocked by `prevent_modify_audit_log` trigger. Append-only.

---

## score_overrides

| Policy | Op | Who | Rule |
|---|---|---|---|
| `score_overrides_select_manager` | SELECT | Manager | Only |
| `score_overrides_insert_manager` | INSERT | Manager | `manager_id = auth.uid()` |

---

## event_attendees

| Policy | Op | Who | Rule |
|---|---|---|---|
| `event_attendees_select_own` | SELECT | Self | `user_id = auth.uid()` |
| `event_attendees_select_manager` | SELECT | Manager | Full access |
| `event_attendees_insert_own` | INSERT | Self | Own user_id |
| `event_attendees_update_manager` | UPDATE | Manager | Check-in status |

---

## event_matches

| Policy | Op | Who | Rule |
|---|---|---|---|
| `event_matches_select_brand_party` | SELECT | Brand party | Owns the brand |
| `event_matches_select_creator_party` | SELECT | Creator party | Owns the creator profile |
| `event_matches_select_manager` | SELECT | Manager | Full access |
| `event_matches_insert_manager` | INSERT | Manager | Only |
| `event_matches_update_manager` | UPDATE | Manager | Only |

---

## Helper functions

### `can_create_message_thread(brand_id, creator_id, unlock_source)`

PL/pgSQL function (SECURITY DEFINER) that validates whether a message thread
can be created. Checks:

- `deal`: active or completed deal exists between the parties
- `match`: confirmed event match exists
- `promote_intent`: creator sent promote_intent on brand's product within 30 days
- `pro_dm`: creator has active pro subscription

Returns `false` for any unrecognised `unlock_source`.

---

## Design decisions

1. Multiple SELECT policies per table combine with OR (Supabase default). Any matching policy grants access.
2. Fail closed: no policy match = empty result, never 403.
3. Visibility filtering for `platform_links` and `featured_content` is permissive at the row level. The actual restriction happens at the creator profile level.
4. Column-level restriction (e.g. hiding `composite_score` from creators) is handled at the app layer, not RLS. Postgres RLS cannot filter columns.
5. Service-role inserts (Inngest background jobs) bypass RLS entirely. No user-facing INSERT policies exist for `ai_audits`, `affiliate_links`, or `affiliate_events`.
