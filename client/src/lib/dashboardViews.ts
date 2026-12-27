export type DashboardView = "uploads" | "albuns"
export type UploadsViewMode = "table" | "grid"

export const parseDashboardView = (value?: string): DashboardView =>
    value === "albuns" ? "albuns" : "uploads"

export const parseUploadsViewMode = (value?: string): UploadsViewMode =>
    value === "table" ? "table" : "grid"
