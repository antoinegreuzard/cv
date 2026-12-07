<script lang="ts">
	import { author, canonicalUrl, siteName, siteOrigin } from './seo.js';

	const {
		title,
		description,
		path,
		kind
	}: { title: string; description: string; path: string; kind: 'profile' | 'article' } = $props();

	const canonical = $derived(canonicalUrl(path));
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': kind === 'profile' ? 'ProfilePage' : 'Article',
			url: canonical,
			inLanguage: 'fr',
			description,
			...(kind === 'profile' ? { name: title, mainEntity: author } : { headline: title, author })
		}).replaceAll('<', '\\u003c')
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content={kind} />
	<meta property="og:locale" content="fr_FR" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={siteOrigin + '/apercu-carnet.png'} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Carnet d’architecture, CV d’Antoine Greuzard" />
	<meta name="twitter:card" content="summary_large_image" />
	<svelte:element this={'script'} type="application/ld+json">{jsonLd}</svelte:element>
</svelte:head>
