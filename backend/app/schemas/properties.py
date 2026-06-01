from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class PropertyBase(BaseModel):
    name: str
    type: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    zip_code: str | None = None
    owner_name: str | None = None
    manager_name: str | None = None
    total_floors: int | None = None
    notes: str | None = None


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    zip_code: str | None = None
    owner_name: str | None = None
    manager_name: str | None = None
    total_floors: int | None = None
    notes: str | None = None


class Property(PropertyBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class UnitBase(BaseModel):
    unit_number: str
    floor: int | None = None
    bedrooms: int | None = None
    bathrooms: float | None = None
    square_feet: int | None = None
    rent_amount: float | None = None
    status: str = "vacant"
    tenant_name: str | None = None
    lease_start_date: date | None = None
    lease_end_date: date | None = None


class UnitCreate(UnitBase):
    pass


class UnitUpdate(BaseModel):
    unit_number: str | None = None
    floor: int | None = None
    bedrooms: int | None = None
    bathrooms: float | None = None
    square_feet: int | None = None
    rent_amount: float | None = None
    status: str | None = None
    tenant_name: str | None = None
    lease_start_date: date | None = None
    lease_end_date: date | None = None


class Unit(UnitBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    property_id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None


class PropertyDetail(Property):
    units: list[Unit] = []


class PropertySummary(BaseModel):
    total_properties: int
    total_units: int
    occupied_units: int
    vacant_units: int
    maintenance_units: int
    occupancy_rate: float
    monthly_rent_potential: float
