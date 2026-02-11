
import { Recipe, UserProfile, MealPlanDay } from '../types';
import { RECIPE_LIBRARY } from '../constants';

export const generatePlan = (profile: UserProfile): MealPlanDay[] => {
  const filteredRecipes = RECIPE_LIBRARY.filter(recipe => {
    // 1. Diet Style Match
    const dietMatch = recipe.dietStyles.includes(profile.dietStyle) || profile.dietStyle === 'other';
    
    // 2. Allergen check
    const allergenConflict = recipe.allergens.some(a => profile.allergies.includes(a));
    
    // 3. Restriction check
    const restrictionConflict = recipe.restrictions.some(r => profile.dietaryRestrictions.includes(r));
    
    // 4. Protein preference
    const proteinMatch = recipe.proteins.length === 0 || recipe.proteins.some(p => profile.preferredProteins.includes(p));

    return dietMatch && !allergenConflict && !restrictionConflict && proteinMatch;
  });

  const getRecipesByType = (type: 'breakfast' | 'lunch' | 'dinner' | 'snack') => 
    filteredRecipes.filter(r => r.mealType === type);

  const breakfasts = getRecipesByType('breakfast');
  const lunches = getRecipesByType('lunch');
  const dinners = getRecipesByType('dinner');
  const snacks = getRecipesByType('snack');

  const plan: MealPlanDay[] = [];

  for (let day = 1; day <= 7; day++) {
    plan.push({
      day,
      breakfast: profile.mealFrequency.breakfast ? getRandom(breakfasts) : undefined,
      lunch: getRandom(lunches) || getRandom(RECIPE_LIBRARY.filter(r => r.mealType === 'lunch')), // Fallback
      dinner: getRandom(dinners) || getRandom(RECIPE_LIBRARY.filter(r => r.mealType === 'dinner')), // Fallback
      snacks: profile.mealFrequency.snacks ? getRandom(snacks) : undefined,
    });
  }

  return plan;
};

const getRandom = <T,>(arr: T[]): T | undefined => {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
};
