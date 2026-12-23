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

test('épingle les actions GitHub Script à des commits immuables', () => {
	for (const [workflowName, definition] of Object.entries({ tracking, cleanup })) {
		for (const [jobName, job] of Object.entries(definition.jobs)) {
			for (const step of job.steps ?? []) {
				if (step.uses?.startsWith('actions/github-script@')) {
					assert.match(
						step.uses,
						/^actions\/github-script@[0-9a-f]{40}$/,
						`${workflowName}.${jobName} doit épingler GitHub Script à un commit`
					);
				}
			}
		}
	}
});

test('conserve les permissions et identifiants minimaux du nettoyage', () => {
	const [cleanupStep] = cleanup.jobs.cleanup.steps;
	assert.deepEqual(cleanup.permissions, {
		contents: 'read',
		deployments: 'write',
		'pull-requests': 'read'
	});
	assert.deepEqual(cleanupStep.env, {
		REQUESTED_PULL_REQUEST: '${{ inputs.pull_request }}',
		CLOUDFLARE_PAGES_ACCOUNT_ID: '${{ vars.CLOUDFLARE_PAGES_ACCOUNT_ID }}',
		CLOUDFLARE_PAGES_CLEANUP_TOKEN: '${{ secrets.CLOUDFLARE_PAGES_CLEANUP_TOKEN }}'
	});
});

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
		latest_stage: { name: 'deploy', status: 'success', ended_on: completedAt },
		is_skipped: false,
		aliases: [],
		deployment_trigger: { type: 'github:push', metadata: { branch, commit_hash: headSha } },
		...overrides
	};
}

function githubPreview(id, overrides = {}) {
	return {
		id: 100 + Number(id.slice(0, 8)),
		sha: headSha,
		environment: 'preview-pr-16',
		task: 'deploy:cloudflare-pages',
		production_environment: false,
		transient_environment: true,
		payload: { cloudflare_deployment_id: id },
		...overrides
	};
}

function closedWorkflowRun(pr) {
	return {
		event: 'pull_request',
		conclusion: 'success',
		path: '.github/workflows/cloudflare-preview-closed.yml',
		head_repository: pr.head.repo,
		head_sha: pr.head.sha,
		head_branch: pr.head.ref,
		display_title: `Fermeture PR #${pr.number}`
	};
}

