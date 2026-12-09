<script lang="ts">
	import type { PageProps } from './$types';
	import MarkdownContent from '#lib/components/MarkdownContent.svelte';

	let { data }: PageProps = $props();
</script>

<h1>{data.article.title}</h1>
<MarkdownContent content={data.article.content ?? ''} />
<p>{data.month}/{data.year}</p>
