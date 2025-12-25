const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("section");

for (let i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (e) {
    e.preventDefault();

    for (let j = 0; j < navLinks.length; j++) {
      navLinks[j].classList.remove("bg-blue-500/10", "text-blue-400");
      navLinks[j].classList.add("text-slate-300");
    }

    navLinks[i].classList.add("bg-blue-500/10", "text-blue-400");
    navLinks[i].classList.remove("text-slate-300");

    for (let k = 0; k < sections.length; k++) {
      sections[k].classList.add("hidden");
    }

    const sectionId = navLinks[i].dataset.section;
    const section = document.getElementById(sectionId);
    if (section) {
      section.classList.remove("hidden");
    }
  });
}


window.addEventListener("load", function () {
  getTodayApod();
  getLaunches();
  getPlanets();

});


const API_KEY = "lwp86TRQDd2HavCTz13TM0kPzCtG3vZo0qbgbaBg";
//Today in Space
async function getTodayApod() {
  var response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`);
  if (response.ok == true) {
    var data = await response.json();
    displayData(data);
    document.getElementById("apod-date-input").setAttribute('max', data.date);
  }

}
async function getApodByDate(selectedDate) {
  var response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${selectedDate}`);
  if (response.ok == true) {
    var data = await response.json();
    displayData(data);
  }
}
function displayData(data) {
  const formattedDate = new Date(data.date)
    .toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  document.getElementById("apod-date").textContent = `Astronomy Picture of the Day - ${formattedDate}`;
  document.getElementById("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDate}`;
  document.getElementById("apod-date-info").textContent = formattedDate;
  document.getElementById("apod-date-input").value = data.date;

  document.querySelector(".date-input-wrapper span").textContent =
    new Date(data.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

  document.getElementById("apod-explanation").innerText = data.explanation;
  document.getElementById("apod-title").innerText = data.title;

  document.getElementById("apod-copyright").innerHTML = `<i class="fas fa-copyright mr-1"></i>Copyright: ${data.copyright}`;
  document.getElementById("apod-media-type").textContent = data.media_type;
  if (data.media_type === "image") {
    const img = document.getElementById("apod-image-container");
    img.innerHTML = `
                  <div id="apod-loading" class="text-center hidden">
                  <i
                    class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"
                  ></i>
                  <p class="text-slate-400">Loading today's image...</p>
                </div>
                 <img
                  id="apod-image"
                  class="w-full h-full object-cover"
                  src="${data.url}" 
                  alt="${data.title}" 
                />
                <div
                  class="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <div class="absolute bottom-6 left-6 right-6">
                    <button class="w-full py-3 bg-white/10 backdrop-blur-md rounded-lg font-semibold hover:bg-white/20 transition-colors">
                      <i class="fas fa-expand mr-2"></i>View Full Resolution
                    </button>
                  </div>
                </div>
            ` ;
    img.style.display = "block";
  }
  else if (data.media_type === "video") {
    const video = document.getElementById("apod-image-container");
    video.innerHTML = `
                <iframe 
                    src="${data.url}" 
                    class="w-full h-full" 
                    frameborder="0" 
                    allowfullscreen
                ></iframe>
            ` ;
    video.style.display = "block";
  }
}
document.getElementById("today-apod-btn").addEventListener("click", getTodayApod);
document.getElementById("load-date-btn").addEventListener("click", function () {
  const selectedDate =
    document.getElementById("apod-date-input").value;
  getApodByDate(selectedDate);
});
document.getElementById("apod-date-input").addEventListener("change", function (e) {
  const date = e.target.value;
  document.querySelector(".date-input-wrapper span").textContent =
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
});

//Today in Space-End

//Launches
async function getLaunches() {
  var response = await fetch(`https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10`);
  if (response.ok == true) {
    var data = await response.json();
    fillFeaturedLaunch(data.results[0]);

    var launchesGrid = document.getElementById("launches-grid");
    launchesGrid.innerHTML = '';
    var cartona = '';
    var batchColors = {
      Go: "green",
      Success: "green",
      TBD: "yellow",
      Hold: "red",
      TBC: "yellow"
    }
    for (let i = 1; i < data.results.length; i++) {
    
      let clock = new Date(data.results[i].net).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC"
      }) + " UTC";
      let dateValue = new Date(data.results[i].net).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      let batchCol = batchColors[data.results[i].status.abbrev];
      let cardImage = data.results[i].image == null ? `
                <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
                    <i class="fas fa-rocket text-5xl text-slate-700"></i>
                    <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${batchCol}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${data.results[i].status.abbrev || "TBD"}
                        </span>
                    </div>
                </div>
                ` :
             ` <div class="relative h-48 bg-slate-900/50 flex items-center justify-center" >
                <img src="${data.results[i].image.thumbnail_url}" alt="${data.results[i].name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onerror="this.onerror=null; this.src='assets/images/launch-placeholder.png';" />
                  <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${batchCol}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${data.results[i].status.abbrev || "TBD"}
                        </span>
                    </div>
              </div>
            `;
      cartona += ` <div
              class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
            >
              ${cardImage}
              <div class="p-5">
                <div class="mb-3">
                  <h4
                    class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
                  >
                   ${data.results[i].name}
                  </h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${data.results[i].launch_service_provider?.name || "Unknown provider"}
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span class="text-slate-300">${dateValue}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span class="text-slate-300">${clock}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4"></i>
                    <span class="text-slate-300">${data.results[i].rocket?.configuration?.name || "Unknown rocket"}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="text-slate-300 line-clamp-1"> ${data.results[i].pad.location.name || "TBD"}</span>
                  </div>
                </div>
                <div
                  class="flex items-center gap-2 pt-4 border-t border-slate-700"
                >
                  <button
                    class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
                  >
                    Details
                  </button>
                  <button
                    class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
            </div>`
    }
    launchesGrid.innerHTML = cartona;
  }

}
function fillFeaturedLaunch(firstElement) {
  var featuredLaunch = document.getElementById("featured-launch");
  let clock = new Date(firstElement.net).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC"
  }) + " UTC";
  let dateValue = new Date(firstElement.net).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  let imageUrl = firstElement.image?.image_url || "/images/launch-placeholder.png";

   let lunchtime= Math.ceil((new Date(firstElement.net) - new Date) / (1e3 * 60 * 60 * 24));
   let timeToLunch=lunchtime >0 ?
   `<div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
      <i class="fas fa-clock text-2xl text-blue-400"></i>
      <div>
        <p class="text-2xl font-bold text-blue-400">${lunchtime}</p>
        <p class="text-xs text-slate-400">Days Until Launch</p>
      </div>
    </div>
   `:"";
   
  featuredLaunch.innerHTML = `<div
              class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all"
            >
              <div
                class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
              ></div>
              <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
                <div class="flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-3 mb-4">
                      <span
                        class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"
                      >
                        <i class="fas fa-star"></i>
                        Featured Launch
                      </span>
                      <span
                        class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold"
                      >
                        Go
                      </span>
                    </div>
                    <h3 class="text-3xl font-bold mb-3 leading-tight">
                      ${firstElement.name}
                    </h3>
                    <div
                      class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400"
                    >
                      <div class="flex items-center gap-2">
                        <i class="fas fa-building"></i>
                        <span>${firstElement.launch_service_provider?.name || "Unknown provider"}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <i class="fas fa-rocket"></i>
                        <span>${firstElement.rocket?.configuration?.name || "Unknown rocket"}</span>
                      </div>
                    </div>
                   ${timeToLunch}
                    <div class="grid xl:grid-cols-2 gap-4 mb-6">
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-calendar"></i>
                          Launch Date
                        </p>
                        <p class="font-semibold"> ${dateValue}</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-clock"></i>
                          Launch Time
                        </p>
                        <p class="font-semibold"> ${clock}</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-map-marker-alt"></i>
                          Location
                        </p>
                        <p class="font-semibold text-sm">${firstElement.pad.location.name || "TBD"}</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-globe"></i>
                          Country
                        </p>
                        <p class="font-semibold"> ${firstElement.pad.location.country.name || "Unknown"}</p>
                      </div>
                    </div>
                    <p class="text-slate-300 leading-relaxed mb-6">
                      ${firstElement.mission.description}
                    </p>
                  </div>
                  <div class="flex flex-col md:flex-row gap-3">
                    <button
                      class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"
                    >
                      <i class="fas fa-info-circle"></i>
                      View Full Details
                    </button>
                    <div class="icons self-end md:self-center">
                      <button
                        class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"
                      >
                        <i class="far fa-heart"></i>
                      </button>
                      <button
                        class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"
                      >
                        <i class="fas fa-bell"></i>
                      </button>
                    </div>
                  </div>
                </div>
                <div class="relative">
                   <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
                        <img src="${imageUrl}" alt="${firstElement.name}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='/images/launch-placeholder.png';" />
                        <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
                    </div>

                </div>
              </div>
            </div>`;
}
//Launches -End

