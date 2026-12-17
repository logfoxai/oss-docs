/** Copy-to-clipboard helpers shared by code blocks and custom copy buttons. */

export const COPY_FEEDBACK_MS = 1500;

export function copyButtonContent(
    isCopied: boolean,
    idleLabel = 'Copy',
): {label: string; state: 'idle' | 'copied'} {

    return isCopied
        ? {label: 'Copied!', state: 'copied'}
        : {label: idleLabel, state: 'idle'};

}

export type TryCopyTextDeps = {
    writeText?: (text: string) => Promise<void>
};

/**
 * Copy text to the clipboard: succeed → true; failure → false.
 * Inject `writeText` in tests; browser path uses `navigator.clipboard.writeText`.
 */
export async function tryCopyText(text: string, deps: TryCopyTextDeps = {}): Promise<boolean> {

    if (!text) {

        return false;

    }

    const writeText = deps.writeText
        ?? (typeof navigator !== 'undefined' && navigator.clipboard?.writeText
            ? (value: string): Promise<void> => navigator.clipboard.writeText(value)
            : undefined);

    if (!writeText) {

        return false;

    }

    try {

        await writeText(text);
        return true;

    } catch {

        return false;

    }

}
