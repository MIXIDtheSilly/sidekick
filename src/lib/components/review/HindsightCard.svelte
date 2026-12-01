<script lang="ts">
	import { AlertTriangle, Asterisk, Bot, Eye, Hand, History, ShieldAlert } from 'lucide-svelte';
	import type { HindsightSection } from '$lib/review/hindsight.js';

	interface Props {
		/** Null while loading. */
		section: HindsightSection | null;
		class?: string;
	}

	let { section, class: className = '' }: Props = $props();

	function fmt(seconds: number): string {
		const h = Math.floor(seconds / 3600);
		const m = Math.floor((seconds % 3600) / 60);
		return m > 0 ? `${h}h ${m}m` : `${h}h`;
	}

	const report = $derived(section?.status === 'ok' ? section.report : null);
	const flags = $derived(section?.status === 'ok' ? section.flags : null);
	const openFlags = $derived(Object.entries(flags?.open ?? {}).filter(([, n]) => n > 0));
	const missingProjects = $derived(report?.projects.filter((p) => !p.found) ?? []);
	const foundProjects = $derived(report?.projects.filter((p) => p.found) ?? []);
</script>

<div
	class="border border-border-card rounded-card shadow-card p-8 max-md:p-4 flex flex-col gap-4 {className}"
>
	<div class="flex items-center justify-between w-full gap-2">
		<div class="flex gap-2 items-center">
			<History size={14} class="text-text-primary" />
			<span class="font-bold text-[15px] text-text-primary tracking-[-0.4px]">Hindsight</span>
		</div>
		{#if report}
			<div class="flex items-center gap-1.5">
				{#if report.held}
					<span
						class="flex items-center gap-1 px-2 py-0.5 rounded-tag text-xs font-medium bg-check-fail/10 text-check-fail"
						title="Hindsight put this account on hold for review"
					>
						<ShieldAlert size={12} />
						On hold
					</span>
				{/if}
				{#if !report.final}
					<span
						class="px-2 py-0.5 rounded-tag text-xs font-medium bg-amber-400/10 text-amber-700"
						title="A device may still upload time from this window, so these figures can still change"
					>
						Still settling
					</span>
				{/if}
			</div>
		{/if}
	</div>

	{#if section === null}
		<div class="flex flex-col gap-3 w-full animate-pulse">
			<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
			{#each Array(4) as _, i (i)}
				<div class="flex items-center justify-between w-full">
					<div class="flex gap-2 items-center">
						<div class="w-[14px] h-[14px] rounded-sm bg-surface"></div>
						<div class="h-3.5 w-24 rounded bg-surface"></div>
					</div>
					<div class="h-3.5 w-12 rounded bg-surface"></div>
				</div>
			{/each}
		</div>
	{:else if section.status === 'no_account'}
		<p class="text-sm text-text-tertiary tracking-[-0.3px]">
			No Hindsight account matches this author.
		</p>
	{:else if section.status === 'unavailable'}
		<p class="text-sm text-text-tertiary tracking-[-0.3px]">Hindsight couldn't be loaded.</p>
	{:else if report}
		{#if missingProjects.length > 0}
			<div
				class="flex items-start gap-2 px-3 py-2 rounded-section bg-amber-400/10 border border-amber-400/40 text-xs text-amber-700 tracking-[-0.2px]"
			>
				<AlertTriangle size={14} class="shrink-0 mt-0.5" />
				<span>
					The author has no Hindsight project named {missingProjects
						.map((p) => `“${p.name}”`)
						.join(', ')}.
				</span>
			</div>
		{/if}

		<div class="flex flex-col gap-3 w-full">
			<div class="flex items-center justify-between w-full">
				<div class="flex gap-2 items-center">
					<Asterisk size={14} class="text-text-primary" />
					<span class="text-sm text-text-primary tracking-[-0.3px]">Effort</span>
				</div>
				<span class="font-bold text-sm text-text-primary tracking-[-0.3px]">
					{fmt(report.total.effortSeconds)}
				</span>
			</div>
			<div class="flex items-center justify-between w-full">
				<div class="flex gap-2 items-center">
					<Hand size={14} class="text-text-secondary" />
					<span class="text-sm text-text-secondary tracking-[-0.3px]">Hands-on</span>
				</div>
				<span class="text-sm text-text-secondary tracking-[-0.3px]"
					>{fmt(report.total.handsOnSeconds)}</span
				>
			</div>
			<div class="flex items-center justify-between w-full">
				<div class="flex gap-2 items-center">
					<Eye size={14} class="text-text-secondary" />
					<span class="text-sm text-text-secondary tracking-[-0.3px]">Watching</span>
				</div>
				<span class="text-sm text-text-secondary tracking-[-0.3px]"
					>{fmt(report.total.watchingSeconds)}</span
				>
			</div>
			<div
				class="flex items-center justify-between w-full"
				title="Agents working while nobody watched. Shown, never counted."
			>
				<div class="flex gap-2 items-center">
					<Bot size={14} class="text-text-tertiary" />
					<span class="text-sm text-text-tertiary tracking-[-0.3px]">Unattended (not counted)</span>
				</div>
				<span class="text-sm text-text-tertiary tracking-[-0.3px]"
					>{fmt(report.total.unattendedSeconds)}</span
				>
			</div>
		</div>

		{#if foundProjects.length > 1}
			<div class="flex flex-col gap-1.5 pt-3 border-t border-border-card">
				{#each foundProjects as project (project.name)}
					<div class="flex items-center justify-between gap-3 text-xs tracking-[-0.2px]">
						<span class="text-text-secondary truncate">{project.name}</span>
						<span class="text-text-primary font-medium shrink-0">{fmt(project.effortSeconds)}</span>
					</div>
				{/each}
			</div>
		{/if}

		<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-tertiary tracking-[-0.2px]">
			{#if report.total.codeByYouPct !== null}
				<span title="Share of the lines commits added that were typed by hand">
					Typed by hand <span class="text-text-primary font-medium"
						>{report.total.codeByYouPct}%</span
					>
				</span>
			{/if}
			{#if report.total.aiCodeKeptPct !== null}
				<span title="Share of agent-written lines still in the repository a week later">
					AI code kept <span class="text-text-primary font-medium"
						>{report.total.aiCodeKeptPct}%</span
					>
				</span>
			{/if}
			<span>
				Commits <span class="text-text-primary font-medium">{report.total.commits}</span>
			</span>
		</div>

		{#if openFlags.length > 0}
			<div class="flex flex-wrap items-center gap-1.5 text-xs tracking-[-0.2px]">
				<span class="text-text-tertiary">Open flags</span>
				{#each openFlags as [category, n] (category)}
					<span class="px-1.5 py-0.5 rounded-tag bg-check-fail/10 text-check-fail font-medium">
						{category} ×{n}
					</span>
				{/each}
			</div>
		{/if}
	{/if}
</div>
