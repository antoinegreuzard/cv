import { expect, test } from '@playwright/test';

test('présente le profil et les expériences sans débordement', async ({ page }) => {
	await page.goto('/');
	await expect(
		page.getByRole('heading', { name: 'Préparer une migration vers PHP 8.5', level: 1 })
	).toBeVisible();
	await expect(page.getByText('Antoine Greuzard', { exact: true })).toBeVisible();
	await expect(page.getByText('Lead Developer PHP', { exact: true })).toBeVisible();
	await page.getByRole('link', { name: 'Expériences', exact: true }).click();
	await expect(page).toHaveURL(/#experiences$/);
	await expect(page.getByRole('heading', { name: 'Expériences', exact: true })).toBeInViewport();
	const timeline = page.getByRole('region', { name: 'Expériences' });
	await expect(timeline.getByRole('heading', { level: 3 })).toHaveText([
		'Pilotage technique',
		'Gestion de projet et transmission',
		'Développement et intégration web'
	]);
	await expect(timeline.getByRole('listitem')).toHaveCount(7);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		page.viewportSize()?.width
	);
});

test('accède aux décisions techniques depuis la navigation visible', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.hero + #decisions + #experiences')).toHaveCount(1);
	const navigation = page.getByRole('navigation', { name: 'Navigation principale' });
	await expect(navigation).toBeVisible();
	await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
	await navigation.getByRole('link', { name: 'Décisions techniques' }).click();
	await expect(page).toHaveURL(/#decisions$/);
	await expect(page.getByRole('heading', { name: 'Décisions techniques' })).toBeInViewport();
	await expect(
		page.getByRole('heading', { name: 'Préparer une migration vers PHP 8.5', level: 3 })
	).toBeVisible();
});

test('rejoint les ancres sans animation quand le mouvement est réduit', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#contact');
	await expect(page.getByRole('heading', { name: 'Contact' })).toBeInViewport();
	await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
	await expect(page.locator('#contact')).toHaveCSS('animation-name', 'none');
	await page.getByRole('link', { name: 'Haut de page' }).click();
	await expect(page).toHaveURL(/#accueil$/);
	await expect(
		page.getByRole('heading', { name: 'Préparer une migration vers PHP 8.5', level: 1 })
	).toBeInViewport();
});

test('ouvre la fiche EDF et revient aux décisions techniques', async ({ page }) => {
	await page.goto('/');
	const auditBoard = page.getByRole('figure', { name: 'Synthèse de l’audit EDF' });
	await expect(auditBoard.getByRole('listitem')).toHaveCount(3);
	await expect(auditBoard.getByText('Validation prévue', { exact: true })).toHaveCount(3);
	await page.getByRole('link', { name: 'Lire la fiche EDF' }).click();
	await expect(page).toHaveURL(/\/missions\/edf-migration-php-85\/$/);
	await expect(
		page.getByRole('figure', { name: 'Mon rôle dans l’audit' }).getByRole('listitem')
	).toHaveCount(3);
	await expect(page.getByRole('heading', { name: 'Comment j’ai mené l’audit' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Ce que j’ai livré' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		page.viewportSize()?.width
	);
	await page.getByRole('link', { name: 'Retour aux décisions techniques' }).click();
	await expect(page).toHaveURL(/\/#decisions$/);
	await expect(page.getByRole('heading', { name: 'Décisions techniques' })).toBeInViewport();
});

test('ouvre la fiche France Compétences depuis les décisions techniques', async ({ page }) => {
	await page.goto('/#decisions');
	await page.getByRole('link', { name: 'Faire évoluer trois sites WordPress' }).click();
	await expect(page).toHaveURL(/\/missions\/france-competences-wordpress\/$/);
	await expect(
		page.getByRole('heading', { name: 'Faire évoluer trois sites WordPress' })
	).toBeVisible();
	await expect(page.getByText('Référent technique · CGI')).toBeVisible();
	await expect(
		page.getByRole('figure', { name: 'Mon rôle sur les trois sites' }).getByRole('listitem')
	).toHaveCount(3);
	await expect(
		page.getByRole('heading', { name: 'Comment j’interviens dans le code' })
	).toBeVisible();
	await page.getByRole('link', { name: 'Retour aux décisions techniques' }).click();
	await expect(page).toHaveURL(/\/#decisions$/);
});

test('ouvre la fiche DGAC et présente le développement et l’accompagnement', async ({ page }) => {
	await page.goto('/#decisions');
	await page.getByRole('link', { name: 'Faire évoluer des applications métier Symfony' }).click();
	await expect(page).toHaveURL(/\/missions\/dgac-symfony\/$/);
	await expect(
		page.getByRole('heading', { name: 'Faire évoluer des applications métier Symfony' })
	).toBeVisible();
	await expect(
		page.getByRole('heading', { name: 'Accompagner un développeur', level: 3 })
	).toBeVisible();
	await expect(
		page.getByRole('figure', { name: 'Mon rôle sur les applications métier' }).getByRole('listitem')
	).toHaveCount(3);
	await page.getByRole('link', { name: 'Retour aux décisions techniques' }).click();
	await expect(page).toHaveURL(/\/#decisions$/);
});

test('expose des URL canoniques cohérentes avec le sitemap', async ({ page, request }) => {
	const origin = 'https://carnet-architecture-antoine.pages.dev';
	const sitemap = await request.get('/sitemap.xml');
	expect(sitemap.ok()).toBe(true);
	const urls = Array.from(
		(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g),
		(match) => match[1]
	);
	expect(urls).toEqual([
		origin + '/',
		origin + '/missions/edf-migration-php-85/',
		origin + '/missions/france-competences-wordpress/',
		origin + '/missions/dgac-symfony/'
	]);

	for (const url of urls) {
		const path = new URL(url).pathname;
		await page.goto(path);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
		const structuredData: unknown = JSON.parse(
			(await page.locator('script[type="application/ld+json"]').textContent()) ?? ''
		);
		expect(structuredData).toMatchObject({
			'@type': path === '/' ? 'ProfilePage' : 'Article',
			url
		});
	}

	const robots = await request.get('/robots.txt');
	expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
});

test('télécharge le CV PDF', async ({ page, request }) => {
	await page.goto('/');
	const link = page.getByRole('link', { name: 'Télécharger mon CV' }).first();
	const downloadPromise = page.waitForEvent('download');
	await link.click();
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toBe('antoine-greuzard-cv.pdf');
	const response = await request.get(download.url());
	expect(response.ok()).toBe(true);
	expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
});
