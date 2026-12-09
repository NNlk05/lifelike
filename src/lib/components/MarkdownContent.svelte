<script lang="ts">
	import type { Token, Tokens } from 'marked';
	import { parseMarkdownTokens, safeUrl } from '#lib/markdown.ts';

	let { content }: { content: string } = $props();

	let tokens = $derived(parseMarkdownTokens(content));
</script>

{#snippet renderInline(items: Token[])}
	{#each items as token, index (index)}
		{#if token.type === 'text'}
			{#if 'tokens' in token && token.tokens}
				{@render renderInline(token.tokens)}
			{:else}
				{token.text}
			{/if}
		{:else if token.type === 'strong'}
			<strong>{@render renderInline((token as Tokens.Strong).tokens)}</strong>
		{:else if token.type === 'em'}
			<em>{@render renderInline((token as Tokens.Em).tokens)}</em>
		{:else if token.type === 'del'}
			<del>{@render renderInline((token as Tokens.Del).tokens)}</del>
		{:else if token.type === 'codespan'}
			<code>{(token as Tokens.Codespan).text}</code>
		{:else if token.type === 'br'}
			<br />
		{:else if token.type === 'escape'}
			{(token as Tokens.Escape).text}
		{:else if token.type === 'link'}
			{@const link = token as Tokens.Link}
			{@const href = safeUrl(link.href, true)}
			{#if href}
				<a {href} title={link.title ?? undefined} rel="external noopener noreferrer"
					>{@render renderInline(link.tokens)}</a
				>
			{:else}
				{@render renderInline(link.tokens)}
			{/if}
		{:else if token.type === 'image'}
			{@const image = token as Tokens.Image}
			{@const src = safeUrl(image.href, false)}
			{#if src}
				<img {src} alt={image.text} title={image.title ?? undefined} />
			{/if}
		{:else if 'raw' in token && typeof token.raw === 'string'}
			{token.raw}
		{/if}
	{/each}
{/snippet}

{#snippet renderBlocks(items: Token[])}
	{#each items as token, index (index)}
		{#if token.type === 'heading'}
			{@const heading = token as Tokens.Heading}
			{#if heading.depth === 1}
				<h1>{@render renderInline(heading.tokens)}</h1>
			{:else if heading.depth === 2}
				<h2>{@render renderInline(heading.tokens)}</h2>
			{:else if heading.depth === 3}
				<h3>{@render renderInline(heading.tokens)}</h3>
			{:else if heading.depth === 4}
				<h4>{@render renderInline(heading.tokens)}</h4>
			{:else if heading.depth === 5}
				<h5>{@render renderInline(heading.tokens)}</h5>
			{:else}
				<h6>{@render renderInline(heading.tokens)}</h6>
			{/if}
		{:else if token.type === 'paragraph'}
			<p>{@render renderInline((token as Tokens.Paragraph).tokens)}</p>
		{:else if token.type === 'blockquote'}
			<blockquote>{@render renderBlocks((token as Tokens.Blockquote).tokens)}</blockquote>
		{:else if token.type === 'code'}
			{@const code = token as Tokens.Code}
			<pre><code class={code.lang ? `language-${code.lang}` : undefined}>{code.text}</code></pre>
		{:else if token.type === 'hr'}
			<hr />
		{:else if token.type === 'list'}
			{@const list = token as Tokens.List}
			{#if list.ordered}
				<ol start={typeof list.start === 'number' ? list.start : undefined}>
					{#each list.items as item, itemIndex (itemIndex)}
						<li>
							{#if item.task}
								<input type="checkbox" checked={Boolean(item.checked)} disabled />
							{/if}
							{@render renderBlocks(item.tokens)}
						</li>
					{/each}
				</ol>
			{:else}
				<ul>
					{#each list.items as item, itemIndex (itemIndex)}
						<li>
							{#if item.task}
								<input type="checkbox" checked={Boolean(item.checked)} disabled />
							{/if}
							{@render renderBlocks(item.tokens)}
						</li>
					{/each}
				</ul>
			{/if}
		{:else if token.type === 'table'}
			{@const table = token as Tokens.Table}
			<table>
				<thead>
					<tr>
						{#each table.header as cell, cellIndex (cellIndex)}
							<th style:text-align={table.align[cellIndex] ?? undefined}
								>{@render renderInline(cell.tokens)}</th
							>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each table.rows as row, rowIndex (rowIndex)}
						<tr>
							{#each row as cell, cellIndex (cellIndex)}
								<td style:text-align={table.align[cellIndex] ?? undefined}
									>{@render renderInline(cell.tokens)}</td
								>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if token.type === 'text'}
			{#if 'tokens' in token && token.tokens}
				{@render renderInline(token.tokens)}
			{:else}
				{token.text}
			{/if}
		{:else if token.type !== 'space' && 'raw' in token && typeof token.raw === 'string'}
			<p>{token.raw}</p>
		{/if}
	{/each}
{/snippet}

<div class="article-content">
	{@render renderBlocks(tokens)}
</div>
