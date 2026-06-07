/**
 * Shared font options & localStorage helpers for Dua Reader + Settings pages.
 */
const DuaSettings = (function () {
    const STORAGE_KEYS = {
        arabicFontSize: 'arabicFontSize',
        translationFontSize: 'translationFontSize',
        gujaratiArabicFontSize: 'gujaratiArabicFontSize',
        duaNameFontSize: 'duaNameFontSize',
        arabicFontFamily: 'arabicFontFamily',
        translationFontFamily: 'translationFontFamily',
        gujaratiArabicFontFamily: 'gujaratiArabicFontFamily',
        duaNameFontFamily: 'duaNameFontFamily',
        showArabic: 'showArabic',
        showGujaratiArabic: 'showGujaratiArabic',
        showTranslation: 'showTranslation',
    };

    const FONT_SIZE_MIN = 1;
    const FONT_SIZE_MAX = 100;
    const FONT_SIZE_DEFAULT = 24;

    const ARABIC_FONTS = [
        {
            id: 'scheherazade',
            name: 'Scheherazade New',
            label: 'Indo-Pak Naskh (recommended)',
            family: "'Scheherazade New', 'Traditional Arabic', serif"
        },
        {
            id: 'noto-naskh',
            name: 'Noto Naskh Arabic',
            label: 'Clean Naskh',
            family: "'Noto Naskh Arabic', 'Traditional Arabic', serif"
        },
        {
            id: 'mirza',
            name: 'Mirza',
            label: 'Indo-Pak Naskh (book style)',
            family: "'Mirza', 'Traditional Arabic', serif"
        },
        {
            id: 'lateef',
            name: 'Lateef',
            label: 'South Asian Naskh',
            family: "'Lateef', 'Traditional Arabic', serif"
        },
        {
            id: 'markazi',
            name: 'Markazi Text',
            label: 'Readable Naskh',
            family: "'Markazi Text', 'Traditional Arabic', serif"
        },
        {
            id: 'amiri',
            name: 'Amiri',
            label: 'Classical literary Naskh',
            family: "'Amiri', 'Traditional Arabic', serif"
        },
        {
            id: 'aref-ruqaa',
            name: 'Aref Ruqaa',
            label: 'Ruqaa script',
            family: "'Aref Ruqaa', 'Traditional Arabic', serif"
        },
        {
            id: 'katibeh',
            name: 'Katibeh',
            label: 'Calligraphic Naskh',
            family: "'Katibeh', 'Traditional Arabic', serif"
        },
        {
            id: 'reem-kufi',
            name: 'Reem Kufi',
            label: 'Kufi geometric',
            family: "'Reem Kufi', 'Traditional Arabic', serif"
        },
        {
            id: 'rakkas',
            name: 'Rakkas',
            label: 'Bold display Kufi',
            family: "'Rakkas', 'Traditional Arabic', serif"
        },
        {
            id: 'el-messiri',
            name: 'El Messiri',
            label: 'Elegant modern Naskh',
            family: "'El Messiri', 'Traditional Arabic', serif"
        },
        {
            id: 'cairo',
            name: 'Cairo',
            label: 'Modern sans Arabic',
            family: "'Cairo', 'Traditional Arabic', sans-serif"
        },
        {
            id: 'noto-sans-arabic',
            name: 'Noto Sans Arabic',
            label: 'Clean sans Arabic',
            family: "'Noto Sans Arabic', 'Traditional Arabic', sans-serif"
        },
        {
            id: 'ibm-plex-arabic',
            name: 'IBM Plex Sans Arabic',
            label: 'Professional sans',
            family: "'IBM Plex Sans Arabic', 'Traditional Arabic', sans-serif"
        },
        {
            id: 'harmattan',
            name: 'Harmattan',
            label: 'Soft rounded Naskh',
            family: "'Harmattan', 'Traditional Arabic', serif"
        }
    ];

    const GUJARATI_ARABIC_FONTS = [
        {
            id: 'gujarati',
            name: 'Noto Sans Gujarati',
            label: 'Gujarati (recommended)',
            family: "'Noto Sans Gujarati', sans-serif"
        },
        {
            id: 'gujarati-serif',
            name: 'Noto Serif Gujarati',
            label: 'Gujarati serif / book style',
            family: "'Noto Serif Gujarati', serif"
        },
        {
            id: 'hind-vadodara',
            name: 'Hind Vadodara',
            label: 'Gujarati readable',
            family: "'Hind Vadodara', 'Noto Sans Gujarati', sans-serif"
        },
        {
            id: 'mukta-vaani',
            name: 'Mukta Vaani',
            label: 'Gujarati light',
            family: "'Mukta Vaani', 'Noto Sans Gujarati', sans-serif"
        },
        {
            id: 'lora',
            name: 'Lora',
            label: 'Latin fallback',
            family: "'Lora', serif"
        }
    ];

    const TRANSLATION_FONTS = [
        {
            id: 'gujarati',
            name: 'Noto Sans Gujarati',
            label: 'Gujarati',
            family: "'Noto Sans Gujarati', sans-serif"
        },
        {
            id: 'devanagari',
            name: 'Noto Sans Devanagari',
            label: 'Hindi / Marathi',
            family: "'Noto Sans Devanagari', sans-serif"
        },
        {
            id: 'bengali',
            name: 'Noto Sans Bengali',
            label: 'Bengali / Bangla',
            family: "'Noto Sans Bengali', sans-serif"
        },
        {
            id: 'urdu',
            name: 'Noto Nastaliq Urdu',
            label: 'Urdu (Nastaliq)',
            family: "'Noto Nastaliq Urdu', serif"
        },
        {
            id: 'tamil',
            name: 'Noto Sans Tamil',
            label: 'Tamil',
            family: "'Noto Sans Tamil', sans-serif"
        },
        {
            id: 'telugu',
            name: 'Noto Sans Telugu',
            label: 'Telugu',
            family: "'Noto Sans Telugu', sans-serif"
        },
        {
            id: 'lora',
            name: 'Lora',
            label: 'English / Latin',
            family: "'Lora', serif"
        }
    ];

    const DEFAULTS = {
        arabicFontFamily: 'scheherazade',
        gujaratiArabicFontFamily: 'gujarati',
        translationFontFamily: 'gujarati',
        duaNameFontFamily: 'scheherazade',
        arabicFontSize: FONT_SIZE_DEFAULT,
        gujaratiArabicFontSize: FONT_SIZE_DEFAULT,
        translationFontSize: FONT_SIZE_DEFAULT,
        duaNameFontSize: FONT_SIZE_DEFAULT,
        showArabic: true,
        showGujaratiArabic: true,
        showTranslation: true,
    };

    const PREVIEW = {
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ',
        gujaratiArabic: 'બિસ્મિલ્લાહિર રહમાનિર રહીમ',
        translation: 'અલ્લાહના નામથી જે અત્યંત કૃપાળુ, અત્યંત દયાળુ છે'
    };

    function clampFontSize(size) {
        const n = parseInt(size, 10);
        if (isNaN(n)) {
            return FONT_SIZE_MIN;
        }
        return Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, n));
    }

    function parseBool(value, defaultValue) {
        if (value === null || value === undefined || value === '') {
            return defaultValue;
        }
        return value === 'true' || value === true;
    }

    function findArabicFont(id) {
        return ARABIC_FONTS.find(function (f) { return f.id === id; }) || ARABIC_FONTS[0];
    }

    function findGujaratiArabicFont(id) {
        return GUJARATI_ARABIC_FONTS.find(function (f) { return f.id === id; }) || GUJARATI_ARABIC_FONTS[0];
    }

    function findTranslationFont(id) {
        return TRANSLATION_FONTS.find(function (f) { return f.id === id; }) || TRANSLATION_FONTS[0];
    }

    function getSettings() {
        return {
            arabicFontFamily: localStorage.getItem(STORAGE_KEYS.arabicFontFamily) || DEFAULTS.arabicFontFamily,
            gujaratiArabicFontFamily: localStorage.getItem(STORAGE_KEYS.gujaratiArabicFontFamily) || DEFAULTS.gujaratiArabicFontFamily,
            translationFontFamily: localStorage.getItem(STORAGE_KEYS.translationFontFamily) || DEFAULTS.translationFontFamily,
            duaNameFontFamily: localStorage.getItem(STORAGE_KEYS.duaNameFontFamily) || DEFAULTS.duaNameFontFamily,
            arabicFontSize: clampFontSize(localStorage.getItem(STORAGE_KEYS.arabicFontSize)),
            gujaratiArabicFontSize: clampFontSize(localStorage.getItem(STORAGE_KEYS.gujaratiArabicFontSize)),
            translationFontSize: clampFontSize(localStorage.getItem(STORAGE_KEYS.translationFontSize)),
            duaNameFontSize: clampFontSize(localStorage.getItem(STORAGE_KEYS.duaNameFontSize)),
            showArabic: parseBool(localStorage.getItem(STORAGE_KEYS.showArabic), DEFAULTS.showArabic),
            showGujaratiArabic: parseBool(localStorage.getItem(STORAGE_KEYS.showGujaratiArabic), DEFAULTS.showGujaratiArabic),
            showTranslation: parseBool(localStorage.getItem(STORAGE_KEYS.showTranslation), DEFAULTS.showTranslation),
        };
    }

    function saveSettings(settings) {
        localStorage.setItem(STORAGE_KEYS.arabicFontFamily, settings.arabicFontFamily);
        localStorage.setItem(STORAGE_KEYS.gujaratiArabicFontFamily, settings.gujaratiArabicFontFamily);
        localStorage.setItem(STORAGE_KEYS.translationFontFamily, settings.translationFontFamily);
        localStorage.setItem(STORAGE_KEYS.duaNameFontFamily, settings.duaNameFontFamily);
        localStorage.setItem(STORAGE_KEYS.arabicFontSize, String(clampFontSize(settings.arabicFontSize)));
        localStorage.setItem(STORAGE_KEYS.gujaratiArabicFontSize, String(clampFontSize(settings.gujaratiArabicFontSize)));
        localStorage.setItem(STORAGE_KEYS.translationFontSize, String(clampFontSize(settings.translationFontSize)));
        localStorage.setItem(STORAGE_KEYS.duaNameFontSize, String(clampFontSize(settings.duaNameFontSize)));
        localStorage.setItem(STORAGE_KEYS.showArabic, String(settings.showArabic));
        localStorage.setItem(STORAGE_KEYS.showGujaratiArabic, String(settings.showGujaratiArabic));
        localStorage.setItem(STORAGE_KEYS.showTranslation, String(settings.showTranslation));
    }

    function ensureInitialized() {
        if (!localStorage.getItem(STORAGE_KEYS.arabicFontFamily)) {
            localStorage.setItem(STORAGE_KEYS.arabicFontFamily, DEFAULTS.arabicFontFamily);
        }
        if (!localStorage.getItem(STORAGE_KEYS.gujaratiArabicFontFamily)) {
            localStorage.setItem(STORAGE_KEYS.gujaratiArabicFontFamily, DEFAULTS.gujaratiArabicFontFamily);
        }
        if (!localStorage.getItem(STORAGE_KEYS.translationFontFamily)) {
            localStorage.setItem(STORAGE_KEYS.translationFontFamily, DEFAULTS.translationFontFamily);
        }
        if (!localStorage.getItem(STORAGE_KEYS.duaNameFontFamily)) {
            localStorage.setItem(STORAGE_KEYS.duaNameFontFamily, DEFAULTS.duaNameFontFamily);
        }
        if (!localStorage.getItem(STORAGE_KEYS.arabicFontSize)) {
            localStorage.setItem(STORAGE_KEYS.arabicFontSize, String(DEFAULTS.arabicFontSize));
        }
        if (!localStorage.getItem(STORAGE_KEYS.gujaratiArabicFontSize)) {
            localStorage.setItem(STORAGE_KEYS.gujaratiArabicFontSize, String(DEFAULTS.gujaratiArabicFontSize));
        }
        if (!localStorage.getItem(STORAGE_KEYS.translationFontSize)) {
            localStorage.setItem(STORAGE_KEYS.translationFontSize, String(DEFAULTS.translationFontSize));
        }
        if (!localStorage.getItem(STORAGE_KEYS.duaNameFontSize)) {
            localStorage.setItem(STORAGE_KEYS.duaNameFontSize, String(DEFAULTS.duaNameFontSize));
        }
        if (!localStorage.getItem(STORAGE_KEYS.showArabic)) {
            localStorage.setItem(STORAGE_KEYS.showArabic, String(DEFAULTS.showArabic));
        }
        if (!localStorage.getItem(STORAGE_KEYS.showGujaratiArabic)) {
            localStorage.setItem(STORAGE_KEYS.showGujaratiArabic, String(DEFAULTS.showGujaratiArabic));
        }
        if (!localStorage.getItem(STORAGE_KEYS.showTranslation)) {
            localStorage.setItem(STORAGE_KEYS.showTranslation, String(DEFAULTS.showTranslation));
        }
    }

    function applyTypography(settings) {
        const arabicFont = findArabicFont(settings.arabicFontFamily);
        const gujaratiArabicFont = findGujaratiArabicFont(settings.gujaratiArabicFontFamily);
        const translationFont = findTranslationFont(settings.translationFontFamily);
        const duaNameFont = findArabicFont(settings.duaNameFontFamily);

        document.querySelectorAll('.arabic-text, .arabic-title').forEach(function (el) {
            el.style.fontFamily = arabicFont.family;
            if (el.classList.contains('arabic-text')) {
                el.style.fontSize = settings.arabicFontSize + 'px';
            }
        });

        document.querySelectorAll('.gujarati-arabic-text').forEach(function (el) {
            el.style.fontFamily = gujaratiArabicFont.family;
            el.style.fontSize = settings.gujaratiArabicFontSize + 'px';
        });

        document.querySelectorAll('.translation-text').forEach(function (el) {
            el.style.fontFamily = translationFont.family;
            el.style.fontSize = settings.translationFontSize + 'px';
        });

        document.querySelectorAll('.dua-name').forEach(function (el) {
            el.style.fontFamily = duaNameFont.family;
            el.style.fontSize = settings.duaNameFontSize + 'px';
        });
    }

    function populateSelect(selectEl, fonts, selectedId) {
        selectEl.innerHTML = '';
        fonts.forEach(function (font) {
            const option = document.createElement('option');
            option.value = font.id;
            option.textContent = font.name + ' — ' + font.label;
            if (font.id === selectedId) {
                option.selected = true;
            }
            selectEl.appendChild(option);
        });
    }

    return {
        STORAGE_KEYS: STORAGE_KEYS,
        FONT_SIZE_MIN: FONT_SIZE_MIN,
        FONT_SIZE_MAX: FONT_SIZE_MAX,
        ARABIC_FONTS: ARABIC_FONTS,
        GUJARATI_ARABIC_FONTS: GUJARATI_ARABIC_FONTS,
        TRANSLATION_FONTS: TRANSLATION_FONTS,
        DEFAULTS: DEFAULTS,
        clampFontSize: clampFontSize,
        PREVIEW: PREVIEW,
        findArabicFont: findArabicFont,
        findGujaratiArabicFont: findGujaratiArabicFont,
        findTranslationFont: findTranslationFont,
        getSettings: getSettings,
        saveSettings: saveSettings,
        ensureInitialized: ensureInitialized,
        applyTypography: applyTypography,
        populateSelect: populateSelect
    };
})();