function cleanupScenario({
	cloudflarePreviews,
	records = [],
	pullRequest = pull({ state: 'closed', merged: true }),
	open = [],
	closedCandidates = [],
	openAfterRegistration = [],
	detailOverrides = new Map(),
	protectedIds = [],
	ambiguousIds = [],
	delayAbsenceOnce = [],
	failStatusOnce = [],
	failDeleteOnce = [],
	failCreateOnce = [],
	failSuccessOnce = [],
	initialStates = new Map()
}) {
	const active = { id: uuid(99), environment: 'production' };
	const live = new Map(cloudflarePreviews.map((deployment) => [deployment.id, deployment]));
	const deployments = [...records];
	const states = new Map(
		records.map((record) => [
			record.id,
			initialStates.has(record.id) ? initialStates.get(record.id) : 'success'
		])
	);
	const updates = [];
	const deletes = [];
	const writes = [];
	const cloudflareRequests = [];
	const pendingCloudflareDeletions = new Set();
	const failedWrites = new Set(failStatusOnce);
	const failedDeletions = new Set(failDeleteOnce);
	const failedCreates = new Set(failCreateOnce);
	const failedSuccesses = new Set(failSuccessOnce);
	let nextGithubId = 1000;
	const fetch = async (target, options) => {
		const url = new URL(target);
		const prefix = `/client/v4/accounts/${account}/pages/projects/${project}`;
		assert.equal(url.origin, 'https://api.cloudflare.com');
		assert.ok(url.pathname.startsWith(prefix));
		assert.equal(options.headers.Authorization, 'Bearer mock-only');
		assert.equal(options.redirect, 'error');
		const path = url.pathname.slice(prefix.length);
		cloudflareRequests.push(path);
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
			writes.push({ type: 'delete', id });
			if (protectedIds.includes(id)) {
				return Response.json({ success: false, errors: [{ code: 12345 }] }, { status: 409 });
			}
			assert.ok(live.has(id), 'Aperçu à supprimer présent chez Cloudflare');
			if (delayAbsenceOnce.includes(id)) pendingCloudflareDeletions.add(id);
			else live.delete(id);
			return Response.json({ success: true, result: null });
		}
		assert.equal(options.method, 'GET');
		if (live.has(id)) {
			const result = detailOverrides.get(id) ?? live.get(id);
			if (pendingCloudflareDeletions.delete(id)) live.delete(id);
			return Response.json({ success: true, result });
		}
		const code = ambiguousIds.includes(id) ? 12345 : 8000009;
		return Response.json({ success: false, errors: [{ code }] }, { status: 404 });
	};

	const github = githubClient({
		pulls: {
			get: async ({ pull_number: number }) => {
				assert.equal(number, pullRequest.number);
				return { data: pullRequest };
			},
			list: async ({ state, base }) => {
				if (state === 'closed') {
					assert.equal(base, 'main');
					return { data: closedCandidates };
				}
				assert.equal(state, 'open');
				return {
					data: [
						...open,
						...(writes.some(({ type }) => type === 'success') ? openAfterRegistration : [])
					]
				};
			},
			listCommits: async () => ({ data: [{ sha: pullRequest.head.sha }] })
		},
		repos: {
			listPullRequestsAssociatedWithCommit: async ({ commit_sha: sha }) => {
				assert.equal(sha, mainSha);
				return { data: [{ ...pullRequest, merge_commit_sha: mainSha }] };
			},
			getBranch: async () => {
				throw Object.assign(new Error('Branche supprimée'), { status: 404 });
			},
			listDeployments: async ({ environment, task, sha }) => {
				assert.equal(environment, `preview-pr-${pullRequest.number}`);
				assert.equal(task, 'deploy:cloudflare-pages');
				return { data: deployments.filter((deployment) => !sha || deployment.sha === sha) };
			},
			listDeploymentStatuses: async ({ deployment_id: id }) => {
				const state = states.get(id);
				return { data: state ? [{ state }] : [] };
			},
			createDeployment: async (request) => {
				const id = request.payload.cloudflare_deployment_id;
				if (failedCreates.delete(id)) throw new Error('GitHub temporairement indisponible');
				const deployment = { ...request, id: nextGithubId++, sha: request.ref };
				deployments.unshift(deployment);
				writes.push({ type: 'create', id, request });
				return { data: deployment };
			},
			createDeploymentStatus: async (request) => {
				assert.ok(['success', 'inactive'].includes(request.state));
				assert.equal(request.auto_inactive, false);
				const deployment = deployments.find(({ id }) => id === request.deployment_id);
				assert.ok(deployment, 'Publication GitHub à mettre à jour présente');
				const id = deployment.payload.cloudflare_deployment_id;
				if (request.state === 'success' && failedSuccesses.delete(id))
					throw new Error('GitHub temporairement indisponible');
				if (failedWrites.delete(request.deployment_id))
					throw new Error('GitHub temporairement indisponible');
				if (request.state === 'inactive') updates.push(request.deployment_id);
				writes.push({ type: request.state, id, request });
				states.set(request.deployment_id, request.state);
			},
			deleteDeployment: async (request) => {
				const { deployment_id: id } = request;
				assert.deepEqual(request, { ...repo, deployment_id: id });
				const index = deployments.findIndex((deployment) => deployment.id === id);
				assert.ok(index !== -1, 'Publication GitHub à supprimer présente');
				assert.equal(states.get(id), 'inactive');
				const cloudflareId = deployments[index].payload.cloudflare_deployment_id;
				assert.equal(live.has(cloudflareId), false);
				if (failedDeletions.delete(id)) throw new Error('GitHub temporairement indisponible');
				deployments.splice(index, 1);
				states.delete(id);
				writes.push({ type: 'delete-github', id: cloudflareId, request });
			}
		}
	});
	return {
		deployments,
		deletes,
		updates,
		states,
		writes,
		cloudflareRequests,
		clean: (event = 'workflow_dispatch', sourceRun = closedWorkflowRun(pullRequest)) =>
			invoke(deletePreviews, github, {
				context: workflowContext(
					event,
					event === 'workflow_run' ? { workflow_run: sourceRun } : {}
				),
				env: {
					REQUESTED_PULL_REQUEST: event === 'workflow_dispatch' ? String(pullRequest.number) : '',
					CLOUDFLARE_PAGES_ACCOUNT_ID: account,
					CLOUDFLARE_PAGES_CLEANUP_TOKEN: 'mock-only'
				},
				fetch
			})
	};
}

