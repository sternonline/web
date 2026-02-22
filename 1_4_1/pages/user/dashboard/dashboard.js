// User Dashboard Module
$ms.registerModule('user/dashboard', {
    name: 'User Dashboard Module',
    version: '1.4.1',
    init: function (container, params) {
        $ms.log('Initializing User Dashboard module...');
        var user = window.app && window.app.user ? window.app.user : {};

        // Update welcome message
        var welcomeHeader = container.querySelector('#dashboard-welcome-msg');
        if (welcomeHeader) {
            welcomeHeader.textContent = ($ms.i18n ? $ms.i18n.t('dashboard.welcome') : 'Welcome back, ') + (user.name || 'User');
        }

        // Update role badge based on raw JWT data ($ms.user.role_id)
        var roleBadge = container.querySelector('#dashboard-role-badge');
        if (roleBadge) {
            var roleId = $ms.user.role_id;
            roleBadge.textContent = 'Role ID: ' + (roleId || 'N/A');
        }

        this.renderBranches(container);
        this.renderPermissions(container);
    },

    renderBranches: function (container) {
        var branchesContainer = container.querySelector('#dashboard-branches-container');
        var branchCountSpan = container.querySelector('#dashboard-branch-count');

        if (!branchesContainer) return;

        var branches = $ms.user && $ms.user.branches ? $ms.user.branches : [];
        if (branchCountSpan) branchCountSpan.textContent = branches.length + ' สาขา';

        if (branches.length === 0) {
            branchesContainer.innerHTML = '<div class="ms-p-4 ms-text-center ms-text-muted">ไม่พบข้อมูลสาขาที่รับผิดชอบ</div>';
            return;
        }

        var html = '<div class="ms-list-group ms-list-group-flush">';
        branches.forEach(function (branch) {
            var iconColor = branch.is_default ? 'text-primary' : 'text-secondary';
            var defaultBadge = branch.is_default ? '<span class="ms-badge ms-badge-primary ms-ms-2">เริ่มต้น</span>' : '';
            var accessBadgeColor = branch.access_level === 'admin' ? 'ms-badge-danger' : (branch.access_level === 'edit' ? 'ms-badge-warning' : 'ms-badge-secondary');

            html += '<div class="ms-list-group-item ms-d-flex ms-justify-content-between ms-align-items-center">' +
                '<div>' +
                '<i class="fa-solid fa-building ms-me-3 ' + iconColor + '"></i>' +
                '<strong>' + (branch.name_global || branch.name_local) + '</strong>' +
                defaultBadge +
                '<div class="ms-text-muted ms-fs-sm ms-ms-4">' + (branch.business_name_global || branch.database_name) + ' | รหัส: ' + branch.code_local + '</div>' +
                '</div>' +
                '<span class="ms-badge ' + accessBadgeColor + '">' + branch.access_level.toUpperCase() + '</span>' +
                '</div>';
        });
        html += '</div>';

        branchesContainer.innerHTML = html;
    },

    renderPermissions: function (container) {
        var permsContainer = container.querySelector('#dashboard-permissions-container');
        if (!permsContainer) return;

        var menus = $ms.user && $ms.user.menu ? $ms.user.menu : [];

        if (menus.length === 0) {
            permsContainer.innerHTML = '<div class="ms-p-4 ms-text-center ms-text-muted">ไม่มีสิทธิ์ในการเข้าถึงหน้าต่างใดๆ</div>';
            return;
        }

        var html = '<div class="ms-list-group ms-list-group-flush">';
        menus.forEach(function (menu) {
            // Check abilities from permissions map
            var perms = ($ms.user.permissions && $ms.user.permissions[menu.key]) || {};
            var rightsHtml = '';
            if (perms.create) rightsHtml += '<span class="ms-badge ms-badge-success ms-me-1 ms-fs-xs">Create</span>';
            if (perms.edit) rightsHtml += '<span class="ms-badge ms-badge-warning ms-me-1 ms-fs-xs">Edit</span>';
            if (perms.delete) rightsHtml += '<span class="ms-badge ms-badge-danger ms-fs-xs">Delete</span>';

            html += '<div class="ms-list-group-item">' +
                '<div class="ms-d-flex ms-justify-content-between ms-align-items-center">' +
                '<div>' +
                '<i class="' + (menu.icon || 'fa-solid fa-file') + ' ms-me-3 ms-text-primary"></i>' +
                '<strong>' + (menu.i18n ? '<span data-ms-i18n="' + menu.i18n + '">' + menu.key + '</span>' : menu.key) + '</strong>' +
                '<div class="ms-text-muted ms-fs-sm ms-ms-4">URL: /' + menu.url + '</div>' +
                '</div>' +
                '<div>' + rightsHtml + '</div>' +
                '</div>';

            // Render children if any
            if (menu.children && menu.children.length > 0) {
                html += '<div class="ms-bg-light ms-p-2 ms-mt-2 ms-rounded ms-ms-4 border-start border-3 border-primary">';
                menu.children.forEach(function (child) {
                    var childPerms = ($ms.user.permissions && $ms.user.permissions[child.key]) || {};
                    var cRightsHtml = '';
                    if (childPerms.create) cRightsHtml += '<span class="ms-badge ms-badge-success ms-me-1" style="font-size: 0.6rem;">C</span>';
                    if (childPerms.edit) cRightsHtml += '<span class="ms-badge ms-badge-warning ms-me-1" style="font-size: 0.6rem;">E</span>';
                    if (childPerms.delete) cRightsHtml += '<span class="ms-badge ms-badge-danger" style="font-size: 0.6rem;">D</span>';

                    html += '<div class="ms-d-flex ms-justify-content-between ms-align-items-center ms-py-1">' +
                        '<span><i class="' + (child.icon || 'fa-solid fa-angle-right') + ' ms-me-2 ms-text-secondary ms-fs-sm"></i>' + child.key + '</span>' +
                        '<div>' + cRightsHtml + '</div>' +
                        '</div>';
                });
                html += '</div>';
            }
            html += '</div>';
        });
        html += '</div>';

        permsContainer.innerHTML = html;

        // Trigger translation parse for newly added elements
        if ($ms.i18n) {
            $ms.i18n.apply(permsContainer);
        }
    },

    destroy: function () {
        $ms.log('Destroying User Dashboard module...');
    }
});
