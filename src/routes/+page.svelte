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

<h1>LIFELIKE</h1>

<p>
	Welcome to LIFELIKE, a monthly newsletter for enthusiasts of John Conway's Game of Life and
	related cellular automata.
</p>

<section>
	<h2>Latest Articles</h2>
	{#if data.latestArticles.length > 0}
		<ul>
			{#each data.latestArticles as item (item.id)}
				<li>
					<a href={articleHref(item)}>{item.title}</a>
					— {item.authorUsername ?? 'deleted user'} ({dateFormatter.format(item.createdAt)})
				</li>
			{/each}
		</ul>
		<p><a href={resolve('/articles')}>Browse all articles</a></p>
	{:else}
		<p>
			No published articles yet. Check back soon or <a href={resolve('/articles')}
				>browse the archive</a
			>.
		</p>
	{/if}
</section>
