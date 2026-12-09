import { Resend } from 'resend';
import { RESEND_API_KEY, RESEND_FROM_EMAIL } from '$app/env/private';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

if (emailAuthEnabled) {
	if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
	if (!RESEND_FROM_EMAIL) throw new Error('RESEND_FROM_EMAIL is not set');
}

export async function sendEmail(params: { to: string; subject: string; html: string }) {
	if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
	if (!RESEND_FROM_EMAIL) throw new Error('RESEND_FROM_EMAIL is not set');

	const resend = new Resend(RESEND_API_KEY);
	const { error } = await resend.emails.send({
		from: RESEND_FROM_EMAIL,
		to: params.to,
		subject: params.subject,
		html: params.html
	});

	if (error) {
		throw new Error(`Failed to send email: ${error.message}`);
	}
}
