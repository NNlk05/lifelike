<script lang="ts">
	import type { LayoutProps } from './$types';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	let { children, data }: LayoutProps = $props();
	let dark = $state(false);

	function toggleTheme() {
		dark = !dark;
		document.documentElement.dataset.theme = dark ? 'dark' : 'light';
		localStorage.setItem('theme', dark ? 'dark' : 'light');
	}

	onMount(() => {
		const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		const saved = localStorage.getItem('theme');
		if (saved === 'light' || saved === 'dark') {
			dark = saved === 'dark';
			document.documentElement.dataset.theme = saved;
		} else {
			dark = mediaQuery.matches;
		}

		const handleSystemThemeChange = (event: MediaQueryListEvent) => {
			if (!localStorage.getItem('theme')) {
				dark = event.matches;
			}
		};

		mediaQuery.addEventListener('change', handleSystemThemeChange);
		return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
	});

	const now = $state(new Date());
	const options = { month: 'short', year: 'numeric', timeZone: 'UTC' } as const;
	let formattedDate = $derived.by(() =>
		new Intl.DateTimeFormat('en-US', options).format(now).toUpperCase()
	);
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap"
		rel="stylesheet"
	/>

	<link rel="stylesheet" href="/css/style.css" />
</svelte:head>
<header>
	A MONTHLY NEWSLETTER FOR SUBSCRIBERS OF JOHN CONWAY'S GAME OF LIFE AND RELATED CELLULAR AUTOMATA
	<div class="wordmark">
		<pre>
O     OOOOO OOOOO OOOOO O     OOOOO O   O OOOOO
O       O   O     O     O       O   O  O  O    
O       O   OOO   OOO   O       O   OOO   OOO  
O       O   O     O     O       O   O  O  O    
OOOOO OOOOO O     OOOOO OOOOO OOOOO O   O OOOOO
	</pre>
	</div>

	<div class="issue-date-row">
		<div class="left">NUMBER 0</div>
		<div class="right">{formattedDate}</div>
	</div>
	<nav>
		<ul>
			<li><a href={resolve('/')}>Home</a></li>
			<li><a href={resolve('/articles')}>Articles</a></li>
			{#if data.session}
				<li><a href={resolve('/dashboard')}>Dashboard</a></li>
				<li><a href={resolve('/auth/logout')}>Logout</a></li>
				<li><span>{data.user?.username}</span></li>
			{:else}
				<li><a href={resolve('/auth/login')}>Login</a></li>
				<li><a href={resolve('/auth/register')}>Register</a></li>
			{/if}
			<li class="theme-toggle"><button onclick={toggleTheme}>{dark ? 'Light' : 'Dark'}</button></li>
		</ul>
	</nav>
</header>
<div class="credits">
	<div class="publisher">• Chief Editor and Publisher - NNlk05 •</div>
</div>
<main>
	{#if data.needsEmailMigration}
		<p>
			Email sign-in is now enabled. <a href={resolve('/dashboard')}
				>Add and verify an email address</a
			>
			on your dashboard to migrate your account.
		</p>
	{/if}
	{@render children()}
</main>
<footer></footer>
