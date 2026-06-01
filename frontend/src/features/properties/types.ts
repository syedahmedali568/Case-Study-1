export type UnitStatus = "vacant" | "occupied" | "maintenance"

export type Property = {
  id: string
  name: string
  type?: string | null
  address?: string | null
  city?: string | null
  state?: string | null
  zip_code?: string | null
  owner_name?: string | null
  manager_name?: string | null
  total_floors?: number | null
  notes?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type PropertyDetail = Property & {
  units: Unit[]
}

export type PropertyInput = {
  name: string
  type?: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  owner_name?: string
  manager_name?: string
  total_floors?: number | null
  notes?: string
}

export type Unit = {
  id: string
  property_id: string
  unit_number: string
  floor?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  square_feet?: number | null
  rent_amount?: number | null
  status: UnitStatus
  tenant_name?: string | null
  lease_start_date?: string | null
  lease_end_date?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type UnitInput = {
  unit_number: string
  floor?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  square_feet?: number | null
  rent_amount?: number | null
  status: UnitStatus
  tenant_name?: string
  lease_start_date?: string
  lease_end_date?: string
}

export type PropertySummary = {
  total_properties: number
  total_units: number
  occupied_units: number
  vacant_units: number
  maintenance_units: number
  occupancy_rate: number
  monthly_rent_potential: number
}
