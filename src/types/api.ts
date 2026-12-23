export interface CreateGarden {
  /**
   * Garden name
   * @minLength 1
   */
  gardenName: string;
  /**
   * @minimum -90
   * @maximum 90
   * @nullable
   */
  latitude?: number | null;
  /** @nullable */
  locationDescription?: string | null;
  /**
   * @minimum -180
   * @maximum 180
   * @nullable
   */
  longitude?: number | null;
  /**
   * Total surface area in square meters
   * @minimum 0
   */
  totalSurfaceArea: number;
}

export type CreatePlantPlantType = "vegetable" | "fruit" | "flower";
export interface CreatePlant {
  /** @minimum 1 */
  gardenId: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  idealHumidityLevel: number;
  /** @minLength 1 */
  plantName: string;
  plantType: CreatePlantPlantType;
  plantationDate: string;
  /** @minLength 1 */
  species: string;
  /**
   * Surface area in square meters
   * @minimum 0
   */
  surfaceAreaRequired: number;
}

export interface ErrorBody {
  /**
   * Human readable error details
   * @nullable
   */
  details: string[] | null;
  /** Short error category */
  error: string;
}

export interface Garden {
  createdAt: string;
  gardenId: number;
  gardenName: string;
  /** @nullable */
  latitude: number | null;
  /** @nullable */
  locationDescription: string | null;
  /** @nullable */
  longitude: number | null;
  totalSurfaceArea: number;
  updatedAt: string;
}

export interface LoginRequest {
  /** @minLength 1 */
  emailAddress: string;
  /** @minLength 1 */
  password: string;
}

export type PlantPlantType = "vegetable" | "fruit" | "flower";
export interface Plant {
  createdAt: string;
  gardenId: number;
  idealHumidityLevel: number;
  plantId: number;
  plantName: string;
  plantType: PlantPlantType;
  plantationDate: string;
  species: string;
  surfaceAreaRequired: number;
  updatedAt: string;
}

export interface RegisterRequest {
  /**
   * @minimum 1
   * @nullable
   */
  age?: number | null;
  /** @minLength 1 */
  emailAddress: string;
  /** @nullable */
  firstName?: string | null;
  /** @nullable */
  lastName?: string | null;
  /**
   * At least 8 characters
   * @minLength 8
   * @maxLength 72
   */
  password: string;
}

export interface TokenResponse {
  /** JWT to send as 'Authorization: Bearer <token>' */
  accessToken: string;
  /** Token lifetime in seconds */
  expiresIn: number;
  tokenType: string;
}

export interface UpdateGarden {
  /**
   * Garden name
   * @minLength 1
   */
  gardenName: string;
  /**
   * @minimum -90
   * @maximum 90
   * @nullable
   */
  latitude?: number | null;
  /** @nullable */
  locationDescription?: string | null;
  /**
   * @minimum -180
   * @maximum 180
   * @nullable
   */
  longitude?: number | null;
  /**
   * Total surface area in square meters
   * @minimum 0
   */
  totalSurfaceArea: number;
}

export type UpdatePlantPlantType = "vegetable" | "fruit" | "flower";
export interface UpdatePlant {
  /** @minimum 1 */
  gardenId?: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  idealHumidityLevel: number;
  /** @minLength 1 */
  plantName: string;
  plantType: UpdatePlantPlantType;
  plantationDate: string;
  /** @minLength 1 */
  species: string;
  /**
   * Surface area in square meters
   * @minimum 0
   */
  surfaceAreaRequired: number;
}

export interface UpdateUser {
  /**
   * @minimum 1
   * @nullable
   */
  age?: number | null;
  /** @minLength 1 */
  emailAddress: string;
  /** @nullable */
  firstName?: string | null;
  /** @nullable */
  lastName?: string | null;
}

export interface User {
  /** @nullable */
  age: number | null;
  createdAt: string;
  emailAddress: string;
  /** @nullable */
  firstName: string | null;
  /** @nullable */
  lastName: string | null;
  updatedAt: string;
  userId: number;
}
