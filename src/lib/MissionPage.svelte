<script lang="ts">
	import { resolve } from '$app/paths';
	import MissionDiagram from './MissionDiagram.svelte';
	import PageMetadata from './PageMetadata.svelte';
	import { profile, type Mission } from './cv.js';

	const { mission }: { mission: Mission } = $props();
</script>

<PageMetadata
	title={`${mission.context.split(' · ')[0]} : ${mission.title} | ${profile.name}`}
	description={mission.description}
	path={mission.path}
	kind="article"
/>

<a class="skip-link" href="#contenu">Aller au contenu</a>

<div class="page">
	<header class="masthead case-masthead">
		<a class="wordmark" href={resolve('/')}>Carnet d’architecture</a>
		<a href={resolve('/#decisions')}>Décisions techniques</a>
	</header>

	<main id="contenu" tabindex="-1">
		<article>
			<div class="hero hero-with-audit">
				<header>
					<p class="audit-context">{mission.context}</p>
					<h1>{mission.title}</h1>
					<p class="intro">{mission.description}</p>
					<p class="byline"><strong>{profile.name}</strong> <span>{mission.role} · CGI</span></p>
				</header>
				<MissionDiagram {mission} />
			</div>

			<section class="chapter case-section">
				<h2>Le point de départ</h2>
				<p>{mission.contextDetail}</p>
			</section>

			<section class="chapter case-section">
				<h2>{mission.approachTitle}</h2>
				<ol class="case-steps">
					{#each mission.steps as step (step.title)}
						<li>
							<h3>{step.title}</h3>
							<p>{step.detail}</p>
						</li>
					{/each}
				</ol>
			</section>

			<section class="chapter case-section case-outcome">
				<h2>{mission.outcomeTitle}</h2>
				<p>{mission.outcome}</p>
			</section>
		</article>
	</main>

	<footer class="chapter">
		<a class="icon-link" href={resolve('/#decisions')}>
			<span aria-hidden="true">←</span><span>Retour aux décisions techniques</span>
		</a>
	</footer>
</div>
