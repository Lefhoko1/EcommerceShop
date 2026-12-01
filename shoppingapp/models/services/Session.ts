/**
 * MODEL — Who is using the shop.
 *
 * Locally (as in the original standalone shop) the visitor is the shop owner,
 * so Studio admin is visible. Replace with real authentication before going live.
 */
export interface Session {
  readonly userId: string | null;
  readonly canEdit: boolean;
}

export const LOCAL_OWNER_SESSION: Session = { userId: 'local-owner', canEdit: true };
