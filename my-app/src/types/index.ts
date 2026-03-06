export interface TikTokAccount {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp ms
  scope: string;
}

export type PostStatus =
  | 'draft'
  | 'scheduled'
  | 'publishing'
  | 'published'
  | 'failed';

export type PrivacyLevel =
  | 'PUBLIC_TO_EVERYONE'
  | 'MUTUAL_FOLLOW_FRIENDS'
  | 'SELF_ONLY';

export type VideoSource = 'FILE_UPLOAD' | 'PULL_FROM_URL';

export interface ScheduledPost {
  id: string;
  caption: string;
  videoPath?: string;      // Local path for file-upload posts
  videoUrl?: string;       // Remote URL for pull-from-url posts
  videoSource: VideoSource;
  privacyLevel: PrivacyLevel;
  disableDuet: boolean;
  disableComment: boolean;
  disableStitch: boolean;
  scheduledAt?: string;    // ISO string; undefined = publish immediately
  createdAt: string;
  updatedAt: string;
  status: PostStatus;
  publishedAt?: string;
  tiktokPublishId?: string;
  tiktokPostId?: string;
  errorMessage?: string;
}

export interface Database {
  account: TikTokAccount | null;
  posts: ScheduledPost[];
}

// TikTok API response shapes
export interface TikTokTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: string;
  scope: string;
  open_id: string;
  error?: string;
  error_description?: string;
}

export interface TikTokUserInfo {
  data: {
    user: {
      open_id: string;
      display_name: string;
      avatar_url?: string;
    };
  };
  error: {
    code: string;
    message: string;
  };
}

export interface TikTokPublishInitResponse {
  data: {
    publish_id: string;
    upload_url?: string; // only for FILE_UPLOAD
  };
  error: {
    code: string;
    message: string;
  };
}

export interface TikTokPublishStatusResponse {
  data: {
    status: string;        // e.g. PROCESSING_UPLOAD, PUBLISH_COMPLETE, FAILED
    publicaly_available_post_id?: string[];
    fail_reason?: string;
    uploaded_bytes?: number;
  };
  error: {
    code: string;
    message: string;
  };
}
