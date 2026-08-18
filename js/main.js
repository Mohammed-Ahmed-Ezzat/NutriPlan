var APIE = "https://nutriplan-api.vercel.app/api";
var currentSection = "meals";
var currentCategory = "";
var currentArea = "";
var currentSearchTerm = "";
var DAILY_TARGET_CALORIES = 2000;
var DAILY_TARGET_PROTEIN = 50;
var DAILY_TARGET_CARBS = 250;
var DAILY_TARGET_FAT = 65;
var mealsListSectionIds = [
  "search-filters-section",
  "meal-categories-section",
  "all-recipes-section",
];
var allSectionIds = [
  "search-filters-section",
  "meal-categories-section",
  "all-recipes-section",
  "meal-details",
  "products-section",
  "foodlog-section",
];

function hideAllSections() {
  for (var i = 0; i < allSectionIds.length; i++) {
    var el = document.getElementById(allSectionIds[i]);
    if (el) el.classList.add("page-hidden");
  }
}

function showSection(sectionName) {
  hideAllSections();
  if (sectionName === "meals") {
    for (var i = 0; i < mealsListSectionIds.length; i++) {
      document
        .getElementById(mealsListSectionIds[i])
        .classList.remove("page-hidden");
    }
  } else if (sectionName === "mealDetails") {
    document.getElementById("meal-details").classList.remove("page-hidden");
  } else if (sectionName === "products") {
    document.getElementById("products-section").classList.remove("page-hidden");
  } else if (sectionName === "foodlog") {
    document.getElementById("foodlog-section").classList.remove("page-hidden");
    renderFoodLogPage();
  }
  window.scrollTo(0, 0);
}

function setActiveNav(sectionName) {
  var navLinks = document.querySelectorAll(".nav-link");
  for (var i = 0; i < navLinks.length; i++) {
    var link = navLinks[i];
    if (link.getAttribute("data-section") === sectionName) {
      link.classList.add("bg-emerald-50", "text-emerald-700");
      link.classList.remove("text-gray-600");
    } else {
      link.classList.remove("bg-emerald-50", "text-emerald-700");
      link.classList.add("text-gray-600");
    }
  }
}

var pageTitles = {
  meals: [
    "Meals & Recipes",
    "Discover delicious and nutritious recipes tailored for you",
  ],
  products: ["Product Scanner", "Search packaged products by name or barcode"],
  foodlog: ["Food Log", "Track and monitor your daily nutrition intake"],
};

function goToSection(sectionName) {
  currentSection = sectionName;
  showSection(sectionName);
  setActiveNav(sectionName);
  var titleInfo = pageTitles[sectionName];
  if (titleInfo) {
    document.getElementById("page-title").innerText = titleInfo[0];
    document.getElementById("page-subtitle").innerText = titleInfo[1];
  }
}

function fetchJson(url, options) {
  return fetch(url, options).then(function (res) {
    return res.json();
  });
}

function loadCategories() {
  fetchJson(APIE + "/meals/categories")
    .then(function (data) {
      var results = data.results || [];
      var grid = document.getElementById("categories-grid");
      var html = "";
      for (var i = 0; i < results.length; i++) {
        html += buildCategoryCardHtml(results[i]);
      }
      grid.innerHTML = html;

      var cards = grid.querySelectorAll(".category-card");
      for (var j = 0; j < cards.length; j++) {
        cards[j].addEventListener("click", function () {
          var cat = this.getAttribute("data-category");
          currentCategory = cat;
          currentArea = "";
          currentSearchTerm = "";
          document.getElementById("search-input").value = "";
          highlightAreaFilter("");
          loadMeals();
        });
      }
    })
    .catch(function () {
      document.getElementById("categories-grid").innerHTML = "";
    });
}

function loadAreas() {
  fetchJson(APIE + "/meals/areas").then(function (data) {
    var results = data.results || [];
    var container = document.getElementById("area-filters");
    var html =
      '<button data-area="" class="area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all">All Recipes</button>';
    for (var i = 0; i < results.length; i++) {
      html += buildAreaFilterBtnHtml(results[i].name);
    }
    container.innerHTML = html;

    var btns = container.querySelectorAll(".area-filter-btn");
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener("click", function () {
        var area = this.getAttribute("data-area");
        currentArea = area;
        currentCategory = "";
        currentSearchTerm = "";
        document.getElementById("search-input").value = "";
        highlightAreaFilter(area);
        loadMeals();
      });
    }
  });
}

