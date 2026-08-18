function escapeHtml(str) {
  if (str == null) return "";
  var div = document.createElement("div");
  div.innerText = str;
  return div.innerHTML;
}

var categoryIcons = {
  Beef: "fa-drumstick-bite",
  Chicken: "fa-drumstick-bite",
  Dessert: "fa-ice-cream",
  Lamb: "fa-drumstick-bite",
  Miscellaneous: "fa-utensils",
  Pasta: "fa-bowl-food",
  Pork: "fa-bacon",
  Seafood: "fa-fish",
  Side: "fa-carrot",
  Starter: "fa-utensils",
  Vegan: "fa-leaf",
  Vegetarian: "fa-leaf",
  Breakfast: "fa-egg",
  Goat: "fa-drumstick-bite"
};

function getCategoryIcon(name) {
  if (categoryIcons[name]) {
    return categoryIcons[name];
  }
  return "fa-utensils";
}

function buildCategoryCardHtml(cat) {
  var icon = getCategoryIcon(cat.name);
  var html = "";
  html += '<div class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group" data-category="' + escapeHtml(cat.name) + '">';
  html += '<div class="flex items-center gap-2.5">';
  html += '<div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">';
  html += '<i class="fa-solid ' + icon + '"></i>';
  html += '</div>';
  html += '<div><h3 class="text-sm font-bold text-gray-900">' + escapeHtml(cat.name) + '</h3></div>';
  html += '</div></div>';
  return html;
}

function buildAreaFilterBtnHtml(areaName) {
  var html = '<button data-area="' + escapeHtml(areaName) + '" class="area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all">';
  html += escapeHtml(areaName);
  html += '</button>';
  return html;
}

function buildMealCardHtml(meal) {
  var html = "";
  html += '<div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="' + escapeHtml(meal.id) + '">';
  html += '<div class="relative h-48 overflow-hidden">';
  html += '<img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="' + escapeHtml(meal.thumbnail) + '" alt="' + escapeHtml(meal.name) + '" loading="lazy" />';
  html += '<div class="absolute bottom-3 left-3 flex gap-2">';
  html += '<span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">' + escapeHtml(meal.category) + '</span>';
  html += '<span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">' + escapeHtml(meal.area) + '</span>';
  html += '</div></div>';
  html += '<div class="p-4">';
  html += '<h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">' + escapeHtml(meal.name) + '</h3>';
  html += '<p class="text-xs text-gray-600 mb-3 line-clamp-2">Delicious recipe to try!</p>';
  html += '<div class="flex items-center justify-between text-xs">';
  html += '<span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>' + escapeHtml(meal.category) + '</span>';
  html += '<span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>' + escapeHtml(meal.area) + '</span>';
  html += '</div></div></div>';
  return html;
}

function buildIngredientRowHtml(ing) {
  var html = "";
  html += '<div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">';
  html += '<input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />';
  html += '<span class="text-gray-700"><span class="font-medium text-gray-900">' + escapeHtml(ing.measure) + '</span> ' + escapeHtml(ing.ingredient) + '</span>';
  html += '</div>';
  return html;
}

function buildInstructionStepHtml(text, stepNumber) {
  var html = "";
  html += '<div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">';
  html += '<div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">' + stepNumber + '</div>';
  html += '<p class="text-gray-700 leading-relaxed pt-2">' + escapeHtml(text) + '</p>';
  html += '</div>';
  return html;
}

function buildHeroBadgeHtml(text, colorClass) {
  return '<span class="px-3 py-1 ' + colorClass + ' text-white text-sm font-semibold rounded-full">' + escapeHtml(text) + '</span>';
}

function getGradeColorClasses(grade) {
  var g = (grade || "").toLowerCase();
  if (g === "a") return "bg-green-500";
  if (g === "b") return "bg-lime-500";
  if (g === "c") return "bg-yellow-500";
  if (g === "d") return "bg-orange-500";
  if (g === "e") return "bg-red-500";
  return "bg-gray-400";
}

