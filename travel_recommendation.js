const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const clearButton = document.getElementById("clearButton");
const results = document.getElementById("results");
const resultsTitle = document.getElementById("resultsTitle");
const resultsSummary = document.getElementById("resultsSummary");

let travelData;

async function loadTravelData() {
  if (travelData) return travelData;
  const response = await fetch("travel_recommendation_api.json");
  if (!response.ok) throw new Error("Could not load travel recommendations.");
  travelData = await response.json();
  console.log("Travel recommendation data loaded:", travelData);
  return travelData;
}

function normalizeKeyword(value) {
  const keyword = value.trim().toLowerCase();
  if (/^beach(es)?$/.test(keyword)) return "beaches";
  if (/^temple(s)?$/.test(keyword)) return "temples";
  if (/^(country|countries)$/.test(keyword)) return "countries";
  return keyword;
}

function flattenCountries(countries) {
  return countries.flatMap((country) =>
    country.cities.map((city) => ({ ...city, country: country.name }))
  );
}

function recommendationCard(place) {
  const time = place.timeZone
    ? new Date().toLocaleTimeString("en-US", {
        timeZone: place.timeZone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      })
    : "";

  return `
    <article class="recommendation-card">
      <img src="${place.imageUrl}" alt="${place.name}">
      <div class="card-copy">
        <div class="card-meta"><span>${place.country || place.category}</span>${time ? `<span>Local time ${time}</span>` : ""}</div>
        <h3>${place.name}</h3>
        <p>${place.description}</p>
        <button class="text-button" type="button">Plan this journey <span aria-hidden="true">→</span></button>
      </div>
    </article>`;
}

async function searchRecommendations(event) {
  event.preventDefault();
  const keyword = normalizeKeyword(searchInput.value);

  if (!keyword) {
    showMessage("Enter a search term", "Try beaches, temples, or countries.");
    return;
  }

  try {
    const data = await loadTravelData();
    let matches = [];

    if (keyword === "beaches") matches = data.beaches;
    if (keyword === "temples") matches = data.temples;
    if (keyword === "countries") matches = flattenCountries(data.countries);

    if (!matches.length) {
      showMessage("No journeys found", "Try searching for beaches, temples, or countries.");
      return;
    }

    resultsTitle.textContent = `${matches.length} ${keyword} to inspire you`;
    resultsSummary.textContent = "A thoughtful shortlist, ready for your next adventure.";
    results.innerHTML = matches.map(recommendationCard).join("");
    document.getElementById("recommendations").scrollIntoView({ block: "start" });
  } catch (error) {
    showMessage("Recommendations unavailable", "Run this site from a local server so the Fetch API can load the JSON data.");
    console.error(error);
  }
}

function showMessage(title, message) {
  resultsTitle.textContent = title;
  resultsSummary.textContent = message;
  results.innerHTML = `<article class="message-card"><h3>${title}</h3><p>${message}</p></article>`;
}

function clearResults() {
  searchInput.value = "";
  resultsTitle.textContent = "Start your discovery";
  resultsSummary.textContent = "Search for beaches, temples, or countries to see recommendations.";
  results.innerHTML = `
    <article class="empty-state"><span>01</span><h3>Beaches</h3><p>Find clear water, dramatic coves, and unhurried island days.</p></article>
    <article class="empty-state"><span>02</span><h3>Temples</h3><p>Step into places shaped by devotion, art, and living history.</p></article>
    <article class="empty-state"><span>03</span><h3>Countries</h3><p>Discover cultures, flavors, and landscapes worth crossing oceans for.</p></article>`;
  searchInput.focus();
}

searchForm.addEventListener("submit", searchRecommendations);
clearButton.addEventListener("click", clearResults);

const initialSearch = new URLSearchParams(window.location.search).get("search");
if (initialSearch) {
  document.body.classList.add("result-view");
  searchInput.value = initialSearch;
  searchRecommendations(new Event("submit"));
} else {
  loadTravelData().catch((error) => console.error(error));
}
