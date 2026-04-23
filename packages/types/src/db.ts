export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      affiliate_events: {
        Row: {
          affiliate_link_id: string
          commission_pence: number | null
          cookie_id: string | null
          created_at: string
          deal_id: string
          id: string
          ip_hash: string | null
          order_id: string | null
          payout_id: string | null
          platform_fee_pence: number | null
          revenue_pence: number | null
          type: Database["public"]["Enums"]["affiliate_event_type"]
          user_agent_hash: string | null
        }
        Insert: {
          affiliate_link_id: string
          commission_pence?: number | null
          cookie_id?: string | null
          created_at?: string
          deal_id: string
          id?: string
          ip_hash?: string | null
          order_id?: string | null
          payout_id?: string | null
          platform_fee_pence?: number | null
          revenue_pence?: number | null
          type: Database["public"]["Enums"]["affiliate_event_type"]
          user_agent_hash?: string | null
        }
        Update: {
          affiliate_link_id?: string
          commission_pence?: number | null
          cookie_id?: string | null
          created_at?: string
          deal_id?: string
          id?: string
          ip_hash?: string | null
          order_id?: string | null
          payout_id?: string | null
          platform_fee_pence?: number | null
          revenue_pence?: number | null
          type?: Database["public"]["Enums"]["affiliate_event_type"]
          user_agent_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_events_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_events_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_events_payout_fk"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "payouts"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_links: {
        Row: {
          active: boolean
          created_at: string
          deal_id: string
          id: string
          short_code: string
          target_url: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          deal_id: string
          id?: string
          short_code: string
          target_url: string
        }
        Update: {
          active?: boolean
          created_at?: string
          deal_id?: string
          id?: string
          short_code?: string
          target_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_links_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: true
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_audits: {
        Row: {
          ai_recommendations: string[]
          competitor_data: Json
          created_at: string
          creator_fit_by_subcategory: Json
          cycle_id: string | null
          error_message: string | null
          growth_rate_pct: number | null
          id: string
          keyword_opportunities: Json
          market_value_gbp_pence: number | null
          overall_score: number | null
          product_id: string
          raw_llm_output: Json | null
          run_duration_ms: number | null
          status: string
          triggered_by: string | null
        }
        Insert: {
          ai_recommendations?: string[]
          competitor_data?: Json
          created_at?: string
          creator_fit_by_subcategory?: Json
          cycle_id?: string | null
          error_message?: string | null
          growth_rate_pct?: number | null
          id?: string
          keyword_opportunities?: Json
          market_value_gbp_pence?: number | null
          overall_score?: number | null
          product_id: string
          raw_llm_output?: Json | null
          run_duration_ms?: number | null
          status?: string
          triggered_by?: string | null
        }
        Update: {
          ai_recommendations?: string[]
          competitor_data?: Json
          created_at?: string
          creator_fit_by_subcategory?: Json
          cycle_id?: string | null
          error_message?: string | null
          growth_rate_pct?: number | null
          id?: string
          keyword_opportunities?: Json
          market_value_gbp_pence?: number | null
          overall_score?: number | null
          product_id?: string
          raw_llm_output?: Json | null
          run_duration_ms?: number | null
          status?: string
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_audits_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_audits_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_audits_triggered_by_fkey"
            columns: ["triggered_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_cache: {
        Row: {
          cache_key: string
          created_at: string | null
          expires_at: string
          id: string
          value: Json
        }
        Insert: {
          cache_key: string
          created_at?: string | null
          expires_at: string
          id?: string
          value: Json
        }
        Update: {
          cache_key?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          value?: Json
        }
        Relationships: []
      }
      brand_creator_signals: {
        Row: {
          brand_id: string
          created_at: string
          creator_id: string
          id: string
          metadata: Json
          search_query: string | null
          signal_type: Database["public"]["Enums"]["signal_type"]
        }
        Insert: {
          brand_id: string
          created_at?: string
          creator_id: string
          id?: string
          metadata?: Json
          search_query?: string | null
          signal_type: Database["public"]["Enums"]["signal_type"]
        }
        Update: {
          brand_id?: string
          created_at?: string
          creator_id?: string
          id?: string
          metadata?: Json
          search_query?: string | null
          signal_type?: Database["public"]["Enums"]["signal_type"]
        }
        Relationships: [
          {
            foreignKeyName: "brand_creator_signals_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_creator_signals_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          application_rejection_reason: string | null
          application_status: Database["public"]["Enums"]["application_status"]
          category: string
          company_name: string
          created_at: string
          founder_bio: string | null
          founder_name: string | null
          founder_title: string | null
          id: string
          location: string | null
          logo_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          social_links: Json
          updated_at: string
          user_id: string
          vat_number: string | null
          visibility_level: Database["public"]["Enums"]["brand_visibility"]
          website: string | null
        }
        Insert: {
          application_rejection_reason?: string | null
          application_status?: Database["public"]["Enums"]["application_status"]
          category: string
          company_name: string
          created_at?: string
          founder_bio?: string | null
          founder_name?: string | null
          founder_title?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_links?: Json
          updated_at?: string
          user_id: string
          vat_number?: string | null
          visibility_level?: Database["public"]["Enums"]["brand_visibility"]
          website?: string | null
        }
        Update: {
          application_rejection_reason?: string | null
          application_status?: Database["public"]["Enums"]["application_status"]
          category?: string
          company_name?: string
          created_at?: string
          founder_bio?: string | null
          founder_name?: string | null
          founder_title?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_links?: Json
          updated_at?: string
          user_id?: string
          vat_number?: string | null
          visibility_level?: Database["public"]["Enums"]["brand_visibility"]
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brands_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_cycle_scores: {
        Row: {
          category_rank: number | null
          composite_score: number | null
          contribution_score: number | null
          creator_id: string
          cycle_id: string
          id: string
          last_computed_at: string
          overall_rank: number | null
          relevance_score: number | null
          score_locked: boolean
          tier: Database["public"]["Enums"]["creator_tier"]
          top10_featured: boolean
        }
        Insert: {
          category_rank?: number | null
          composite_score?: number | null
          contribution_score?: number | null
          creator_id: string
          cycle_id: string
          id?: string
          last_computed_at?: string
          overall_rank?: number | null
          relevance_score?: number | null
          score_locked?: boolean
          tier?: Database["public"]["Enums"]["creator_tier"]
          top10_featured?: boolean
        }
        Update: {
          category_rank?: number | null
          composite_score?: number | null
          contribution_score?: number | null
          creator_id?: string
          cycle_id?: string
          id?: string
          last_computed_at?: string
          overall_rank?: number | null
          relevance_score?: number | null
          score_locked?: boolean
          tier?: Database["public"]["Enums"]["creator_tier"]
          top10_featured?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "creator_cycle_scores_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_cycle_scores_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      creators: {
        Row: {
          application_rejection_reason: string | null
          application_status: Database["public"]["Enums"]["application_status"]
          audience_profile: Json
          authority_pillar: string | null
          avatar_url: string | null
          bio: string | null
          collaboration_preferences: Json
          content_approaches: string[]
          content_format: string | null
          created_at: string
          creator_role: string | null
          date_of_birth: string | null
          display_name: string
          gender: string | null
          id: string
          location: string | null
          monthly_availability_hours: number | null
          primary_language: string | null
          product_categories: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          strength_pitch: string | null
          stripe_account_id: string | null
          sub_niches: string[]
          technical_capabilities: string[]
          updated_at: string
          user_id: string
          visibility_level: Database["public"]["Enums"]["creator_visibility"]
          working_notes: string | null
        }
        Insert: {
          application_rejection_reason?: string | null
          application_status?: Database["public"]["Enums"]["application_status"]
          audience_profile?: Json
          authority_pillar?: string | null
          avatar_url?: string | null
          bio?: string | null
          collaboration_preferences?: Json
          content_approaches?: string[]
          content_format?: string | null
          created_at?: string
          creator_role?: string | null
          date_of_birth?: string | null
          display_name: string
          gender?: string | null
          id?: string
          location?: string | null
          monthly_availability_hours?: number | null
          primary_language?: string | null
          product_categories?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          strength_pitch?: string | null
          stripe_account_id?: string | null
          sub_niches?: string[]
          technical_capabilities?: string[]
          updated_at?: string
          user_id: string
          visibility_level?: Database["public"]["Enums"]["creator_visibility"]
          working_notes?: string | null
        }
        Update: {
          application_rejection_reason?: string | null
          application_status?: Database["public"]["Enums"]["application_status"]
          audience_profile?: Json
          authority_pillar?: string | null
          avatar_url?: string | null
          bio?: string | null
          collaboration_preferences?: Json
          content_approaches?: string[]
          content_format?: string | null
          created_at?: string
          creator_role?: string | null
          date_of_birth?: string | null
          display_name?: string
          gender?: string | null
          id?: string
          location?: string | null
          monthly_availability_hours?: number | null
          primary_language?: string | null
          product_categories?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          strength_pitch?: string | null
          stripe_account_id?: string | null
          sub_niches?: string[]
          technical_capabilities?: string[]
          updated_at?: string
          user_id?: string
          visibility_level?: Database["public"]["Enums"]["creator_visibility"]
          working_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creators_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      cycles: {
        Row: {
          created_at: string
          created_by: string | null
          cycle_closes_at: string
          event_date: string
          feedback_closes_at: string
          id: string
          name: string
          stage: Database["public"]["Enums"]["cycle_stage"]
          submission_opens_at: string
          top10_locked_at: string | null
          top10_published_at: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          cycle_closes_at: string
          event_date: string
          feedback_closes_at: string
          id?: string
          name: string
          stage?: Database["public"]["Enums"]["cycle_stage"]
          submission_opens_at: string
          top10_locked_at?: string | null
          top10_published_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          cycle_closes_at?: string
          event_date?: string
          feedback_closes_at?: string
          id?: string
          name?: string
          stage?: Database["public"]["Enums"]["cycle_stage"]
          submission_opens_at?: string
          top10_locked_at?: string | null
          top10_published_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cycles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_content: {
        Row: {
          brand_rating: number | null
          brand_rating_notes: string | null
          created_at: string
          deadline: string | null
          deal_id: string
          id: string
          platform: Database["public"]["Enums"]["content_platform"]
          status: Database["public"]["Enums"]["content_status"]
          submitted_at: string | null
          title: string | null
          updated_at: string
          url: string | null
        }
        Insert: {
          brand_rating?: number | null
          brand_rating_notes?: string | null
          created_at?: string
          deadline?: string | null
          deal_id: string
          id?: string
          platform: Database["public"]["Enums"]["content_platform"]
          status?: Database["public"]["Enums"]["content_status"]
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          brand_rating?: number | null
          brand_rating_notes?: string | null
          created_at?: string
          deadline?: string | null
          deal_id?: string
          id?: string
          platform?: Database["public"]["Enums"]["content_platform"]
          status?: Database["public"]["Enums"]["content_status"]
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deal_content_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          agreed_at: string | null
          brand_confirmed_at: string | null
          brand_id: string
          commission_rate_pct: number
          completed_at: string | null
          content_commitment: Json
          created_at: string
          creator_confirmed_at: string | null
          creator_id: string
          cycle_id: string | null
          id: string
          initiated_by: string | null
          initiation_source: Database["public"]["Enums"]["deal_initiation"]
          product_id: string
          status: Database["public"]["Enums"]["deal_status"]
          trial_products_sent: boolean
          updated_at: string
        }
        Insert: {
          agreed_at?: string | null
          brand_confirmed_at?: string | null
          brand_id: string
          commission_rate_pct: number
          completed_at?: string | null
          content_commitment?: Json
          created_at?: string
          creator_confirmed_at?: string | null
          creator_id: string
          cycle_id?: string | null
          id?: string
          initiated_by?: string | null
          initiation_source: Database["public"]["Enums"]["deal_initiation"]
          product_id: string
          status?: Database["public"]["Enums"]["deal_status"]
          trial_products_sent?: boolean
          updated_at?: string
        }
        Update: {
          agreed_at?: string | null
          brand_confirmed_at?: string | null
          brand_id?: string
          commission_rate_pct?: number
          completed_at?: string | null
          content_commitment?: Json
          created_at?: string
          creator_confirmed_at?: string | null
          creator_id?: string
          cycle_id?: string | null
          id?: string
          initiated_by?: string | null
          initiation_source?: Database["public"]["Enums"]["deal_initiation"]
          product_id?: string
          status?: Database["public"]["Enums"]["deal_status"]
          trial_products_sent?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_initiated_by_fkey"
            columns: ["initiated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string
          deal_id: string
          description: string
          evidence_urls: string[]
          id: string
          raised_by: string
          reason_code: string
          resolution: Database["public"]["Enums"]["dispute_resolution"] | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          deal_id: string
          description: string
          evidence_urls?: string[]
          id?: string
          raised_by: string
          reason_code: string
          resolution?: Database["public"]["Enums"]["dispute_resolution"] | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deal_id?: string
          description?: string
          evidence_urls?: string[]
          id?: string
          raised_by?: string
          reason_code?: string
          resolution?: Database["public"]["Enums"]["dispute_resolution"] | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_raised_by_fkey"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      event_attendees: {
        Row: {
          checked_in_at: string | null
          confirmed_at: string | null
          cycle_id: string
          id: string
          registered_at: string
          status: Database["public"]["Enums"]["event_attendee_status"]
          user_id: string
        }
        Insert: {
          checked_in_at?: string | null
          confirmed_at?: string | null
          cycle_id: string
          id?: string
          registered_at?: string
          status?: Database["public"]["Enums"]["event_attendee_status"]
          user_id: string
        }
        Update: {
          checked_in_at?: string | null
          confirmed_at?: string | null
          cycle_id?: string
          id?: string
          registered_at?: string
          status?: Database["public"]["Enums"]["event_attendee_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      event_matches: {
        Row: {
          brand_id: string
          created_at: string
          created_by: string | null
          creator_id: string
          cycle_id: string
          id: string
          manager_note: string | null
          status: Database["public"]["Enums"]["event_match_status"]
        }
        Insert: {
          brand_id: string
          created_at?: string
          created_by?: string | null
          creator_id: string
          cycle_id: string
          id?: string
          manager_note?: string | null
          status?: Database["public"]["Enums"]["event_match_status"]
        }
        Update: {
          brand_id?: string
          created_at?: string
          created_by?: string | null
          creator_id?: string
          cycle_id?: string
          id?: string
          manager_note?: string | null
          status?: Database["public"]["Enums"]["event_match_status"]
        }
        Relationships: [
          {
            foreignKeyName: "event_matches_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_matches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_matches_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_matches_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_content: {
        Row: {
          created_at: string
          creator_id: string
          display_order: number
          duration_seconds: number | null
          id: string
          is_pinned: boolean
          like_count: number | null
          platform: Database["public"]["Enums"]["content_platform"] | null
          save_count: number | null
          title: string | null
          url: string
          view_count: number | null
        }
        Insert: {
          created_at?: string
          creator_id: string
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_pinned?: boolean
          like_count?: number | null
          platform?: Database["public"]["Enums"]["content_platform"] | null
          save_count?: number | null
          title?: string | null
          url: string
          view_count?: number | null
        }
        Update: {
          created_at?: string
          creator_id?: string
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_pinned?: boolean
          like_count?: number | null
          platform?: Database["public"]["Enums"]["content_platform"] | null
          save_count?: number | null
          title?: string | null
          url?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "featured_content_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
      manager_actions: {
        Row: {
          action_type: Database["public"]["Enums"]["manager_action_type"]
          created_at: string
          id: string
          manager_id: string
          metadata: Json
          reason: string | null
          target_id: string | null
          target_type: string
        }
        Insert: {
          action_type: Database["public"]["Enums"]["manager_action_type"]
          created_at?: string
          id?: string
          manager_id: string
          metadata?: Json
          reason?: string | null
          target_id?: string | null
          target_type: string
        }
        Update: {
          action_type?: Database["public"]["Enums"]["manager_action_type"]
          created_at?: string
          id?: string
          manager_id?: string
          metadata?: Json
          reason?: string | null
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "manager_actions_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          brand_id: string
          created_at: string
          creator_id: string
          deal_id: string | null
          id: string
          match_id: string | null
          unlock_source: string
          updated_at: string
        }
        Insert: {
          brand_id: string
          created_at?: string
          creator_id: string
          deal_id?: string | null
          id?: string
          match_id?: string | null
          unlock_source: string
          updated_at?: string
        }
        Update: {
          brand_id?: string
          created_at?: string
          creator_id?: string
          deal_id?: string | null
          id?: string
          match_id?: string | null
          unlock_source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_threads_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_threads_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_threads_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_threads_match_fk"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "event_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          flagged: boolean
          flagged_at: string | null
          flagged_reason: string | null
          from_user_id: string
          id: string
          read_at: string | null
          sent_at: string
          thread_id: string
          to_user_id: string
        }
        Insert: {
          body: string
          flagged?: boolean
          flagged_at?: string | null
          flagged_reason?: string | null
          from_user_id: string
          id?: string
          read_at?: string | null
          sent_at?: string
          thread_id: string
          to_user_id: string
        }
        Update: {
          body?: string
          flagged?: boolean
          flagged_at?: string | null
          flagged_reason?: string | null
          from_user_id?: string
          id?: string
          read_at?: string | null
          sent_at?: string
          thread_id?: string
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          created_at: string
          creator_id: string
          failure_reason: string | null
          gross_commission_pence: number
          id: string
          net_payout_pence: number
          paid_at: string | null
          period_end: string
          period_start: string
          platform_fee_pence: number
          status: Database["public"]["Enums"]["payout_status"]
          stripe_transfer_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          failure_reason?: string | null
          gross_commission_pence: number
          id?: string
          net_payout_pence: number
          paid_at?: string | null
          period_end: string
          period_start: string
          platform_fee_pence: number
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          failure_reason?: string | null
          gross_commission_pence?: number
          id?: string
          net_payout_pence?: number
          paid_at?: string | null
          period_end?: string
          period_start?: string
          platform_fee_pence?: number
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_links: {
        Row: {
          created_at: string
          creator_id: string
          data_source: string
          engagement_rate_pct: number | null
          follower_count_range: string | null
          handle: string | null
          id: string
          last_synced_at: string | null
          platform: string
          posting_frequency: string | null
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          data_source?: string
          engagement_rate_pct?: number | null
          follower_count_range?: string | null
          handle?: string | null
          id?: string
          last_synced_at?: string | null
          platform: string
          posting_frequency?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          data_source?: string
          engagement_rate_pct?: number | null
          follower_count_range?: string | null
          handle?: string | null
          id?: string
          last_synced_at?: string | null
          platform?: string
          posting_frequency?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_links_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
      product_cycle_scores: {
        Row: {
          ai_score: number | null
          category_rank: number | null
          composite_score: number | null
          cycle_id: string
          engagement_score: number | null
          id: string
          last_computed_at: string
          overall_rank: number | null
          product_id: string
          score_locked: boolean
          top10_eligible: boolean
          top10_featured: boolean
        }
        Insert: {
          ai_score?: number | null
          category_rank?: number | null
          composite_score?: number | null
          cycle_id: string
          engagement_score?: number | null
          id?: string
          last_computed_at?: string
          overall_rank?: number | null
          product_id: string
          score_locked?: boolean
          top10_eligible?: boolean
          top10_featured?: boolean
        }
        Update: {
          ai_score?: number | null
          category_rank?: number | null
          composite_score?: number | null
          cycle_id?: string
          engagement_score?: number | null
          id?: string
          last_computed_at?: string
          overall_rank?: number | null
          product_id?: string
          score_locked?: boolean
          top10_eligible?: boolean
          top10_featured?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_cycle_scores_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_cycle_scores_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reactions: {
        Row: {
          comment_text: string | null
          created_at: string
          creator_id: string
          id: string
          identity_opt_in: boolean
          product_id: string
          score_value: number | null
          sentiment: Database["public"]["Enums"]["reaction_sentiment"] | null
          type: Database["public"]["Enums"]["reaction_type"]
        }
        Insert: {
          comment_text?: string | null
          created_at?: string
          creator_id: string
          id?: string
          identity_opt_in?: boolean
          product_id: string
          score_value?: number | null
          sentiment?: Database["public"]["Enums"]["reaction_sentiment"] | null
          type: Database["public"]["Enums"]["reaction_type"]
        }
        Update: {
          comment_text?: string | null
          created_at?: string
          creator_id?: string
          id?: string
          identity_opt_in?: boolean
          product_id?: string
          score_value?: number | null
          sentiment?: Database["public"]["Enums"]["reaction_sentiment"] | null
          type?: Database["public"]["Enums"]["reaction_type"]
        }
        Relationships: [
          {
            foreignKeyName: "product_reactions_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string
          buy_link: string | null
          category: string
          certifications: string[]
          channel_links: Json
          commission_rate_pct: number
          created_at: string
          description: string | null
          hero_images: string[]
          id: string
          lifestyle_interests: string[]
          name: string
          price_sensitivity: string | null
          regulatory_notes: string | null
          rejection_reason: string | null
          retail_price_pence: number
          reviewed_at: string | null
          reviewed_by: string | null
          selling_points: string[]
          skin_concerns: string[]
          slug: string
          status: Database["public"]["Enums"]["product_status"]
          subcategory: string | null
          tagline: string | null
          target_age_max: number | null
          target_age_min: number | null
          target_gender: string | null
          updated_at: string
          visibility_level: Database["public"]["Enums"]["product_visibility"]
        }
        Insert: {
          brand_id: string
          buy_link?: string | null
          category: string
          certifications?: string[]
          channel_links?: Json
          commission_rate_pct: number
          created_at?: string
          description?: string | null
          hero_images?: string[]
          id?: string
          lifestyle_interests?: string[]
          name: string
          price_sensitivity?: string | null
          regulatory_notes?: string | null
          rejection_reason?: string | null
          retail_price_pence: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          selling_points?: string[]
          skin_concerns?: string[]
          slug: string
          status?: Database["public"]["Enums"]["product_status"]
          subcategory?: string | null
          tagline?: string | null
          target_age_max?: number | null
          target_age_min?: number | null
          target_gender?: string | null
          updated_at?: string
          visibility_level?: Database["public"]["Enums"]["product_visibility"]
        }
        Update: {
          brand_id?: string
          buy_link?: string | null
          category?: string
          certifications?: string[]
          channel_links?: Json
          commission_rate_pct?: number
          created_at?: string
          description?: string | null
          hero_images?: string[]
          id?: string
          lifestyle_interests?: string[]
          name?: string
          price_sensitivity?: string | null
          regulatory_notes?: string | null
          rejection_reason?: string | null
          retail_price_pence?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          selling_points?: string[]
          skin_concerns?: string[]
          slug?: string
          status?: Database["public"]["Enums"]["product_status"]
          subcategory?: string | null
          tagline?: string | null
          target_age_max?: number | null
          target_age_min?: number | null
          target_gender?: string | null
          updated_at?: string
          visibility_level?: Database["public"]["Enums"]["product_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      score_overrides: {
        Row: {
          created_at: string
          cycle_id: string
          field_name: string
          id: string
          manager_id: string
          original_score: number | null
          override_score: number | null
          reason: string
          target_id: string
          target_type: string
        }
        Insert: {
          created_at?: string
          cycle_id: string
          field_name: string
          id?: string
          manager_id: string
          original_score?: number | null
          override_score?: number | null
          reason: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          cycle_id?: string
          field_name?: string
          id?: string
          manager_id?: string
          original_score?: number | null
          override_score?: number | null
          reason?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "score_overrides_cycle_id_fkey"
            columns: ["cycle_id"]
            isOneToOne: false
            referencedRelation: "cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "score_overrides_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_subscription_id: string | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_subscription_id?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_subscription_id?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string
          email_verified: boolean
          id: string
          last_login_at: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          suspended: boolean
          suspended_reason: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          email_verified?: boolean
          id: string
          last_login_at?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          suspended?: boolean
          suspended_reason?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          email_verified?: boolean
          id?: string
          last_login_at?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          suspended?: boolean
          suspended_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_create_message_thread: {
        Args: {
          p_brand_id: string
          p_creator_id: string
          p_unlock_source: string
        }
        Returns: boolean
      }
      current_user_id: { Args: never; Returns: string }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      affiliate_event_type: "click" | "conversion"
      application_status: "pending" | "approved" | "rejected"
      brand_visibility: "open_all" | "product_only" | "selective" | "private"
      content_platform:
        | "reel"
        | "tiktok"
        | "youtube"
        | "blog"
        | "podcast"
        | "other"
      content_status: "pending" | "submitted" | "approved" | "rejected"
      creator_tier: "new" | "active" | "recognised"
      creator_visibility:
        | "open_all"
        | "open_to_brands"
        | "selective"
        | "private"
      cycle_stage:
        | "submission"
        | "audit"
        | "feedback"
        | "decision"
        | "top10"
        | "event"
        | "results"
        | "archived"
      deal_initiation: "event_night" | "platform_match" | "direct_message"
      deal_status: "pending" | "active" | "completed" | "disputed" | "voided"
      dispute_resolution:
        | "side_brand"
        | "side_creator"
        | "split"
        | "adjust_commission"
        | "void_deal"
        | "confirm_terms"
        | "no_action"
      dispute_status: "open" | "under_review" | "resolved" | "closed"
      event_attendee_status:
        | "registered"
        | "confirmed"
        | "checked_in"
        | "no_show"
      event_match_status: "proposed" | "confirmed" | "rejected"
      manager_action_type:
        | "application_approved"
        | "application_rejected"
        | "product_approved"
        | "product_rejected"
        | "product_paused"
        | "score_override"
        | "top10_published"
        | "cycle_advanced"
        | "dispute_resolved"
        | "message_flagged"
        | "user_suspended"
      payout_status: "pending" | "processing" | "paid" | "failed"
      product_status: "draft" | "pending" | "approved" | "paused" | "removed"
      product_visibility: "public" | "registered_creators" | "invite_only"
      reaction_sentiment: "positive" | "constructive" | "concern" | "neutral"
      reaction_type:
        | "like"
        | "score"
        | "comment"
        | "buy_intent"
        | "promote_intent"
      signal_type:
        | "profile_view"
        | "profile_like"
        | "profile_save"
        | "search_appearance"
        | "video_view"
      subscription_status: "active" | "past_due" | "cancelled" | "trialing"
      subscription_tier: "free" | "pro"
      user_role: "brand" | "creator" | "manager"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      affiliate_event_type: ["click", "conversion"],
      application_status: ["pending", "approved", "rejected"],
      brand_visibility: ["open_all", "product_only", "selective", "private"],
      content_platform: [
        "reel",
        "tiktok",
        "youtube",
        "blog",
        "podcast",
        "other",
      ],
      content_status: ["pending", "submitted", "approved", "rejected"],
      creator_tier: ["new", "active", "recognised"],
      creator_visibility: [
        "open_all",
        "open_to_brands",
        "selective",
        "private",
      ],
      cycle_stage: [
        "submission",
        "audit",
        "feedback",
        "decision",
        "top10",
        "event",
        "results",
        "archived",
      ],
      deal_initiation: ["event_night", "platform_match", "direct_message"],
      deal_status: ["pending", "active", "completed", "disputed", "voided"],
      dispute_resolution: [
        "side_brand",
        "side_creator",
        "split",
        "adjust_commission",
        "void_deal",
        "confirm_terms",
        "no_action",
      ],
      dispute_status: ["open", "under_review", "resolved", "closed"],
      event_attendee_status: [
        "registered",
        "confirmed",
        "checked_in",
        "no_show",
      ],
      event_match_status: ["proposed", "confirmed", "rejected"],
      manager_action_type: [
        "application_approved",
        "application_rejected",
        "product_approved",
        "product_rejected",
        "product_paused",
        "score_override",
        "top10_published",
        "cycle_advanced",
        "dispute_resolved",
        "message_flagged",
        "user_suspended",
      ],
      payout_status: ["pending", "processing", "paid", "failed"],
      product_status: ["draft", "pending", "approved", "paused", "removed"],
      product_visibility: ["public", "registered_creators", "invite_only"],
      reaction_sentiment: ["positive", "constructive", "concern", "neutral"],
      reaction_type: [
        "like",
        "score",
        "comment",
        "buy_intent",
        "promote_intent",
      ],
      signal_type: [
        "profile_view",
        "profile_like",
        "profile_save",
        "search_appearance",
        "video_view",
      ],
      subscription_status: ["active", "past_due", "cancelled", "trialing"],
      subscription_tier: ["free", "pro"],
      user_role: ["brand", "creator", "manager"],
    },
  },
} as const

