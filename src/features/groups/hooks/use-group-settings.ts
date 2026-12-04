import {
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
import {
  GROUP_MEMBERS_STALE_MS,
  sharedGroupMembersKey,
  type SharedGroupMember,
} from '@/lib/api/group-members';
import { formatNumber } from '@/utils/format';
import { sanitizeExternalUrl } from '@/utils/url';
import { GroupError } from '../api/group-error';
import {
  archiveGroup,
  changeGroupInviteLinkPassword,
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

function invalidateGroup(
  queryClient: QueryClient,
  groupId: string,
  options: { includeLists?: boolean } = {},
) {
  // groupKeys.detail(groupId) is the prefix for settings, members, and inviteLinks.
  void queryClient.invalidateQueries({ queryKey: groupKeys.detail(groupId) });
  if (options.includeLists) {
    void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
  }
}

function removeGroupFromCache(queryClient: QueryClient, groupId: string) {
  queryClient.removeQueries({ queryKey: groupKeys.detail(groupId) });
  void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
}

function useGroupMutation<TVariables>({
  groupId,
  mutationFn,
  successMessage,
  errorFallback,
  cacheMode = 'detail',
}: {
  groupId: string;
  mutationFn: (variables: TVariables) => Promise<unknown>;
  successMessage: string;
  errorFallback: string;
  cacheMode?: 'detail' | 'detail-and-lists' | 'remove';
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(successMessage);
      if (cacheMode === 'remove') {
        removeGroupFromCache(queryClient, groupId);
      } else {
        invalidateGroup(queryClient, groupId, {
          includeLists: cacheMode === 'detail-and-lists',
        });
      }
    },
    onError: (error) => {
      showGroupError(error, errorFallback);
    },
  });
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
      memberIdNum: Number(member.memberId),
      userIdNum: Number(member.userId),
      name: member.name,
      role: member.role,
      avatarAttachmentId:
        validAttachmentId != null ? String(validAttachmentId) : undefined,
      avatarAttachmentIdNum: validAttachmentId,
      avatarSrc: avatarUrl,
      avatarUrl,
      fallbackAvatarUrl:
        validAttachmentId != null
          ? getAttachmentDownloadUrl(validAttachmentId)
          : undefined,
    };
  });
}

export function useGroupSettings(groupId: string, enabled = true) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: groupKeys.settings(groupId),
    queryFn: async ({ signal }) => {
      const data = await getGroupSettings(groupId, signal);
      // Seed shared group members cache if GET /groups/:groupId resolved first
      // so other group features reuse these members + avatars without waiting.
      if (
        data.members.length > 0 &&
        !queryClient.getQueryData(sharedGroupMembersKey(groupId))
      ) {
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
  return useGroupMutation<{ title?: string; description?: string }>({
    groupId,
    mutationFn: (data) => updateGroupInfo(groupId, data),
    successMessage: 'مشخصات اکیپ با موفقیت ذخیره شد',
    errorFallback: 'خطا در ذخیره مشخصات اکیپ',
    cacheMode: 'detail-and-lists',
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
      queryClient.setQueryData<GroupSettingsData>(
        groupKeys.settings(groupId),
        (prev) =>
          prev
            ? {
                ...prev,
                coverAttachmentId: updated.coverAttachmentId,
                groupPhotoSrc: updated.groupPhotoSrc,
              }
            : prev,
      );
      toast.success('عکس اکیپ به‌روزرسانی شد');
      invalidateGroup(queryClient, groupId, { includeLists: true });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در به‌روزرسانی عکس اکیپ');
    },
  });
}

export function useRemoveGroupMember(groupId: string) {
  return useGroupMutation<string>({
    groupId,
    mutationFn: (memberId) => removeGroupMember(groupId, memberId),
    successMessage: 'عضو با موفقیت از اکیپ حذف شد',
    errorFallback: 'خطا در حذف عضو',
  });
}

export function useLeaveGroup(groupId: string) {
  return useGroupMutation<void>({
    groupId,
    mutationFn: () => leaveGroup(groupId),
    successMessage: 'با موفقیت از اکیپ خارج شدید',
    errorFallback: 'خطا در خروج از اکیپ',
    cacheMode: 'remove',
  });
}

export function useTransferGroupOwnership(groupId: string) {
  return useGroupMutation<string>({
    groupId,
    mutationFn: (newOwnerUserId) =>
      transferGroupOwnership(groupId, newOwnerUserId),
    successMessage: 'مالکیت اکیپ با موفقیت منتقل شد',
    errorFallback: 'خطا در انتقال مالکیت اکیپ',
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
      invalidateGroup(queryClient, groupId);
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
    },
    onError: (error) => {
      showGroupError(error, 'خطا در ذخیره تنظیمات لینک دعوت');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: groupKeys.inviteLinks(groupId),
      });
    },
  });
}

export function useDeactivateGroupInviteLink(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) =>
      deactivateGroupInviteLink(groupId, inviteId),
    onSuccess: (_, inviteId) => {
      queryClient.setQueryData<GroupInviteLink[]>(
        groupKeys.inviteLinks(groupId),
        (prev) => prev?.filter((link) => link.id !== inviteId),
      );
      toast.success('لینک دعوت با موفقیت غیرفعال شد');
      void queryClient.invalidateQueries({
        queryKey: groupKeys.inviteLinks(groupId),
      });
    },
    onError: (error) => {
      showGroupError(error, 'خطا در غیرفعال کردن لینک دعوت');
    },
  });
}

export function useArchiveGroup(groupId: string) {
  return useGroupMutation<void>({
    groupId,
    mutationFn: () => archiveGroup(groupId),
    successMessage: 'اکیپ با موفقیت آرشیو شد',
    errorFallback: 'خطا در آرشیو کردن اکیپ',
    cacheMode: 'detail-and-lists',
  });
}

export function useDeleteGroup(groupId: string) {
  return useGroupMutation<void>({
    groupId,
    mutationFn: () => deleteGroup(groupId),
    successMessage: 'اکیپ با موفقیت حذف شد',
    errorFallback: 'خطا در حذف اکیپ',
    cacheMode: 'remove',
  });
}
