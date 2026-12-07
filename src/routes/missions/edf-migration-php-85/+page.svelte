<script lang="ts">
	import { resolve } from '$app/paths';
	import AuditDiagram from '../../../lib/AuditDiagram.svelte';
	import { edfAudit, profile } from '../../../lib/cv.js';
</script>

<svelte:head>
	<title>Audit EDF · Migration PHP 8.5 — {profile.name}</title>
	<meta name="description" content={edfAudit.description} />
</svelte:head>

<a class="skip-link" href="#contenu">Aller au contenu</a>

<div class="page">
	<header class="masthead case-masthead">
		<a class="wordmark" href={resolve('/')}>Carnet d’architecture</a>
		<a href={resolve('/#decisions')}>Décisions techniques</a>
	</header>

	<main id="contenu" tabindex="-1">
		<article>
			<div class="hero">
				<header>
					<p class="audit-context">{edfAudit.context}</p>
					<h1>{edfAudit.title}</h1>
					<p class="intro">{edfAudit.description}</p>
					<p class="byline"><strong>{profile.name}</strong> <span>{profile.role} · CGI</span></p>
				</header>
				<AuditDiagram />
			</div>

			<section class="chapter case-section">
				<h2>Le point de départ</h2>
				<p>
					EDF souhaitait évaluer la faisabilité du passage d’une application à PHP 8.5. Mon rôle
					était de déterminer ce que la mise à niveau impliquerait pour le code existant, les
					dépendances et la validation de l’application.
				</p>
			</section>

			<section class="chapter case-section">
				<h2>Comment j’ai mené l’audit</h2>
				<ol class="case-steps">
					{#each edfAudit.steps as step (step.title)}
						<li>
							<h3>{step.title}</h3>
							<p>{step.detail}</p>
						</li>
					{/each}
				</ol>
			</section>

			<section class="chapter case-section">
				<h2>Ce que j’ai livré</h2>
				<p>
					Une étude de faisabilité, une stratégie de migration et une estimation détaillée de la
					charge. Le chiffrage donnait une place aux travaux sur le code et aux vérifications qui
					devaient suivre, des tests de non-régression à la validation fonctionnelle.
				</p>
			</section>
		</article>
	</main>

	<footer class="chapter">
		<a href={resolve('/#decisions')}>
			<span aria-hidden="true">←</span> Retour aux décisions techniques
		</a>
	</footer>
</div>
