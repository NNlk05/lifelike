<script lang="ts">
	import type { PageProps } from './$types';
	import { resolve } from '$app/paths';

	let { data }: PageProps = $props();

	const dateFormatter = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});

	function articleHref(item: { id: number; createdAt: Date }) {
		return resolve('/article/[yyyy]/[mm]/[id]', {
			yyyy: String(item.createdAt.getUTCFullYear()),
			mm: String(item.createdAt.getUTCMonth() + 1).padStart(2, '0'),
			id: String(item.id)
		});
	}
</script>

<h1>Browse Articles</h1>

{#if data.articles.length > 0}
	<ul>
		{#each data.articles as item (item.id)}
			<li>
				<a href={articleHref(item)}>{item.title}</a>
				— {item.authorUsername ?? 'deleted user'} ({dateFormatter.format(item.createdAt)})
			</li>
		{/each}
	</ul>
{:else}
	<p>No published articles yet.</p>
{/if}
