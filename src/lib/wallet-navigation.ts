import { z } from 'zod';

/**
 * Shared navigation state contract when routing from a group premium page
 * to `/home/wallet` to top up tokens and automatically return afterward.
 */
export const walletReturnStateSchema = z.object({
  returnTo: z.string().startsWith('/group/'),
  neededTokens: z.number().int().positive().optional(),
  groupTitle: z.string().optional(),
});

export type WalletReturnState = z.infer<typeof walletReturnStateSchema>;

export function parseWalletReturnState(
  state: unknown,
): WalletReturnState | null {
  const parsed = walletReturnStateSchema.safeParse(state);
  return parsed.success ? parsed.data : null;
}
