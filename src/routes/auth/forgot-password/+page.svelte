<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { form } = $props();

	let email = $state('');
	let loading = $state(false);
</script>

<h1>Forgot Password</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

{#if form?.success}
	<p>{form.success}</p>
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
		<div class="form-group">
			<label for="email">Email</label>
			<input type="email" name="email" id="email" bind:value={email} required />
		</div>
		<button type="submit" disabled={loading}>
			{loading ? 'Sending...' : 'Send reset link'}
		</button>
	</form>
{/if}

<p>
	<a href={resolve('/auth/login')}>Back to login</a>
</p>
