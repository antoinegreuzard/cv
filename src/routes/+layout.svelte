<script lang="ts">
	import { asset } from '$app/paths';
	import type { Snippet } from 'svelte';
	import '@fontsource/baskervville/latin-400.css';
	import '@fontsource/inter/latin-400.css';
	import '@fontsource/inter/latin-600.css';
	import '@fontsource/ibm-plex-mono/latin-400.css';
	import '../lib/site.scss';

	const { children }: { children: Snippet } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" sizes="64x64" href={asset('favicon.png')} />
	<meta name="theme-color" content="#fbf8f2" />
</svelte:head>

{@render children()}
