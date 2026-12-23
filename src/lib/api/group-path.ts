export function groupApiPath(groupId: string, admin = false) {
  return `${admin ? '/admin' : ''}/groups/${encodeURIComponent(groupId)}`;
}
