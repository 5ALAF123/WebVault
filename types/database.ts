export type ResourceType =
  | "website"
  | "article"
  | "github_repo"
  | "youtube_video"
  | "documentation"
  | "ai_tool"
  | "design_inspiration"
  | "tutorial"
  | "tool"
  | "other";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResourceRow {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description: string | null;
  domain: string | null;
  resource_type: ResourceType;
  favicon_url: string | null;
  thumbnail_url: string | null;
  notes: string | null;
  is_favorite: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  last_opened_at: string | null;
}

export interface TagRow {
  id: string;
  user_id: string;
  name: string;
  color_key: string | null;
  created_at: string;
}

export interface CollectionRow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface ResourceViewRow {
  id: string;
  resource_id: string;
  user_id: string;
  viewed_at: string;
}

export interface Resource extends ResourceRow {
  tags: TagRow[];
  collections: CollectionRow[];
}

export interface TagWithCount extends TagRow {
  resource_count: number;
}

export interface CollectionWithCount extends CollectionRow {
  resource_count: number;
}

export interface MetadataResult {
  url: string;
  title: string;
  description: string | null;
  domain: string;
  favicon_url: string | null;
  thumbnail_url: string | null;
  resource_type: ResourceType;
}

export interface DashboardStats {
  totalResources: number;
  favorites: number;
  collections: number;
  tags: number;
  thisWeek: number;
}

export interface ActivityEvent {
  id: string;
  kind: "resource_added" | "collection_created" | "resource_opened" | "milestone";
  message: string;
  resourceType?: ResourceType;
  at: string;
}

export type ViewMode = "grid" | "compact" | "list";

export type SortKey = "newest" | "oldest" | "recently_opened" | "alphabetical";

export interface ResourceFiltersInput {
  search?: string;
  types?: ResourceType[];
  collectionId?: string | null;
  tagIds?: string[];
  favoriteOnly?: boolean;
  archived?: boolean;
  sort?: SortKey;
}
