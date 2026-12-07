<script lang="ts">
	import type { Mission } from './cv.js';

	const { mission }: { mission: Pick<Mission, 'diagramCaption' | 'steps'> } = $props();
</script>

<figure class="audit-board">
	<figcaption>{mission.diagramCaption}</figcaption>
	<ol class="audit-board-list" role="list">
		{#each mission.steps as step (step.title)}
			<li>
				<h2>{step.title}</h2>
				<p>{step.summary}</p>
			</li>
		{/each}
	</ol>
</figure>
