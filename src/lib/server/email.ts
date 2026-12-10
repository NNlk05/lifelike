import { Resend } from 'resend';
import { RESEND_API_KEY, RESEND_FROM_EMAIL } from '$app/env/private';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

if (emailAuthEnabled) {
	if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
	if (!RESEND_FROM_EMAIL) throw new Error('RESEND_FROM_EMAIL is not set');
}

const resendClient = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export async function sendEmail(params: {
	to: string;
	subject: string;
	html: string;
	text?: string;
}) {
	if (!resendClient) throw new Error('RESEND_API_KEY is not set');
	if (!RESEND_FROM_EMAIL) throw new Error('RESEND_FROM_EMAIL is not set');

	const { error } = await resendClient.emails.send({
		from: RESEND_FROM_EMAIL,
		to: params.to,
		subject: params.subject,
		html: params.html,
		...(params.text !== undefined ? { text: params.text } : {})
	});

	if (error) {
		throw new Error(`Failed to send email: ${error.message}`);
	}
}
