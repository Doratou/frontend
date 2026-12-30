import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import axios from 'axios';
import { toast } from '@/components/custom/toast';
import {
  ATTACHMENT_URL_STALE_MS,
  attachmentUrlKey,
} from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { forgetOfflineChecklist } from '@/lib/offline-checklists';
import {
  GROUP_MEMBERS_STALE_MS,
  sharedGroupMembersKey,
  type SharedGroupMember,
} from '@/lib/api/group-members';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { formatNumber } from '@/utils/format';
import { sanitizeExternalUrl } from '@/utils/url';
import { GroupError } from '../api/group-error';
import {
  changeGroupInviteLinkPassword,
  changeGroupStatus,
  createGroupInviteLink,
  deactivateGroupInviteLink,
  deleteGroup,
  getFriendsList,
  getGroupInviteLinks,
  getGroupSettings,
  getLatestGroupCoverAttachment,
  inviteGroupMembers,
  leaveGroup,
  removeGroupMember,
  transferGroupOwnership,
  updateGroupCover,
  updateGroupInfo,
  updateGroupInviteLinkInfo,
} from '../api/group-settings-api';
import { groupKeys } from '../api/query-keys';
import type { GroupInviteLink, GroupSettingsData } from '../types';
import { useGroupCoverPhoto } from './use-group-cover-photo';

function showGroupError(error: unknown, fallback: string) {
  if (axios.isCancel(error)) return;
  toast.error(getApiErrorMessage(error, { fallback }));
}

function invalidateGroupOverview(queryClient: QueryClient, groupId: string) {
  void queryClient.invalidateQueries({ queryKey: groupKeys.settings(groupId) });
  void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
}

function invalidateGroupMembers(queryClient: QueryClient, groupId: string) {
  void queryClient.invalidateQueries({ queryKey: groupKeys.settings(groupId) });
  void queryClient.invalidateQueries({ queryKey: groupKeys.members(groupId) });
  void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
  void queryClient.invalidateQueries({
    queryKey: ROOT_QUERY_KEYS.dongGroup(groupId),
  });
  void queryClient.invalidateQueries({
    queryKey: ROOT_QUERY_KEYS.premiumGroup(groupId),
  });
}

function removeGroupFromCache(queryClient: QueryClient, groupId: string) {
  forgetOfflineChecklist(groupId);
  queryClient.removeQueries({ queryKey: groupKeys.detail(groupId) });
  queryClient.removeQueries({
    queryKey: ROOT_QUERY_KEYS.premiumGroup(groupId),
  });
  void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
}

function applyUpdatedGroupSettings(
  queryClient: QueryClient,
  groupId: string,
  updated: GroupSettingsData,
) {
  const key = groupKeys.settings(groupId);
  const prev = queryClient.getQueryData<GroupSettingsData>(key);
  const merged =
    prev && updated.members.length === 0
      ? {
          ...updated,
          members: prev.members,
          memberCount:
            updated.memberCount > 0 ? updated.memberCount : prev.memberCount,
          creator: prev.creator,
        }
      : updated;
  queryClient.setQueryData(key, merged);
  if (merged.members.length === 0) {
    void queryClient.invalidateQueries({ queryKey: key });
  }
}

function toSharedMembers(data: GroupSettingsData): SharedGroupMember[] {
  return data.members.map((member) => {
    const attachmentIdNum =
      member.avatarAttachmentId != null
        ? Number(member.avatarAttachmentId)
        : null;
    const validAttachmentId =
      attachmentIdNum != null &&
      Number.isInteger(attachmentIdNum) &&
      attachmentIdNum > 0
        ? attachmentIdNum
        : null;
    const avatarUrl = sanitizeExternalUrl(member.avatarSrc);

    return {
      memberId: member.memberId,
      userId: member.userId,
      name: member.name,
      role: member.role,
      avatarAttachmentId:
        validAttachmentId != null ? String(validAttachmentId) : undefined,
      avatarUrl,
      fallbackAvatarUrl:
        validAttachmentId != null
          ? getAttachmentDownloadUrl(validAttachmentId)
          : undefined,
    };
  });
}

export function groupSettingsQueryOptions(
  groupId: string,
  queryClient: QueryClient,
  enabled = true,
) {
  return queryOptions({
    queryKey: groupKeys.settings(groupId),
    queryFn: async ({ signal }) => {
      const data = await getGroupSettings(groupId, signal);
      // Keep shared group members cache aligned with GET /groups/:groupId
      // so other group features reuse fresh members + avatars without waiting.
      if (data.members.length > 0) {
        queryClient.setQueryData(
          sharedGroupMembersKey(groupId),
          toSharedMembers(data),
        );
      }
      return data;
    },
    enabled: Boolean(groupId) && enabled,
    staleTime: GROUP_MEMBERS_STALE_MS,
  });
}

