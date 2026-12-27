import { create } from "zustand"

interface HighlightOfferState {
    openFile: string | null
    dismissedAt: number
    offer: (file: string) => void
    show: (file: string) => void
    close: (file: string) => void
    dismiss: () => void
}

const useHighlightOffer = create<HighlightOfferState>((set) => ({
    openFile: null,
    dismissedAt: 0,
    offer: (file) => set(({ dismissedAt, openFile }) => ({ openFile: dismissedAt ? openFile : file })),
    show: (file) => set({ openFile: file }),
    close: (file) => set(({ openFile }) => ({ openFile: openFile === file ? null : openFile })),
    dismiss: () => set({ openFile: null, dismissedAt: Date.now() }),
}))

export default useHighlightOffer
