import { apiGet } from "@/api/http-client"
import type { Property, Unit } from "@/features/properties/types"
import type { UnitWithProperty } from "./types"

export async function listAllUnits(): Promise<UnitWithProperty[]> {
  const properties = await apiGet<Property[]>("/api/properties")
  const nested = await Promise.all(
    properties.map(async (property) => {
      const units = await apiGet<Unit[]>(`/api/properties/${property.id}/units`)
      return units.map((unit) => ({ ...unit, property_name: property.name }))
    }),
  )
  return nested.flat()
}
