/**
 * Starlight's Pagefind engine. It only exists in the build output, where the
 * search shim (`client/pagefindShim.ts`) imports it from the sibling folder.
 */
import type {PagefindMatchData} from '../client/isUsefulPagefindMatch.ts';

type PagefindMatch = {data: () => Promise<PagefindMatchData>};

export function options(opts: Record<string, unknown>): Promise<void>;
export function init(): Promise<void>;
export function destroy(): Promise<void>;
export function mergeIndex(url: string, opts?: Record<string, unknown>): Promise<void>;
export function filters(): Promise<Record<string, Record<string, number>>>;
export function preload(term: string | null, opts?: object): Promise<void>;
export function createInstance(opts?: Record<string, unknown>): unknown;
export function debouncedSearch(term: string, opts?: object, debounceMs?: number): Promise<unknown>;
export function search(term: string, opts?: object): Promise<{results: PagefindMatch[]}>;
