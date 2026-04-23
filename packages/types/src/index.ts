export type {
  Database,
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
  Enums,
} from "./db";

export type { Database as default } from "./db";

export type UserRole = "brand" | "creator" | "manager";

export type BrandVisibility =
  | "open_all"
  | "product_only"
  | "selective"
  | "private";

export type CreatorVisibility =
  | "open_all"
  | "open_to_brands"
  | "selective"
  | "private";

export type ProductVisibility =
  | "public"
  | "registered_creators"
  | "invite_only";

export type ProductStatus =
  | "draft"
  | "pending"
  | "approved"
  | "paused"
  | "removed";

export type CycleStage =
  | "submission"
  | "audit"
  | "feedback"
  | "decision"
  | "top10"
  | "event"
  | "results"
  | "archived";

export type CreatorTier = "new" | "active" | "recognised";

export type DealStatus =
  | "pending"
  | "active"
  | "completed"
  | "disputed"
  | "voided";
