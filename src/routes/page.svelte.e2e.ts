import { expect, test } from '@playwright/test';

test('présente le profil et les expériences sans débordement', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Antoine Greuzard', level: 1 })).toBeVisible();
	await expect(page.getByText('Lead Developer PHP', { exact: true })).toBeVisible();
	await page.getByRole('link', { name: 'Voir mes expériences' }).click();
	await expect(page).toHaveURL(/#experiences$/);
	await expect(page.getByRole('heading', { name: 'Expériences', exact: true })).toBeInViewport();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		page.viewportSize()?.width
	);
});

test('accède aux décisions techniques depuis la navigation visible', async ({ page }) => {
	await page.goto('/');
	const navigation = page.getByRole('navigation', { name: 'Navigation principale' });
	await expect(navigation).toBeVisible();
	await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
	await navigation.getByRole('link', { name: 'Décisions techniques' }).click();
	await expect(page).toHaveURL(/#decisions$/);
	await expect(page.getByRole('heading', { name: 'Décisions techniques' })).toBeInViewport();
	await expect(
		page.getByRole('heading', { name: 'Préparer une migration vers PHP 8.5' })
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
	await expect(page.getByRole('heading', { name: 'Antoine Greuzard', level: 1 })).toBeInViewport();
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
