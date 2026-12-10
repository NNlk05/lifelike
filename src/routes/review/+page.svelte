<script lang="ts">
	import { enhance } from '$app/forms';
	import MarkdownContent from '#lib/components/MarkdownContent.svelte';

	let { data, form } = $props();
</script>

<h1>Moderation Queue & Newsletter</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<section>
	<h2>Submission Queue ({data.queue.length})</h2>
	{#if data.queue.length > 0}
		{#each data.queue as item, index (item.id)}
			<div class="article-review">
				<h3>{item.title}</h3>
				<p>By {item.authorUsername ?? 'deleted user'}</p>
				<MarkdownContent content={item.content ?? ''} />
				<div class="actions">
					<form method="POST" action="?/moveUp" use:enhance>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit" disabled={index === 0}>Move Up</button>
					</form>
					<form method="POST" action="?/moveDown" use:enhance>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit" disabled={index === data.queue.length - 1}>Move Down</button>
					</form>
					<form method="POST" action="?/approve" use:enhance>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit">Approve for Newsletter</button>
					</form>
					<form
						method="POST"
						action="?/remove"
						use:enhance={({ cancel }) => {
							if (!confirm(`Permanently delete "${item.title}"? This cannot be undone.`)) {
								cancel();
							}
						}}
					>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit">Remove</button>
					</form>
				</div>
			</div>
		{/each}
	{:else}
		<p>No submissions in the queue.</p>
	{/if}
</section>

<hr />

<section>
	<h2>Next Month's Newsletter ({data.newsletter.length})</h2>
	{#if data.newsletter.length > 0}
		{#each data.newsletter as item (item.id)}
			<div class="article-review">
				<h3>{item.title}</h3>
				<p>By {item.authorUsername ?? 'deleted user'}</p>
				<MarkdownContent content={item.content ?? ''} />
				<div class="actions">
					<form method="POST" action="?/unapprove" use:enhance>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit">Return to Queue</button>
					</form>
					<form
						method="POST"
						action="?/remove"
						use:enhance={({ cancel }) => {
							if (!confirm(`Permanently delete "${item.title}"? This cannot be undone.`)) {
								cancel();
							}
						}}
					>
						<input type="hidden" name="id" value={item.id} />
						<button type="submit">Delete</button>
					</form>
				</div>
			</div>
		{/each}
	{:else}
		<p>No articles approved for next month's newsletter yet.</p>
	{/if}
</section>