test('poursuit le nettoyage et supprime seulement les entrées GitHub des aperçus confirmés absents', async () => {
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
	assert.deepEqual(
		scenario.deployments.map(({ id }) => id),
		[101, 103, 199, ambiguous.id, otherPull.id]
	);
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
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(retry.failures, []);
});

test('relance la suppression GitHub après un échec sans réécrire le statut inactif', async () => {
	const preview = cloudflarePreview(7);
	const record = githubPreview(preview.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		records: [record],
		failDeleteOnce: [record.id]
	});

	const firstRun = await scenario.clean();
	assert.equal(firstRun.failures.length, 1);
	assert.deepEqual(scenario.deployments, [record]);
	assert.equal(scenario.states.get(record.id), 'inactive');

	const retry = await scenario.clean();
	assert.deepEqual(retry.failures, []);
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['delete', 'inactive', 'delete-github']
	);
});

test('supprime une ancienne entrée inactive uniquement si Cloudflare confirme son absence', async () => {
	const live = cloudflarePreview(7, { aliases: ['https://custom.example.test'] });
	const liveRecord = githubPreview(live.id);
	const absentRecord = githubPreview(uuid(8));
	const scenario = cleanupScenario({
		cloudflarePreviews: [live],
		records: [liveRecord, absentRecord],
		initialStates: new Map([
			[liveRecord.id, 'inactive'],
			[absentRecord.id, 'inactive']
		])
	});

	const result = await scenario.clean();
	assert.deepEqual(result.failures, []);
	assert.deepEqual(scenario.deployments, [liveRecord]);
	assert.deepEqual(
		scenario.writes.map(({ type, id }) => [type, id]),
		[['delete-github', absentRecord.payload.cloudflare_deployment_id]]
	);
});

test('conserve l’entrée GitHub tant que Cloudflare signale encore l’aperçu après sa suppression', async () => {
	const preview = cloudflarePreview(7);
	const record = githubPreview(preview.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		records: [record],
		delayAbsenceOnce: [preview.id]
	});

	const firstRun = await scenario.clean();
	assert.equal(firstRun.failures.length, 1);
	assert.deepEqual(scenario.deployments, [record]);
	assert.equal(scenario.states.get(record.id), 'success');
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['delete']
	);

	const retry = await scenario.clean();
	assert.deepEqual(retry.failures, []);
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['delete', 'inactive', 'delete-github']
	);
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

test('réutilise une publication existante dont le statut de succès est manquant', async () => {
	const preview = cloudflarePreview(7);
	const record = githubPreview(preview.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		records: [record],
		initialStates: new Map([[record.id, undefined]])
	});
	const result = await scenario.clean();
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['success', 'delete', 'inactive', 'delete-github']
	);
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(result.failures, []);
});

test('conserve les aperçus dont l’enregistrement échoue et complète leur nettoyage à la relance', async () => {
	const missingDeployment = cloudflarePreview(7);
	const missingStatus = cloudflarePreview(8);
	const cleanable = cloudflarePreview(9);
	const scenario = cleanupScenario({
		cloudflarePreviews: [missingDeployment, missingStatus, cleanable],
		failCreateOnce: [missingDeployment.id],
		failSuccessOnce: [missingStatus.id]
	});
	const firstRun = await scenario.clean();
	assert.ok(firstRun.failures.length > 0);
	assert.deepEqual(scenario.deletes, [{ id: cleanable.id, force: null }]);
	const incomplete = scenario.deployments.find(
		({ payload }) => payload.cloudflare_deployment_id === missingStatus.id
	);
	assert.ok(incomplete);
	assert.equal(scenario.states.has(incomplete.id), false);

	const retry = await scenario.clean();
	assert.deepEqual(retry.failures, []);
	assert.deepEqual(scenario.deletes, [
		{ id: cleanable.id, force: null },
		{ id: missingDeployment.id, force: null },
		{ id: missingStatus.id, force: null }
	]);
	for (const preview of [missingDeployment, missingStatus, cleanable]) {
		assert.deepEqual(
			scenario.writes.filter(({ id }) => id === preview.id).map(({ type }) => type),
			['create', 'success', 'delete', 'inactive', 'delete-github']
		);
	}
	assert.deepEqual(scenario.deployments, []);
});