function highlightAreaFilter(activeArea) {
  var btns = document.querySelectorAll(".area-filter-btn");
  for (var i = 0; i < btns.length; i++) {
    var btn = btns[i];
    if (btn.getAttribute("data-area") === activeArea) {
      btn.className =
        "area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all";
    } else {
      btn.className =
        "area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
    }
  }
}

function loadMeals() {
  var grid = document.getElementById("recipes-grid");
  grid.innerHTML = buildLoadingSpinnerHtml();

  var url = "";
  if (currentSearchTerm) {
    url = APIE + "/meals/search?q=" + encodeURIComponent(currentSearchTerm);
  } else if (currentCategory) {
    url =
      APIE +
      "/meals/filter?category=" +
      encodeURIComponent(currentCategory) +
      "&limit=25";
  } else if (currentArea) {
    url =
      APIE +
      "/meals/filter?area=" +
      encodeURIComponent(currentArea) +
      "&limit=25";
  } else {
    url = APIE + "/meals/random?count=25";
  }

  fetchJson(url)
    .then(function (data) {
      var results = data.results || [];
      var countText = document.getElementById("recipes-count");
      countText.innerText = "Showing " + results.length + " recipes";

      if (results.length === 0) {
        grid.innerHTML = buildEmptyStateHtml("No recipes found");
        return;
      }

      var html = "";
      for (var i = 0; i < results.length; i++) {
        html += buildMealCardHtml(results[i]);
      }
      grid.innerHTML = html;

      var cards = grid.querySelectorAll(".recipe-card");
      for (var j = 0; j < cards.length; j++) {
        cards[j].addEventListener("click", function () {
          var mealId = this.getAttribute("data-meal-id");
          openMealDetails(mealId);
        });
      }
    })
    .catch(function () {
      grid.innerHTML = buildEmptyStateHtml("Something went wrong, try again");
    });
}

function openMealDetails(mealId) {
  goToSection("mealDetails");
  document.getElementById("hero-title").innerText = "Loading...";
  document.getElementById("ingredients-list").innerHTML =
    buildLoadingSpinnerHtml();
  document.getElementById("instructions-list").innerHTML = "";

  fetchJson(APIE + "/meals/" + mealId).then(function (data) {
    var meal = data.result;
    if (!meal) return;

    document.getElementById("hero-image").src = meal.thumbnail;
    document.getElementById("hero-image").alt = meal.name;
    document.getElementById("hero-title").innerText = meal.name;
    document.getElementById("hero-servings").innerText = "Serves 4 (est.)";

    var badgesHtml = "";
    badgesHtml += buildHeroBadgeHtml(meal.category, "bg-emerald-500");
    badgesHtml += buildHeroBadgeHtml(meal.area, "bg-blue-500");
    document.getElementById("hero-badges").innerHTML = badgesHtml;

    var ingredients = meal.ingredients || [];
    var ingredientsHtml = "";
    for (var i = 0; i < ingredients.length; i++) {
      ingredientsHtml += buildIngredientRowHtml(ingredients[i]);
    }
    document.getElementById("ingredients-list").innerHTML = ingredientsHtml;
    document.getElementById("ingredients-count").innerText =
      ingredients.length + " items";

    var instructions = meal.instructions || [];
    var instructionsHtml = "";
    for (var k = 0; k < instructions.length; k++) {
      if (instructions[k].trim() === "") continue;
      instructionsHtml += buildInstructionStepHtml(instructions[k], k + 1);
    }
    document.getElementById("instructions-list").innerHTML = instructionsHtml;

    var videoSection = document.getElementById("video-section");
    if (meal.video) {
      var videoId = meal.video.split("v=")[1] || meal.video.split("/").pop();
      document.getElementById("meal-video-iframe").src =
        "https://www.youtube.com/embed/" + videoId;
      videoSection.classList.remove("page-hidden");
    } else {
      videoSection.classList.add("page-hidden");
    }

    document
      .getElementById("log-meal-btn")
      .setAttribute("data-meal-id", meal.id);
    document
      .getElementById("log-meal-btn")
      .setAttribute("data-meal-name", meal.name);
  });
}

function loadProductsByCategory(category) {
  var grid = document.getElementById("products-grid");
  grid.innerHTML = buildLoadingSpinnerHtml();
  fetchJson(APIE + "/products/category/" + encodeURIComponent(category))
    .then(function (data) {
      renderProducts(data.results || []);
    })
    .catch(function () {
      grid.innerHTML = buildEmptyStateHtml("Something went wrong, try again");
    });
}

