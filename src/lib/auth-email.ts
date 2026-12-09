export const PLACEHOLDER_EMAIL_DOMAIN = 'users.lifelike.invalid';

export function makePlaceholderEmail(username: string): string {
	return `${username.trim().toLowerCase()}@${PLACEHOLDER_EMAIL_DOMAIN}`;
}

export function isPlaceholderEmail(email: string): boolean {
	return email.toLowerCase().endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`);
}
