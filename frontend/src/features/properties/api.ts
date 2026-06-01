import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import type { Property, PropertyDetail, PropertyInput, PropertySummary, Unit, UnitInput } from "./types"

export function listProperties(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ""
  return apiGet<Property[]>(`/api/properties${query}`)
}

export function createProperty(payload: PropertyInput) {
  return apiPost<Property>("/api/properties", payload)
}

export function getProperty(propertyId: string) {
  return apiGet<PropertyDetail>(`/api/properties/${propertyId}`)
}

export function updateProperty(propertyId: string, payload: Partial<PropertyInput>) {
  return apiPut<Property>(`/api/properties/${propertyId}`, payload)
}

export function deleteProperty(propertyId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/properties/${propertyId}`)
}

export function createUnit(propertyId: string, payload: UnitInput) {
  return apiPost<Unit>(`/api/properties/${propertyId}/units`, payload)
}

export function updateUnit(unitId: string, payload: Partial<UnitInput>) {
  return apiPut<Unit>(`/api/units/${unitId}`, payload)
}

export function deleteUnit(unitId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/units/${unitId}`)
}

export function getPropertySummary() {
  return apiGet<PropertySummary>("/api/dashboard/property-summary")
}
