<script lang="ts">
	import type { Mission } from './cv.js';

	const { mission }: { mission: Pick<Mission, 'diagramCaption' | 'steps'> } = $props();
</script>

<figure class="audit">
	<figcaption>{mission.diagramCaption}</figcaption>
	<ol class="audit-drawing" role="list">
		{#each mission.steps as step, index (step.title)}
			<li class="audit-step">
				<span class="audit-number" aria-hidden="true">0{index + 1}</span>
				<div>
					<strong>{step.title}</strong>
					<span class="audit-summary">{step.summary}</span>
				</div>
			</li>
		{/each}
	</ol>
</figure>