test('préserve un aperçu si son alias est réutilisé après l’enregistrement GitHub', async () => {
	const preview = cloudflarePreview(10, { aliases: [alias] });
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		openAfterRegistration: [pull({ number: 17, head: { ...pull().head, ref: `${branch}-autre` } })]
	});
	const result = await scenario.clean();
	assert.deepEqual(result.failures, []);
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['create', 'success']
	);
});

test('enregistre seulement les publications réussies confirmées pour ce projet et cette PR', async () => {
	const failed = cloudflarePreview(7, { latest_stage: { name: 'deploy', status: 'failure' } });
	const skipped = cloudflarePreview(8, { is_skipped: true });
	const invalidSha = cloudflarePreview(9, {
		deployment_trigger: {
			type: 'github:push',
			metadata: { branch, commit_hash: headSha.slice(0, 7) }
		}
	});
	const otherBranch = cloudflarePreview(10, {
		deployment_trigger: {
			type: 'github:push',
			metadata: { branch: 'autre-branche', commit_hash: headSha }
		}
	});
	const active = cloudflarePreview(99);
	const scenario = cleanupScenario({
		cloudflarePreviews: [failed, skipped, invalidSha, otherBranch, active]
	});
	const result = await scenario.clean();
	assert.ok(result.failures.length > 0);
	assert.deepEqual(scenario.writes, [
		{ type: 'delete', id: failed.id },
		{ type: 'delete', id: skipped.id }
	]);
});

test('préserve l’aperçu si l’identifiant renvoyé par Cloudflare est différent', async () => {
	const preview = cloudflarePreview(7);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		detailOverrides: new Map([[preview.id, cloudflarePreview(8)]])
	});
	await scenario.clean();
	assert.deepEqual(scenario.writes, []);
});

const closedPull = pull({
	state: 'closed',
	merged: false,
	merged_at: null,
	closed_at: '2026-01-01T10:45:00Z'
});

const suffixedPull = { ...closedPull, head: { ...closedPull.head, ref: 'ci-cf-preview-proof' } };
const suffixedPreview = cloudflarePreview(7, {
	aliases: [`https://ci-cf-preview-proof-lsgr.${project}.pages.dev`],
	deployment_trigger: {
		type: 'github:push',
		metadata: { branch: suffixedPull.head.ref, commit_hash: suffixedPull.head.sha }
	}
});

test('transmet la fermeture d’une PR vers main au nettoyage par un workflow sans permissions', () => {
	const signal = workflow('cloudflare-preview-closed');
	assert.deepEqual(signal.on, { pull_request: { types: ['closed'], branches: ['main'] } });
	assert.deepEqual(signal.permissions, {});
	assert.equal(signal['run-name'], 'Fermeture PR #${{ github.event.pull_request.number }}');
	assert.deepEqual(cleanup.on.workflow_run, { workflows: [signal.name], types: ['completed'] });
	assert.ok(
		!cleanup.jobs.cleanup.steps.some(
			(step) => step.run || step.uses?.startsWith('actions/checkout@')
		)
	);
});

test('nettoie les aperçus publiés avant la fermeture sans fusion et conserve les suivants', async () => {
	const registered = cloudflarePreview(7, { aliases: [alias] });
	const missing = cloudflarePreview(8, { created_on: '2026-01-01T09:59:00Z' });
	const newer = cloudflarePreview(9, { created_on: '2026-01-01T10:46:00Z' });
	const registeredRecord = githubPreview(registered.id);
	const newerRecord = githubPreview(newer.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [registered, missing, newer],
		records: [registeredRecord, newerRecord],
		pullRequest: closedPull
	});
	const result = await scenario.clean('workflow_run');
	assert.deepEqual(result.failures, []);
	assert.deepEqual(scenario.deletes, [
		{ id: registered.id, force: 'true' },
		{ id: missing.id, force: null }
	]);
	assert.deepEqual(
		scenario.writes.filter(({ id }) => id === missing.id).map(({ type }) => type),
		['create', 'success', 'delete', 'inactive', 'delete-github']
	);
	assert.deepEqual(scenario.deployments, [newerRecord]);
	assert.equal(scenario.states.get(newerRecord.id), 'success');
});

test('supprime un aperçu dont Cloudflare a suffixé l’alias de branche', async () => {
	const scenario = cleanupScenario({
		cloudflarePreviews: [suffixedPreview],
		pullRequest: suffixedPull
	});
	const result = await scenario.clean('workflow_run');
	assert.deepEqual(result.failures, []);
	assert.deepEqual(scenario.deletes, [{ id: suffixedPreview.id, force: 'true' }]);
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['create', 'success', 'delete', 'inactive', 'delete-github']
	);
});

