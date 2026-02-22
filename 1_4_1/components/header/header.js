// 1_4_0/components/header/header.js
// Dropdown and interactive behaviours are handled automatically by $ms.ui in ms.js.
// This file only contains header-specific logic.

$ms.ready(function () {
    $ms.log('Header component script initialized');

    // --- Brand Link: Navigate home via SPA router ---
    var $brand = $('#ms-header-brand-link');
    if ($brand.length) {
        $brand.on('click', function (e) {
            e.preventDefault();
            if (window.msApp && $ms.isFunction(window.msApp.navigate)) {
                window.msApp.navigate('home');
            } else {
                $ms.page('home');
            }
        });
    }

    // --- Language Switcher Active State ---
    function updateLangSwitcherUI(lang) {
        var $langSwitcher = $('#ms-header-lang-switcher');
        if ($langSwitcher.length) {
            // Remove active classes from all items
            $langSwitcher.find('.ms-dropdown-item').removeClass('active ms-bg-light ms-fw-bold ms-text-primary');

            // Add active class to corresponding item based on data-lang attribute
            $langSwitcher.find('.ms-dropdown-item[data-lang="' + lang + '"]').addClass('active ms-bg-light ms-fw-bold ms-text-primary');
        }
    }

    // Run once on init to set the initial active language
    if ($ms.i18n && $ms.i18n.current) {
        updateLangSwitcherUI($ms.i18n.current);
    }

    // Listen for language changes
    document.addEventListener('ms:langchange', function (e) {
        updateLangSwitcherUI(e.detail.lang);
    });
});
