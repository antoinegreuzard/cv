import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const repo = { owner: 'antoinegreuzard', repo: 'cv' };
const repository = { id: 42 };
const project = 'carnet-architecture-antoine';
const account = 'a'.repeat(32);
const branch = 'ci/nettoyage-apercus-cloudflare';
const alias = `https://ci-nettoyage-apercus-cloudfl.${project}.pages.dev`;
const headSha = 'b'.repeat(40);
const mainSha = 'c'.repeat(40);
const completedAt = '2026-01-01T10:30:00Z';

function workflow(name) {
	return parse(readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8'));
}

function script(workflow, job) {
	const source = workflow.jobs[job].steps.find((step) =>
		step.uses?.startsWith('actions/github-script@')
	)?.with?.script;
	assert.equal(typeof source, 'string', `Script du job ${job}`);
	return new AsyncFunction('github', 'context', 'core', 'process', 'fetch', 'setTimeout', source);
}

const tracking = workflow('cloudflare-pages');
const cleanup = workflow('cloudflare-preview-cleanup');
const confirmPublication = script(tracking, 'confirm');
const recordDeployment = script(tracking, 'record');
const deletePreviews = script(cleanup, 'cleanup');

function uuid(number) {
	return `${String(number).padStart(8, '0')}-aaaa-bbbb-cccc-dddddddddddd`;
}

function pull(overrides = {}) {
	return {
		number: 16,
		state: 'open',
		base: { ref: 'main', repo: repository },
		head: { ref: branch, sha: headSha, repo: repository },
		created_at: '2026-01-01T10:00:00Z',
		merged_at: '2026-01-01T11:00:00Z',
		...overrides
	};
}

function githubClient(rest) {
	return {
		rest,
		paginate: async (method, query) => (await method(query)).data
	};
}

function workflowContext(eventName, payload = {}) {
	return { repo, eventName, sha: mainSha, payload: { repository, ...payload } };
}

async function invoke(run, github, { context = workflowContext('push'), env = {}, fetch } = {}) {
	const outputs = new Map();
	const warnings = [];
	const notices = [];
	const failures = [];
	const core = {
		setOutput: (key, value) => outputs.set(key, value),
		warning: (message) => warnings.push(message),
		notice: (message) => notices.push(message),
		setFailed: (message) => failures.push(message)
	};
	const result = await run(
		github,
		{ serverUrl: 'https://github.com', runId: 123, ...context },
		core,
		{ env },
		fetch ?? (() => assert.fail('Requête réseau inattendue')),
		() => assert.fail('Le contrôle Cloudflare attendu manque dans les données du test')
	);
	return { result, outputs, warnings, notices, failures };
}

function dashboardPath(id) {
	return `https://dash.cloudflare.com/?to=/${account}/pages/view/${project}/${id}`;
}

function pagesCheck(id, number, overrides = {}) {
	return {
		id: number,
		external_id: id,
		details_url: dashboardPath(id),
		check_suite: { id: number },
		status: 'completed',
		conclusion: 'success',
		completed_at: completedAt,
		...overrides
	};
}

test('confirme la production via le contrôle Cloudflare du SHA et de la branche attendus', async () => {
	const trustedId = uuid(1);
	const checkedSuites = [];
	const github = githubClient({
		checks: {
			listForRef: async (query) => {
				assert.deepEqual(query, {
					...repo,
					ref: mainSha,
					app_id: 85455,
					check_name: 'Cloudflare Pages',
					filter: 'all',
					per_page: 100
				});
				return {
					data: [
						pagesCheck(trustedId, 1),
						pagesCheck(uuid(2), 2),
						pagesCheck(uuid(3), 3),
						pagesCheck(uuid(4), 4, { details_url: 'https://example.test/' }),
						pagesCheck(uuid(5), 5, { details_url: dashboardPath(uuid(6)) })
					]
				};
			},
			getSuite: async ({ check_suite_id: checkId }) => {
				checkedSuites.push(checkId);
				return {
					data: {
						head_branch: checkId === 2 ? branch : 'main',
						head_sha: checkId === 3 ? headSha : mainSha
					}
				};
			}
		}
	});

	const { result, outputs } = await invoke(confirmPublication, github);
	assert.deepEqual(checkedSuites, [3, 2, 1]);
	assert.equal(outputs.get('environment'), 'production');
	assert.equal(result.id, trustedId);
	assert.equal(result.sha, mainSha);
	assert.equal(result.url, 'https://antoinegreuzard.fr/');
});

test('confirme seulement un aperçu de PR ouverte de ce dépôt pour le SHA testé', async () => {
	const testRun = workflowContext('workflow_run', {
		workflow_run: { head_branch: branch, head_sha: headSha }
	});
	const incompatiblePulls = [
		pull({ state: 'closed' }),
		pull({ head: { ...pull().head, repo: { id: 999 } } }),
		pull({ head: { ...pull().head, sha: mainSha } })
	];
	const github = githubClient({
		pulls: {
			list: async (query) => {
				assert.deepEqual(query, {
					...repo,
					state: 'open',
					base: 'main',
					head: `${repo.owner}:${branch}`,
					per_page: 100
				});
				return { data: incompatiblePulls };
			}
		}
	});
	const ignored = await invoke(confirmPublication, github, { context: testRun });
	assert.equal(ignored.result, null);
	assert.equal(ignored.outputs.size, 0);

	incompatiblePulls.push(pull());
	github.rest.checks = {
		listForRef: async ({ ref }) => {
			assert.equal(ref, headSha);
			return { data: [pagesCheck(uuid(1), 1)] };
		},
		getSuite: async () => ({ data: { head_branch: branch, head_sha: headSha } })
	};
	const { result, outputs } = await invoke(confirmPublication, github, { context: testRun });
	assert.equal(outputs.get('environment'), 'preview-pr-16');
	assert.equal(result.number, 16);
	assert.equal(result.sha, headSha);
	assert.equal(result.url, `https://00000001.${project}.pages.dev/`);
});

test('enregistre les publications au SHA exact et déduplique un aperçu réexécuté', async () => {
	const deployments = [];
	const statuses = [];
	let currentPull = pull();
	const github = githubClient({
		pulls: { get: async () => ({ data: currentPull }) },
		repos: {
			listDeployments: async ({ environment, sha }) => ({
				data: deployments.filter(
					(deployment) => deployment.environment === environment && (!sha || deployment.ref === sha)
				)
			}),
			createDeployment: async (request) => {
				const deployment = { ...request, id: deployments.length + 1 };
				deployments.unshift(deployment);
				return { data: deployment };
			},
			listDeploymentStatuses: async ({ deployment_id: id }) => ({
				data: statuses.filter((status) => status.deployment_id === id)
			}),
			createDeploymentStatus: async (request) => statuses.unshift(request)
		}
	});
	const production = {
		id: uuid(1),
		sha: mainSha,
		branch: 'main',
		environment: 'production',
		completedAt,
		logs: dashboardPath(uuid(1)),
		url: 'https://antoinegreuzard.fr/'
	};
	const preview = {
		...production,
		id: uuid(2),
		sha: headSha,
		branch,
		number: 16,
		environment: 'preview-pr-16',
		logs: dashboardPath(uuid(2)),
		url: `https://00000002.${project}.pages.dev/`
	};
	for (const deployment of [production, preview, preview]) {
		await invoke(recordDeployment, github, {
			env: { PAGES_DEPLOYMENT: JSON.stringify(deployment) }
		});
	}
	currentPull = pull({ state: 'closed' });
	await invoke(recordDeployment, github, {
		env: { PAGES_DEPLOYMENT: JSON.stringify({ ...preview, id: uuid(3) }) }
	});

	assert.deepEqual(
		deployments.map(
			({ ref, environment, production_environment, transient_environment, payload }) => ({
				ref,
				environment,
				production_environment,
				transient_environment,
				id: payload.cloudflare_deployment_id
			})
		),
		[
			{
				ref: headSha,
				environment: 'preview-pr-16',
				production_environment: false,
				transient_environment: true,
				id: uuid(2)
			},
			{
				ref: mainSha,
				environment: 'production',
				production_environment: true,
				transient_environment: false,
				id: uuid(1)
			}
		]
	);
	assert.ok(deployments.every((deployment) => deployment.auto_merge === false));
	assert.deepEqual(
		statuses.map(({ state, environment_url, log_url }) => ({ state, environment_url, log_url })),
		[
			{ state: 'success', environment_url: preview.url, log_url: preview.logs },
			{ state: 'success', environment_url: production.url, log_url: production.logs }
		]
	);
});

function cloudflarePreview(number, overrides = {}) {
	return {
		id: uuid(number),
		environment: 'preview',
		created_on: completedAt,
		aliases: [],
		deployment_trigger: { type: 'github:push', metadata: { branch, commit_hash: headSha } },
		...overrides
	};
}

function githubPreview(id, overrides = {}) {
	return {
		id: 100 + Number(id.slice(0, 8)),
		environment: 'preview-pr-16',
		task: 'deploy:cloudflare-pages',
		production_environment: false,
		transient_environment: true,
		payload: { cloudflare_deployment_id: id },
		...overrides
	};
}

function cleanupScenario({
	cloudflarePreviews,
	records,
	mergedPull = pull({ state: 'closed', merged: true }),
	open = [],
	protectedIds = [],
	ambiguousIds = [],
	failStatusOnce = []
}) {
	const active = { id: uuid(99), environment: 'production' };
	const live = new Map(cloudflarePreviews.map((deployment) => [deployment.id, deployment]));
	const states = new Map(records.map((record) => [record.id, 'success']));
	const updates = [];
	const deletes = [];
	const failedWrites = new Set(failStatusOnce);
	const fetch = async (target, options) => {
		const url = new URL(target);
		const prefix = `/client/v4/accounts/${account}/pages/projects/${project}`;
		assert.equal(url.origin, 'https://api.cloudflare.com');
		assert.ok(url.pathname.startsWith(prefix));
		assert.equal(options.headers.Authorization, 'Bearer mock-only');
		assert.equal(options.redirect, 'error');
		const path = url.pathname.slice(prefix.length);
		if (path === '') {
			return Response.json({
				success: true,
				result: {
					canonical_deployment: active,
					production_branch: 'main',
					source: { config: { owner: repo.owner, repo_name: repo.repo } }
				}
			});
		}
		if (path === '/deployments') {
			assert.equal(url.searchParams.get('env'), 'preview');
			return Response.json({
				success: true,
				result: [...live.values()],
				result_info: { total_pages: 1 }
			});
		}
		const id = path.split('/').at(-1);
		assert.equal(path, `/deployments/${id}`);
		if (options.method === 'DELETE') {
			deletes.push({ id, force: url.searchParams.get('force') });
			if (protectedIds.includes(id)) {
				return Response.json({ success: false, errors: [{ code: 12345 }] }, { status: 409 });
			}
			assert.ok(live.delete(id), 'Aperçu à supprimer présent chez Cloudflare');
			return Response.json({ success: true, result: null });
		}
		assert.equal(options.method, 'GET');
		if (live.has(id)) return Response.json({ success: true, result: live.get(id) });
		const code = ambiguousIds.includes(id) ? 12345 : 8000009;
		return Response.json({ success: false, errors: [{ code }] }, { status: 404 });
	};

	const github = githubClient({
		pulls: {
			get: async ({ pull_number: number }) => {
				assert.equal(number, mergedPull.number);
				return { data: mergedPull };
			},
			list: async () => ({ data: open }),
			listCommits: async () => ({ data: [{ sha: mergedPull.head.sha }] })
		},
		repos: {
			getBranch: async () => {
				throw Object.assign(new Error('Branche supprimée'), { status: 404 });
			},
			listDeployments: async ({ environment, task }) => {
				assert.equal(environment, `preview-pr-${mergedPull.number}`);
				assert.equal(task, 'deploy:cloudflare-pages');
				return { data: records };
			},
			listDeploymentStatuses: async ({ deployment_id: id }) => ({
				data: [{ state: states.get(id) }]
			}),
			createDeploymentStatus: async (request) => {
				assert.equal(request.state, 'inactive');
				assert.equal(request.auto_inactive, false);
				if (failedWrites.delete(request.deployment_id))
					throw new Error('GitHub temporairement indisponible');
				updates.push(request.deployment_id);
				states.set(request.deployment_id, request.state);
			}
		}
	});
	return {
		deletes,
		updates,
		states,
		clean: () =>
			invoke(deletePreviews, github, {
				context: workflowContext('workflow_dispatch'),
				env: {
					REQUESTED_PULL_REQUEST: String(mergedPull.number),
					CLOUDFLARE_PAGES_ACCOUNT_ID: account,
					CLOUDFLARE_PAGES_CLEANUP_TOKEN: 'mock-only'
				},
				fetch
			})
	};
}

test('poursuit le nettoyage après un refus et désactive seulement les aperçus confirmés absents', async () => {
	const protectedPreview = cloudflarePreview(1, { aliases: [alias] });
	const eligible = cloudflarePreview(2);
	const customAlias = cloudflarePreview(3, { aliases: ['https://custom.example.test'] });
	const production = cloudflarePreview(99, { environment: 'production' });
	const previous = githubPreview(uuid(4));
	const ambiguous = githubPreview(uuid(5));
	const otherPull = githubPreview(uuid(6), { environment: 'preview-pr-17' });
	const scenario = cleanupScenario({
		cloudflarePreviews: [protectedPreview, eligible, customAlias, production],
		records: [
			githubPreview(protectedPreview.id),
			githubPreview(eligible.id),
			githubPreview(customAlias.id),
			githubPreview(production.id),
			previous,
			ambiguous,
			otherPull
		],
		protectedIds: [protectedPreview.id],
		ambiguousIds: [uuid(5)]
	});
	const { warnings, failures } = await scenario.clean();
	assert.deepEqual(scenario.deletes, [
		{ id: protectedPreview.id, force: 'true' },
		{ id: eligible.id, force: null }
	]);
	assert.deepEqual(scenario.updates, [102, previous.id]);
	assert.ok(warnings.some((warning) => warning.includes(protectedPreview.id)));
	assert.ok(warnings.some((warning) => warning.includes(String(ambiguous.id))));
	assert.equal(failures.length, 2);
	assert.equal(scenario.states.get(101), 'success');
	assert.equal(scenario.states.get(103), 'success');
	assert.equal(scenario.states.get(199), 'success');
	assert.equal(scenario.states.get(ambiguous.id), 'success');
	assert.equal(scenario.states.get(otherPull.id), 'success');

	await scenario.clean();
	assert.deepEqual(scenario.updates, [102, previous.id]);
});

test('rattrape un échec de mise à jour GitHub après la suppression de l’aperçu', async () => {
	const preview = cloudflarePreview(1, { aliases: [alias] });
	const record = githubPreview(preview.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		records: [record],
		failStatusOnce: [record.id]
	});
	const firstRun = await scenario.clean();
	assert.equal(firstRun.failures.length, 1);
	assert.equal(scenario.states.get(record.id), 'success');

	const retry = await scenario.clean();
	assert.deepEqual(scenario.deletes, [{ id: preview.id, force: 'true' }]);
	assert.deepEqual(scenario.updates, [record.id]);
	assert.equal(scenario.states.get(record.id), 'inactive');
	assert.deepEqual(retry.failures, []);
});

