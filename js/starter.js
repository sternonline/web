// starter.js - Application Startup and Authentication

(function (global) {
    'use strict';

    var AppStarter = {

        _basePath: '1_4_0', // Default fallback
        _versionInfo: null,

        // Resolve active version from DB before anything else
        resolveVersion: async function () {
            $ms.log('[1a] AppStarter.resolveVersion(): ตรวจสอบเวอร์ชันระบบจาก API');
            try {
                var response = await fetch('auth/version.php');
                var result = await response.json();
                if (response.ok && result.status === 'success') {
                    this._basePath = result.version.folder;
                    this._versionInfo = result.version;
                    var envLabel = result.version.is_local ? ' [Local]' : (result.version.is_dev ? ' [Dev]' : ' [Production]');
                    $ms.log('    >> Version resolved: ' + this._basePath + ' (' + result.version.semantic + ' build ' + result.version.build + ')' + envLabel);
                } else {
                    $ms.log('    >> API คืนค่า error, ใช้ fallback: ' + this._basePath, 'warn');
                }
            } catch (err) {
                $ms.log('    >> ไม่สามารถตรวจสอบเวอร์ชันได้, ใช้ fallback: ' + this._basePath + ' (' + err + ')', 'error');
            }
        },

        // Initialize the app starter
        init: async function (callback) {
            $ms.log('[1] AppStarter.init(): เริ่มต้นการทำงานของระบบ');

            var startTime = Date.now();

            // Always resolve version first so layout uses correct paths
            await this.resolveVersion();

            // The token is the single source of truth. We let verifyWithAPI handle the checks.
            var authResult = await this.verifyWithAPI();
            var isValid = authResult.isValid;
            var user = authResult.user;

            $ms.log('[4] AppStarter.init(): ได้รับผลลัพธ์จาก verifyWithAPI -> isValid: ' + isValid);

            // Ensure loader shows for at least 1500ms for smooth transition
            var elapsed = Date.now() - startTime;
            if (elapsed < 1500) {
                await new Promise(resolve => setTimeout(resolve, 1500 - elapsed));
            }

            // 1.5 โหลด app.js (Role Manager) แบบไดนามิกถ้าล็อกอินแล้ว ก่อนจะซ่อนหน้าจอโหลด
            if (isValid) {
                // เปลี่ยนข้อความโหลดดิ้งก่อนจะเริ่มดึงข้อมูล (ตามคำขอเพื่อให้ค้างหน้าจอเป็นข้อความนี้ระหว่างประมวลผล)
                var loaderText = document.querySelector('.ms-loader-text');
                if (loaderText) {
                    loaderText.setAttribute('data-ms-i18n', 'loader.preparing_user');
                    if ($ms.i18n) $ms.i18n.apply(loaderText.parentElement);
                }
                $ms.log('[AppStarter] พบสิทธิ์ที่ไม่ใช่ Guest: ค้าง Loading ไว้เป็น (กำลังเตรียมข้อมูล user) และเริ่มดึงข้อมูล Branches & Permissions...');

                await new Promise(function (resolve) {
                    var vParam = AppStarter._versionInfo ? '?v=' + AppStarter._versionInfo.semantic + '.' + AppStarter._versionInfo.build : ('?v=' + Date.now());
                    $ms.log('[AppStarter] โหลด app.js (Role Manager) แบบไดนามิก...');
                    var roleScript = document.createElement('script');
                    roleScript.src = 'js/app.js' + vParam;
                    roleScript.onload = async function () {
                        $ms.log('[AppStarter] โหลด app.js สำเร็จ กำลังเริ่ม $ms.user...');
                        if ($ms.user && typeof $ms.user.init === 'function') {
                            await $ms.user.init(user);
                        }
                        resolve();
                    };
                    roleScript.onerror = function () {
                        $ms.log('[AppStarter] ล้มเหลวในการโหลด app.js', 'error');
                        resolve();
                    };
                    document.body.appendChild(roleScript);
                });
            } else {
                // Initialize guest structure for unauthenticated users
                if (!$ms.user) {
                    $ms.user = {
                        type: 'guest',
                        isBusiness: function () { return false; },
                        isCustomer: function () { return false; },
                        isGuest: function () { return true; }
                    };
                }
            }

            // 2. ลบ loading screen ออก
            $ms.log('[5] AppStarter.init(): ลบหน้าต่าง Loading Screen');
            this.hideLoader();

            // 3. นำเข้า components
            $ms.log('[6] AppStarter.init(): โหลด Layout Components...');
            await this.loadLayout();

            // Configure navigation based on user status
            this.buildNavigation(user);

            // Determine target page from URL or fallback to 'home'
            var urlParams = new URLSearchParams(window.location.search);
            var targetPage = urlParams.get('page') || 'home';

            // Extract any other parameters
            var pageParams = {};
            urlParams.forEach(function (value, key) {
                if (key !== 'page') {
                    pageParams[key] = value;
                }
            });

            // Redirect guests away from auth-only pages if they try to access them directly
            if (!isValid && ['dashboard', 'profile', 'account/dashboard'].indexOf(targetPage) !== -1) {
                targetPage = 'login/business';
            }

            // Redirect logged-in users away from auth pages (login/register) to their dashboard
            if (isValid && ['login', 'login/business', 'register'].indexOf(targetPage) !== -1) {
                targetPage = 'account/dashboard';
            }

            // Expose minimal app state for components like home.js to use
            if (!window.msApp) window.msApp = {};
            if (!window.app) window.app = window.msApp;

            window.app.isLoggedIn = isValid;
            window.app.user = user;

            // 4. นำทางไปยังเป้าหมาย
            if (isValid) {
                $ms.log('[7] AppStarter.init() [Auth]: ระบบตรวจสอบผ่าน นำทางไปยังหน้า ' + targetPage);
            } else {
                $ms.log('[7] AppStarter.init() [Guest]: นำทางไปยังหน้า ' + targetPage);
            }

            if ($ms.isFunction(window.app.navigate)) {
                window.app.navigate(targetPage, pageParams);
            } else if ($ms.isFunction($ms.page)) {
                $ms.page(targetPage, pageParams);
            }

            // Trigger callback
            if ($ms.isFunction(callback)) {
                callback(isValid, user);
            }
        },

        // Verify token via API
        verifyWithAPI: async function () {
            $ms.log('[2] AppStarter.verifyWithAPI(): กำลังอ่าน ms_token จาก localStorage');
            var token = localStorage.getItem('ms_token');
            if (!token) {
                $ms.log('    >> ไม่พบ token ในระบบ ทิ้งเข้า guest mode ทันที');
                return { isValid: false, user: null };
            }

            $ms.log('    >> พบ token ลับเตรียมส่งไปตรวจที่ auth/verify.php');
            try {
                var response = await fetch('auth/verify.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token: token })
                });

                var result = await response.json();
                $ms.log('[3] AppStarter.verifyWithAPI(): ได้รับการตอบกลับจาก API -> status: ' + result.status);

                if (response.ok && result.status === 'success') {
                    $ms.log('    >> Token ถูกต้อง! กำลังอัปเดตข้อมูล user ลง localStorage');
                    localStorage.setItem('ms_user', JSON.stringify(result.user));
                    return { isValid: true, user: result.user };
                } else {
                    $ms.log('    >> Token ไม่ถูกต้องหรือถูกปฏิเสธ: ' + result.message, 'warn');
                    return { isValid: false, user: null };
                }
            } catch (error) {
                $ms.log('    >> เกิดข้อผิดพลาดในการเชื่อมต่อ: ' + error, 'error');
                return { isValid: false, user: null };
            }
        },

        // Navigate — thin alias over $ms.page() (loader handles content)
        navigate: function (page, params) {
            params = params || {};

            // Protect routes — redirect logged-in users away from auth pages
            if ((page === 'login/business' || page === 'register') && window.app && window.app.isLoggedIn) {
                $ms.page('user/dashboard');
                return;
            }

            // Pre-intercept account/ to user/ without changing the DB
            if (page && page.startsWith('account/')) {
                page = page.replace(/^account\//, 'user/');
            }

            // Hide mobile menu if open (assumes jQuery is available globally)
            if (window.$) {
                $('#navbar-menu').removeClass('show');
            }

            $ms.page(page, params);
        },

        // Fetch and inject page HTML / CSS / JS — cache-aware
        // Behaviour:
        //   • Not loaded yet          → full fetch + inject + init()
        //   • Already loaded + params → skip fetch, re-run init(params)
        //   • Already loaded, no params → skip entirely (section already in DOM)
        loadPageModule: function (page, params) {
            var basePathStr = AppStarter._basePath;
            var safeId = page.replace(/\//g, '_');
            var container = document.getElementById(safeId);
            if (!container) {
                $ms.log('[AppStarter.loadPageModule]: ไม่พบ section #' + safeId + ' ใน DOM', 'warn');
                return;
            }

            var hasParams = params && Object.keys(params).length > 0;

            // Already loaded
            if ($ms._loadedPages[page]) {
                if (hasParams) {
                    var mod = $ms.getModule(page);
                    if (mod && typeof mod.init === 'function') {
                        $ms.log('[AppStarter.loadPageModule]: ' + page + ' (cached) re-run init() with params');
                        mod.init(container, params);
                    }
                } else {
                    $ms.log('[AppStarter.loadPageModule]: ' + page + ' (cached) — section already in DOM');
                }
                return;
            }

            // First load
            var pageName = page.split('/').pop();
            var basePath = basePathStr + '/pages/' + page + '/';
            var versionParam = AppStarter._versionInfo ? '?v=' + AppStarter._versionInfo.semantic + '.' + AppStarter._versionInfo.build : ('?v=' + Date.now());
            var htmlUrl = basePath + pageName + '.html' + versionParam;
            var cssUrl = basePath + pageName + '.css' + versionParam;
            var jsUrl = basePath + pageName + '.js' + versionParam;

            $ms.log('[AppStarter.loadPageModule]: กำลังโหลด ' + htmlUrl);

            fetch(htmlUrl)
                .then(function (r) {
                    if (!r.ok) throw new Error(page + '.html not found (' + r.status + ')');
                    return r.text();
                })
                .then(function (html) {
                    container.innerHTML = html;

                    // CSS (non-blocking)
                    var link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = cssUrl;
                    document.head.appendChild(link);

                    // JS → init()
                    var script = document.createElement('script');
                    script.src = jsUrl;
                    script.onload = function () {
                        $ms._loadedPages[page] = true;
                        var mod = $ms.getModule(page);
                        if (mod && typeof mod.init === 'function') {
                            mod.init(container, params);
                        }
                        // Translate any data-ms-i18n elements in the newly loaded page
                        if ($ms.i18n) $ms.i18n.apply(container);
                        $ms.log('[AppStarter.loadPageModule]: ' + page + ' โหลดสำเร็จ');
                    };
                    document.body.appendChild(script);
                })
                .catch(function (err) {
                    container.innerHTML = '<div class="ms-alert ms-alert-danger">ไม่พบหน้า: ' + page + '</div>';
                    $ms.log('[AppStarter.loadPageModule] Error: ' + err, 'error');
                });
        },

        // ── Load Base Layout Components ─────────────────────────────────────
        // 3-zone header: brand | #ms-header-main-nav | #ms-header-account-menu
        loadLayout: async function () {
            var loader = document.getElementById('ms-loader');
            if (!loader) {
                $ms.log('loadLayout: ไม่พบ #ms-loader ใน DOM', 'error');
                return;
            }

            try {
                var vParam = this._versionInfo ? '?v=' + this._versionInfo.semantic + '.' + this._versionInfo.build : ('?v=' + Date.now());

                // ── 1. Header skeleton (defines the 3 zones) ──────────────
                var headerHtml = await fetch(this._basePath + '/components/header/header.html' + vParam).then(function (r) { return r.text(); });
                loader.insertAdjacentHTML('beforebegin', headerHtml);

                // ── 1a. Right zone: account button + lang switcher in one <ul> ──
                var accountHtml = await fetch(this._basePath + '/components/header/user_button.html' + vParam).then(function (r) { return r.text(); });
                var langHtml = await fetch(this._basePath + '/components/header/lang_switcher.html' + vParam).then(function (r) { return r.text(); });

                // user_button.html is now an <li>, header.html holds the <ul id="ms-header-user-menu">
                var accountMenu = document.getElementById('ms-header-user-menu');
                if (accountMenu) {
                    accountMenu.innerHTML = accountHtml;   // inject account li
                    accountMenu.insertAdjacentHTML('afterbegin', langHtml); // prepend lang li
                }

                // ── 1b. Header JS (brand link, etc.) ──────────────────────
                var headerScript = document.createElement('script');
                headerScript.src = this._basePath + '/components/header/header.js' + vParam;
                document.body.appendChild(headerScript);

                // ── 2. Content area ───────────────────────────────────────
                var contentHtml = await fetch(this._basePath + '/components/content/content.html' + vParam).then(function (r) { return r.text(); });
                loader.insertAdjacentHTML('beforebegin', contentHtml);

                // ── 3. Footer ─────────────────────────────────────────────
                var footerHtml = await fetch(this._basePath + '/components/footer/footer.html' + vParam).then(function (r) { return r.text(); });
                loader.insertAdjacentHTML('beforebegin', footerHtml);

                // Apply i18n translations to all injected layout HTML
                if ($ms.i18n) $ms.i18n.apply();

                // Inject version text into footer
                var versionSpan = document.getElementById('ms-footer-version');
                if (versionSpan && this._versionInfo) {
                    var v = this._versionInfo;
                    var envLabel = v.is_local ? ' Local' : (v.is_dev ? ' Dev' : '');
                    versionSpan.textContent = 'v' + v.semantic + ' (Build ' + v.build + ')' + envLabel;
                }

                $ms.log('loadLayout: โหลด Layout ครบทั้งหมดแล้ว แถม Version เข้า Footer');
            } catch (err) {
                $ms.log('loadLayout Error: ' + err, 'error');
            }
        },

        // ── Build Navigation ────────────────────────────────────────────────
        // Populates the 3 header zones based on auth status.
        //
        // Zone map:
        //   #ms-header-brand-link   — always visible (handled by header.html)
        //   #ms-header-main-nav     — role-based menu (center)
        //   #ms-header-account-menu — lang + account (right, loaded by loadLayout)
        //
        // Guest:  main-nav cleared (or shows public links)
        // Auth:   patch avatar/name, load auth dropdown, then load role main-nav
        buildNavigation: function (user) {
            var mainNav = document.getElementById('ms-header-main-nav');

            if (!user) {
                // Guest: main-nav stays empty (can add public links here later)
                if (mainNav) mainNav.innerHTML = '';
                $ms.log('buildNavigation: Guest mode');
                return;
            }

            // ── Authenticated: patch account display ──────────────────────
            var initial = (user.name || user.username || 'U').charAt(0).toUpperCase();
            var displayName = user.name || user.username || 'User';

            var $avatar = $('#ms-header-user-avatar');
            var $name = $('#ms-header-user-name');
            var $dropdown = $('#ms-header-user-dropdown');

            if (!$avatar.length) {
                $ms.log('buildNavigation: ไม่พบ #ms-header-user-avatar ใน DOM', 'warn');
                return;
            }

            $avatar.text(initial);
            $name.removeAttr('data-ms-i18n').text(displayName);

            var vParam = this._versionInfo ? '?v=' + this._versionInfo.semantic + '.' + this._versionInfo.build : ('?v=' + Date.now());

            // Load auth dropdown items from HTML file
            fetch(this._basePath + '/components/header/user_dropdown_auth.html' + vParam)
                .then(function (r) { return r.text(); })
                .then(function (html) {
                    $dropdown.html(html);
                    if ($ms.i18n) $ms.i18n.apply($dropdown[0]);

                    $('#ms-header-user-logout').on('click', function (e) {
                        e.preventDefault();
                        $ms.resetAllPages();
                        localStorage.removeItem('ms_user');
                        localStorage.removeItem('ms_token');
                        window.location.reload();
                    });

                    // Trigger active state update for newly injected items
                    if ($ms.user && typeof $ms.user.updateActiveMainMenu === 'function') {
                        $ms.user.updateActiveMainMenu();
                    }

                    $ms.log('buildNavigation: โหลด auth dropdown สำเร็จ');
                })
                .catch(function (err) {
                    $ms.log('buildNavigation: โหลด dropdown ล้มเหลว — ' + err, 'error');
                });

            // ── Render Branch Switcher ──────────────────────────────────────
            if ($ms.user && typeof $ms.user.renderBranchSwitcher === 'function') {
                $ms.user.renderBranchSwitcher().catch(function (err) {
                    $ms.log('buildNavigation: Failed to render branch switcher — ' + err, 'error');
                });
            }

            // ── Render Main Menu based on Role ──────────────────────────────
            if ($ms.user && typeof $ms.user.renderMainMenu === 'function') {
                $ms.user.renderMainMenu();
            }

        },


        // Remove loading screen with fade-out
        hideLoader: function () {
            var $loader = $('#ms-loader');
            if ($loader.length) {
                $loader.addClass('ms-loading-hidden');
                setTimeout(function () { $loader.remove(); }, 500);
            }
        }

    }; // end AppStarter

    // Expose to global
    global.AppStarter = AppStarter;

    // Register loadPageModule as the default $ms page loader
    $ms.setPageLoader(AppStarter.loadPageModule.bind(AppStarter));

    // Auto-start — works whether loaded statically or injected dynamically
    $ms.ready(function () {
        $ms.log('[starter.js] DOM พร้อมแล้ว กำลังเริ่ม AppStarter...');
        AppStarter.init();
    });

})(typeof window !== 'undefined' ? window : this);
