interface Experience {
	period: string;
	role: string;
	organization: string;
	summary: string;
}

export interface Mission {
	context: string;
	title: string;
	description: string;
	role: string;
	diagramCaption: string;
	approachTitle: string;
	contextDetail: string;
	outcomeTitle: string;
	outcome: string;
	steps: readonly { title: string; summary: string; detail: string }[];
	path: string;
}

export const profile = {
	name: 'Antoine Greuzard',
	role: 'Lead Developer PHP',
	location: 'Lyon'
} as const;

export const experienceChapters: readonly { title: string; entries: readonly Experience[] }[] = [
	{
		title: 'Pilotage technique',
		entries: [
			{
				period: 'Avr. 2024 – aujourd’hui',
				role: 'Lead Developer PHP / Référent technique',
				organization: 'CGI · Lyon',
				summary:
					'Audit de migration PHP pour EDF. Référent technique sur trois sites WordPress pour France Compétences, de l’analyse des besoins à la livraison. Maintenance d’applications métier et développement d’API Symfony pour la DGAC.'
			}
		]
	},
	{
		title: 'Gestion de projet et transmission',
		entries: [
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
			}
		]
	},
	{
		title: 'Développement et intégration web',
		entries: [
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
		]
	}
];

export const edfAudit = {
	context: 'EDF · Octobre 2026',
	title: 'Préparer une migration vers PHP 8.5',
	description:
		'En tant que Lead Developer PHP chez CGI, j’ai audité une application pour EDF. J’ai analysé le code et les dépendances, puis établi une stratégie de migration et un chiffrage en jours-homme.',
	path: '/missions/edf-migration-php-85',
	role: 'Lead Developer PHP',
	diagramCaption: 'Mon rôle dans l’audit',
	approachTitle: 'Comment j’ai mené l’audit',
	contextDetail:
		'EDF souhaitait évaluer la faisabilité du passage d’une application à PHP 8.5. Mon rôle était de déterminer ce que la mise à niveau impliquerait pour le code existant, les dépendances et la validation de l’application.',
	outcomeTitle: 'Ce que j’ai livré',
	outcome:
		'Une étude de faisabilité, une stratégie de migration et une estimation détaillée de la charge. Le chiffrage donnait une place aux travaux sur le code et aux vérifications qui devaient suivre, des tests de non-régression à la validation fonctionnelle.',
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
} as const satisfies Mission;

export const edfAuditChecks = [
	{
		point: 'Code existant',
		impact: 'Adaptations aux changements de PHP 8.5',
		validation: 'Tests de non-régression'
	},
	{
		point: 'Dépendances',
		impact: 'Risques de compatibilité à prendre en compte dans le chiffrage',
		validation: 'Vérification de la compatibilité avec PHP 8.5'
	},
	{
		point: 'Fonctionnement de l’application',
		impact: 'Charge de validation à intégrer au chiffrage',
		validation: 'Validation fonctionnelle'
	}
] as const;

export const franceCompetences = {
	context: 'France Compétences',
	title: 'Faire évoluer trois sites WordPress',
	description:
		'Chez CGI, je suis référent technique pour la maintenance et les évolutions de trois sites institutionnels de France Compétences. J’analyse les demandes, je les chiffre et je les suis jusqu’à la livraison.',
	path: '/missions/france-competences-wordpress',
	role: 'Référent technique',
	diagramCaption: 'Mon rôle sur les trois sites',
	approachTitle: 'De la demande à la livraison',
	contextDetail:
		'La mission porte sur la maintenance et l’évolution de trois sites institutionnels. Comme référent technique, je prends en charge l’analyse et le chiffrage des demandes, puis le suivi des évolutions jusqu’à leur livraison.',
	outcomeTitle: 'Comment j’interviens dans le code',
	outcome:
		'J’interviens sur des installations WordPress structurées avec Bedrock. Les thèmes personnalisés s’appuient sur Sage et des gabarits Blade. Je travaille aussi sur l’intégration responsive, les fonctionnalités JavaScript et l’amélioration continue de l’environnement avec Git, Docker et la CI/CD.',
	steps: [
		{
			title: 'Analyser les besoins',
			summary: 'Demande, site concerné et périmètre',
			detail:
				'Je pars de la demande et du fonctionnement du site concerné. Mon travail consiste à préciser ce qui doit évoluer et à identifier les parties du site sur lesquelles intervenir.'
		},
		{
			title: 'Chiffrer les évolutions',
			summary: 'Travaux à prévoir et estimation de la charge',
			detail:
				'J’évalue les travaux nécessaires pour traduire le besoin en une évolution chiffrée, qu’il s’agisse d’adapter un gabarit, de reprendre une interface ou d’ajouter une fonctionnalité.'
		},
		{
			title: 'Suivre jusqu’à la livraison',
			summary: 'Développement, intégration et suivi',
			detail:
				'Je développe et maintiens les thèmes personnalisés, j’intègre des interfaces adaptées aux différentes tailles d’écran et je réalise des fonctionnalités en JavaScript. Je suis les évolutions jusqu’à leur livraison.'
		}
	]
} as const satisfies Mission;

