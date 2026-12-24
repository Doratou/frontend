import type { SystemRole } from '@/lib/auth-types';

export const SIGN_IN_DESTINATION_PATH = '/login/choose-destination';
export const USER_HOME_PATH = '/home';
export const ADMIN_HOME_PATH = '/admin';

export function getPostSignInPath(role: SystemRole | null) {
  return role === 'ADMIN' ? SIGN_IN_DESTINATION_PATH : USER_HOME_PATH;
}