function searchProducts(query) {
  var grid = document.getElementById("products-grid");
  grid.innerHTML = buildLoadingSpinnerHtml();
  fetchJson(APIE + "/products/search?q=" + encodeURIComponent(query))
    .then(function (data) {
      renderProducts(data.results || []);
    })
    .catch(function () {
      grid.innerHTML = buildEmptyStateHtml("Something went wrong, try again");
    });
}

function lookupBarcode(code) {
  var grid = document.getElementById("products-grid");
  grid.innerHTML = buildLoadingSpinnerHtml();
  fetchJson(APIE + "/products/barcode/" + encodeURIComponent(code))
    .then(function (data) {
      if (data.result) {
        renderProducts([data.result]);
      } else {
        renderProducts([]);
      }
    })
    .catch(function () {
      grid.innerHTML = buildEmptyStateHtml("Product not found");
    });
}

var currentGradeFilter = "";

function renderProducts(results) {
  var countText = document.getElementById("products-count");
  var filtered = results;
  if (currentGradeFilter) {
    filtered = [];
    for (var i = 0; i < results.length; i++) {
      var grade = (results[i].nutritionGrade || "").toLowerCase();
      if (grade === currentGradeFilter) {
        filtered.push(results[i]);
      }
    }
  }

  countText.innerText = filtered.length + " products found";
  var grid = document.getElementById("products-grid");

  if (filtered.length === 0) {
    grid.innerHTML = buildEmptyStateHtml("No products found");
    return;
  }

  var html = "";
  for (var j = 0; j < filtered.length; j++) {
    html += buildProductCardHtml(filtered[j]);
  }
  grid.innerHTML = html;

  var addBtns = grid.querySelectorAll(".add-product-log-btn");
  for (var k = 0; k < addBtns.length; k++) {
    addBtns[k].addEventListener("click", function (e) {
      e.stopPropagation();
      var barcode = this.getAttribute("data-barcode");
      var productToAdd = null;
      for (var m = 0; m < filtered.length; m++) {
        if (String(filtered[m].barcode) === String(barcode)) {
          productToAdd = filtered[m];
          break;
        }
      }
      if (productToAdd) {
        logProduct(productToAdd);
      }
    });
  }

  window.lastRenderedProducts = filtered;
}

function getTodayKey() {
  var now = new Date();
  var y = now.getFullYear();
  var m = now.getMonth() + 1;
  var d = now.getDate();
  if (m < 10) m = "0" + m;
  if (d < 10) d = "0" + d;
  return y + "-" + m + "-" + d;
}

