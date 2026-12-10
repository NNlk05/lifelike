export const USER_RANKS = ['user', 'moderator', 'admin'] as const;

export type UserRank = (typeof USER_RANKS)[number];

export function isUserRank(value: string): value is UserRank {
	return (USER_RANKS as readonly string[]).includes(value);
}

export function canModerate(role: string | null | undefined): boolean {
	return role === 'moderator' || role === 'admin';
}

export function isAdmin(role: string | null | undefined): boolean {
	return role === 'admin';
}
