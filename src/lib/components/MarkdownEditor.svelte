<script lang="ts">
	import { onMount } from 'svelte';
	import '@milkdown/crepe/theme/common/style.css';

	let {
		name,
		value = $bindable(''),
		placeholder = 'Write your article in Markdown... Type / for commands'
	}: {
		name: string;
		value?: string;
		placeholder?: string;
	} = $props();

	let container: HTMLDivElement | undefined = $state();
	let loadError = $state('');

	onMount(() => {
		let destroyed = false;
		let crepeInstance: { destroy: () => Promise<unknown> } | null = null;

		async function initEditor() {
			if (!container) return;
			try {
				const { Crepe, CrepeFeature } = await import('@milkdown/crepe');
				if (destroyed || !container) return;

				const crepe = new Crepe({
					root: container,
					defaultValue: value,
					features: {
						[CrepeFeature.AI]: false,
						[CrepeFeature.TopBar]: true
					},
					featureConfigs: {
						[CrepeFeature.Placeholder]: {
							text: placeholder,
							mode: 'block'
						}
					}
				});

				crepe.on((listener) => {
					listener.markdownUpdated((_ctx, markdown) => {
						value = markdown;
					});
				});

				await crepe.create();
				if (destroyed) {
					await crepe.destroy();
					return;
				}
				crepeInstance = crepe;
			} catch (err) {
				loadError = err instanceof Error ? err.message : 'Failed to load Markdown editor';
			}
		}

		void initEditor();

		return () => {
			destroyed = true;
			if (crepeInstance) {
				void crepeInstance.destroy();
				crepeInstance = null;
			}
		};
	});
</script>

<input type="hidden" {name} {value} />
{#if loadError}
	<p class="error">{loadError}</p>
{/if}
<div bind:this={container} class="markdown-editor"></div>
