import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getFinancialOverview,
  getMinimumSettlementGraph,
} from '@/features/dong/api/dong-api';
import { useGroupBanner } from '@/features/groups/banner-presets';
import { GroupMemberStack } from '@/features/groups/components/MemberAvatar';
import { useGroupCoverPhoto } from '@/features/groups/hooks/use-group-cover-photo';
import type { GroupItem } from '@/features/groups/types';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { formatNumber } from '@/utils/format';
import { DashboardGroupTile } from '@/features/dashboard/components/DashboardGroupsCard';
import type { DashboardGroupPreview } from '@/features/dashboard/types';

export function ResolvedDashboardGroupTile({
  group,
  onOpen,
}: {
  group: GroupItem;
  onOpen: (group: GroupItem) => void;
}) {
  'use memo';

  const { src: photoSrc } = useGroupCoverPhoto(
    group.photoSrc,
    group.coverAttachmentId,
  );
  const { bannerSrc } = useGroupBanner(group.id);
  const { members: fetchedMembers } = useGroupMembersCache(group.id);

  const resolvedMembers = useMemo(() => {
    if (group.members.length > 0) {
      return group.members.map((member) => {
        const cached = fetchedMembers.find((m) => m.userId === member.id);
        if (!cached) {
          return {
            id: member.id,
            name: member.name,
            avatarSrc: member.avatarSrc,
          };
        }
        return {
          id: member.id,
          name: member.name,
          isOwner: cached.role.toUpperCase() === 'OWNER',
          avatarAttachmentId: cached.avatarAttachmentId ?? null,
          avatarSrc: member.avatarSrc ?? cached.avatarUrl,
        };
      });
    }
    return fetchedMembers.map((member) => ({
      id: member.userId,
      name: member.name,
      isOwner: member.role.toUpperCase() === 'OWNER',
      avatarAttachmentId: member.avatarAttachmentId ?? null,
      avatarSrc: member.avatarUrl,
    }));
  }, [fetchedMembers, group.members]);

  const overviewQuery = useQuery({
    queryKey: ['dashboard', 'group-overview', group.id],
    queryFn: ({ signal }) => getFinancialOverview(group.id, signal),
    staleTime: 60_000,
    retry: false,
    enabled: group.status !== 'ARCHIVED',
  });
  const settlementGraphQuery = useQuery({
    queryKey: ['dashboard', 'group-settlement-graph', group.id],
    queryFn: ({ signal }) => getMinimumSettlementGraph(group.id, signal),
    staleTime: 60_000,
    retry: false,
    enabled: group.status !== 'ARCHIVED',
  });

  const overview = overviewQuery.data;
  const graph = settlementGraphQuery.data;

  let settlementPercent: number | null = null;
  let isFullySettled = false;
  let settlementLabel = 'در حال بررسی تسویه...';

  if (group.status === 'ARCHIVED') {
    settlementPercent = 100;
    isFullySettled = true;
    settlementLabel = 'تسویه کامل';
  } else if (overviewQuery.isError || settlementGraphQuery.isError) {
    settlementPercent = null;
    isFullySettled = false;
    settlementLabel = 'وضعیت تسویه در دسترس نیست';
  } else if (overview && graph) {
    if (overview.group_expenses_toman <= 0) {
      settlementPercent = null;
      isFullySettled = false;
      settlementLabel = 'هنوز هزینه‌ای ثبت نشده';
    } else if (graph.edges.length === 0) {
      settlementPercent = 100;
      isFullySettled = true;
      settlementLabel = 'تسویه کامل';
    } else {
      const totalNodes = Math.max(1, graph.nodes.length);
      const settledNodes = graph.nodes.filter(
        (node) => (node.net_amount_toman ?? 0) === 0,
      ).length;
      settlementPercent = Math.round((settledNodes / totalNodes) * 100);
      isFullySettled = false;
      settlementLabel = `تسویه: ${formatNumber(settlementPercent)}٪`;
    }
  }

  const subtitleText =
    group.description && group.description !== 'بدون توضیحات'
      ? group.description
      : group.dateRangeLabel;

  const preview: DashboardGroupPreview = {
    id: group.id,
    title: group.title,
    memberCount: group.memberCount,
    subtitleText,
    status: group.status,
    isPremium: group.plan === 'PREMIUM',
    coverSrc: photoSrc ?? group.bannerSrc ?? bannerSrc,
    coverFallbackSrc: group.bannerSrc ?? bannerSrc,
    settlementPercent,
    settlementLabel,
    isFullySettled,
    membersSlot:
      resolvedMembers.length > 0 ? (
        <GroupMemberStack
          members={resolvedMembers}
          maxVisibleMembers={2}
          tooltipAlign="left"
        />
      ) : null,
  };

  return <DashboardGroupTile group={preview} onOpen={() => onOpen(group)} />;
}
