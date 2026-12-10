<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { canModerate, isAdmin } from '#lib/roles.ts';
	import MarkdownContent from '#lib/components/MarkdownContent.svelte';

	let { data } = $props();

	let newEmail = $state('');
	let statusMessage = $state('');
	let errorMessage = $state('');
	let submitting = $state(false);
	let resendingVerification = $state(false);

	async function handleResendVerification() {
		resendingVerification = true;
		statusMessage = '';
		errorMessage = '';
		try {
			const response = await fetch('/api/auth/send-verification-email', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({
					email: data.user.email,
					callbackURL: '/dashboard'
				})
			});
			const resData = await response.json();
			if (!response.ok) {
				errorMessage =
					resData.message || resData.error?.message || 'Failed to resend verification email';
				return;
			}
			statusMessage = 'Verification email sent. Check your inbox to verify your email address.';
		} catch {
			errorMessage = 'Failed to resend verification email';
		} finally {
			resendingVerification = false;
		}
	}

	async function handleEmailMigration(event: Event) {
		event.preventDefault();
		submitting = true;
		statusMessage = '';
		errorMessage = '';
		try {
			const response = await fetch('/api/auth/change-email', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({
					newEmail: newEmail.trim(),
					callbackURL: '/dashboard'
				})
			});
			const resData = await response.json();
			if (!response.ok) {
				errorMessage =
					resData.message || resData.error?.message || 'Failed to request email change';
				return;
			}
			statusMessage =
				'Verification email sent. Check your inbox to confirm your new email address.';
			newEmail = '';
		} catch {
			errorMessage = 'Failed to request email change';
		} finally {
			submitting = false;
		}
	}
</script>

<h1>Dashboard</h1>
<p>Signed in as {data.user.username} ({data.user.role}).</p>

<section>
	<h2>Quick Links</h2>
	<ul>
		<li><a href={resolve('/submit')}>Submit an Article</a></li>
		{#if canModerate(data.user.role)}
			<li><a href={resolve('/review')}>Moderation Queue & Newsletter</a></li>
		{/if}
		{#if isAdmin(data.user.role)}
			<li><a href={resolve('/admin/users')}>User Management</a></li>
		{/if}
	</ul>
</section>

<section>
	<h2>Your Submissions</h2>
	{#if data.submissions.length > 0}
		{#each data.submissions as submission (submission.id)}
			<div class="article-review">
				<h3>{submission.title}</h3>
				<p>Status: {submission.status}</p>
				<MarkdownContent content={submission.content ?? ''} />
				{#if submission.status === 'submitted'}
					<div class="actions">
						<form
							method="POST"
							action="?/deleteSubmission"
							use:enhance={({ cancel }) => {
								if (!confirm(`Are you sure you want to delete "${submission.title}"?`)) {
									cancel();
								}
							}}
						>
							<input type="hidden" name="id" value={submission.id} />
							<button type="submit">Delete Submission</button>
						</form>
					</div>
				{/if}
			</div>
		{/each}
	{:else}
		<p>You have not submitted any articles yet.</p>
	{/if}
</section>

{#if data.emailAuthEnabled}
	<section>
		<h2>{data.needsEmailMigration ? 'Migrate to Email' : 'Email Address'}</h2>
		{#if data.needsEmailMigration}
			<p>
				Your account currently uses username-only sign-in. Add an email address below to enable
				email sign-in and password resets.
			</p>
		{:else}
			<p>
				Current email: {data.user.email} ({data.user.emailVerified ? 'verified' : 'unverified'})
			</p>
			{#if !data.user.emailVerified}
				<div class="actions">
					<button type="button" onclick={handleResendVerification} disabled={resendingVerification}>
						{resendingVerification ? 'Sending...' : 'Resend Verification Email'}
					</button>
				</div>
			{/if}
		{/if}

		{#if errorMessage}
			<p class="error">{errorMessage}</p>
		{/if}
		{#if statusMessage}
			<p>{statusMessage}</p>
		{/if}

		<form onsubmit={handleEmailMigration}>
			<div class="form-group">
				<label for="newEmail">{data.needsEmailMigration ? 'Email' : 'New Email'}</label>
				<input type="email" name="newEmail" id="newEmail" bind:value={newEmail} required />
			</div>
			<button type="submit" disabled={submitting}>
				{submitting ? 'Sending...' : 'Send Verification Email'}
			</button>
		</form>
	</section>
{/if}