export function useGroupSettings(groupId: string, enabled = true) {
  const queryClient = useQueryClient();
  return useQuery(groupSettingsQueryOptions(groupId, queryClient, enabled));
}

export function useGroupInviteLinks(groupId: string, enabled = true) {
  return useQuery({
    queryKey: groupKeys.inviteLinks(groupId),
    queryFn: ({ signal }) => getGroupInviteLinks(groupId, signal),
    enabled: Boolean(groupId) && enabled,
  });
}

export function useFriendsList(enabled = true) {
  return useQuery({
    queryKey: groupKeys.friends(),
    queryFn: ({ signal }) => getFriendsList(signal),
    enabled,
  });
}

export function useGroupCoverImage(
  group:
    | Pick<GroupSettingsData, 'id' | 'groupPhotoSrc' | 'coverAttachmentId'>
    | undefined,
) {
  const directAttachmentId = group?.coverAttachmentId ?? null;

  const { data: latestCover } = useQuery({
    queryKey: groupKeys.coverAttachment(group?.id ?? ''),
    queryFn: ({ signal }) =>
      getLatestGroupCoverAttachment(group?.id ?? '', signal),
    enabled: Boolean(group?.id) && !directAttachmentId && !group?.groupPhotoSrc,
    staleTime: ATTACHMENT_URL_STALE_MS,
  });

  const effectiveAttachmentId = directAttachmentId ?? latestCover?.id;
  return useGroupCoverPhoto(
    group?.groupPhotoSrc ?? latestCover?.accessUrl,
    effectiveAttachmentId ?? undefined,
  );
}

export function useUpdateGroupInfo(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title?: string; description?: string }) =>
      updateGroupInfo(groupId, data),
    onSuccess: (updated) => {
      applyUpdatedGroupSettings(queryClient, groupId, updated);
      toast.success('مشخصات اکیپ با موفقیت ذخیره شد');
      void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در ذخیره مشخصات اکیپ');
    },
  });
}

export function useUpdateGroupCover(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => updateGroupCover(groupId, file),
    onSuccess: (updated) => {
      if (updated.coverAttachmentId && updated.groupPhotoSrc) {
        queryClient.setQueryData(
          attachmentUrlKey(updated.coverAttachmentId),
          updated.groupPhotoSrc,
        );
      }
      if (updated.coverAttachmentId) {
        queryClient.setQueryData(groupKeys.coverAttachment(groupId), {
          id: updated.coverAttachmentId,
          accessUrl: updated.groupPhotoSrc,
        });
      }
      applyUpdatedGroupSettings(queryClient, groupId, updated);
      toast.success('عکس اکیپ به‌روزرسانی شد');
      void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در به‌روزرسانی عکس اکیپ');
    },
  });
}

export function useRemoveGroupMember(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => removeGroupMember(groupId, memberId),
    onSuccess: () => {
      toast.success('عضو با موفقیت از اکیپ حذف شد');
      invalidateGroupMembers(queryClient, groupId);
    },
    onError: (error) => {
      showGroupError(error, 'خطا در حذف عضو');
    },
  });
}

export function useLeaveGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => leaveGroup(groupId),
    onSuccess: () => {
      toast.success('با موفقیت از اکیپ خارج شدید');
      removeGroupFromCache(queryClient, groupId);
    },
    onError: (error) => {
      showGroupError(error, 'خطا در خروج از اکیپ');
    },
  });
}

export function useTransferGroupOwnership(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newOwnerUserId: string) =>
      transferGroupOwnership(groupId, newOwnerUserId),
    onSuccess: () => {
      toast.success('مالکیت اکیپ با موفقیت منتقل شد');
      invalidateGroupMembers(queryClient, groupId);
    },
    onError: (error) => {
      showGroupError(error, 'خطا در انتقال مالکیت اکیپ');
    },
  });
}

export function useInviteGroupMembers(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userIds: string[]) => inviteGroupMembers(groupId, userIds),
    onSuccess: (result) => {
      if (result.succeededCount > 0 && result.failedItems.length === 0) {
        toast.success(
          `دعوتنامه برای ${formatNumber(result.succeededCount)} نفر ارسال شد`,
        );
      } else if (result.succeededCount > 0 && result.failedItems.length > 0) {
        toast.success(
          `دعوتنامه برای ${formatNumber(result.succeededCount)} نفر ارسال شد (${formatNumber(result.failedItems.length)} مورد ناموفق)`,
        );
      } else if (result.failedItems.length > 0) {
        toast.error(
          result.failedItems[0]?.message ?? 'ارسال دعوتنامه انجام نشد',
        );
      }
      if (result.succeededCount > 0) {
        void queryClient.invalidateQueries({
          queryKey: groupKeys.settings(groupId),
        });
      }
    },
    onError: (error) => {
      showGroupError(error, 'خطا در ارسال دعوتنامه');
    },
  });
}

