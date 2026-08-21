export type UserRole = 'donor' | 'ngo' | 'volunteer' | 'beneficiary' | 'admin';

export type FoodCategory =
  | 'Cooked Meals'
  | 'Bakery & Bread'
  | 'Fresh Produce'
  | 'Dairy & Eggs'
  | 'Packaged & Canned'
  | 'Buffet & Catering'
  | 'Beverages & Juices';

export type DonationStatus = 'Available' | 'Reserved' | 'Collected' | 'Delivered' | 'Cancelled';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export type VerificationStatus = 'Verified' | 'Pending' | 'Rejected';

export type VolunteerAvailability = 'Available' | 'Busy' | 'Offline';

export type VehicleType = 'Motorcycle' | 'Bicycle' | 'Car / Van' | 'Walking';

export type BeneficiaryType =
  | 'Orphanage'
  | 'Old-Age Home'
  | 'Homeless Shelter'
  | 'Community Kitchen'
  | 'Relief Center';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  organizationName?: string;
  address: string;
  zone: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface FoodDonation {
  id: string;
  userId: string;
  donorName: string;
  donorType: 'Restaurant' | 'Hotel' | 'Cafeteria' | 'Event Organizer' | 'Supermarket' | 'Individual';
  foodName: string;
  category: FoodCategory;
  quantity: number;
  quantityUnit: 'servings' | 'kg' | 'boxes' | 'meals';
  expiryTime: string; // ISO string
  preparedTime?: string;
  storageCondition: 'Room Temperature' | 'Insulated / Hot' | 'Refrigerated' | 'Frozen';
  pickupLocation: string;
  pickupZone: string;
  coordinates: { lat: number; lng: number };
  donorPhone: string;
  image: string;
  description?: string;
  dietaryInfo?: string;
  status: DonationStatus;
  priorityLevel: PriorityLevel;
  urgencyScore: number; // 0 - 100
  aiAnalysis?: {
    safeConsumptionWindowHours: number;
    recommendedAction: string;
    temperatureAdvice: string;
    targetBeneficiaryType: string;
    analyzedAt: string;
  };
  aiRecommendation?: {
    recommendedNgoId: string;
    recommendedNgoName: string;
    matchScore: number;
    matchReason: string;
    estimatedPickupMinutes: number;
  };
  assignedNgoId?: string;
  assignedNgoName?: string;
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedBeneficiaryId?: string;
  assignedBeneficiaryName?: string;
  verificationOtp?: string;
  pickupTimestamp?: string;
  deliveryTimestamp?: string;
  feedbackNote?: string;
  rating?: number;
  createdAt: string;
}

export interface NGOProfile {
  id: string;
  userId: string;
  organizationName: string;
  registrationNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  zone: string;
  coordinates: { lat: number; lng: number };
  capacityMeals: number;
  acceptedFoodTypes: FoodCategory[];
  hasColdStorage: boolean;
  verificationStatus: VerificationStatus;
  licenseDocument?: string;
  activeVolunteersCount: number;
  rating: number;
  totalDonationsClaimed: number;
  logo?: string;
  createdAt: string;
}

export interface VolunteerProfile {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  currentLocation: string;
  zone: string;
  coordinates: { lat: number; lng: number };
  availabilityStatus: VolunteerAvailability;
  vehicleType: VehicleType;
  rating: number;
  deliveriesCompleted: number;
  activeTaskId?: string;
  badges: string[];
  createdAt: string;
}

export interface BeneficiaryCenter {
  id: string;
  userId: string;
  centerName: string;
  centerType: BeneficiaryType;
  address: string;
  zone: string;
  coordinates: { lat: number; lng: number };
  contactPerson: string;
  phone: string;
  capacityPeople: number;
  dailyDemandMeals: number;
  dietaryRequirementsNote: string;
  totalMealsReceived: number;
  rating: number;
  createdAt: string;
}

export interface FoodRequirementRequest {
  id: string;
  centerId: string;
  centerName: string;
  centerType: BeneficiaryType;
  zone: string;
  mealsNeeded: number;
  mealTime: 'Breakfast' | 'Lunch' | 'Dinner' | 'Immediate';
  urgency: 'Normal' | 'High' | 'Critical';
  dietaryNote: string;
  status: 'Open' | 'Claimed' | 'Fulfilled';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  targetRole?: UserRole | 'all';
  title: string;
  message: string;
  type: 'Info' | 'Alert' | 'Reminder' | 'Update' | 'Urgent';
  read: boolean;
  relatedDonationId?: string;
  actionUrl?: string;
  createdAt: string;
}

export interface DemandPredictionZone {
  zone: string;
  day: string;
  predictedSurplusMeals: number;
  predictedDemandMeals: number;
  riskStatus: 'Surplus Warning' | 'Balanced' | 'High Deficit';
  peakHours: string;
  suggestedVolunteerCount: number;
}
