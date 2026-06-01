import type { Unit, UnitStatus } from "@/features/properties/types"

export type UnitWithProperty = Unit & { property_name?: string | null }

export type { Unit, UnitStatus }