export interface SaveGroupInviteLinkInput {
  inviteId?: string;
  password?: string;
  maxUses?: number | null;
  expiryDate?: string | null;
}

type SaveInviteLinkOutcome =
  | { mode: 'created' }
  | { mode: 'updated'; infoUpdated: boolean; passwordUpdated: boolean };

export function useSaveGroupInviteLink(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      input: SaveGroupInviteLinkInput,
    ): Promise<SaveInviteLinkOutcome> => {
      if (!input.inviteId) {
        await createGroupInviteLink(groupId, {
          password: input.password ?? '',
          maxUses: input.maxUses,
          expiryDate: input.expiryDate,
        });
        return { mode: 'created' };
      }

      const hasInfo = input.maxUses != null || Boolean(input.expiryDate);
      const hasPassword = Boolean(input.password && input.password.length > 0);

      if (!hasInfo && !hasPassword) {
        throw new GroupError(
          'INVITE_NO_FIELDS_TO_UPDATE',
          'تغییر قابل ذخیره‌ای برای لینک انتخاب نشده است.',
          400,
        );
      }

      let infoUpdated = false;
      if (hasInfo) {
        await updateGroupInviteLinkInfo(groupId, input.inviteId, {
          maxUses: input.maxUses,
          expiryDate: input.expiryDate,
        });
        infoUpdated = true;
      }

      if (hasPassword && input.password) {
        try {
          await changeGroupInviteLinkPassword(
            groupId,
            input.inviteId,
            input.password,
          );
        } catch (error) {
          if (infoUpdated) {
            throw new GroupError(
              'INVITE_PARTIAL_UPDATE',
              `تنظیمات لینک ذخیره شد، اما تغییر رمز انجام نشد: ${getApiErrorMessage(error, { fallback: 'خطا در تغییر رمز عبور' })}`,
              error instanceof GroupError ? error.status : undefined,
              error,
            );
          }
          throw error;
        }
      }

      return {
        mode: 'updated',
        infoUpdated,
        passwordUpdated: hasPassword,
      };
    },
    onSuccess: (outcome) => {
      if (outcome.mode === 'created') {
        toast.success('لینک دعوت با موفقیت ساخته شد');
      } else if (outcome.infoUpdated && outcome.passwordUpdated) {
        toast.success('تنظیمات لینک و رمز به‌روزرسانی شد');
      } else if (outcome.passwordUpdated) {
        toast.success('رمز عبور لینک دعوت به‌روزرسانی شد');
      } else {
        toast.success('تنظیمات لینک دعوت به‌روزرسانی شد');
      }
      void queryClient.invalidateQueries({
        queryKey: groupKeys.inviteLinks(groupId),
      });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در ذخیره تنظیمات لینک دعوت');
      if (
        error instanceof GroupError &&
        error.code === 'INVITE_PARTIAL_UPDATE'
      ) {
        void queryClient.invalidateQueries({
          queryKey: groupKeys.inviteLinks(groupId),
        });
      }
    },
  });
}

export function useDeactivateGroupInviteLink(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) =>
      deactivateGroupInviteLink(groupId, inviteId),
    onSuccess: (_, inviteId) => {
      const key = groupKeys.inviteLinks(groupId);
      const current = queryClient.getQueryData<GroupInviteLink[]>(key);
      if (current) {
        queryClient.setQueryData<GroupInviteLink[]>(
          key,
          current.filter((link) => link.id !== inviteId),
        );
      } else {
        void queryClient.invalidateQueries({ queryKey: key });
      }
      toast.success('لینک دعوت با موفقیت غیرفعال شد');
    },
    onError: (error) => {
      showGroupError(error, 'خطا در غیرفعال کردن لینک دعوت');
    },
  });
}

export function useChangeGroupStatus(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: 'SETTLING' | 'CLOSED') =>
      changeGroupStatus(groupId, status),
    onSuccess: (updated, nextStatus) => {
      queryClient.setQueryData(groupKeys.settings(groupId), updated);
      if (nextStatus === 'SETTLING' && updated.status === 'CLOSED') {
        toast.info(
          'بدهی بازی برای تسویه وجود نداشت؛ اکیپ مستقیم بسته و آرشیو شد',
        );
      } else {
        toast.success(
          updated.status === 'SETTLING'
            ? 'وضعیت اکیپ به «در حال تسویه» تغییر یافت'
            : 'اکیپ با موفقیت بسته و آرشیو شد',
        );
      }
      invalidateGroupOverview(queryClient, groupId);
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.premiumGroup(groupId),
      });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در تغییر وضعیت اکیپ');
    },
  });
}

export function useDeleteGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteGroup(groupId),
    onSuccess: () => {
      toast.success('اکیپ با موفقیت حذف شد');
      removeGroupFromCache(queryClient, groupId);
    },
    onError: (error) => {
      showGroupError(error, 'خطا در حذف اکیپ');
    },
  });
}