test('préserve un aperçu si son alias suffixé sert à une PR ouverte', async () => {
	const matchingPull = pull({
		number: 17,
		head: { ...pull().head, ref: 'ci-cf-preview-proof-lsgr' }
	});
	const scenario = cleanupScenario({
		cloudflarePreviews: [suffixedPreview],
		pullRequest: suffixedPull,
		open: [matchingPull]
	});
	const result = await scenario.clean('workflow_run');
	assert.deepEqual(result.failures, []);
	assert.deepEqual(scenario.writes, []);
});

test('vérifie l’état et le dépôt de la PR à nouveau à la réception de sa fermeture', async (t) => {
	const variants = [
		['PR rouverte', { state: 'open', closed_at: null }],
		['PR issue d’un fork', { head: { ...closedPull.head, repo: { id: 999 } } }],
		['PR vers une autre branche', { base: { ...closedPull.base, ref: 'develop' } }]
	];
	for (const [name, overrides] of variants) {
		await t.test(name, async () => {
			const scenario = cleanupScenario({
				cloudflarePreviews: [cloudflarePreview(7)],
				pullRequest: { ...closedPull, ...overrides }
			});
			const result = await scenario.clean('workflow_run', closedWorkflowRun(closedPull));
			assert.deepEqual(result.failures, []);
			assert.deepEqual(scenario.writes, []);
			assert.deepEqual(scenario.cloudflareRequests, []);
		});
	}
});

test('ignore les exécutions qui ne correspondent pas au signal de fermeture de la PR', async (t) => {
	const variants = [
		['événement inattendu', { event: 'workflow_dispatch' }],
		['workflow en échec', { conclusion: 'failure' }],
		['autre workflow', { path: '.github/workflows/ci.yml' }],
		['dépôt source différent', { head_repository: { id: 999 } }],
		['titre inattendu', { display_title: `Fermeture PR #${closedPull.number} (relance)` }],
		['commit de tête différent', { head_sha: mainSha }],
		['branche de tête différente', { head_branch: 'autre-branche' }]
	];
	for (const [name, overrides] of variants) {
		await t.test(name, async () => {
			const scenario = cleanupScenario({
				cloudflarePreviews: [cloudflarePreview(7)],
				pullRequest: closedPull
			});
			const result = await scenario.clean('workflow_run', {
				...closedWorkflowRun(closedPull),
				...overrides
			});
			assert.deepEqual(result.failures, []);
			assert.deepEqual(scenario.writes, []);
			assert.deepEqual(scenario.cloudflareRequests, []);
		});
	}
});

test('traite une fusion uniquement lors du push sur main', async () => {
	const preview = cloudflarePreview(7);
	const scenario = cleanupScenario({ cloudflarePreviews: [preview] });
	const close = await scenario.clean('workflow_run');
	assert.deepEqual(close.failures, []);
	assert.deepEqual(scenario.writes, []);

	const push = await scenario.clean('push');
	assert.deepEqual(push.failures, []);
	assert.deepEqual(scenario.deletes, [{ id: preview.id, force: null }]);
});

test('termine manuellement la suppression de l’entrée GitHub après une fermeture sans fusion', async () => {
	const preview = cloudflarePreview(7);
	const record = githubPreview(preview.id);
	const scenario = cleanupScenario({
		cloudflarePreviews: [preview],
		records: [record],
		pullRequest: closedPull,
		failStatusOnce: [record.id]
	});
	const closed = await scenario.clean('workflow_run');
	assert.equal(closed.failures.length, 1);
	assert.equal(scenario.states.get(record.id), 'success');

	const retry = await scenario.clean();
	assert.deepEqual(retry.failures, []);
	assert.deepEqual(scenario.deletes, [{ id: preview.id, force: null }]);
	assert.deepEqual(scenario.deployments, []);
});

