<script lang="ts">
	import type { LayoutProps } from './$types';
	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Auth | LIFELIKE</title>
</svelte:head>

<div class="auth-container">
	{@render children()}
</div>

<style>
	.auth-container {
		width: 100%;
		max-width: 400px;
		margin-inline: auto;
	}

	.auth-container :global(h1),
	.auth-container :global(> p) {
		text-align: center;
	}
</style>
