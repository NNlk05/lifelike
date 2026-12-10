<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form } = $props();

	let identifier = $state('');
	let password = $state('');
	let loading = $state(false);
</script>

<h1>Login</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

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
		<label for="identifier">{data.emailAuthEnabled ? 'Username or Email' : 'Username'}</label>
		<input type="text" name="identifier" id="identifier" bind:value={identifier} required />
	</div>
	<div class="form-group">
		<label for="password">Password</label>
		<input type="password" name="password" id="password" bind:value={password} required />
	</div>
	<button type="submit" disabled={loading}>
		{loading ? 'Logging in...' : 'Login'}
	</button>
</form>

{#if data.emailAuthEnabled}
	<p><a href={resolve('/auth/forgot-password')}>Forgot password?</a></p>
{/if}

<p>
	Don't have an account? <a href={resolve('/auth/register')}>Register</a>
</p>
