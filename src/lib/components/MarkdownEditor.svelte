<script lang="ts">
	import { onMount } from 'svelte';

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

	onMount(() => {
		let destroyed = false;
		let crepeInstance: { destroy: () => Promise<unknown> } | null = null;

		async function initEditor() {
			if (!container) return;
			await import('@milkdown/crepe/theme/common/style.css');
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
		}

		initEditor();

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
<div bind:this={container} class="markdown-editor"></div>
