export const DAY_MS = 86_400_000;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

/** Earliest and latest instants the app will scrub to. The truncated VSOP87 model in
 *  astronomy-engine stays accurate to well under a degree across this window. */
export const MIN_TIME = Date.UTC(1000, 0, 1);
export const MAX_TIME = Date.UTC(3000, 0, 1);

export function clampTime(ms: number): number {
	return Math.min(MAX_TIME, Math.max(MIN_TIME, ms));
}

/** The same window in the "YYYY-MM-DDTHH:MM" form a datetime-local input uses for min and max. */
export const MIN_INPUT_VALUE = '1000-01-01T00:00';
export const MAX_INPUT_VALUE = '2999-12-31T23:59';

/** Format an instant for a datetime-local input, in the viewer's own time zone.
 *  The input wants exactly "YYYY-MM-DDTHH:MM", so every part is zero-padded. */
export function toInputValue(ms: number): string {
	const date = new Date(ms);
	const pad = (value: number, width = 2) => String(value).padStart(width, '0');
	const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
	return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Read a datetime-local input's value back into an instant, or null if it isn't a full
 *  date and time. A date-time string with no time zone is read as the viewer's local time. */
export function fromInputValue(value: string): number | null {
	if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
	const ms = new Date(value).getTime();
	return Number.isNaN(ms) ? null : ms;
}

/** Julian centuries since J2000.0 (UT, close enough for ayanamsa and mean node). */
export function centuriesSinceJ2000(ms: number): number {
	return (ms - J2000_MS) / DAY_MS / 36_525;
}

/** Normalize degrees to [0, 360). The extra +360 handles negative inputs, because
 *  JavaScript's % keeps the sign of the left side (-30 % 360 is -30, not 330). */
export function norm360(degrees: number): number {
	return ((degrees % 360) + 360) % 360;
}

/** Normalize a degree difference to (-180, 180]. Used to keep drags and speeds continuous:
 *  going from 359° to 1° is a step of +2°, not -358°. */
export function wrap180(degrees: number): number {
	const normalized = norm360(degrees);
	return normalized > 180 ? normalized - 360 : normalized;
}
