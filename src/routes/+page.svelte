<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import PageMetadata from '../lib/PageMetadata.svelte';
	import {
		decisions,
		edfAudit,
		edfAuditChecks,
		experienceChapters,
		missionSkills,
		profile
	} from '../lib/cv.js';

	const navigation = [
		{ href: '#decisions', label: 'Décisions techniques' },
		{ href: '#experiences', label: 'Expériences' },
		{ href: '#contact', label: 'Contact' }
	];
</script>

<svelte:head>
	<meta name="google-site-verification" content="g2YIkflaR3MRZhXz5YdjrNKg-PhAII9KDZTJU-kFM3k" />
</svelte:head>

<PageMetadata
	title={`${profile.name} | ${profile.role} à ${profile.location}`}
	description="CV d’Antoine Greuzard, Lead Developer PHP à Lyon. Trois missions détaillées : audit PHP 8.5 chez EDF, WordPress pour France Compétences et Symfony à la DGAC."
	path="/"
	kind="profile"
/>

<a class="skip-link" href="#contenu">Aller au contenu</a>

<div class="page" id="accueil" tabindex="-1">
	<header class="masthead">
		<a class="wordmark" href={resolve('/')}>Carnet d’architecture</a>
		<nav aria-label="Navigation principale" class="main-nav">
			{#each navigation as item (item.href)}
				<a href={item.href}>{item.label}</a>
			{/each}
		</nav>
	</header>

	<main id="contenu" tabindex="-1">
		<section class="hero hero-with-audit" aria-labelledby="titre">
			<div>
				<p class="audit-context">{edfAudit.context}</p>
				<h1 id="titre">{edfAudit.title}</h1>
				<p class="intro">{edfAudit.description}</p>
				<p class="byline"><strong>{profile.name}</strong> <span>{profile.role}</span></p>
				<div class="hero-links">
					<a class="icon-link case-link" href={resolve(edfAudit.path)}>
						<span>Lire la fiche EDF</span><span aria-hidden="true">→</span>
					</a>
					<a class="icon-link" href={asset('antoine-greuzard-cv.pdf')} download>
						<span>Télécharger mon CV</span><span aria-hidden="true">↓</span>
					</a>
				</div>
			</div>

			<figure class="audit-board">
				<figcaption>Synthèse de l’audit EDF</figcaption>
				<ul class="audit-board-list" role="list">
					{#each edfAuditChecks as check (check.point)}
						<li>
							<h2>{check.point}</h2>
							<dl>
								<div>
									<dt>Impact sur la migration</dt>
									<dd>{check.impact}</dd>
								</div>
								<div>
									<dt>Validation prévue</dt>
									<dd>{check.validation}</dd>
								</div>
							</dl>
						</li>
					{/each}
				</ul>
			</figure>
		</section>

		<section class="chapter" id="decisions" aria-labelledby="titre-decisions">
			<h2 id="titre-decisions">Décisions techniques</h2>
			<ul class="editorial-grid" role="list">
				{#each decisions as decision (decision.path)}
					<li class="editorial-item mission-feature">
						<p class="entry-client">{decision.context}</p>
						<h3>
							<a href={resolve(decision.path)}>{decision.title}</a>
						</h3>
						<p>{decision.description}</p>
					</li>
				{/each}
			</ul>
		</section>

		<section class="chapter" id="experiences" aria-labelledby="titre-experiences">
			<h2 id="titre-experiences">Expériences</h2>
			<div class="timeline">
				{#each experienceChapters as chapter (chapter.title)}
					<section class="timeline-chapter">
						<h3>{chapter.title}</h3>
						<ol class="entries" role="list">
							{#each chapter.entries as experience (experience.organization)}
								<li class="entry">
									<p class="entry-note">{experience.period}</p>
									<div class="entry-body">
										<h4>{experience.role}</h4>
										<p class="organization">{experience.organization}</p>
										<p>{experience.summary}</p>
									</div>
								</li>
							{/each}
						</ol>
					</section>
				{/each}
			</div>
		</section>

		<section class="chapter" id="competences" aria-labelledby="titre-pratiques">
			<h2 id="titre-pratiques">Compétences et pratiques</h2>
			<ul class="editorial-grid" role="list">
				{#each missionSkills as skill (skill.path)}
					<li class="editorial-item">
						<p class="entry-client">{skill.client}</p>
						<h3>{skill.title}</h3>
						<p>{skill.evidence}</p>
						<a class="icon-link" href={resolve(skill.path)}>
							<span>Voir la mission {skill.client}</span><span aria-hidden="true">→</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>

		<section class="chapter" id="a-propos-du-site" aria-labelledby="titre-site">
			<h2 id="titre-site">À propos de ce site</h2>
			<dl class="entries">
				<div class="entry">
					<dt class="entry-note">Choix techniques</dt>
					<dd class="entry-body">
						J’ai choisi SvelteKit pour générer les pages HTML au moment du build. TypeScript
						structure les données des missions, Sass gère la mise en page et les fiches partagent un
						même modèle. Spec Kit garde une trace des parcours et des critères de vérification.
					</dd>
				</div>
				<div class="entry">
					<dt class="entry-note">Tests et qualité</dt>
					<dd class="entry-body">
						Vitest vérifie les données du CV. Playwright teste la navigation, l’ouverture des fiches
						et le téléchargement du PDF sur ordinateur et mobile. GitHub Actions lance ces tests
						avec le contrôle des types, ESLint et Prettier.
					</dd>
				</div>
				<div class="entry">
					<dt class="entry-note">Déploiement</dt>
					<dd class="entry-body">
						Je génère le site avec <code>npm run build</code>, puis je téléverse les fichiers du
						dossier <code>build</code> sur l’offre gratuite de Cloudflare Pages. Cloudflare sert directement
						ces fichiers sur l’adresse du Carnet.
					</dd>
				</div>
			</dl>
		</section>
	</main>

	<footer class="chapter contact" id="contact">
		<div class="contact-intro">
			<h2>Contact</h2>
			<p>{profile.location}</p>
		</div>
		<div class="contact-actions">
			<a class="icon-link contact-primary" href="https://www.linkedin.com/in/antoine-greuzard/">
				<span>Me contacter sur LinkedIn</span><span aria-hidden="true">↗</span>
			</a>
			<a class="icon-link" href="https://github.com/antoinegreuzard">
				<span>Voir mon GitHub</span><span aria-hidden="true">↗</span>
			</a>
			<a class="icon-link" href={asset('antoine-greuzard-cv.pdf')} download>
				<span>Télécharger mon CV</span><span aria-hidden="true">↓</span>
			</a>
		</div>
		<a class="icon-link back-to-top" href="#accueil">
			<span>Haut de page</span><span aria-hidden="true">↑</span>
		</a>
	</footer>
</div>
