// Register Page Module Logic
$ms.moduleRegistry.register('register', {
    name: 'Register Page Module',
    version: '1.4.0',
    init: function(container) {
        $ms.core.log('Initializing Register module...');
        this.renderForm();
    },
    
    renderForm: function() {
        var formContainer = document.getElementById('register-form-container');
        if (!formContainer) return;
        
        var form = document.createElement('form');
        
        var row1 = document.createElement('div');
        row1.className = 'ms-row';
        var col1 = document.createElement('div');
        col1.className = 'ms-col-6';
        var col2 = document.createElement('div');
        col2.className = 'ms-col-6';
        
        var nameInput = $ms.ui.create('input', {
            label: 'Business Name',
            type: 'text',
            placeholder: 'e.g. My Awesome Shop'
        });
        col1.appendChild(nameInput);
        
        col2.appendChild($ms.ui.create('input', {
            label: 'Business Category',
            type: 'text',
            placeholder: 'e.g. Food & Beverage'
        }));
        
        row1.appendChild(col1);
        row1.appendChild(col2);
        form.appendChild(row1);
        
        form.appendChild($ms.ui.create('input', {
            label: 'Email Address',
            type: 'email',
            placeholder: 'Contact email'
        }));
        
        var row2 = document.createElement('div');
        row2.className = 'ms-row';
        var col3 = document.createElement('div');
        col3.className = 'ms-col-6';
        var col4 = document.createElement('div');
        col4.className = 'ms-col-6';
        
        col3.appendChild($ms.ui.create('input', {
            label: 'Password',
            type: 'password'
        }));
        
        col4.appendChild($ms.ui.create('input', {
            label: 'Confirm Password',
            type: 'password'
        }));
        
        row2.appendChild(col3);
        row2.appendChild(col4);
        form.appendChild(row2);
        
        var btn = $ms.ui.create('button', {
            text: 'Create Account',
            type: 'success',
            size: 'lg',
            block: true,
            click: function(e) {
                e.preventDefault();
                var bizNameInput = nameInput.querySelector('input');
                var bizName = bizNameInput ? bizNameInput.value : 'New Business';
                
                $ms.ui.utils.notify('Registration successful!', 'success');
                
                // Use global app context to simulate auto login
                if (window.app && typeof window.app.login === 'function') {
                    setTimeout(function() {
                        window.app.login({
                            name: bizName || 'New Business',
                            email: 'new@example.com'
                        });
                    }, 1000);
                } else {
                    $ms.core.log('Global app context not found for register.', 'error');
                }
            }
        });
        
        btn.className += ' ms-mt-4';
        form.appendChild(btn);
        
        formContainer.innerHTML = '';
        formContainer.appendChild(form);
    },
    
    destroy: function() {
        $ms.core.log('Destroying Register module...');
    }
});
