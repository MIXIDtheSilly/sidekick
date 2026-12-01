/**
 * A project's time on Hindsight, as the review page shows it. Hindsight
 * credits time by the minute: Hands-on (typing, prompting) and Watching (an
 * agent working while the author follows along) add up to Effort, the time
 * that counts. Unattended agent time is shown but never counted.
 */
export interface HindsightTime {
	handsOnSeconds: number;
	watchingSeconds: number;
	/** Hands-on plus Watching: the time that counts. */
	effortSeconds: number;
	/** Agents working while nobody watched. Never counted. */
	unattendedSeconds: number;
}

export interface HindsightProjectTime extends HindsightTime {
	/** As the program spelled it. */
	name: string;
	/** False when the author has no Hindsight project by that name. */
	found: boolean;
}

export interface HindsightTimeReport {
	/** The author's Hindsight user id. */
	userId: string;
	/** The account is on hold for review on Hindsight. */
	held: boolean;
	/** True once no late upload can change the window's time any more. */
	final: boolean;
	total: HindsightTime & {
		/** Share of committed lines typed by hand, 0-100; null when no commit counted lines. */
		codeByYouPct: number | null;
		/** Share of agent-written lines still in the repo a week later, 0-100; null before any were checked. */
		aiCodeKeptPct: number | null;
		commits: number;
	};
	projects: HindsightProjectTime[];
}

/** Hindsight review flags on the author, counted by category. */
export interface HindsightFlagCounts {
	open: Record<string, number>;
	resolved: Record<string, number>;
}

/**
 * The review page's Hindsight section; null when the project links no
 * Hindsight projects or Sidekick has no Hindsight key.
 */
export type HindsightSection =
	| {
			status: 'ok';
			report: HindsightTimeReport;
			/** Null unless the viewer can see heartbeats. */
			flags: HindsightFlagCounts | null;
	  }
	| { status: 'no_account' }
	| { status: 'unavailable' };
