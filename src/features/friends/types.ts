export type FriendRequestDirection = 'incoming' | 'outgoing';

/** Public summary of another user, as returned by every friendship endpoint. */
export interface FriendUser {
  id: string;
  name: string;
  /** Attachment id of the profile picture; resolve it with useAttachmentUrl. */
  avatarAttachmentId: string | null;
  /** URL sent by the friendships API; may be null or unusable, so it is a fallback. */
  avatarUrl: string | null;
}

export interface Friend {
  /** Relationship id: used for removing the friend and listing mutual groups. */
  friendshipId: string;
  user: FriendUser;
  /** ISO 8601 acceptance time; null on legacy rows. */
  friendsSince: string | null;
  mutualGroupCount: number;
}

/** A pending request seen from the current user; `user` is the other side. */
export interface FriendRequest {
  /** Relationship id: used for accepting, rejecting and canceling. */
  id: string;
  user: FriendUser;
  /** ISO 8601 time of the latest send, including an allowed resend. */
  createdAt: string;
}

export interface SentFriendRequest {
  id: string;
  receiverUserId: string;
  createdAt: string;
}

export interface MutualGroup {
  id: string;
  title: string;
  /** Attachment id of the cover; resolve it with useAttachmentUrl when present. */
  coverAttachmentId: string | null;
  /** Presigned URL from the API; may point to a host the browser cannot reach. */
  coverUrl: string | null;
  memberCount: number;
}
