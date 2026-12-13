import { expect, test } from '@playwright/test';

const kibibyte = 1024;
const budget = {
	document: 20 * kibibyte,
	initialPayload: 128 * kibibyte,
	fontPayload: 100 * kibibyte,
	requests: 8
};

for (const path of [
	'/',
	'/missions/edf-migration-php-85/',
	'/missions/france-competences-wordpress/',
	'/missions/dgac-symfony/'
]) {
	test(`respecte le budget du premier chargement de ${path}`, async ({ page }) => {
		const response = await page.goto(path);
		expect(response?.status()).toBe(200);

		const load = await page.evaluate(async () => {
			await document.fonts.ready;
			const [navigation] = performance.getEntriesByType(
				'navigation'
			) as PerformanceNavigationTiming[];
			const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
			const fonts = resources.filter((entry) => /\.woff2?$/.test(new URL(entry.name).pathname));
			const bytes = (entries: PerformanceResourceTiming[]) =>
				entries.reduce((total, entry) => total + entry.decodedBodySize, 0);

			return {
				document: navigation.decodedBodySize,
				initialPayload: navigation.decodedBodySize + bytes(resources),
				fontPayload: bytes(fonts),
				requests: resources.length + 1,
				executableScripts: Array.from(document.scripts).filter(
					(script) => script.type !== 'application/ld+json'
				).length
			};
		});

		// Les tailles décompressées gardent le budget indépendant de la compression et du temps de réponse.
		expect(load.document, 'octets HTML').toBeGreaterThan(0);
		expect(load.document, 'octets HTML').toBeLessThanOrEqual(budget.document);
		expect(load.fontPayload, 'octets de polices').toBeGreaterThan(0);
		expect(load.fontPayload, 'octets de polices').toBeLessThanOrEqual(budget.fontPayload);
		expect(load.initialPayload, 'octets du chargement initial').toBeLessThanOrEqual(
			budget.initialPayload
		);
		expect(load.requests, 'nombre de requêtes du chargement initial').toBeLessThanOrEqual(
			budget.requests
		);
		expect(load.executableScripts, 'scripts exécutables').toBe(0);
	});
}
