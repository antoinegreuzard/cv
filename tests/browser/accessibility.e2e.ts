import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
	{
		name: 'accueil',
		path: '/',
		nextLink: 'Lire la fiche EDF',
		nextPath: '/missions/edf-migration-php-85/'
	},
	...[
		{ name: 'mission EDF', path: '/missions/edf-migration-php-85/' },
		{ name: 'mission France Compétences', path: '/missions/france-competences-wordpress/' },
		{ name: 'mission DGAC', path: '/missions/dgac-symfony/' }
	].map((page) => ({
		...page,
		nextLink: 'Retour aux décisions techniques',
		nextPath: '/#decisions'
	}))
];

test.describe('accessibilité', () => {
	for (const { name, path, nextLink, nextPath } of pages) {
		test(`${name} respecte les règles WCAG 2.2 AA vérifiées par axe`, async ({ page }) => {
			await page.goto(path);
			await expect(page.getByRole('main')).toBeVisible();
			await page.evaluate(async () => {
				await document.fonts.ready;
			});

			const { violations } = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();

			expect(violations).toEqual([]);
		});

		test(`${name} permet d’atteindre le contenu et son premier lien au clavier`, async ({
			page
		}) => {
			await page.goto(path);
			const skipLink = page.getByRole('link', { name: 'Aller au contenu' });
			await page.keyboard.press('Tab');
			await expect(skipLink).toBeFocused();
			await expect(skipLink).toBeInViewport();
			await expect(skipLink).toHaveCSS('outline-style', 'solid');

			await page.keyboard.press('Enter');
			await expect(page).toHaveURL(`${path}#contenu`);
			await expect(page.getByRole('main')).toBeFocused();

			const link = page.getByRole('link', { name: nextLink });
			await page.keyboard.press('Tab');
			await expect(link).toBeFocused();
			await page.keyboard.press('Enter');
			await expect(page).toHaveURL(nextPath);
		});
	}
});