function getFoodLog() {
  var raw = localStorage.getItem("nutriplanFoodLog");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

function saveFoodLog(logData) {
  localStorage.setItem("nutriplanFoodLog", JSON.stringify(logData));
}

function addLogEntry(entry) {
  var logData = getFoodLog();
  var todayKey = getTodayKey();
  if (!logData[todayKey]) {
    logData[todayKey] = [];
  }
  entry.time = new Date().toISOString();
  logData[todayKey].push(entry);
  saveFoodLog(logData);
  showToast(entry.name + " added to your food log", "success");
  if (currentSection === "foodlog") {
    renderFoodLogPage();
  }
}

function removeLogEntry(index) {
  var logData = getFoodLog();
  var todayKey = getTodayKey();
  if (logData[todayKey] && logData[todayKey][index] != null) {
    logData[todayKey].splice(index, 1);
    saveFoodLog(logData);
    renderFoodLogPage();
  }
}

function clearTodayLog() {
  var logData = getFoodLog();
  var todayKey = getTodayKey();
  logData[todayKey] = [];
  saveFoodLog(logData);
  renderFoodLogPage();
}

function logMeal(mealId, mealName) {
  addLogEntry({
    id: mealId,
    name: mealName,
    type: "meal",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  showToast(
    mealName + " logged (nutrition data unavailable for meals)",
    "info",
  );
}

function logProduct(product) {
  var nutrients = product.nutrients || {};
  addLogEntry({
    id: product.barcode,
    name: product.name,
    type: "product",
    calories: nutrients.calories || 0,
    protein: nutrients.protein || 0,
    carbs: nutrients.carbs || 0,
    fat: nutrients.fat || 0,
  });
}

function renderFoodLogPage() {
  var now = new Date();
  var options = { weekday: "long", month: "short", day: "numeric" };
  document.getElementById("foodlog-date").innerText = now.toLocaleDateString(
    "en-US",
    options,
  );

  var logData = getFoodLog();
  var todayKey = getTodayKey();
  var todayEntries = logData[todayKey] || [];

  var totalCalories = 0;
  var totalProtein = 0;
  var totalCarbs = 0;
  var totalFat = 0;
  for (var i = 0; i < todayEntries.length; i++) {
    totalCalories = totalCalories + Number(todayEntries[i].calories);
    totalProtein = totalProtein + Number(todayEntries[i].protein);
    totalCarbs = totalCarbs + Number(todayEntries[i].carbs);
    totalFat = totalFat + Number(todayEntries[i].fat);
  }

  updateProgressBar("calories", totalCalories, DAILY_TARGET_CALORIES, "kcal");
  updateProgressBar("protein", totalProtein, DAILY_TARGET_PROTEIN, "g");
  updateProgressBar("carbs", totalCarbs, DAILY_TARGET_CARBS, "g");
  updateProgressBar("fat", totalFat, DAILY_TARGET_FAT, "g");

  document.getElementById("logged-count").innerText = todayEntries.length;
  var clearBtn = document.getElementById("clear-foodlog");
  var listContainer = document.getElementById("logged-items-list");

  if (todayEntries.length === 0) {
    listContainer.innerHTML = buildEmptyLoggedItemsHtml();
    clearBtn.style.display = "none";
  } else {
    clearBtn.style.display = "block";
    var html = "";
    for (var j = 0; j < todayEntries.length; j++) {
      html += buildLoggedItemHtml(todayEntries[j], j);
    }
    listContainer.innerHTML = html;

    var removeBtns = listContainer.querySelectorAll(".remove-log-item");
    for (var k = 0; k < removeBtns.length; k++) {
      removeBtns[k].addEventListener("click", function () {
        var idx = parseInt(this.getAttribute("data-index"), 10);
        removeLogEntry(idx);
      });
    }
  }

  renderWeeklyChart(logData);
}

function updateProgressBar(prefix, value, target, unit) {
  var percent = Math.round((value / target) * 100);
  if (percent > 100) percent = 100;
  if (percent < 0) percent = 0;
  document.getElementById(prefix + "-progress-bar").style.width = percent + "%";
  document.getElementById(prefix + "-progress-text").innerText =
    Math.round(value) + " / " + target + " " + unit;
}

function renderWeeklyChart(logData) {
  var days = [];
  var calorieValues = [];
  for (var i = 6; i >= 0; i--) {
    var date = new Date();
    date.setDate(date.getDate() - i);
    var y = date.getFullYear();
    var m = date.getMonth() + 1;
    var d = date.getDate();
    if (m < 10) m = "0" + m;
    if (d < 10) d = "0" + d;
    var key = y + "-" + m + "-" + d;

    var entries = logData[key] || [];
    var dayTotal = 0;
    for (var j = 0; j < entries.length; j++) {
      dayTotal = dayTotal + Number(entries[j].calories);
    }
    calorieValues.push(dayTotal);
    days.push(date.toLocaleDateString("en-US", { weekday: "short" }));
  }

  var chartData = [
    {
      x: days,
      y: calorieValues,
      type: "bar",
      marker: { color: "#10b981" },
    },
  ];

  var layout = {
    margin: { t: 20, r: 20, b: 40, l: 50 },
    yaxis: { title: "Calories" },
    height: 256,
  };

  Plotly.newPlot("weekly-chart", chartData, layout, { displayModeBar: false });
}

function openCustomEntryModal() {
  document.getElementById("custom-entry-modal").style.display = "flex";
}

function closeCustomEntryModal() {
  document.getElementById("custom-entry-modal").style.display = "none";
  document.getElementById("custom-entry-name").value = "";
  document.getElementById("custom-entry-calories").value = "";
  document.getElementById("custom-entry-protein").value = "";
  document.getElementById("custom-entry-carbs").value = "";
  document.getElementById("custom-entry-fat").value = "";
}

function saveCustomEntry() {
  var name = document.getElementById("custom-entry-name").value.trim();
  var calories =
    parseFloat(document.getElementById("custom-entry-calories").value) || 0;
  var protein =
    parseFloat(document.getElementById("custom-entry-protein").value) || 0;
  var carbs =
    parseFloat(document.getElementById("custom-entry-carbs").value) || 0;
  var fat = parseFloat(document.getElementById("custom-entry-fat").value) || 0;

  if (name === "") {
    showToast("Please enter a food name", "error");
    return;
  }
  addLogEntry({
    id: "custom-" + Date.now(),
    name: name,
    type: "custom",
    calories: calories,
    protein: protein,
    carbs: carbs,
    fat: fat,
  });

  closeCustomEntryModal();
}

var searchDebounceTimer = null;
function setupEventListeners() {
  var navLinks = document.querySelectorAll(".nav-link");
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener("click", function (e) {
      e.preventDefault();
      var sectionName = this.getAttribute("data-section");
      goToSection(sectionName);
    });
  }

  document
    .getElementById("search-input")
    .addEventListener("keyup", function () {
      var value = this.value.trim();
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(function () {
        currentSearchTerm = value;
        currentCategory = "";
        currentArea = "";
        highlightAreaFilter("");
        loadMeals();
      }, 400);
    });

  document
    .getElementById("back-to-meals-btn")
    .addEventListener("click", function () {
      goToSection("meals");
    });

  document
    .getElementById("log-meal-btn")
    .addEventListener("click", function () {
      var mealId = this.getAttribute("data-meal-id");
      var mealName = this.getAttribute("data-meal-name");
      logMeal(mealId, mealName);
    });

  document
    .getElementById("search-product-btn")
    .addEventListener("click", function () {
      var query = document.getElementById("product-search-input").value.trim();
      if (query !== "") {
        searchProducts(query);
      }
    });

  document
    .getElementById("product-search-input")
    .addEventListener("keyup", function (e) {
      if (e.key === "Enter") {
        var query = this.value.trim();
        if (query !== "") {
          searchProducts(query);
        }
      }
    });

  document
    .getElementById("lookup-barcode-btn")
    .addEventListener("click", function () {
      var code = document.getElementById("barcode-input").value.trim();
      if (code !== "") {
        lookupBarcode(code);
      }
    });

  document
    .getElementById("barcode-input")
    .addEventListener("keyup", function (e) {
      if (e.key === "Enter") {
        var code = this.value.trim();
        if (code !== "") {
          lookupBarcode(code);
        }
      }
    });

  var gradeBtns = document.querySelectorAll(".nutri-score-filter");
  for (var g = 0; g < gradeBtns.length; g++) {
    gradeBtns[g].addEventListener("click", function () {
      currentGradeFilter = this.getAttribute("data-grade");
      var allGradeBtns = document.querySelectorAll(".nutri-score-filter");
      for (var x = 0; x < allGradeBtns.length; x++) {
        allGradeBtns[x].classList.remove(
          "ring-2",
          "ring-offset-2",
          "ring-emerald-500",
        );
      }
      this.classList.add("ring-2", "ring-offset-2", "ring-emerald-500");
      if (window.lastRenderedProducts) {
        renderProducts(window.lastRenderedProducts);
      }
    });
  }

  var categoryBtns = document.querySelectorAll(".product-category-btn");
  for (var c = 0; c < categoryBtns.length; c++) {
    categoryBtns[c].addEventListener("click", function () {
      var category = this.getAttribute("data-category");
      loadProductsByCategory(category);
    });
  }

  document
    .getElementById("clear-foodlog")
    .addEventListener("click", function () {
      Swal.fire({
        title: "Clear today's log?",
        text: "This will remove all logged items for today",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        confirmButtonText: "Yes, clear it",
      }).then(function (result) {
        if (result.isConfirmed) {
          clearTodayLog();
        }
      });
    });

  document
    .getElementById("quick-log-meal")
    .addEventListener("click", function () {
      goToSection("meals");
    });

  document
    .getElementById("quick-scan-product")
    .addEventListener("click", function () {
      goToSection("products");
    });

  document
    .getElementById("quick-custom-entry")
    .addEventListener("click", function () {
      openCustomEntryModal();
    });

  document
    .getElementById("close-custom-entry")
    .addEventListener("click", function () {
      closeCustomEntryModal();
    });

  document
    .getElementById("save-custom-entry")
    .addEventListener("click", function () {
      saveCustomEntry();
    });

  document
    .getElementById("header-menu-btn")
    .addEventListener("click", function () {
      document.getElementById("sidebar").classList.toggle("-translate-x-full");
      document.getElementById("sidebar-overlay").classList.toggle("active");
    });

  document
    .getElementById("sidebar-close-btn")
    .addEventListener("click", function () {
      document.getElementById("sidebar").classList.add("-translate-x-full");
      document.getElementById("sidebar-overlay").classList.remove("active");
    });

  document
    .getElementById("sidebar-overlay")
    .addEventListener("click", function () {
      document.getElementById("sidebar").classList.add("-translate-x-full");
      this.classList.remove("active");
    });
}

function initApp() {
  setupEventListeners();
  loadCategories();
  loadAreas();
  loadMeals();
  goToSection("meals");
}
document.addEventListener("DOMContentLoaded", initApp);
