import type { CheckDefinition } from '../types.js';

export const HS1: CheckDefinition = {
	id: 'HS1',
	family: 'hindsight',
	description: 'Not on hold in Hindsight',
	severity: 'fail',
	async evaluate(ctx) {
		if (!ctx.hindsight) {
			return {
				pass: true,
				summary: 'Skipped: no Hindsight data available',
				details: { skipped: true }
			};
		}

		if (ctx.hindsight.held) {
			return {
				pass: false,
				summary: 'User is on hold for review in Hindsight',
				details: { userId: ctx.hindsight.userId, held: true }
			};
		}

		return {
			pass: true,
			summary: 'User is not on hold in Hindsight',
			details: { userId: ctx.hindsight.userId, held: false }
		};
	}
};
