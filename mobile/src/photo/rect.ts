export type Rect = { x: number; y: number; width: number; height: number }

export type FindCell = (name: string) => Promise<Rect | undefined>