//Planets
async function getPlanets() {
  var response = await fetch(`https://solar-system-opendata-proxy.vercel.app/api/planets`);
  if (response.ok == true) {
    var data = await response.json();

    planetComparisonTable(data.bodies)
    const planets = document.getElementsByClassName("planet-card");
    for (let i = 0; i < planets.length; i++) {
      planets[i].addEventListener("click", function (e) {
        e.preventDefault();
        let planetId = planets[i].dataset.planetId;
        let selectedPlanet = data.bodies.find(function (p) {
          return p.englishName.toLowerCase() == planetId.toLowerCase()
        })
        displayPlanetsData(selectedPlanet);
      });
    }
  }
}
function displayPlanetsData(selectedPlanet) {
  document.getElementById("planet-detail-name").innerText = selectedPlanet.englishName;
  document.getElementById("planet-detail-image").setAttribute('src', selectedPlanet.image);
  document.getElementById("planet-detail-image").setAttribute('alt', selectedPlanet.englishName);
  document.getElementById("planet-detail-description").innerText = selectedPlanet.description;

  document.getElementById("planet-distance").innerText = `${(selectedPlanet.semimajorAxis / 1_000_000).toFixed(1)}M km`;
  document.getElementById("planet-radius").innerText = `${selectedPlanet.meanRadius.toFixed(0)} km`;

  document.getElementById("planet-mass").innerText = `${selectedPlanet.mass.massValue} × 10^${selectedPlanet.mass.massExponent} kg`;
  document.getElementById("planet-density").innerText = `${selectedPlanet.density} g/cm³`;

  document.getElementById("planet-orbital-period").innerText = `${selectedPlanet.sideralOrbit.toFixed(2)} days`;
  document.getElementById("planet-rotation").innerText = `${selectedPlanet.sideralRotation.toFixed(2)} hours`;
  if (selectedPlanet.moons == null)
    document.getElementById("planet-moons").innerText = 0;
  else
    document.getElementById("planet-moons").innerText = selectedPlanet.moons.length;
  document.getElementById("planet-gravity").innerText = `${selectedPlanet.gravity} m/s²`;


  document.getElementById("planet-discoverer").innerText = selectedPlanet.discoveredBy || 'Known since antiquity';
  document.getElementById("planet-discovery-date").innerText = selectedPlanet.discoveryDate || 'Ancient times';
  document.getElementById("planet-body-type").innerText = selectedPlanet.bodyType || 'Planet';
  document.getElementById("planet-volume").innerText = `${selectedPlanet.vol.volValue} × 10^${selectedPlanet.vol.volExponent} km³`;


  var facts = document.getElementById("planet-facts");
  facts.innerHTML = `
           <li class="flex items-start">
                <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                <span class="text-slate-300"> Mass: ${selectedPlanet.mass.massValue} × 10^${selectedPlanet.mass.massExponent} kg </span>
            </li>
             <li class="flex items-start">
                <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                <span class="text-slate-300"> Surface gravity: ${selectedPlanet.gravity} m/s² </span>
            </li>
            <li class="flex items-start">
                <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                <span class="text-slate-300"> Density: ${selectedPlanet.density} g/cm³</span>
            </li>
            <li class="flex items-start">
                <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                <span class="text-slate-300"> Axial tilt: ${selectedPlanet.axialTilt}° </span>
            </li>
            `;

  document.getElementById("planet-perihelion").innerText = `${(selectedPlanet.perihelion / 1_000_000).toFixed(1)}M km` || "N/A";
  document.getElementById("planet-aphelion").innerText = `${(selectedPlanet.aphelion / 1_000_000).toFixed(1)}M km` || "N/A";
  document.getElementById("planet-eccentricity").innerText = `${selectedPlanet.eccentricity.toFixed(5)}` || "N/A";
  document.getElementById("planet-inclination").innerText = `${selectedPlanet.inclination.toFixed(2)}°` || "N/A";
  document.getElementById("planet-axial-tilt").innerText = `${selectedPlanet.axialTilt.toFixed(2)}°` || "N/A";
  if (selectedPlanet.avgTemp === 0 || selectedPlanet.avgTemp == null)
    document.getElementById("planet-temp").innerText = "N/A";
  else
    document.getElementById("planet-temp").innerText = `${selectedPlanet.avgTemp.toFixed(0)}°C`;
  document.getElementById("planet-escape").innerText = `${(selectedPlanet.escape / 1000).toFixed(2)} km/s` || "N/A";

}
function planetComparisonTable(data) {
  var planetComparison = document.getElementById("planet-comparison-tbody");
  var cartona = '';
  var circleolors = {
    mercury: "#6b7280",
    venus: "#fb923c",
    earth: "#3b82f6",
    mars: "#ef4444",
    jupiter: "#fdba74",
    saturn: "#fde047",
    uranus: "#22d3ee",
    neptune: "#2563eb"
  }
  var earthMass = data.find(function (p) {
    return p.englishName.toLowerCase() == 'earth'
  }).mass;

  var earthMassValue =
    earthMass.massValue * Math.pow(10, earthMass.massExponent);

  for (let i = 0; i < data.length; i++) {
    let planetMassValue = data[i].mass ? data[i].mass.massValue * Math.pow(10, data[i].mass.massExponent) : 0;
    let massRelativeToEarth = planetMassValue && earthMassValue ? (planetMassValue / earthMassValue).toFixed(3) : "N/A";
    cartona += ` <tr class="hover:bg-slate-800/30 transition-colors">
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10"
                      >
                        <div class="flex items-center space-x-2 md:space-x-3">
                          <div
                            class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0"
                            style="background-color: ${circleolors[data[i].englishName.toLowerCase()]}"></div>
                          <span  class="font-semibold text-sm md:text-base whitespace-nowrap"
                            >${data[i].englishName}</span
                          >
                        </div>
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${(data[i].semimajorAxis / 1495978707e-1).toFixed(2)}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${Math.round(data[i].meanRadius * 2).toLocaleString("en-US")}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                         ${massRelativeToEarth}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                         ${data[i].sideralOrbit > 365 ? `${(data[i].sideralOrbit / 365.25).toFixed(1)} years` : `${data[i].sideralOrbit.toFixed(0)} days`}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${data[i].moons ? data[i].moons.length : 0}
                      </td>
                      <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                        <span class="px-2 py-1 rounded text-xs bg-cyan-500/50 text-cyan-200" 
                        style="background-color: ${data[i].englishName.toLowerCase() == "jupiter" || data[i].englishName.toLowerCase() == "saturn" ? "#a855f780" : data[i].englishName.toLowerCase() == "uranus" || data[i].englishName.toLowerCase() == "neptune" ? "#3b82f680" : "#f9731680"}; color: ${data[i].englishName.toLowerCase() == "jupiter" || data[i].englishName.toLowerCase() == "saturn" ? "#c084fc" : data[i].englishName.toLowerCase() == "uranus" || data[i].englishName.toLowerCase() == "neptune" ? "#60a5fa" : "#fb923c"}">
                           ${data[i].type}
                          </span>
                      </td>
                    </tr>`
  }
  planetComparison.innerHTML = cartona;

}

//Planets-End


