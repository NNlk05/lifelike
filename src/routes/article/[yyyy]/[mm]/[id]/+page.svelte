<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<h1>{data.article.title}</h1>
<p>{data.article.content}</p>
<p>{data.month}/{data.year}</p>
