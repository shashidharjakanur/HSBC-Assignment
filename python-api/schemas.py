from pydantic import BaseModel
from pydantic import Field


class HouseFeatures(BaseModel):
    square_footage: float = Field(gt=0)
    bedrooms: int = Field(ge=0)
    bathrooms: float = Field(gt=0)
    year_built: int = Field(ge=1800)
    lot_size: float = Field(gt=0)
    distance_to_city_center: float = Field(ge=0)
    school_rating: float = Field(ge=0, le=10)
