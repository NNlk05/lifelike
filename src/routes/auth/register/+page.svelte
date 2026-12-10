<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form } = $props();

	let username = $state('');
	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let loading = $state(false);
</script>

<h1>Register</h1>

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
		<label for="username">Username</label>
		<input type="text" name="username" id="username" bind:value={username} required />
	</div>
	{#if data.emailAuthEnabled}
		<div class="form-group">
			<label for="email">Email</label>
			<input type="email" name="email" id="email" bind:value={email} required />
		</div>
	{/if}
	<div class="form-group">
		<label for="password">Password</label>
		<input
			type={showPassword ? 'text' : 'password'}
			name="password"
			id="password"
			bind:value={password}
			minlength="8"
			required
		/>
		<label class="checkbox-label">
			<input type="checkbox" bind:checked={showPassword} />
			Show password
		</label>
	</div>
	<button type="submit" disabled={loading}>
		{loading ? 'Registering...' : 'Register'}
	</button>
</form>

<p>
	Already have an account? <a href={resolve('/auth/login')}>Login</a>
</p>
