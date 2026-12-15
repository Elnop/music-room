import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

export function ownerName(owner: UserSummary) {
	return owner.displayName || owner.username;
}

export function playlistCardLabel(name: string, owner: UserSummary | undefined) {
	return owner ? `${name}, par ${ownerName(owner)}` : name;
}
