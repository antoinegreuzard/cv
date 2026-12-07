<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import '@fontsource/baskervville/latin-400.css';
	import '@fontsource/inter/latin-400.css';
	import '@fontsource/inter/latin-600.css';
	import '@fontsource/ibm-plex-mono/latin-400.css';
	import '../lib/site.scss';
	import { decisions, experiences, profile, skills } from '../lib/cv.js';

	const navigation = [
		{ href: '#experiences', label: 'Expériences' },
		{ href: '#decisions', label: 'Décisions techniques' },
		{ href: '#contact', label: 'Contact' }
	];
</script>

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
	<meta
		name="description"
		content="CV d’Antoine Greuzard, Lead Developer PHP à Lyon. Expériences, décisions techniques et compétences en Symfony, Laravel et WordPress."
	/>
	<meta name="theme-color" content="#fbf8f2" />
</svelte:head>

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
		<section class="hero" aria-labelledby="titre">
			<div>
				<h1 id="titre">{profile.name}</h1>
				<p class="role">{profile.role}</p>
				<p class="intro">{profile.intro}</p>
				<div class="hero-links">
					<a class="primary-link" href="#experiences">
						Voir mes expériences <span aria-hidden="true">↓</span>
					</a>
					<a href={asset('antoine-greuzard-cv.pdf')} download>
						Télécharger mon CV <span aria-hidden="true">↓</span>
					</a>
				</div>
			</div>

			<figure class="audit">
				<div class="audit-drawing">
					<div class="audit-source">Application PHP</div>
					<div class="audit-arrow" aria-hidden="true"></div>
					<div class="audit-result">Cible PHP 8.5</div>
					<p class="audit-note">Vérifier la compatibilité des dépendances</p>
				</div>
				<figcaption>
					<a href="#decisions">Audit de migration · EDF, oct. 2026</a>
				</figcaption>
			</figure>
		</section>

		<section class="chapter" id="experiences" aria-labelledby="titre-experiences">
			<h2 id="titre-experiences">Expériences</h2>
			<ol class="entries">
				{#each experiences as experience (experience.organization)}
					<li class="entry">
						<p class="entry-note">{experience.period}</p>
						<div class="entry-body">
							<h3>{experience.role}</h3>
							<p class="organization">{experience.organization}</p>
							<p>{experience.summary}</p>
						</div>
					</li>
				{/each}
			</ol>
		</section>

		<section class="chapter" id="decisions" aria-labelledby="titre-decisions">
			<h2 id="titre-decisions">Décisions techniques</h2>
			<ul class="entries">
				{#each decisions as decision (decision.title)}
					<li class="entry">
						<p class="entry-note">{decision.context}</p>
						<div class="entry-body">
							<h3>{decision.title}</h3>
							<p>{decision.description}</p>
						</div>
					</li>
				{/each}
			</ul>
		</section>

		<section class="chapter" aria-labelledby="titre-pratiques">
			<h2 id="titre-pratiques">Compétences et pratiques</h2>
			<p class="practices">
				Je chiffre les évolutions, participe aux revues de code et documente les choix techniques.
				J’ai aussi encadré un stagiaire sur la mission DGAC et animé des ateliers à Epitech Digital
				School.
			</p>
			<dl class="skills">
				{#each skills as skill (skill.area)}
					<div>
						<dt>{skill.area}</dt>
						<dd>{skill.tools}</dd>
					</div>
				{/each}
			</dl>
		</section>
	</main>

	<footer class="chapter" id="contact">
		<div>
			<h2>Contact</h2>
			<p>{profile.location}</p>
			<div class="contact-links">
				<a href="https://www.linkedin.com/in/antoine-greuzard/">LinkedIn</a>
				<a href="https://github.com/antoinegreuzard">GitHub</a>
				<a href={asset('antoine-greuzard-cv.pdf')} download>Télécharger mon CV</a>
			</div>
		</div>
		<a class="back-to-top" href="#accueil">Haut de page <span aria-hidden="true">↑</span></a>
	</footer>
</div>
