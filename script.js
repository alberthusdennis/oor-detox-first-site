/**
 * OOR Detox Meaning - Aplikasi Lirik dan Makna Lagu
 * Clean Code Version + Custom Confirm Modal
 */

// ==========================================
// MODULE: Aplikasi Utama (IIFE)
// ==========================================
(function () {
  "use strict";

  // ==========================================
  // 1. KONSTANTA & STATE
  // ==========================================
  const STORAGE_KEY = "lyricFavorites";
  const DEFAULT_FILTER = "All";
  const FAVORITES_FILTER = "Favorites";

  let songsData = [];
  let currentFilter = DEFAULT_FILTER;

  // ==========================================
  // 2. DOM ELEMENTS (Caching)
  // ==========================================
  const dom = {
    songContainer: document.getElementById("songContainer"),
    categoryContainer: document.getElementById("categoryContainer"),
    searchInput: document.getElementById("searchInput"),
    modal: document.getElementById("songModal"),
    closeModal: document.querySelector(".close-btn"),
    loadingIndicator: document.getElementById("loadingIndicator"),
    modalTitle: document.getElementById("modalTitle"),
    modalArtist: document.getElementById("modalArtist"),
    modalGenre: document.getElementById("modalGenre"),
    modalImage: document.getElementById("modalImage"),
    modalLyrics: document.getElementById("modalLyrics"),
    modalMeaning: document.getElementById("modalMeaning"),
  };

  // Elemen modal konfirmasi kustom
  const confirmResetModal = document.getElementById("confirmResetModal");
  const confirmYesBtn = document.getElementById("confirmResetYes");
  const confirmNoBtn = document.getElementById("confirmResetNo");

  // ==========================================
  // 3. FAVORITE UTILITIES (localStorage)
  // ==========================================
  const favorites = {
    getAll: function () {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch {
        return [];
      }
    },
    save: function (favs) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
    },
    isFavorite: function (songTitle) {
      return this.getAll().includes(songTitle);
    },
    toggle: function (songTitle) {
      let favs = this.getAll();
      const isFav = favs.includes(songTitle);
      if (isFav) {
        favs = favs.filter((title) => title !== songTitle);
      } else {
        favs.push(songTitle);
      }
      this.save(favs);
      return !isFav;
    },
    // Fungsi baru: hapus semua favorit
    removeAll: function () {
      localStorage.removeItem(STORAGE_KEY);
    },
  };

  // ==========================================
  // 4. RENDER FUNCTIONS
  // ==========================================
  function escapeHtml(str) {
    if (!str) return "";
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
    };
    return str.replace(/[&<>]/g, function (m) {
      return map[m];
    });
  }

  function renderFilterButtons() {
    const genres = [
      DEFAULT_FILTER,
      ...new Set(songsData.map((song) => song.genre)),
    ];
    let buttonsHtml = genres
      .map((genre) => {
        const isActive = genre === currentFilter ? "active" : "";
        return `<button class="category-btn ${isActive}" data-filter="${genre}">${escapeHtml(genre)}</button>`;
      })
      .join("");
    const isFavActive = currentFilter === FAVORITES_FILTER ? "active" : "";
    buttonsHtml += `<button class="category-btn fav-category-btn ${isFavActive}" data-filter="${FAVORITES_FILTER}">♥ Favoritku</button>`;
    dom.categoryContainer.innerHTML = buttonsHtml;
  }

  function renderSongs() {
    const keyword = dom.searchInput.value.toLowerCase();
    const favList = favorites.getAll();
    const filteredSongs = songsData.filter((song) => {
      const matchesSearch =
        song.title.toLowerCase().includes(keyword) ||
        song.artist.toLowerCase().includes(keyword);
      let matchesFilter = false;
      if (currentFilter === DEFAULT_FILTER) {
        matchesFilter = true;
      } else if (currentFilter === FAVORITES_FILTER) {
        matchesFilter = favList.includes(song.title);
      } else {
        matchesFilter = song.genre === currentFilter;
      }
      return matchesSearch && matchesFilter;
    });
    if (filteredSongs.length === 0) {
      dom.songContainer.innerHTML =
        '<p class="no-results">Tidak ada lagu yang cocok.</p>';
      return;
    }
    const songsHtml = filteredSongs
      .map((song) => {
        const isFav = favorites.isFavorite(song.title) ? "active" : "";
        return `
          <div class="song-card" data-id="${escapeHtml(song.title)}">
            <button class="fav-btn ${isFav}" data-title="${escapeHtml(song.title)}">♥</button>
            <h2>${escapeHtml(song.title)}</h2>
            <span class="artist">${escapeHtml(song.artist)}</span>
            <span class="genre-badge">${escapeHtml(song.genre)}</span>
          </div>
        `;
      })
      .join("");
    dom.songContainer.innerHTML = songsHtml;
  }

  // ==========================================
  // 5. MODAL FUNCTIONS (lagu)
  // ==========================================
  function openModal(song) {
    dom.modalTitle.textContent = song.title;
    dom.modalArtist.textContent = song.artist;
    dom.modalGenre.textContent = song.genre;
    dom.modalImage.src = song.image || "";
    dom.modalImage.alt = `Cover ${song.title}`;
    dom.modalLyrics.textContent = song.lyrics || "Lirik tidak tersedia.";
    dom.modalMeaning.textContent = song.meaning || "Makna lagu tidak tersedia.";
    dom.modal.classList.add("show");
  }

  function closeModal() {
    dom.modal.classList.remove("show");
  }

  // ==========================================
  // 6. EVENT HANDLERS
  // ==========================================
  function onContainerClick(event) {
    const favBtn = event.target.closest(".fav-btn");
    if (favBtn) {
      event.stopPropagation();
      const songTitle = favBtn.dataset.title;
      if (songTitle) {
        const newFavStatus = favorites.toggle(songTitle);
        if (newFavStatus) {
          favBtn.classList.add("active");
        } else {
          favBtn.classList.remove("active");
        }
        if (currentFilter === FAVORITES_FILTER) {
          renderSongs();
        }
      }
      return;
    }
    const card = event.target.closest(".song-card");
    if (card && card.dataset.id) {
      const song = songsData.find((s) => s.title === card.dataset.id);
      if (song) openModal(song);
    }
  }

  function onFilterClick(event) {
    const btn = event.target.closest(".category-btn");
    if (!btn) return;
    const filter = btn.dataset.filter;
    if (!filter) return;
    document
      .querySelectorAll(".category-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = filter;
    renderSongs();
  }

  function onSearch() {
    renderSongs();
  }

  function onWindowClick(event) {
    if (event.target === dom.modal) {
      closeModal();
    }
    // Tutup modal konfirmasi jika klik di luar
    if (event.target === confirmResetModal) {
      closeConfirmModal();
    }
  }

  // ==========================================
  // 7. MODAL KONFIRMASI RESET FAVORIT (KUSTOM)
  // ==========================================
  function openConfirmModal() {
    if (confirmResetModal) {
      confirmResetModal.classList.add("show");
    }
  }

  function closeConfirmModal() {
    if (confirmResetModal) {
      confirmResetModal.classList.remove("show");
    }
  }

  function resetAllFavorites() {
    favorites.removeAll();
    renderSongs();
    closeConfirmModal();
    // Jika sedang dalam tampilan filter favorit, render ulang akan menampilkan pesan kosong
  }

  // ==========================================
  // 8. DATA FETCHING
  // ==========================================
  async function loadData() {
    if (dom.loadingIndicator) {
      dom.loadingIndicator.style.display = "block";
    }
    try {
      const response = await fetch("songs.json");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      songsData = await response.json();
      renderFilterButtons();
      renderSongs();
    } catch (error) {
      console.error("Gagal memuat data:", error);
      dom.songContainer.innerHTML =
        '<p class="no-results">Gagal memuat data. Coba lagi nanti.</p>';
    } finally {
      if (dom.loadingIndicator) {
        dom.loadingIndicator.style.display = "none";
      }
    }
  }

  // ==========================================
  // 9. SETUP TOMBOL RESET
  // ==========================================
  function setupResetButton() {
    const resetBtn = document.getElementById("resetFavBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", openConfirmModal);
    }
  }

  // ==========================================
  // 10. EVENT LISTENERS REGISTRATION
  // ==========================================
  function bindEvents() {
    dom.songContainer.addEventListener("click", onContainerClick);
    dom.categoryContainer.addEventListener("click", onFilterClick);
    dom.searchInput.addEventListener("input", onSearch);
    dom.closeModal.addEventListener("click", closeModal);
    window.addEventListener("click", onWindowClick);

    // Tombol ESC untuk semua modal
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (dom.modal.classList.contains("show")) closeModal();
        if (confirmResetModal && confirmResetModal.classList.contains("show"))
          closeConfirmModal();
      }
    });

    // Tombol konfirmasi
    if (confirmYesBtn) {
      confirmYesBtn.addEventListener("click", resetAllFavorites);
    }
    if (confirmNoBtn) {
      confirmNoBtn.addEventListener("click", closeConfirmModal);
    }
  }

  // ==========================================
  // 11. INITIALIZATION
  // ==========================================
  function init() {
    bindEvents();
    loadData();
    setupResetButton();
  }

  init();
})();