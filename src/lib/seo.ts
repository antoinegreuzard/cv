import { profile } from './cv.js';

export const siteOrigin = 'https://carnet-architecture-antoine.pages.dev';
export const siteName = 'Carnet d’architecture';

export function canonicalUrl(path: string) {
	return new URL(path.endsWith('/') ? path : path + '/', siteOrigin).href;
}

export const author = {
	'@type': 'Person',
	'@id': canonicalUrl('/') + '#antoine-greuzard',
	name: profile.name,
	jobTitle: profile.role,
	url: canonicalUrl('/'),
	sameAs: ['https://www.linkedin.com/in/antoine-greuzard/', 'https://github.com/antoinegreuzard']
};
