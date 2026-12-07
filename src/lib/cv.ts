interface Experience {
	period: string;
	role: string;
	organization: string;
	summary: string;
}

export const profile = {
	name: 'Antoine Greuzard',
	role: 'Lead Developer PHP',
	location: 'Lyon'
} as const;

export const experiences: readonly Experience[] = [
	{
		period: 'Avr. 2024 – aujourd’hui',
		role: 'Lead Developer PHP / Référent technique',
		organization: 'CGI · Lyon',
		summary:
			'Audit de migration PHP pour EDF. Référent technique sur trois sites WordPress pour France Compétences, de l’analyse des besoins à la livraison. Maintenance d’applications métier et développement d’API Symfony pour la DGAC.'
	},
	{
		period: 'Oct. 2023 – févr. 2024',
		role: 'Accompagnateur pédagogique technique',
		organization: 'Epitech Digital School · Lyon',
		summary:
			'Accompagnement des étudiants en développement web, IA et IoT, animation d’ateliers et coordination du hub d’innovation.'
	},
	{
		period: 'Oct. 2022 – oct. 2023',
		role: 'Développeur web',
		organization: 'Influactive · Dardilly',
		summary: 'Création de sites sur mesure avec WordPress et TYPO3, maintenance et support.'
	},
	{
		period: 'Juil. 2022 – mars 2024',
		role: 'Développeur web / Chef de projet',
		organization: 'Freelance · En partenariat avec des agences web',
		summary:
			'Développement de projets PHP avec Symfony, Laravel et WordPress, et gestion de projet.'
	},
	{
		period: 'Avr. 2021 – sept. 2022',
		role: 'Développeur web',
		organization: 'Agence Séquane · Pontarlier',
		summary: 'Développement web, gestion de projets, support technique et formation.'
	},
	{
		period: 'Janv. 2021 – mars 2021',
		role: 'Développeur web',
		organization: 'ADaKa · Bourg-en-Bresse',
		summary: 'Développement et intégration de sites web en agence.'
	},
	{
		period: 'Nov. 2016 – juil. 2020',
		role: 'Développeur web',
		organization: 'IMS ON LINE · Replonges',
		summary:
			'Intégration, développement et maintenance de sites, suivi de projets et support client.'
	}
];

export const edfAudit = {
	context: 'EDF · Octobre 2026',
	title: 'Préparer une migration vers PHP 8.5',
	description:
		'En tant que Lead Developer PHP chez CGI, j’ai audité une application pour EDF. J’ai analysé le code et les dépendances, puis établi une stratégie de migration et un chiffrage en jours-homme.',
	path: '/missions/edf-migration-php-85',
	steps: [
		{
			title: 'Analyser l’existant',
			summary: 'Architecture, code et dépendances',
			detail:
				'J’ai examiné l’architecture, le code et les dépendances de l’application. Cette lecture m’a permis de repérer les parties du code à revoir au regard des évolutions de PHP et d’évaluer la compatibilité des dépendances.'
		},
		{
			title: 'Qualifier les risques',
			summary: 'Incompatibilités et impacts techniques',
			detail:
				'J’ai relevé les incompatibilités et évalué les risques techniques pour distinguer les adaptations à prévoir des points qui nécessiteraient une vérification pendant la migration.'
		},
		{
			title: 'Préparer la migration',
			summary: 'Stratégie, chiffrage et validation',
			detail:
				'J’ai défini une stratégie de migration et estimé la charge en jours-homme. Le chiffrage couvrait le développement, les adaptations techniques, les tests de non-régression, la validation fonctionnelle et les marges liées aux risques.'
		}
	]
} as const;

export const decisions = [
	edfAudit,
	{
		context: 'France Compétences',
		title: 'Faire évoluer trois sites WordPress',
		description:
			'Comme référent technique, je transforme les demandes en évolutions chiffrées et je les suis jusqu’à la livraison. J’interviens sur une architecture Bedrock avec des thèmes Sage et des gabarits Blade.'
	}
] as const;

export const skills = [
	{ area: 'Backend et CMS', tools: 'PHP 8, Symfony, Laravel, Doctrine, WordPress, Bedrock, Sage' },
	{ area: 'Frontend', tools: 'JavaScript, TypeScript, React, Next.js, Vue.js, Vite, HTML et CSS' },
	{ area: 'Données et livraison', tools: 'PostgreSQL, MySQL, MariaDB, Git, GitLab, Docker, CI/CD' }
] as const;
