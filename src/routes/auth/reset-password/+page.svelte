<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form } = $props();

	let newPassword = $state('');
	let showPassword = $state(false);
	let loading = $state(false);
</script>

<h1>Reset Password</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

{#if !data.token}
	<p class="error">Invalid or missing password reset token.</p>
	<p>
		<a href={resolve('/auth/forgot-password')}>Request a new reset link</a>
	</p>
{:else}
	<form
		method="POST"
		use:enhance={() => {
			loading = true;
			return async ({ update }) => {
				await update();
				loading = false;
			};
		}}
	>
		<input type="hidden" name="token" value={data.token} />
		<div class="form-group">
			<label for="newPassword">New Password</label>
			<input
				type={showPassword ? 'text' : 'password'}
				name="newPassword"
				id="newPassword"
				bind:value={newPassword}
				minlength="8"
				required
			/>
			<label class="checkbox-label">
				<input type="checkbox" bind:checked={showPassword} />
				Show password
			</label>
		</div>
		<button type="submit" disabled={loading}>
			{loading ? 'Resetting...' : 'Reset password'}
		</button>
	</form>
{/if}

<p>
	<a href={resolve('/auth/login')}>Back to login</a>
</p>
