type RejectionTracker = {
    allRejections: boolean
    onUnhandled: (id: number, error: unknown) => void
}

declare const HermesInternal: { enablePromiseRejectionTracker: (tracker: RejectionTracker) => void }

export const reportRejections = () =>
    HermesInternal.enablePromiseRejectionTracker({
        allRejections: true,
        onUnhandled: (_id, error) => reportError(error),
    })