test('rattrape une fermeture sans signal lors du nettoyage programmé', async () => {
	assert.ok(cleanup.on.schedule?.length);
	const merged = pull({
		number: 17,
		state: 'closed',
		merged: true,
		head: { ...pull().head, ref: 'ci/pr-fusionnee' }
	});
	const fork = {
		...closedPull,
		number: 18,
		head: { ...closedPull.head, ref: 'ci/pr-fork', repo: { id: 999 } }
	};
	const open = pull({ number: 19, head: { ...pull().head, ref: 'ci/pr-ouverte' } });
	const previews = [closedPull, merged, fork, open].map(({ number, head }) =>
		cloudflarePreview(number, {
			deployment_trigger: {
				type: 'github:push',
				metadata: { branch: head.ref, commit_hash: head.sha }
			}
		})
	);
	const [eligible] = previews;
	const scenario = cleanupScenario({
		cloudflarePreviews: previews,
		pullRequest: closedPull,
		closedCandidates: [merged, fork, closedPull],
		open: [open]
	});
	const result = await scenario.clean('schedule');
	assert.deepEqual(result.failures, []);
	assert.deepEqual(scenario.deletes, [{ id: eligible.id, force: null }]);
	assert.deepEqual(
		scenario.writes.map(({ type, id }) => [type, id]),
		['create', 'success', 'delete', 'inactive', 'delete-github'].map((type) => [type, eligible.id])
	);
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

test('enregistre l’aperçu Depfu manquant au commit exact avant sa suppression sur push vers main', async () => {
	const scenario = cleanupScenario({
		cloudflarePreviews: [{ ...depfuPreview, url: 'https://example.test/incorrect' }],
		pullRequest: depfuPull
	});
	const result = await scenario.clean('push');
	assert.deepEqual(result.failures, []);
	assert.deepEqual(
		scenario.writes.map(({ type, id }) => [type, id]),
		['create', 'success', 'delete', 'inactive', 'delete-github'].map((type) => [
			type,
			depfuPreview.id
		])
	);
	const [
		{ request: deployment },
		{ request: success },
		,
		{ request: inactive },
		{ request: removal }
	] = scenario.writes;
	assert.equal(deployment.ref, depfuPull.head.sha);
	assert.equal(deployment.environment, 'preview-pr-20');
	assert.equal(deployment.task, 'deploy:cloudflare-pages');
	assert.equal(deployment.production_environment, false);
	assert.equal(deployment.transient_environment, true);
	assert.equal(deployment.auto_merge, false);
	assert.deepEqual(deployment.required_contexts, []);
	assert.equal(deployment.payload.cloudflare_deployment_id, depfuPreview.id);
	assert.equal(deployment.payload.cloudflare_completed_at, completedAt);
	assert.equal(success.deployment_id, inactive.deployment_id);
	assert.equal(success.deployment_id, removal.deployment_id);
	assert.equal(success.environment_url, `https://00000020.${project}.pages.dev/`);
	assert.equal(success.log_url, dashboardPath(depfuPreview.id));
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(scenario.deletes, [{ id: depfuPreview.id, force: 'true' }]);

	const retry = await scenario.clean();
	assert.deepEqual(retry.failures, []);
	assert.deepEqual(scenario.deployments, []);
	assert.equal(scenario.writes.length, 5);
});

test('supprime l’aperçu Depfu avec son double tiret et l’entrée GitHub correspondante', async () => {
	const distinctPull = pull({
		number: 21,
		head: { ...pull().head, ref: 'depfu/update/npm/fontsource/inter-5.3.2' }
	});
	const scenario = cleanupScenario({
		cloudflarePreviews: [depfuPreview],
		records: [depfuRecord],
		pullRequest: depfuPull,
		open: [distinctPull]
	});
	const result = await scenario.clean();
	assert.deepEqual(scenario.deletes, [{ id: depfuPreview.id, force: 'true' }]);
	assert.deepEqual(scenario.updates, [depfuRecord.id]);
	assert.deepEqual(
		scenario.writes.map(({ type }) => type),
		['delete', 'inactive', 'delete-github']
	);
	assert.deepEqual(scenario.deployments, []);
	assert.deepEqual(result.failures, []);
});

test('préserve l’aperçu Depfu si une PR ouverte partage son alias à double tiret', async () => {
	const matchingPull = pull({
		number: 21,
		head: { ...pull().head, ref: 'depfu/update/npm/@fontsource/roboto-5.3.2' }
	});
	const scenario = cleanupScenario({
		cloudflarePreviews: [depfuPreview],
		pullRequest: depfuPull,
		open: [matchingPull]
	});
	const result = await scenario.clean();
	assert.deepEqual(scenario.deletes, []);
	assert.deepEqual(scenario.updates, []);
	assert.deepEqual(scenario.writes, []);
	assert.deepEqual(result.failures, []);
});
