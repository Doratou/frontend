import { z } from 'zod';
import { paginationSchema } from '@/lib/api/pagination';
import { DELETED_USER_NAME } from '@/features/friends/config';
import type {
  Friend,
  FriendRequest,
  FriendRequestDirection,
  FriendUser,
  MutualGroup,
  SentFriendRequest,
} from '@/features/friends/types';

// Shapes follow the backend Bruno collection (Friendships folder). Responses are
// wrapped in { success: true, data } and errors in { success: false, code, error }.

const id = z.number().int().positive();
const timestamp = z.iso.datetime({ offset: true });

/** Public user summary shared by friends, requests and the friend-code lookup. */
export const userSummarySchema = z
  .object({
    id,
    // Empty when the account was soft-deleted.
    name: z.string(),
    avatar_attachment_id: id.nullish(),
    avatar_url: z.string().nullish(),
  })
  .transform((dto): FriendUser => ({
    id: String(dto.id),
    name: dto.name.trim() || DELETED_USER_NAME,
    avatarAttachmentId:
      dto.avatar_attachment_id == null
        ? null
        : String(dto.avatar_attachment_id),
    avatarUrl: dto.avatar_url ?? null,
  }));

const friendSchema = z
  .object({
    friendship_id: id,
    user: userSummarySchema,
    // Null on legacy rows without a response timestamp.
    friends_since: timestamp.nullable(),
    mutual_group_count: z.number().int().nonnegative(),
  })
  .transform((dto): Friend => ({
    friendshipId: String(dto.friendship_id),
    user: dto.user,
    friendsSince: dto.friends_since,
    mutualGroupCount: dto.mutual_group_count,
  }));

export const friendPageSchema = z.object({
  items: z.array(friendSchema),
  pagination: paginationSchema,
});

const friendRequestDtoSchema = z.object({
  id,
  requester: userSummarySchema,
  receiver: userSummarySchema,
  created_at: timestamp,
});

/** Maps each pending request to the other participant, depending on the list. */
export function friendRequestPageSchema(direction: FriendRequestDirection) {
  return z.object({
    items: z.array(
      friendRequestDtoSchema.transform((dto): FriendRequest => ({
        id: String(dto.id),
        user: direction === 'incoming' ? dto.requester : dto.receiver,
        createdAt: dto.created_at,
      })),
    ),
    pagination: paginationSchema,
  });
}

export const sentFriendRequestSchema = z
  .object({
    id,
    receiver_user_id: id,
    created_at: timestamp,
  })
  .transform((dto): SentFriendRequest => ({
    id: String(dto.id),
    receiverUserId: String(dto.receiver_user_id),
    createdAt: dto.created_at,
  }));

/** Response of accepting or rejecting a request. */
export const respondedFriendRequestSchema = z
  .object({
    id,
    status: z.enum(['ACCEPTED', 'REJECTED']),
    responded_at: timestamp,
  })
  .transform((dto) => ({ id: String(dto.id), status: dto.status }));

const mutualGroupSchema = z
  .object({
    id,
    title: z.string(),
    cover_url: z.string().nullish(),
    // Not documented yet; used when the backend sends it so the cover can be resolved.
    cover_attachment_id: z.union([id, z.string().min(1)]).nullish(),
    member_count: z.number().int().nonnegative(),
  })
  .transform((dto): MutualGroup => ({
    id: String(dto.id),
    title: dto.title,
    coverAttachmentId:
      dto.cover_attachment_id == null ? null : String(dto.cover_attachment_id),
    coverUrl: dto.cover_url ?? null,
    memberCount: dto.member_count,
  }));

export const mutualGroupPageSchema = z.object({
  items: z.array(mutualGroupSchema),
  pagination: paginationSchema,
});
