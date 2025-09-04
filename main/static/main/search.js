document.addEventListener('DOMContentLoaded', function() {
    
    const searchBtn = document.querySelector('.search-btn');
    const searchModal = document.getElementById('search-modal');
    const searchModalBg = document.querySelector('.search-modal-bg');
    const searchModalClose = document.getElementById('search-modal-close');
    const searchInput = document.getElementById('search-modal-input');
    const searchForm = document.getElementById('search-modal-form');
    
    let suggestionsBox = document.getElementById('search-suggestions');
    if (!suggestionsBox && searchInput && searchInput.parentNode) {
        suggestionsBox = document.createElement('div');
        suggestionsBox.id = 'search-suggestions';
        suggestionsBox.className = 'search-suggestions-box';
        searchInput.parentNode.appendChild(suggestionsBox);
    }
    let suggestions = [];
    let activeSuggestion = -1;

    function openSearchModal() {
        sessionStorage.setItem('scrolly', String(window.scrollY));
        sessionStorage.setItem('scrollx', String(window.scrollX));
        sessionStorage.setItem('hash', window.location.hash || '');
        sessionStorage.setItem('path', window.location.pathname || '');
        sessionStorage.setItem('query', window.location.search || '');
        sessionStorage.setItem('href', window.location.href || '');
        sessionStorage.setItem('origin', window.location.origin || '');
        sessionStorage.setItem('host', window.location.host || '');
        sessionStorage.setItem('hostname', window.location.hostname || '');
        sessionStorage.setItem('protocol', window.location.protocol || '');
        sessionStorage.setItem('port', window.location.port || '');
        searchModal.classList.add('active');
        setTimeout(() => { searchInput && searchInput.focus(); }, 120);
        document.body.style.overflow = 'hidden';
    }
    function closeSearchModal() {
        searchModal.classList.remove('active');
        if (suggestionsBox) suggestionsBox.innerHTML = '';
        document.body.style.overflow = '';
    }
    if (searchBtn) searchBtn.addEventListener('click', openSearchModal);
    if (searchModalBg) searchModalBg.addEventListener('click', closeSearchModal);
    if (searchModalClose) searchModalClose.addEventListener('click', closeSearchModal);
    document.addEventListener('keydown', function(e) {
        if (searchModal.classList.contains('active')) {
            if (e.key === 'Escape' || e.key === 'Esc') closeSearchModal();
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (suggestions.length > 0) {
                    activeSuggestion = (activeSuggestion + 1) % suggestions.length;
                    updateActiveSuggestion();
                }
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (suggestions.length > 0) {
                    activeSuggestion = (activeSuggestion - 1 + suggestions.length) % suggestions.length;
                    updateActiveSuggestion();
                }
            }
            if (e.key === 'Enter' && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
                window.location.href = suggestions[activeSuggestion].url;
            }
        }
    });
    function updateActiveSuggestion() {
        const items = suggestionsBox.querySelectorAll('.search-suggestion-item');
        items.forEach((el, idx) => {
            if (idx === activeSuggestion) el.classList.add('active');
            else el.classList.remove('active');
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const q = searchInput.value.trim();
            if (q.length < 2) {
                if (suggestionsBox) {
                    suggestionsBox.innerHTML = '';
                    suggestionsBox.style.display = 'none';
                }
                suggestions = [];
                return;
            }
            fetch(`/search_suggestions/?q=${encodeURIComponent(q)}`)
                .then(r => r.json())
                .then(data => {
                    suggestions = data.suggestions || [];
                    activeSuggestion = -1;
                    if (suggestionsBox) {
                        if (suggestions.length === 0) {
                            suggestionsBox.innerHTML = '';
                            suggestionsBox.style.display = 'none';
                        } else {
                            suggestionsBox.innerHTML = suggestions.map(item => {
                                let title = item.title.replace(new RegExp(q, 'gi'), match => `<mark>${match}</mark>`);
                                return `<div class=\"search-suggestion-item\" tabindex=\"0\" data-url=\"${item.url}\">${title}</div>`;
                            }).join('');
                            suggestionsBox.style.display = 'block';
                        }
                    }
                });
        });
        if (suggestionsBox) {
            suggestionsBox.addEventListener('mousedown', function(e) {
                const item = e.target.closest('.search-suggestion-item');
                if (item) {
                    window.location.href = item.getAttribute('data-url');
                }
            });
        }
    }
    
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const q = searchInput.value.trim();
            if (q.length > 0) {
                window.location.href = `/search/?q=${encodeURIComponent(q)}`;
            }
        });
    }

    
    const accessBtn = document.getElementById('accessibility-btn');
    const accessModal = document.getElementById('accessibility-modal');
    const accessModalBg = document.querySelector('.accessibility-modal-bg');
    const accessModalClose = document.getElementById('accessibility-modal-close');
    const accessModalReset = document.getElementById('accessibility-modal-reset');
    if (accessBtn) {
        accessBtn.addEventListener('click', function(e) {
            if (e.target.closest('svg')) {
                accessModal.classList.add('active');
            }
        });
    }
    function closeAccessModal() {
        accessModal.classList.remove('active');
    }
    if (accessModalBg) accessModalBg.addEventListener('click', closeAccessModal);
    if (accessModalClose) accessModalClose.addEventListener('click', closeAccessModal);
    document.addEventListener('keydown', function(e) {
        if (accessModal.classList.contains('active') && (e.key === 'Escape' || e.key === 'Esc')) {
            closeAccessModal();
        }
    });
    
    const root = document.body;
    const contrastBtns = document.querySelectorAll('.accessibility-btn-contrast');
    let activeContrast = '';
    // Accessibility settings persistence helpers
    const ACCESS_STORAGE_KEY = 'accessibilitySettings';
    function loadAccessSettings() {
        try {
            const raw = localStorage.getItem(ACCESS_STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }
    function saveAccessSettings(settings) {
        try {
            localStorage.setItem(ACCESS_STORAGE_KEY, JSON.stringify(settings));
        } catch (e) {}
    }
    function applyAccessSettings(settings) {
        // Apply contrast class
        root.classList.remove('access-negative','access-mono','access-dark','access-light','access-faded','access-bright','access-links','access-headers');
        if (settings.contrast && ['negative','mono','dark','light','faded','bright','links','headers'].includes(settings.contrast)) {
            root.classList.add('access-' + settings.contrast);
            activeContrast = settings.contrast;
            contrastBtns.forEach(b => {
                if (b.getAttribute('data-mode') === settings.contrast) b.classList.add('active');
                else b.classList.remove('active');
            });
        }
        // Apply sliders
        const fs = document.getElementById('access-font-size');
        const fsVal = document.getElementById('access-font-size-value');
        if (fs && fsVal && settings.fontSize) {
            fs.value = settings.fontSize;
            fsVal.textContent = settings.fontSize + '%';
            root.style.fontSize = (settings.fontSize/100) + 'em';
        }
        const lh = document.getElementById('access-line-height');
        const lhVal = document.getElementById('access-line-height-value');
        if (lh && lhVal && settings.lineHeight) {
            lh.value = settings.lineHeight;
            lhVal.textContent = settings.lineHeight + '%';
            root.style.lineHeight = (settings.lineHeight/100*1.2).toFixed(2);
        }
        const ls = document.getElementById('access-letter-spacing');
        const lsVal = document.getElementById('access-letter-spacing-value');
        if (ls && lsVal && settings.letterSpacing) {
            ls.value = settings.letterSpacing;
            lsVal.textContent = settings.letterSpacing + '%';
            root.style.letterSpacing = ((settings.letterSpacing-100)/100*0.1).toFixed(3) + 'em';
        }
    }

    // Restore settings on load
    const initialSettings = loadAccessSettings();
    applyAccessSettings(initialSettings);
    contrastBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            contrastBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const mode = btn.getAttribute('data-mode');
            root.classList.remove('access-negative','access-mono','access-dark','access-light','access-faded','access-bright','access-links','access-headers');
            if (['negative','mono','dark','light','faded','bright','links','headers'].includes(mode)) {
                root.classList.add('access-' + mode);
                activeContrast = mode;
                const s = loadAccessSettings();
                s.contrast = mode;
                saveAccessSettings(s);
            } else {
                activeContrast = '';
                const s = loadAccessSettings();
                delete s.contrast;
                saveAccessSettings(s);
            }
        });
    });
    function updateSlider(id, cssVar, valueId, unit='%') {
        const slider = document.getElementById(id);
        const valueSpan = document.getElementById(valueId);
        if (slider && valueSpan) {
            slider.addEventListener('input', function() {
                let val = slider.value;
                valueSpan.textContent = val + unit;
                if (cssVar === '--access-font-size') root.style.fontSize = (val/100) + 'em';
                if (cssVar === '--access-line-height') root.style.lineHeight = (val/100*1.2).toFixed(2);
                if (cssVar === '--access-letter-spacing') root.style.letterSpacing = ((val-100)/100*0.1).toFixed(3) + 'em';
                const s = loadAccessSettings();
                if (id === 'access-font-size') s.fontSize = Number(val);
                if (id === 'access-line-height') s.lineHeight = Number(val);
                if (id === 'access-letter-spacing') s.letterSpacing = Number(val);
                saveAccessSettings(s);
            });
        }
    }
    updateSlider('access-font-size', '--access-font-size', 'access-font-size-value');
    updateSlider('access-line-height', '--access-line-height', 'access-line-height-value');
    updateSlider('access-letter-spacing', '--access-letter-spacing', 'access-letter-spacing-value');
    if (accessModalReset) {
        accessModalReset.addEventListener('click', function() {
            root.classList.remove('access-negative','access-mono','access-dark','access-light','access-faded','access-bright','access-links','access-headers');
            contrastBtns.forEach(b => b.classList.remove('active'));
            document.getElementById('access-font-size').value = 100;
            document.getElementById('access-font-size-value').textContent = '100%';
            document.getElementById('access-line-height').value = 100;
            document.getElementById('access-line-height-value').textContent = '100%';
            document.getElementById('access-letter-spacing').value = 100;
            document.getElementById('access-letter-spacing-value').textContent = '100%';
            root.style.fontSize = '';
            root.style.lineHeight = '';
            root.style.letterSpacing = '';
            try { localStorage.removeItem(ACCESS_STORAGE_KEY); } catch (e) {}
        });
    }

    
    const scrollBtn = document.getElementById('scroll-to-top');
    function toggleScrollBtn() {
        if (window.scrollY > 200) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    }
    window.addEventListener('scroll', toggleScrollBtn);
    if (scrollBtn) {
        scrollBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
