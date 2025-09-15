import React, { useState, useEffect } from "react";
import {
  Search,
  Clock,
  ChefHat,
  Star,
  X,
  Utensils,
  Timer,
  Heart,
} from "lucide-react";

const RecipeFinder = () => {
  const [ingredients, setIngredients] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [recipeDetails, setRecipeDetails] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [cookingTime, setCookingTime] = useState("any");
  const [moodFilter, setMoodFilter] = useState("any");

  // Load favorites from memory on component mount
  useEffect(() => {
    const savedFavorites = JSON.parse(
      localStorage.getItem("recipeFavorites") || "[]"
    );
    setFavorites(savedFavorites);
  }, []);

  // Save favorites to memory whenever favorites change
  useEffect(() => {
    localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
  }, [favorites]);

  const searchRecipes = async () => {
    if (!ingredients.trim()) {
      setError("Please enter at least one ingredient");
      return;
    }

    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      const ingredientList = ingredients
        .split(",")
        .map((ing) => ing.trim().toLowerCase());
      const allRecipes = [];

      // Search for recipes with each ingredient
      for (const ingredient of ingredientList) {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
        );
        const data = await response.json();

        if (data.meals) {
          allRecipes.push(...data.meals);
        }
      }

      if (allRecipes.length === 0) {
        setError(
          "No recipes found with those ingredients. Try different ingredients!"
        );
        setLoading(false);
        return;
      }

      // Remove duplicates and filter by preferences
      const uniqueRecipes = allRecipes.filter(
        (recipe, index, self) =>
          index === self.findIndex((r) => r.idMeal === recipe.idMeal)
      );

      let filteredRecipes = uniqueRecipes;

      // Apply mood-based filtering (simplified categorization)
      if (moodFilter !== "any") {
        filteredRecipes = filteredRecipes.filter((recipe) => {
          const mealName = recipe.strMeal.toLowerCase();
          switch (moodFilter) {
            case "comfort":
              return (
                mealName.includes("chicken") ||
                mealName.includes("pasta") ||
                mealName.includes("soup") ||
                mealName.includes("stew")
              );
            case "healthy":
              return (
                mealName.includes("salad") ||
                mealName.includes("grilled") ||
                mealName.includes("vegetable") ||
                mealName.includes("fish")
              );
            case "quick":
              return (
                mealName.includes("sandwich") ||
                mealName.includes("salad") ||
                mealName.includes("wrap") ||
                mealName.includes("eggs")
              );
            case "exotic":
              return (
                mealName.includes("curry") ||
                mealName.includes("thai") ||
                mealName.includes("indian") ||
                mealName.includes("moroccan")
              );
            default:
              return true;
          }
        });
      }

      setRecipes(filteredRecipes.slice(0, 12)); // Limit to 12 results

      if (filteredRecipes.length === 0) {
        setError(
          "No recipes found matching your preferences. Try adjusting your filters!"
        );
      }
    } catch (err) {
      setError(
        "Failed to fetch recipes. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getRecipeDetails = async (recipeId) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recipeId}`
      );
      const data = await response.json();

      if (data.meals && data.meals[0]) {
        setRecipeDetails(data.meals[0]);
      }
    } catch (err) {
      setError("Failed to fetch recipe details");
    } finally {
      setLoading(false);
    }
  };

  const openRecipeModal = (recipe) => {
    setSelectedRecipe(recipe);
    getRecipeDetails(recipe.idMeal);
  };

  const closeRecipeModal = () => {
    setSelectedRecipe(null);
    setRecipeDetails(null);
  };

  const toggleFavorite = (recipe) => {
    const isFavorite = favorites.some((fav) => fav.idMeal === recipe.idMeal);
    if (isFavorite) {
      setFavorites(favorites.filter((fav) => fav.idMeal !== recipe.idMeal));
    } else {
      setFavorites([...favorites, recipe]);
    }
  };

  const isFavorite = (recipe) => {
    return favorites.some((fav) => fav.idMeal === recipe.idMeal);
  };

  const getIngredients = (meal) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push(`${measure?.trim() || ""} ${ingredient}`.trim());
      }
    }
    return ingredients;
  };

  const estimateCookingTime = (instructions) => {
    if (!instructions) return "Unknown";
    const words = instructions.split(" ").length;
    if (words < 150) return "15-20 mins";
    if (words < 300) return "30-45 mins";
    return "45+ mins";
  };

  const quickIngredientSuggestions = [
    "chicken",
    "beef",
    "pasta",
    "rice",
    "tomato",
    "onion",
    "garlic",
    "cheese",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-4">
            <ChefHat className="w-8 h-8 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-800">
              Taylor's Kitchen Assistant
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Find perfect recipes based on what you have and how you feel
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Ingredients Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What ingredients do you have?
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  placeholder="e.g., chicken, rice, tomato"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  onKeyPress={(e) => e.key === "Enter" && searchRecipes()}
                />
                <Search className="absolute right-3 top-3.5 w-5 h-5 text-gray-400" />
              </div>

              {/* Quick ingredient suggestions */}
              <div className="mt-3">
                <p className="text-sm text-gray-500 mb-2">Quick suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {quickIngredientSuggestions.map((ingredient) => (
                    <button
                      key={ingredient}
                      onClick={() =>
                        setIngredients((prev) =>
                          prev ? `${prev}, ${ingredient}` : ingredient
                        )
                      }
                      className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm hover:bg-orange-200 transition-colors"
                    >
                      {ingredient}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What's your mood?
                </label>
                <select
                  value={moodFilter}
                  onChange={(e) => setMoodFilter(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="any">Any mood</option>
                  <option value="comfort">Comfort food</option>
                  <option value="healthy">Healthy & fresh</option>
                  <option value="quick">Quick & easy</option>
                  <option value="exotic">Something exotic</option>
                </select>
              </div>

              <button
                onClick={searchRecipes}
                disabled={loading}
                className="w-full bg-orange-500 text-white py-3 px-6 rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Find Recipes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-6 h-6 text-red-500" />
              <h2 className="text-xl font-semibold text-gray-800">
                Your Favorite Recipes
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {favorites.slice(0, 4).map((recipe) => (
                <div
                  key={recipe.idMeal}
                  className="relative group cursor-pointer"
                  onClick={() => openRecipeModal(recipe)}
                >
                  <img
                    src={recipe.strMealThumb}
                    alt={recipe.strMeal}
                    className="w-full h-32 object-cover rounded-lg group-hover:scale-105 transition-transform"
                  />
                  <p className="text-sm font-medium text-gray-800 mt-2 line-clamp-2">
                    {recipe.strMeal}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Results */}
        {recipes.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Found {recipes.length} recipes for you!
              </h2>
              <Utensils className="w-6 h-6 text-orange-500" />
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {recipes.map((recipe) => (
                <div
                  key={recipe.idMeal}
                  className="bg-gray-50 rounded-lg overflow-hidden hover:shadow-md transition-shadow group"
                >
                  <div className="relative">
                    <img
                      src={recipe.strMealThumb}
                      alt={recipe.strMeal}
                      className="w-full h-48 object-cover cursor-pointer group-hover:scale-105 transition-transform"
                      onClick={() => openRecipeModal(recipe)}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(recipe);
                      }}
                      className={`absolute top-2 right-2 p-2 rounded-full ${
                        isFavorite(recipe)
                          ? "bg-red-500 text-white"
                          : "bg-white text-gray-400 hover:text-red-500"
                      } transition-colors`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFavorite(recipe) ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3
                      className="font-semibold text-gray-800 mb-2 cursor-pointer hover:text-orange-600 transition-colors"
                      onClick={() => openRecipeModal(recipe)}
                    >
                      {recipe.strMeal}
                    </h3>
                    <button
                      onClick={() => openRecipeModal(recipe)}
                      className="text-orange-500 text-sm font-medium hover:text-orange-600 transition-colors"
                    >
                      View Recipe →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recipe Detail Modal */}
        {selectedRecipe && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-screen overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedRecipe.strMeal}
                </h2>
                <button
                  onClick={closeRecipeModal}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              {recipeDetails ? (
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <img
                        src={recipeDetails.strMealThumb}
                        alt={recipeDetails.strMeal}
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Timer className="w-4 h-4" />
                            <span>
                              {estimateCookingTime(
                                recipeDetails.strInstructions
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <ChefHat className="w-4 h-4" />
                            <span>{recipeDetails.strCategory}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleFavorite(selectedRecipe)}
                          className={`p-2 rounded-full ${
                            isFavorite(selectedRecipe)
                              ? "bg-red-500 text-white"
                              : "bg-gray-100 text-gray-400 hover:text-red-500"
                          } transition-colors`}
                        >
                          <Heart
                            className={`w-5 h-5 ${
                              isFavorite(selectedRecipe) ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Ingredients
                      </h3>
                      <ul className="space-y-2">
                        {getIngredients(recipeDetails).map(
                          (ingredient, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                              <span className="text-gray-700">
                                {ingredient}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Instructions
                    </h3>
                    <div className="prose prose-orange max-w-none">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {recipeDetails.strInstructions}
                      </p>
                    </div>
                  </div>

                  {recipeDetails.strYoutube && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Video Tutorial
                      </h3>
                      <a
                        href={recipeDetails.strYoutube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 transition-colors"
                      >
                        Watch on YouTube →
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeFinder;
