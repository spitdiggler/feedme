
export type DietStyle = 'keto' | 'high-protein' | 'balanced' | 'vegetarian' | 'other';
export type Goal = 'lose weight' | 'maintain' | 'gain';
export type Gender = 'male' | 'female' | 'other' | 'prefer not to say';

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  gender: Gender;
  age?: string;
  height?: string;
  weight?: string;
  goal: Goal;
  dietStyle: DietStyle;
  allergies: string[];
  dietaryRestrictions: string[];
  foodsToAvoid: string;
  preferredProteins: string[];
  mealFrequency: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
    snacks: boolean;
  };
  macroPreference: 'good-enough' | 'precise';
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  profile?: UserProfile;
  createdAt: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  dietStyles: DietStyle[];
  allergens: string[];
  restrictions: string[]; // e.g., halal, kosher
  proteins: string[];
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  prepTime: number; // in minutes
}

export interface MealPlanDay {
  day: number;
  breakfast?: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  snacks?: Recipe;
}

export interface GuestRecord {
  timestamp: string;
  orderId: string;
  experienceType: string;
  phone: string;
  emergencyContact: string;
  rvSpot: string;
  totalPaid: number;
  guestName: string;
  guestEmail: string;
  foodChoice: string;
  dietaryRestrictions: string;
  songRequest?: string;
  photoLink?: string;
}