function buildProductCardHtml(product) {
  var nutrients = product.nutrients || {};
  var calories = nutrients.calories != null ? nutrients.calories : 0;
  var protein = nutrients.protein != null ? nutrients.protein : 0;
  var carbs = nutrients.carbs != null ? nutrients.carbs : 0;
  var fat = nutrients.fat != null ? nutrients.fat : 0;
  var gradeClass = getGradeColorClasses(product.nutritionGrade);
  var gradeLetter = product.nutritionGrade ? product.nutritionGrade.toUpperCase() : "?";

  var html = "";
  html += '<div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group" data-barcode="' + escapeHtml(product.barcode) + '">';
  html += '<div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">';
  html += '<i class="fa-solid fa-box-open text-gray-300 text-4xl"></i>';
  html += '<div class="absolute top-2 left-2 ' + gradeClass + ' text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ' + gradeLetter + '</div>';
  html += '</div>';
  html += '<div class="p-4">';
  html += '<h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">' + escapeHtml(product.name) + '</h3>';
  html += '<div class="flex items-center gap-3 text-xs text-gray-500 mb-3">';
  html += '<span><i class="fa-solid fa-fire mr-1"></i>' + calories + ' kcal/100g</span>';
  html += '</div>';
  html += '<div class="grid grid-cols-3 gap-1 text-center mb-3">';
  html += '<div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">' + protein + 'g</p><p class="text-[10px] text-gray-500">Protein</p></div>';
  html += '<div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">' + carbs + 'g</p><p class="text-[10px] text-gray-500">Carbs</p></div>';
  html += '<div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">' + fat + 'g</p><p class="text-[10px] text-gray-500">Fat</p></div>';
  html += '</div>';
  html += '<button class="add-product-log-btn w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all" data-barcode="' + escapeHtml(product.barcode) + '">';
  html += '<i class="fa-solid fa-plus mr-1"></i>Add to Log</button>';
  html += '</div></div>';
  return html;
}

function buildLoggedItemHtml(entry, index) {
  var iconClass = "fa-utensils";
  var bgClass = "bg-emerald-100";
  var iconColor = "text-emerald-600";
  if (entry.type === "product") {
    iconClass = "fa-barcode";
    bgClass = "bg-teal-100";
    iconColor = "text-teal-600";
  } else if (entry.type === "custom") {
    iconClass = "fa-pencil";
    bgClass = "bg-purple-100";
    iconColor = "text-purple-600";
  }
  var html = "";
  html += '<div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">';
  html += '<div class="flex items-center gap-3">';
  html += '<div class="w-10 h-10 rounded-lg ' + bgClass + ' flex items-center justify-center"><i class="fa-solid ' + iconClass + ' ' + iconColor + '"></i></div>';
  html += '<div>';
  html += '<p class="font-semibold text-gray-900 text-sm">' + escapeHtml(entry.name) + '</p>';
  html += '<p class="text-xs text-gray-500">' + entry.calories + ' kcal &middot; ' + entry.protein + 'g protein &middot; ' + entry.carbs + 'g carbs &middot; ' + entry.fat + 'g fat</p>';
  html += '</div></div>';
  html += '<button class="remove-log-item text-gray-400 hover:text-red-500" data-index="' + index + '"><i class="fa-solid fa-xmark"></i></button>';
  html += '</div>';
  return html;
}

function buildEmptyLoggedItemsHtml() {
  var html = "";
  html += '<div class="text-center py-8 text-gray-500">';
  html += '<i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>';
  html += '<p class="font-medium">No meals logged today</p>';
  html += '<p class="text-sm">Add meals from the Meals page or scan products</p>';
  html += '</div>';
  return html;
}

function buildLoadingSpinnerHtml() {
  var html = "";
  html += '<div class="col-span-full flex items-center justify-center py-12">';
  html += '<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>';
  html += '</div>';
  return html;
}

function buildEmptyStateHtml(message) {
  var html = "";
  html += '<div class="col-span-full flex flex-col items-center justify-center py-12 text-center">';
  html += '<div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">';
  html += '<i class="fa-solid fa-search text-gray-400 text-2xl"></i>';
  html += '</div>';
  html += '<p class="text-gray-500 text-lg">' + escapeHtml(message) + '</p>';
  html += '</div>';
  return html;
}

function showToast(message, icon) {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: icon,
    title: message,
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true
  });
}
