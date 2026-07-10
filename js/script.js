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
    { id: 1, name: "Pubblicco Eatery", city: "Ottawa", province: "ON", address: "331 Wellington St. W, Ottawa, ON K1Y 3B6", lat: 45.4125, lng: -75.7150, img: "Assets/bar-pubblicco.jpg", website: "https://www.pubblico1331.com/", tag: "Official Chapter" },
    { id: 2, name: "Red Zone", city: "Saskatoon", province: "SK", address: "106 Circle Dr, Saskatoon, SK S7L 4L6", lat: 52.1370, lng: -106.6980, img: "Assets/bar-redzone.jpg", website: "https://travelodgesaskatoon.com/Redzone", tag: "Official Chapter" },
    { id: 3, name: "Sports On Tap", city: "Saskatoon", province: "SK", address: "2606 Lorne Ave, Saskatoon, SK S7J 0S6", lat: 52.1000, lng: -106.6350, img: "Assets/bar-sportsontap.jpg", website: "https://www.sportsontap.ca/", tag: "Official Chapter" },
    { id: 4, name: "The Wendel Clarks", city: "Saskatoon", province: "SK", address: "125 Circle Dr E, Saskatoon, SK S7K 0T4", lat: 52.1200, lng: -106.5850, img: "Assets/bar-wendelclarks.png", website: "https://wendelclarks.com/", tag: "Official Chapter" },
    { id: 5, name: "Schuey's Bar and Grill", city: "Etobicoke", province: "ON", address: "1130 Martin Grove Rd, Etobicoke, ON M9W 4W1", lat: 43.7180, lng: -79.5950, img: "Assets/bar-schueys.jpg", website: "https://www.schueys.ca/", tag: "Official Chapter" }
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
        "<p>" + bar.address + "</p>" +
        '<a href="#" data-focus="' + bar.id + '">View Details &rarr;</a>' +
        '<a href="' + bar.website + '" target="_blank" rel="noopener">Visit Website &rarr;</a>' +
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

  if (BARS.length) {
    var initialBounds = L.latLngBounds(BARS.map(function (b) { return [b.lat, b.lng]; }));
    map.fitBounds(initialBounds, { padding: [60, 60], maxZoom: 6 });
  }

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
          '<a class="bar-card-link" href="' + bar.website + '" target="_blank" rel="noopener" onclick="event.stopPropagation()">Visit Website &rarr;</a>' +
        "</div>" +
      "</div>"
    );
  }

  function renderList(list) {
    if (!list.length) {
      barListEl.innerHTML = '<div class="bar-empty">No Raider Nation bars match that search.<br>Try a different city or province.</div>';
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
      map.flyTo([bar.lat, bar.lng], 11, { duration: 0.8 });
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
      map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 10, duration: 0.6 });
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

  /* ---------------- Newsletter popup (10s delay) ---------------- */
  var newsletterPopup = document.getElementById("newsletterPopup");
  var newsletterPopupClose = document.getElementById("newsletterPopupClose");
  var newsletterPopupForm = document.getElementById("newsletterPopupForm");
  var newsletterPopupBox = newsletterPopup.querySelector(".modal");
  var NEWSLETTER_SEEN_KEY = "raidersNewsletterSeen";

  function openNewsletterPopup() {
    if (modal.classList.contains("open")) return;
    newsletterPopup.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeNewsletterPopup() {
    newsletterPopup.classList.remove("open");
    document.body.style.overflow = "";
    try { localStorage.setItem(NEWSLETTER_SEEN_KEY, "1"); } catch (e) {}
  }

  var alreadySeen = false;
  try { alreadySeen = localStorage.getItem(NEWSLETTER_SEEN_KEY) === "1"; } catch (e) {}

  if (!alreadySeen) {
    setTimeout(openNewsletterPopup, 10000);
  }

  newsletterPopupClose.addEventListener("click", closeNewsletterPopup);
  newsletterPopup.addEventListener("click", function (e) {
    if (e.target === newsletterPopup) closeNewsletterPopup();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && newsletterPopup.classList.contains("open")) closeNewsletterPopup();
  });

  newsletterPopupForm.addEventListener("submit", function (e) {
    e.preventDefault();
    newsletterPopupBox.classList.add("success");
    try { localStorage.setItem(NEWSLETTER_SEEN_KEY, "1"); } catch (e) {}
  });

  /* ---------------- Footer newsletter form ---------------- */
  var footerNewsletterForm = document.getElementById("footerNewsletterForm");
  if (footerNewsletterForm) {
    footerNewsletterForm.addEventListener("submit", function (e) {
      e.preventDefault();
      footerNewsletterForm.classList.add("success");
    });
  }
})();
