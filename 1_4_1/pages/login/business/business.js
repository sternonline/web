// Login Page Module Logic
$ms.registerModule('login/business', {
    name: 'Business Login Module',
    version: '1.4.1',
    init: function (container) {
        $ms.log('Initializing Business Login module...');
        this.bindEvents(container);
    },

    bindEvents: function (container) {
        var form = container.querySelector('#login-form');
        var errorAlert = container.querySelector('#login-error-alert');
        var submitBtn = container.querySelector('#login-submit-btn');

        if (!form) return;

        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            errorAlert.style.display = 'none';
            errorAlert.textContent = '';

            var originalBtnText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = $ms.i18n ? $ms.i18n.t('common.loading') : 'Loading...';

            var formData = new FormData(form);
            var payload = Object.fromEntries(formData.entries());

            try {
                var response = await fetch('auth/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                var result = await response.json();

                if (response.ok && result.status === 'success') {
                    // Login successful! Save token and user data
                    localStorage.setItem('ms_token', result.token);
                    localStorage.setItem('ms_user', JSON.stringify(result.user));

                    if ($ms.ui && $ms.ui.utils) {
                        $ms.ui.utils.notify($ms.i18n ? $ms.i18n.t('auth.login_success') : 'Login successful!', 'success');
                    }

                    // Reload the page. starter.js will pick up the token and enter auth mode automatically.
                    setTimeout(function () {
                        window.location.reload();
                    }, 500);
                } else {
                    // Show error
                    errorAlert.textContent = $ms.i18n ? $ms.i18n.t('auth.login_error') : (result.message || 'Login failed');
                    errorAlert.style.display = 'block';
                }
            } catch (err) {
                errorAlert.textContent = $ms.i18n ? $ms.i18n.t('common.error') : 'An error occurred during login';
                errorAlert.style.display = 'block';
                $ms.log('Login error: ' + err, 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        });
    },

    destroy: function () {
        $ms.log('Destroying Login module...');
    }
});
