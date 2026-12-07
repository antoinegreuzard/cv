<script lang="ts">
	import { edfAudit } from './cv.js';
</script>

<figure class="audit">
	<figcaption>Mon rôle dans l’audit</figcaption>
	<ol class="audit-drawing" role="list">
		{#each edfAudit.steps as step, index (step.title)}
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
