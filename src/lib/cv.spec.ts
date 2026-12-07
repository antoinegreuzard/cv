import { expect, test } from 'vitest';
import { decisions, experienceChapters } from './cv';

const experiences = experienceChapters.flatMap(({ entries }) => entries);

test('les organisations et les décisions ont des clés de rendu uniques', () => {
	const organizations = experiences.map(({ organization }) => organization);
	const titles = decisions.map(({ title }) => title);
	expect(new Set(organizations).size).toBe(organizations.length);
	expect(new Set(titles).size).toBe(titles.length);
});

test('les décisions sont rattachées à une mission du parcours', () => {
	const summaries = experiences.map(({ summary }) => summary).join(' ');
	for (const { context } of decisions) {
		const [client] = context.split(' · ');
		expect(summaries).toContain(client);
	}
});
