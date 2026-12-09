import { Marked, type Token } from 'marked';

const marked = new Marked({
	gfm: true,
	breaks: false
});

export function parseMarkdownTokens(source: string): Token[] {
	return Array.from(marked.lexer(source));
}

export function safeUrl(raw: string | null | undefined, allowMailto = false): string | null {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
		return trimmed;
	}
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
			return parsed.href;
		}
		if (allowMailto && parsed.protocol === 'mailto:') {
			return parsed.href;
		}
		return null;
	} catch {
		return null;
	}
}
