<script lang="ts">
	let { data } = $props();

	let newEmail = $state('');
	let statusMessage = $state('');
	let errorMessage = $state('');
	let submitting = $state(false);

	async function handleEmailMigration(event: Event) {
		event.preventDefault();
		submitting = true;
		statusMessage = '';
		errorMessage = '';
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
			errorMessage = resData.message || resData.error?.message || 'Failed to request email change';
			submitting = false;
			return;
		}
		statusMessage = 'Verification email sent. Check your inbox to confirm your new email address.';
		newEmail = '';
		submitting = false;
	}
</script>

<h1>Dashboard</h1>
<p>Signed in as {data.user.username}.</p>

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
