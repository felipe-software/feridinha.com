export const TOO_LARGE_CODE = "max_file_size_reached"

export class ImportError extends Error {}
export class PermanentError extends ImportError {}
export class LoginNeededError extends Error {
    constructor(readonly link?: string) {
        super()
    }
}
