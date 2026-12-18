// src/layouts/GroupLayout/GroupLayout.tsx
import React, { useEffect, useLayoutEffect } from 'react';
import { Outlet, useParams } from 'react-router';
import { useGroupBanner } from '@/features/groups/banner-presets';
import {
  useGroupCoverImage,
  useGroupSettings,
} from '@/features/groups/hooks/use-group-settings';
import {
  Sidebar,
  type SidebarProps,
} from '@/features/sidebar/components/Sidebar';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useGroupEntryStore } from '@/stores/group-entry-store';
import { RoleGuard } from './RoleGuard';

export interface GroupLayoutProps {
  children?: React.ReactNode;
  sidebarProps?: SidebarProps;
}

const AMBIENT_WASH_MASK =
  'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 50%, transparent 100%)';

function GroupWorldBackdrop({ groupId }: { groupId?: string }) {
  const { data: group } = useGroupSettings(groupId ?? '', Boolean(groupId));
  const coverImage = useGroupCoverImage(group);
  const { bannerSrc } = useGroupBanner(groupId ?? '');
  const previewSrc = useGroupEntryStore((state) => {
    const targetGroup = state.targetGroup;
    return groupId && targetGroup?.id === groupId
      ? (targetGroup.photoSrc ?? targetGroup.bannerSrc)
      : undefined;
  });
  const ambientSrc = coverImage.src ?? previewSrc ?? bannerSrc;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden bg-linear-to-b from-secondary-10/40 via-white to-white md:block"
    >
      <div
        className="absolute inset-x-0 top-0 h-56 overflow-hidden"
        style={{
          maskImage: AMBIENT_WASH_MASK,
          WebkitMaskImage: AMBIENT_WASH_MASK,
        }}
      >
        <img
          src={ambientSrc}
          alt=""
          draggable={false}
          onError={
            coverImage.src && ambientSrc === coverImage.src
              ? coverImage.onError
              : undefined
          }
          className="size-full scale-[1.03] transform-gpu object-cover object-center opacity-[0.22] blur-[3px] saturate-125 select-none"
        />
        <div className="absolute inset-0 bg-linear-to-b from-white/30 via-white/65 to-white" />
      </div>
    </div>
  );
}

function GroupArrivalSignal({ groupId }: { groupId?: string }) {
  const arrivedGroupId = useGroupEntryStore((state) => state.arrivedGroupId);
  const markDestinationMounted = useGroupEntryStore(
    (state) => state.markDestinationMounted,
  );
  const clearArrived = useGroupEntryStore((state) => state.clearArrived);

  useLayoutEffect(() => {
    if (!groupId || arrivedGroupId !== groupId) return;
    markDestinationMounted(groupId);
  }, [groupId, arrivedGroupId, markDestinationMounted]);

  useEffect(() => {
    return () => {
      if (useGroupEntryStore.getState().phase === 'idle') {
        clearArrived();
      }
    };
  }, [clearArrived]);

  return null;
}

export const GroupLayout: React.FC<GroupLayoutProps> = ({
  children,
  sidebarProps,
}) => {
  const { groupId = '' } = useParams();
  // Fetch group members + batch avatar URLs once at group entry so every
  // subpage (dashboard, dong, poll, lottery, checklist) shares one cache.
  useGroupMembersCache(groupId, { prewarmAvatars: Boolean(groupId) });

  const entryPhase = useGroupEntryStore((state) => state.phase);
  const arrivedGroupId = useGroupEntryStore((state) => state.arrivedGroupId);
  const clearArrived = useGroupEntryStore((state) => state.clearArrived);

  const arrivedViaPortal =
    arrivedGroupId !== null && (!groupId || arrivedGroupId === groupId);
  const shouldPlayArrival =
    arrivedViaPortal && (entryPhase === 'revealing' || entryPhase === 'idle');

  return (
    <RoleGuard>
      <GroupArrivalSignal groupId={groupId || undefined} />
      <div
        dir="rtl"
        className="dorato-group-world fixed inset-0 box-border flex h-dvh w-full overflow-hidden overscroll-none bg-white"
      >
        <GroupWorldBackdrop groupId={groupId || undefined} />

        <div
          onAnimationEnd={() => {
            if (arrivedViaPortal && entryPhase === 'idle') {
              clearArrived();
            }
          }}
          className={`relative z-1 box-border flex size-full items-stretch p-0 md:gap-2.5 md:p-2 ${
            shouldPlayArrival ? 'dorato-world-arrive' : ''
          }`}
        >
          {/* Sidebar container: hidden below 1024px (lg), visible on desktop */}
          <div className="h-full min-h-0 shrink-0">
            <Sidebar page="group" {...sidebarProps} />
          </div>

          {/* Main area: grows smoothly when sidebar collapses */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain max-md:[scrollbar-width:none] max-md:[-ms-overflow-style:none] xl:p-2.5 max-md:[&::-webkit-scrollbar]:hidden">
              {children ?? <Outlet />}
            </div>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
};

export default GroupLayout;