export const dgac = {
	context: 'DGAC · Avril 2024 – juillet 2025',
	title: 'Faire évoluer des applications métier Symfony',
	description:
		'Chez CGI, j’ai développé et maintenu des applications PHP pour la Direction générale de l’aviation civile. Je concevais des API REST sous Symfony, échangeais directement avec le client et accompagnais un développeur en stage.',
	path: '/missions/dgac-symfony',
	role: 'Développeur PHP / Symfony',
	diagramCaption: 'Mon rôle sur les applications métier',
	approachTitle: 'Développement, suivi client et accompagnement',
	contextDetail:
		'La mission couvrait plusieurs applications publiques et internes. Elles s’appuyaient sur un framework propre à la DGAC. Il fallait faire évoluer ces applications et leurs API tout en prenant en charge la maintenance dans un environnement sécurisé.',
	outcomeTitle: 'Entretenir les applications au quotidien',
	outcome:
		'J’intervenais aussi bien sur les nouvelles fonctionnalités que sur les incidents. Les échanges directs avec le client me permettaient de clarifier les demandes et d’estimer les évolutions, en parallèle du travail de développement sur les applications et leurs API.',
	steps: [
		{
			title: 'Développer et maintenir',
			summary: 'Applications PHP, API REST et résolution d’incidents',
			detail:
				'J’ai conçu et développé des API REST sous Symfony et intégré des fonctionnalités aux applications métier. J’assurais aussi la maintenance corrective et évolutive, avec des interventions sur les incidents et sur la qualité du code.'
		},
		{
			title: 'Échanger directement avec le client',
			summary: 'Réunions en autonomie et estimation des évolutions',
			detail:
				'Je menais les réunions client en autonomie. Ces échanges servaient à préciser les besoins et à estimer les travaux à partir du fonctionnement des applications existantes.'
		},
		{
			title: 'Accompagner un développeur',
			summary: 'Encadrement d’un développeur en stage',
			detail:
				'En parallèle de mes interventions sur les applications, j’ai encadré un développeur en stage au sein de la mission. Cet accompagnement faisait partie de mes responsabilités au même titre que le développement et le suivi client.'
		}
	]
} as const satisfies Mission;

export const decisions = [edfAudit, franceCompetences, dgac] as const;

export const missionSkills = [
	{
		client: 'EDF',
		title: 'Auditer et chiffrer une migration',
		evidence:
			'J’ai analysé le code et les dépendances, évalué les incompatibilités avec PHP 8.5 et estimé les adaptations, les tests de non-régression et la validation fonctionnelle.',
		path: edfAudit.path
	},
	{
		client: 'France Compétences',
		title: 'Piloter des évolutions WordPress',
		evidence:
			'Référent technique sur trois sites, je précise les besoins, chiffre les évolutions et les suis jusqu’à la livraison. J’interviens sur les thèmes Sage et les gabarits Blade dans une architecture Bedrock.',
		path: franceCompetences.path
	},
	{
		client: 'DGAC',
		title: 'Développer et accompagner',
		evidence:
			'J’ai conçu des API REST sous Symfony, maintenu les applications métier et mené les échanges client en autonomie. J’ai aussi encadré un développeur en stage.',
		path: dgac.path
	}
] as const;
