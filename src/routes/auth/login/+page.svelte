<script lang="ts">
	import { resolve } from '$app/paths';

	let { data } = $props();

	let identifier = $state('');
	let password = $state('');
	let error = $state('');
	let loading = $state(false);

	async function handleLogin(event: Event) {
		event.preventDefault();
		loading = true;
		error = '';
		const form = event.currentTarget as HTMLFormElement;
		const formData = new FormData(form);
		const rawIdentifier = (formData.get('identifier') as string).trim();
		const isEmailLogin = data.emailAuthEnabled && rawIdentifier.includes('@');
		const endpoint = isEmailLogin ? '/api/auth/sign-in/email' : '/api/auth/sign-in/username';
		const payload = isEmailLogin
			? {
					email: rawIdentifier,
					password: formData.get('password'),
					callbackURL: '/'
				}
			: {
					username: rawIdentifier,
					password: formData.get('password'),
					callbackURL: '/'
				};
		const response = await fetch(endpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'include',
			body: JSON.stringify(payload)
		});
		if (!response.ok) {
			const resData = await response.json();
			error = resData.message || resData.error?.message || 'Login failed';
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

<h1>Login</h1>

{#if error}
	<p class="error">{error}</p>
{/if}

<form onsubmit={handleLogin}>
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

<p>
	Don't have an account? <a href={resolve('/auth/register')}>Register</a>
</p>
