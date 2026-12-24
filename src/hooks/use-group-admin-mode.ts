import { createContext, useContext } from 'react';

export const GroupAdminMode = createContext(false);
export const GroupAdminModeration = createContext(false);

export function useGroupAdminMode() {
  return useContext(GroupAdminMode);
}
