import { messages } from "@/i18n"

export class VisibleError extends Error {}

export const getErrorText = (error: unknown) => (error instanceof VisibleError && error.message) || messages.actionError
