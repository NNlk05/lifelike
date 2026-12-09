<script lang="ts">
	import { resolve } from '$app/paths';
	import { makePlaceholderEmail } from '#lib/auth-email.ts';

	let { data } = $props();

	let username = $state('');
	let email = $state('');
	let password = $state('');
	let error = $state('');
	let loading = $state(false);

	async function handleRegister(event: Event) {
		event.preventDefault();
		loading = true;
		error = '';
		const form = event.currentTarget as HTMLFormElement;
		const formData = new FormData(form);
		const usernameValue = (formData.get('username') as string).trim();
		const emailValue = data.emailAuthEnabled
			? (formData.get('email') as string).trim()
			: makePlaceholderEmail(usernameValue);
		const response = await fetch('/api/auth/sign-up/email', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'include',
			body: JSON.stringify({
				name: usernameValue,
				email: emailValue,
				username: usernameValue,
				password: formData.get('password'),
				callbackURL: '/'
			})
		});
		if (!response.ok) {
			const resData = await response.json();
			error = resData.message || resData.error?.message || 'Registration failed';
			loading = false;
			return;
		}
		const resData = await response.json();
		if (resData.redirect && resData.url) {
			window.location.href = resData.url;
		} else {
			window.location.href = '/';
		}
	}
</script>

<h1>Register</h1>

{#if error}
	<p class="error">{error}</p>
{/if}

<form onsubmit={handleRegister}>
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
		<input type="password" name="password" id="password" bind:value={password} required />
	</div>
	<button type="submit" disabled={loading}>
		{loading ? 'Registering...' : 'Register'}
	</button>
</form>

<p>
	Already have an account? <a href={resolve('/auth/login')}>Login</a>
</p>