test('préserve les aperçus dont l’alias tronqué sert à une PR ouverte', async () => {
	const existing = cloudflarePreview(1, { aliases: [alias] });
	const scenario = cleanupScenario({
		cloudflarePreviews: [existing],
		records: [githubPreview(existing.id)],
		open: [pull({ number: 17, head: { ...pull().head, ref: `${branch}-autre` } })]
	});
	const result = await scenario.clean();
	assert.deepEqual(scenario.deletes, []);
	assert.deepEqual(scenario.updates, []);
	assert.deepEqual(result.failures, []);
});

const depfuPull = pull({
	number: 20,
	state: 'closed',
	merged: true,
	head: { ...pull().head, ref: 'depfu/update/npm/@fontsource/inter-5.3.2' }
});
const depfuPreview = cloudflarePreview(20, {
	aliases: [`https://depfu-update-npm--fontsource.${project}.pages.dev`],
	deployment_trigger: {
		type: 'github:push',
		metadata: { branch: depfuPull.head.ref, commit_hash: depfuPull.head.sha }
	}
});
const depfuRecord = githubPreview(depfuPreview.id, { environment: 'preview-pr-20' });

test('supprime l’aperçu Depfu avec son double tiret et désactive la publication GitHub', async () => {
	const distinctPull = pull({
		number: 21,
		head: { ...pull().head, ref: 'depfu/update/npm/fontsource/inter-5.3.2' }
	});
	const scenario = cleanupScenario({
		cloudflarePreviews: [depfuPreview],
		records: [depfuRecord],
		mergedPull: depfuPull,
		open: [distinctPull]
	});
	const result = await scenario.clean();
	assert.deepEqual(scenario.deletes, [{ id: depfuPreview.id, force: 'true' }]);
	assert.deepEqual(scenario.updates, [depfuRecord.id]);
	assert.equal(scenario.states.get(depfuRecord.id), 'inactive');
	assert.deepEqual(result.failures, []);
});

test('préserve l’aperçu Depfu si une PR ouverte partage son alias à double tiret', async () => {
	const matchingPull = pull({
		number: 21,
		head: { ...pull().head, ref: 'depfu/update/npm/@fontsource/roboto-5.3.2' }
	});
	const scenario = cleanupScenario({
		cloudflarePreviews: [depfuPreview],
		records: [depfuRecord],
		mergedPull: depfuPull,
		open: [matchingPull]
	});
	const result = await scenario.clean();
	assert.deepEqual(scenario.deletes, []);
	assert.deepEqual(scenario.updates, []);
	assert.deepEqual(result.failures, []);
});
