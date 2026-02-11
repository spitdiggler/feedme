
import React, { useState, useEffect, useMemo } from 'react';
import { User, MealPlanDay, Recipe } from '../types';
import { StorageService } from '../services/storage';
import { generatePlan } from '../services/planGenerator';
import { Calendar, ChevronRight, ChevronLeft, RefreshCw, ChefHat, Info, X, Clock, Flame, ListChecks, ArrowRight, ShoppingCart, CheckSquare, Square, ArrowLeft } from 'lucide-react';

interface Props {
  user: User;
}

const MealPlanDisplay: React.FC<Props> = ({ user }) => {
  const [plan, setPlan] = useState<MealPlanDay[] | null>(null);
  const [activeDay, setActiveDay] = useState(1);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user.profile) {
      const existing = StorageService.getMealPlan(user.id);
      if (existing) {
        setPlan(existing);
      } else {
        const newPlan = generatePlan(user.profile);
        setPlan(newPlan);
        StorageService.saveMealPlan(user.id, newPlan);
      }
    }
  }, [user]);

  const refreshPlan = () => {
    if (user.profile) {
      if (confirm('Regenerating will replace your current 7-day plan. Continue?')) {
        const newPlan = generatePlan(user.profile);
        setPlan(newPlan);
        StorageService.saveMealPlan(user.id, newPlan);
        setCheckedItems(new Set()); // Reset shopping list when plan changes
      }
    }
  };

  const shoppingList = useMemo(() => {
    if (!plan) return [];
    const ingredientsSet = new Map<string, number>();
    
    plan.forEach(day => {
      const meals = [day.breakfast, day.lunch, day.dinner, day.snacks].filter(Boolean) as Recipe[];
      meals.forEach(meal => {
        meal.ingredients.forEach(ing => {
          const normalized = ing.trim();
          ingredientsSet.set(normalized, (ingredientsSet.get(normalized) || 0) + 1);
        });
      });
    });

    return Array.from(ingredientsSet.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [plan]);

  const toggleItem = (name: string) => {
    const next = new Set(checkedItems);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setCheckedItems(next);
  };

  const nextDay = () => setActiveDay(prev => Math.min(prev + 1, 7));
  const prevDay = () => setActiveDay(prev => Math.max(prev - 1, 1));

  if (!plan) return <div className="p-20 text-center text-slate-400">Loading your personalized meal plan...</div>;

  const currentDay = plan.find(d => d.day === activeDay)!;

  const dailyTotalCalories = (
    (currentDay.breakfast?.calories || 0) +
    (currentDay.lunch?.calories || 0) +
    (currentDay.dinner?.calories || 0) +
    (currentDay.snacks?.calories || 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Weekly Fuel Plan</h1>
          <p className="text-slate-500 mt-1">Personalized for <span className="text-indigo-600 font-semibold">{user.profile?.dietStyle}</span> diet with goal to <span className="text-indigo-600 font-semibold">{user.profile?.goal}</span>.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowShoppingList(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition font-medium shadow-lg shadow-indigo-100"
          >
            <ShoppingCart className="w-4 h-4" /> Shopping List
          </button>
          <button 
            onClick={refreshPlan}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-slate-100 transition font-medium"
          >
            <RefreshCw className="w-4 h-4" /> Regenerate
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <button 
          onClick={prevDay}
          disabled={activeDay === 1}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold transition ${activeDay === 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-50 text-indigo-600'}`}
        >
          <ArrowLeft className="w-5 h-5" /> <span className="hidden sm:inline">Previous Day</span>
        </button>

        <div className="flex-1 grid grid-cols-7 gap-2 bg-slate-200 p-1.5 rounded-2xl border border-slate-300">
          {[1, 2, 3, 4, 5, 6, 7].map(d => (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              className={`py-3 rounded-xl font-bold text-sm transition ${
                activeDay === d ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'
              }`}
            >
              <span className="hidden xs:inline">Day</span> {d}
            </button>
          ))}
        </div>

        <button 
          onClick={nextDay}
          disabled={activeDay === 7}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold transition ${activeDay === 7 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-50 text-indigo-600'}`}
        >
          <span className="hidden sm:inline">Next Day</span> <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {currentDay.breakfast && (
            <MealCard 
              title="Breakfast" 
              recipe={currentDay.breakfast} 
              onViewDetail={() => setSelectedRecipe(currentDay.breakfast!)} 
            />
          )}
          <MealCard 
            title="Lunch" 
            recipe={currentDay.lunch} 
            onViewDetail={() => setSelectedRecipe(currentDay.lunch)} 
          />
          <MealCard 
            title="Dinner" 
            recipe={currentDay.dinner} 
            onViewDetail={() => setSelectedRecipe(currentDay.dinner)} 
          />
          {currentDay.snacks && (
            <MealCard 
              title="Snacks" 
              recipe={currentDay.snacks} 
              onViewDetail={() => setSelectedRecipe(currentDay.snacks!)} 
            />
          )}
        </div>
        
        <div className="bg-indigo-900 text-white rounded-2xl p-8 sticky top-24 h-fit">
          <div className="flex items-center gap-3 mb-6">
            <Info className="w-8 h-8 text-indigo-400" />
            <h2 className="text-2xl font-bold">Plan Insights — Day {activeDay}</h2>
          </div>
          <p className="text-indigo-100 mb-8">This plan excludes all your allergens: <span className="text-white font-medium">{user.profile?.allergies.join(', ') || 'None identified'}</span>.</p>
          
          <div className="space-y-6">
             <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                <p className="text-sm text-indigo-300 uppercase font-bold tracking-widest mb-1">Total Calories (Today)</p>
                <p className="text-3xl font-bold">{dailyTotalCalories.toLocaleString()} kcal</p>
             </div>
             <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                <p className="text-sm text-indigo-300 uppercase font-bold tracking-widest mb-1">Diet Style</p>
                <p className="text-xl font-bold capitalize">{user.profile?.dietStyle}</p>
             </div>
             <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                <p className="text-sm text-indigo-300 uppercase font-bold tracking-widest mb-1">Restrictions</p>
                <p className="text-xl font-bold capitalize">{user.profile?.dietaryRestrictions.join(', ') || 'None'}</p>
             </div>
          </div>

          <div className="mt-12 p-6 bg-indigo-800/50 rounded-2xl border border-white/5 flex items-start gap-4">
            <ChefHat className="w-6 h-6 text-indigo-300 flex-shrink-0" />
            <div>
              <p className="font-bold text-white">Pro Tip</p>
              <p className="text-sm text-indigo-200 mt-1">Consistency is key! Try to eat your meals around the same time each day to help regulate your metabolism.</p>
            </div>
          </div>
        </div>
      </div>

      {selectedRecipe && (
        <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      )}

      {showShoppingList && (
        <ShoppingListModal 
          items={shoppingList} 
          checkedItems={checkedItems} 
          onToggle={toggleItem} 
          onClose={() => setShowShoppingList(false)} 
        />
      )}
    </div>
  );
};

const MealCard = ({ title, recipe, onViewDetail }: { title: string, recipe: Recipe, onViewDetail: () => void }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:border-indigo-300 transition group">
    <div className="flex justify-between items-start mb-4">
      <div className="flex items-center gap-2">
        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">{title}</span>
        <span className="flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-600 rounded-full text-[10px] font-bold">
          <Flame className="w-3 h-3" /> {recipe.calories} kcal
        </span>
      </div>
      <span className="text-slate-400 group-hover:text-indigo-500 transition"><ChefHat className="w-5 h-5" /></span>
    </div>
    <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition">{recipe.name}</h3>
    <p className="text-slate-500 mt-2 text-sm line-clamp-2">{recipe.description}</p>
    
    <div className="mt-6">
      <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Ingredients Preview</h4>
      <div className="flex flex-wrap gap-2">
        {recipe.ingredients.slice(0, 4).map((ing: string, i: number) => (
          <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[11px] font-medium">
            {ing}
          </span>
        ))}
        {recipe.ingredients.length > 4 && (
          <span className="px-2.5 py-1 bg-slate-50 text-slate-400 rounded-md text-[11px] font-medium italic">
            +{recipe.ingredients.length - 4} more
          </span>
        )}
      </div>
    </div>
    
    <div className="mt-6 pt-6 border-t border-slate-50">
       <button 
         onClick={onViewDetail}
         className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition"
       >
         View Recipe Detail
       </button>
    </div>
  </div>
);

const RecipeModal = ({ recipe, onClose }: { recipe: Recipe, onClose: () => void }) => (
  <div className="fixed inset-0 z-[100] bg-slate-900/80 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200">
    <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in slide-in-from-bottom-4 duration-300">
      <div className="p-6 md:p-8 bg-indigo-600 text-white flex justify-between items-start sticky top-0 z-10">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
             {recipe.dietStyles.map(ds => (
               <span key={ds} className="px-2 py-0.5 bg-white/20 rounded-md text-[10px] font-bold uppercase tracking-wider">{ds}</span>
             ))}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">{recipe.name}</h2>
          <p className="text-indigo-100 mt-2 font-medium opacity-90">{recipe.description}</p>
        </div>
        <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition">
          <X className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="p-2.5 bg-white rounded-xl shadow-sm">
                <Clock className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Prep Time</p>
                <p className="text-xl font-bold text-slate-900">~{recipe.prepTime} mins</p>
              </div>
           </div>
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="p-2.5 bg-white rounded-xl shadow-sm">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calories</p>
                <p className="text-xl font-bold text-slate-900">{recipe.calories} kcal</p>
              </div>
           </div>
        </div>

        <div>
           <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-4">
             <ListChecks className="w-5 h-5 text-indigo-600" />
             Ingredients
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {recipe.ingredients.map((ing, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm font-medium text-slate-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  {ing}
                </div>
              ))}
           </div>
        </div>

        <div>
           <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-4">
             <ChefHat className="w-5 h-5 text-indigo-600" />
             Preparation Steps
           </h3>
           <div className="space-y-4">
              {recipe.instructions.map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </div>
                  <p className="pt-1 text-slate-600 leading-relaxed font-medium">{step}</p>
                </div>
              ))}
           </div>
        </div>
      </div>
      
      <div className="p-6 md:p-8 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
           <ChefHat className="w-4 h-4" />
           Cooking Session
        </div>
        <button 
          onClick={onClose}
          className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 flex items-center gap-2"
        >
          Got it! <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
);

const ShoppingListModal = ({ items, checkedItems, onToggle, onClose }: { items: {name: string, count: number}[], checkedItems: Set<string>, onToggle: (n: string) => void, onClose: () => void }) => (
  <div className="fixed inset-0 z-[100] bg-slate-900/80 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200">
    <div className="bg-white w-full max-w-xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in slide-in-from-bottom-4 duration-300">
      <div className="p-6 md:p-8 bg-indigo-900 text-white flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Weekly Shopping List</h2>
            <p className="text-xs text-indigo-300 font-medium">{items.length} unique items for the week</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2">
        {items.length === 0 ? (
          <div className="text-center py-20 text-slate-400 italic">No items found in your current plan.</div>
        ) : (
          items.map(({ name, count }) => {
            const isChecked = checkedItems.has(name);
            return (
              <button
                key={name}
                onClick={() => onToggle(name)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition text-left ${
                  isChecked ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                }`}
              >
                <div className={`transition-colors ${isChecked ? 'text-emerald-500' : 'text-slate-300'}`}>
                  {isChecked ? <CheckSquare className="w-6 h-6" /> : <Square className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <p className={`font-semibold text-sm md:text-base ${isChecked ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {name}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Used in {count} {count === 1 ? 'meal' : 'meals'}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
      
      <div className="p-6 border-t border-slate-100 bg-slate-50">
        <button 
          onClick={onClose}
          className="w-full py-3.5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition"
        >
          Finished Shopping
        </button>
      </div>
    </div>
  </div>
);

export default MealPlanDisplay;
