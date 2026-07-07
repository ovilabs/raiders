(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------------- Nav toggle ---------------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  navToggle.addEventListener("click", function () {
    var open = mainNav.classList.toggle("open");
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", open);
  });
  mainNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      mainNav.classList.remove("open");
      navToggle.classList.remove("active");
      navToggle.setAttribute("aria-expanded", false);
    });
  });

  /* ---------------- Bar data ---------------- */
  var BARS = [
    { id: 1, name: "The Black Hole North", city: "Toronto", province: "ON", address: "142 Ossington Ave, Toronto", lat: 43.6459, lng: -79.4197, img: "Assets/bar-1.png", tag: "Est. Chapter" },
    { id: 2, name: "Silver & Black Tavern", city: "Vancouver", province: "BC", address: "88 W Cordova St, Vancouver", lat: 49.2827, lng: -123.1088, img: "Assets/bar-2.png", tag: "Game Day Specials" },
    { id: 3, name: "Raider Nation Pub", city: "Calgary", province: "AB", address: "1010 9 Ave SW, Calgary", lat: 51.0447, lng: -114.0719, img: "Assets/bar-3.png", tag: "Est. Chapter" },
    { id: 4, name: "The Autumn Wind", city: "Montreal", province: "QC", address: "3600 Boul St-Laurent, Montreal", lat: 45.5122, lng: -73.5794, img: "Assets/bar-4.png", tag: "Patio Open" },
    { id: 5, name: "Just Win Baby Bar & Grill", city: "Ottawa", province: "ON", address: "200 Rideau St, Ottawa", lat: 45.4272, lng: -75.6913, img: "Assets/bar-5.png", tag: "Game Day Specials" },
    { id: 6, name: "The Oakland Outpost", city: "Edmonton", province: "AB", address: "10426 Jasper Ave, Edmonton", lat: 53.5461, lng: -113.4938, img: "Assets/bar-6.png", tag: "Est. Chapter" },
    { id: 7, name: "Commitment To Excellence", city: "Winnipeg", province: "MB", address: "436 Main St, Winnipeg", lat: 49.8998, lng: -97.1385, img: "Assets/bar-7.png", tag: "New Chapter" },
    { id: 8, name: "The Pirate's Den North", city: "Halifax", province: "NS", address: "5744 Spring Garden Rd, Halifax", lat: 44.6423, lng: -63.5798, img: "Assets/bar-8.png", tag: "Est. Chapter" },
    { id: 9, name: "Nation's Roost", city: "Quebec City", province: "QC", address: "1150 Rue St-Jean, Quebec City", lat: 46.8123, lng: -71.2079, img: "Assets/bar-4.png", tag: "Patio Open" },
    { id: 10, name: "The Silver Standard", city: "Hamilton", province: "ON", address: "230 King St E, Hamilton", lat: 43.2557, lng: -79.8618, img: "Assets/bar-5.png", tag: "Game Day Specials" },
    { id: 11, name: "Raider Alley", city: "Victoria", province: "BC", address: "1225 Wharf St, Victoria", lat: 48.4257, lng: -123.3707, img: "Assets/bar-6.png", tag: "New Chapter" },
    { id: 12, name: "The Black & Silver Saloon", city: "Saskatoon", province: "SK", address: "168 2nd Ave S, Saskatoon", lat: 52.1291, lng: -106.6702, img: "Assets/bar-7.png", tag: "Est. Chapter" }
  ];

  /* ---------------- Map init ---------------- */
  var map = L.map("barMap", {
    scrollWheelZoom: false,
    zoomControl: true
  }).setView([56, -96], 3.3);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: "abcd",
    maxZoom: 19
  }).addTo(map);

  map.on("focus", function () { map.scrollWheelZoom.enable(); });
  map.on("blur", function () { map.scrollWheelZoom.disable(); });

  function pinIcon(active) {
    return L.divIcon({
      className: "",
      html: '<div class="raiders-pin' + (active ? " active" : "") + '"></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 28],
      popupAnchor: [0, -26]
    });
  }

  var markers = {};

  BARS.forEach(function (bar) {
    var marker = L.marker([bar.lat, bar.lng], { icon: pinIcon(false) }).addTo(map);
    marker.bindPopup(
      '<div class="popup-card">' +
        "<h4>" + bar.name + "</h4>" +
        "<p>" + bar.address + ", " + bar.province + "</p>" +
        '<a href="#" data-focus="' + bar.id + '">View Details &rarr;</a>' +
      "</div>"
    );
    marker.on("popupopen", function () {
      var link = document.querySelector('.leaflet-popup a[data-focus="' + bar.id + '"]');
      if (link) {
        link.addEventListener("click", function (e) {
          e.preventDefault();
          setActiveBar(bar.id, false);
          var card = document.getElementById("bar-card-" + bar.id);
          if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    });
    marker.on("click", function () { setActiveBar(bar.id, false); });
    markers[bar.id] = marker;
  });

  /* ---------------- Render cards ---------------- */
  var barListEl = document.getElementById("barList");
  var resultCountEl = document.getElementById("resultCount");
  var activeId = null;

  function cardHTML(bar) {
    return (
      '<div class="bar-card" id="bar-card-' + bar.id + '" data-id="' + bar.id + '">' +
        '<div class="bar-card-img"><img src="' + bar.img + '" alt="Inside ' + bar.name + '" loading="lazy"></div>' +
        '<div class="bar-card-body">' +
          "<h4>" + bar.name + "</h4>" +
          '<p class="bar-card-loc">' + bar.city + ", " + bar.province + "</p>" +
          '<p class="bar-card-address">' + bar.address + "</p>" +
          '<span class="bar-tag">' + bar.tag + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function renderList(list) {
    if (!list.length) {
      barListEl.innerHTML = '<div class="bar-empty">No Raiders bars match that search.<br>Try a different city or province.</div>';
      resultCountEl.textContent = "0 results";
      return;
    }
    barListEl.innerHTML = list.map(cardHTML).join("");
    resultCountEl.textContent = list.length + (list.length === 1 ? " result" : " results");

    barListEl.querySelectorAll(".bar-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var id = Number(card.getAttribute("data-id"));
        setActiveBar(id, true);
      });
    });
  }

  function setActiveBar(id, flyMap) {
    activeId = id;
    var bar = BARS.filter(function (b) { return b.id === id; })[0];
    if (!bar) return;

    document.querySelectorAll(".bar-card").forEach(function (c) {
      c.classList.toggle("active", Number(c.getAttribute("data-id")) === id);
    });
    Object.keys(markers).forEach(function (key) {
      markers[key].setIcon(pinIcon(Number(key) === id));
    });

    if (flyMap) {
      map.flyTo([bar.lat, bar.lng], 9, { duration: 0.8 });
      markers[id].openPopup();
    }
  }

  /* ---------------- Search / filter ---------------- */
  var searchInput = document.getElementById("barSearch");

  function filterBars(query) {
    var q = query.trim().toLowerCase();
    if (!q) return BARS;
    return BARS.filter(function (b) {
      return (
        b.name.toLowerCase().indexOf(q) > -1 ||
        b.city.toLowerCase().indexOf(q) > -1 ||
        b.province.toLowerCase().indexOf(q) > -1
      );
    });
  }

  searchInput.addEventListener("input", function () {
    var filtered = filterBars(searchInput.value);
    renderList(filtered);

    Object.keys(markers).forEach(function (key) {
      var visible = filtered.some(function (b) { return b.id === Number(key); });
      var el = markers[key].getElement();
      if (el) el.style.display = visible ? "" : "none";
    });

    if (filtered.length) {
      var bounds = L.latLngBounds(filtered.map(function (b) { return [b.lat, b.lng]; }));
      map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 8, duration: 0.6 });
    }
  });

  renderList(BARS);

  /* ---------------- Register modal ---------------- */
  var modal = document.getElementById("registerModal");
  var modalClose = document.getElementById("modalClose");
  var registerForm = document.getElementById("registerForm");
  var modalBox = modal.querySelector(".modal");

  function openModal() {
    modal.classList.add("open");
    modalBox.classList.remove("success");
    registerForm.reset();
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll('a[href="#register"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      openModal();
    });
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    modalBox.classList.add("success");
  });
})();
