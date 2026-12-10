<script lang="ts">
	import { enhance } from '$app/forms';
	import MarkdownEditor from '#lib/components/MarkdownEditor.svelte';

	let { form } = $props();
	let content = $state('');
	let submitting = $state(false);
</script>

<h1>Submit Article</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<form
	method="POST"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			submitting = false;
		};
	}}
>
	<div class="form-group">
		<label for="title">Title</label>
		<input type="text" name="title" id="title" required />
	</div>
	<div class="form-group">
		<span class="field-label">Content</span>
		<MarkdownEditor name="content" bind:value={content} />
	</div>
	<button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</button>
</form>
