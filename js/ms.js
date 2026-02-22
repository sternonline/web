/**
 * MS Query - Complete Framework with $ms Namespace
 * Lightweight DOM manipulation and core system library
 */

(function (global) {
    'use strict';

    // Initialize global namespace
    global.$ms = global.$ms || {};

    // Core utilities

    // Version
    $ms.version = '1.0.0';

    // Type checking utilities
    $ms.isFunction = function (fn) {
        ;
        return typeof fn === 'function';
    },

        $ms.isObject = function (obj) {
            ;
            return obj !== null && typeof obj === 'object';
        },

        $ms.isArray = function (arr) {
            ;
            return Array.isArray(arr);
        },

        $ms.isString = function (str) {
            ;
            return typeof str === 'string';
        },

        // Extend object
        $ms.extend = function (target) {
            ;
            for (var i = 1; i < arguments.length; i++) {
                var source = arguments[i];
                for (var key in source) {
                    if (source.hasOwnProperty(key)) {
                        target[key] = source[key];
                    }
                }
            }
            return target;
        },

        // Simple logging system
        $ms.log = function (message, type) {
            ;
            type = type || 'info';
            var prefix = '[$ms]';

            switch (type) {
                case 'error':
                    console.error(prefix, message);
                    break;
                case 'warn':
                    console.warn(prefix, message);
                    break;
                case 'info':
                default:
                    console.log(prefix, message);
                    break;
            }
        }

    // Module registry
    $ms.modules = {};


    // Register a module
    $ms.registerModule = function (name, module) {
        if (!name || !$ms.isString(name)) {
            $ms.log('Module name must be a string', 'error');
            return false;
        }

        if ($ms.modules[name]) {
            $ms.log('Module "' + name + '" already exists', 'warn');
            return false;
        }

        $ms.modules[name] = module;
        $ms.log('Module "' + name + '" registered');
        return true;
    };

    // Get a module
    $ms.getModule = function (name) {
        return $ms.modules[name] || null;
    };

    // List all modules
    $ms.listModules = function () {
        return Object.keys($ms.modules);
    };

    // MS Query constructor
    function MSQuery(selector) {
        return new MSQuery.fn.init(selector);
    }

    // Prototype
    MSQuery.fn = MSQuery.prototype = {
        constructor: MSQuery,

        // Store DOM elements
        length: 0,

        // Initialize with selector
        init: function (selector) {
            if (!selector) {
                return this;
            }

            // Handle string selectors
            if (typeof selector === 'string') {
                var elements = document.querySelectorAll(selector);
                for (var i = 0; i < elements.length; i++) {
                    this[i] = elements[i];
                }
                this.length = elements.length;
            }
            // Handle DOM elements
            else if (selector.nodeType) {
                this[0] = selector;
                this.length = 1;
            }
            // Handle arrays
            else if (selector.length) {
                for (var i = 0; i < selector.length; i++) {
                    this[i] = selector[i];
                }
                this.length = selector.length;
            }

            return this;
        },

        // Each method
        each: function (callback) {
            for (var i = 0; i < this.length; i++) {
                callback.call(this[i], i, this[i]);
            }
            return this;
        },

        // Add class
        addClass: function (className) {
            if (!className) return this;
            var classes = className.split(' ');
            return this.each(function () {
                if (this.classList) {
                    for (var i = 0; i < classes.length; i++) {
                        if (classes[i]) this.classList.add(classes[i]);
                    }
                } else {
                    for (var i = 0; i < classes.length; i++) {
                        if (classes[i] && this.className.indexOf(classes[i]) === -1) {
                            this.className += ' ' + classes[i];
                        }
                    }
                }
            });
        },

        // Remove class
        removeClass: function (className) {
            if (!className) return this;
            var classes = className.split(' ');
            return this.each(function () {
                if (this.classList) {
                    for (var i = 0; i < classes.length; i++) {
                        if (classes[i]) this.classList.remove(classes[i]);
                    }
                } else {
                    var currentClass = ' ' + this.className + ' ';
                    for (var i = 0; i < classes.length; i++) {
                        if (classes[i]) {
                            currentClass = currentClass.replace(new RegExp(' ' + classes[i] + ' ', 'g'), ' ');
                        }
                    }
                    this.className = currentClass.replace(/^\s+|\s+$/g, '');
                }
            });
        },

        // Toggle class
        toggleClass: function (className) {
            return this.each(function () {
                if (this.classList) {
                    this.classList.toggle(className);
                } else {
                    var classes = this.className.split(' ');
                    var existingIndex = classes.indexOf(className);

                    if (existingIndex >= 0) {
                        classes.splice(existingIndex, 1);
                    } else {
                        classes.push(className);
                    }

                    this.className = classes.join(' ');
                }
            });
        },

        // Has class
        hasClass: function (className) {
            for (var i = 0; i < this.length; i++) {
                if (this[i].classList) {
                    if (this[i].classList.contains(className)) {
                        return true;
                    }
                } else {
                    if (new RegExp('(^| )' + className + '( |$)', 'gi').test(this[i].className)) {
                        return true;
                    }
                }
            }
            return false;
        },

        // Get/Set HTML
        html: function (content) {
            if (content === undefined) {
                return this.length > 0 ? this[0].innerHTML : null;
            }
            return this.each(function () {
                this.innerHTML = content;
            });
        },

        // Get/Set text
        text: function (content) {
            if (content === undefined) {
                return this.length > 0 ? this[0].textContent : null;
            }
            return this.each(function () {
                this.textContent = content;
            });
        },

        // Get/Set value
        val: function (value) {
            if (value === undefined) {
                return this.length > 0 ? this[0].value : null;
            }
            return this.each(function () {
                this.value = value;
            });
        },

        // Get/Set attribute
        attr: function (name, value) {
            if (value === undefined) {
                return this.length > 0 ? this[0].getAttribute(name) : null;
            }
            return this.each(function () {
                this.setAttribute(name, value);
            });
        },

        // Remove attribute
        removeAttr: function (name) {
            return this.each(function () {
                this.removeAttribute(name);
            });
        },

        // CSS manipulation
        css: function (prop, value) {
            if (typeof prop === 'object') {
                return this.each(function () {
                    for (var key in prop) {
                        this.style[key] = prop[key];
                    }
                });
            }

            if (value === undefined) {
                return this.length > 0 ? getComputedStyle(this[0])[prop] : null;
            }

            return this.each(function () {
                this.style[prop] = value;
            });
        },

        // Show element
        show: function () {
            return this.each(function () {
                this.style.display = '';
            });
        },

        // Hide element
        hide: function () {
            return this.each(function () {
                this.style.display = 'none';
            });
        },

        // Append content
        append: function (content) {
            return this.each(function () {
                if (typeof content === 'string') {
                    this.insertAdjacentHTML('beforeend', content);
                } else if (content.nodeType) {
                    this.appendChild(content);
                } else if (content.length) {
                    for (var i = 0; i < content.length; i++) {
                        this.appendChild(content[i]);
                    }
                }
            });
        },

        // Prepend content
        prepend: function (content) {
            return this.each(function () {
                if (typeof content === 'string') {
                    this.insertAdjacentHTML('afterbegin', content);
                } else if (content.nodeType) {
                    this.insertBefore(content, this.firstChild);
                } else if (content.length) {
                    for (var i = content.length - 1; i >= 0; i--) {
                        this.insertBefore(content[i], this.firstChild);
                    }
                }
            });
        },

        // Remove element
        remove: function () {
            return this.each(function () {
                if (this.parentNode) {
                    this.parentNode.removeChild(this);
                }
            });
        },

        // Event handling
        on: function (event, handler) {
            return this.each(function () {
                this.addEventListener(event, handler);
            });
        },

        // Event handling (one time)
        one: function (event, handler) {
            return this.each(function () {
                var self = this;
                function onceHandler(e) {
                    handler.call(self, e);
                    self.removeEventListener(event, onceHandler);
                }
                this.addEventListener(event, onceHandler);
            });
        },

        // Remove event
        off: function (event, handler) {
            return this.each(function () {
                this.removeEventListener(event, handler);
            });
        },

        // Trigger event
        trigger: function (event) {
            return this.each(function () {
                var evt = document.createEvent('HTMLEvents');
                evt.initEvent(event, true, false);
                this.dispatchEvent(evt);
            });
        },

        // Find elements within current elements
        find: function (selector) {
            var results = [];
            this.each(function () {
                var elements = this.querySelectorAll(selector);
                for (var i = 0; i < elements.length; i++) {
                    results.push(elements[i]);
                }
            });
            return MSQuery(results);
        },

        // Get first element
        first: function () {
            return this.length > 0 ? MSQuery(this[0]) : MSQuery();
        },

        // Get last element
        last: function () {
            return this.length > 0 ? MSQuery(this[this.length - 1]) : MSQuery();
        },

        // Get element at index
        eq: function (index) {
            return this.length > index ? MSQuery(this[index]) : MSQuery();
        }
    };

    // Give the init function the MSQuery prototype
    MSQuery.fn.init.prototype = MSQuery.fn;

    // Static methods
    MSQuery.extend = function (target) {
        for (var i = 1; i < arguments.length; i++) {
            var source = arguments[i];
            for (var key in source) {
                if (source.hasOwnProperty(key)) {
                    target[key] = source[key];
                }
            }
        }
        return target;
    };

    // Ready function
    MSQuery.ready = function (callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    };
    $ms.ready = MSQuery.ready;

    // Initialize core system when DOM is ready
    MSQuery.ready(function () {
        $ms.log('$ms Core System v' + $ms.version + ' initialized');
    });

    // Language System
    $ms.lang = $ms.lang || {
        current: localStorage.getItem('ms_lang') || 'th',
        getLocalizedName: function (nameLocal, nameGlobal) {
            // 1. If both are empty
            if (!nameLocal && !nameGlobal) return 'Unknown';

            // 2. If no nameLocal exists at all, we must use nameGlobal
            if (!nameLocal) return nameGlobal;

            // 3. If no nameGlobal exists at all, we must use nameLocal
            if (!nameGlobal) return nameLocal;

            // 4. Strict language matching
            if (this.current === 'th') {
                // To display 'name_local' for Thai, it MUST contain Thai characters
                var thaiPattern = /[\u0E00-\u0E7F]/;
                if (thaiPattern.test(nameLocal)) {
                    return nameLocal;
                } else {
                    return nameGlobal;
                }
            } else if (this.current === 'zh') {
                // To display 'name_local' for Chinese, it MUST contain Chinese characters
                var zhPattern = /[\u4e00-\u9fa5]/;
                if (zhPattern.test(nameLocal)) {
                    return nameLocal;
                } else {
                    return nameGlobal;
                }
            } else if (this.current === 'ja') {
                // To display 'name_local' for Japanese, it MUST contain Japanese characters (Hiragana, Katakana, Kanji)
                var jaPattern = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/;
                if (jaPattern.test(nameLocal)) {
                    return nameLocal;
                } else {
                    return nameGlobal;
                }
            } else if (this.current === 'en') {
                // If system is English, ALWAYS prefer name_global
                return nameGlobal;
            } else {
                // Fallback for other languages (like fr): prefer name_global for now since name_local is mainly Asian
                return nameGlobal;
            }
        }
    };

    // Keep $ms.lang.current in sync with $ms.i18n language changes
    document.addEventListener('ms:langchange', function (e) {
        if ($ms.lang) {
            $ms.lang.current = e.detail.lang;
        }
    });

    // UI Components System
    $ms.components = {};

    // Component registry

    // Register a component
    $ms.registerComponent = function (name, component) {
        if (!name || !$ms.isString(name)) {
            $ms.log('Component name must be a string', 'error');
            return false;
        }

        if ($ms.components[name]) {
            $ms.log('Component "' + name + '" already exists', 'warn');
            return false;
        }

        $ms.components[name] = component;
        $ms.log('UI Component "' + name + '" registered');
        return true;
    };

    // Get a component
    $ms.getComponent = function (name) {
        return $ms.components[name] || null;
    };

    // Create component instance
    $ms.createComponent = function (name, options) {
        var component = $ms.getComponent(name);
        if (!component) {
            $ms.log('Component "' + name + '" not found', 'error');
            return null;
        }

        return component.create(options || {});
    };

    // List all components
    $ms.listComponents = function () {
        return Object.keys($ms.components);
    };

    // UI Utilities

    // Create element with attributes
    $ms.createElement = function (tag, attributes, content) {
        ;
        var element = document.createElement(tag || 'div');

        if (attributes) {
            for (var attr in attributes) {
                if (attr === 'style' && typeof attributes[attr] === 'object') {
                    for (var style in attributes[attr]) {
                        element.style[style] = attributes[attr][style];
                    }
                } else if (attr === 'className' || attr === 'class') {
                    element.className = attributes[attr];
                } else {
                    element.setAttribute(attr, attributes[attr]);
                }
            }
        }

        if (content) {
            if (typeof content === 'string') {
                element.innerHTML = content;
            } else if (content.nodeType) {
                element.appendChild(content);
            }
        }

        return element;
    },

        // Show notification
        $ms.notify = function (message, type, duration) {
            ;
            type = type || 'info';
            duration = duration || 3000;

            var notification = this.createElement('div', {
                className: 'ms-notification ms-' + type,
                style: {
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    padding: '12px 20px',
                    borderRadius: '4px',
                    color: 'white',
                    fontWeight: 'bold',
                    zIndex: '9999',
                    opacity: '0',
                    transform: 'translateX(100%)',
                    transition: 'all 0.3s ease'
                }
            }, message);

            // Set background color based on type
            switch (type) {
                case 'success':
                    notification.style.backgroundColor = '#4CAF50';
                    break;
                case 'error':
                    notification.style.backgroundColor = '#f44336';
                    break;
                case 'warning':
                    notification.style.backgroundColor = '#ff9800';
                    break;
                default:
                    notification.style.backgroundColor = '#2196F3';
            }

            document.body.appendChild(notification);

            // Animate in
            setTimeout(function () {
                notification.style.opacity = '1';
                notification.style.transform = 'translateX(0)';
            }, 10);

            // Remove after duration
            setTimeout(function () {
                notification.style.opacity = '0';
                notification.style.transform = 'translateX(100%)';
                setTimeout(function () {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, duration);
        },

        // Create modal
        $ms.modal = function (options) {
            ;
            options = options || {};

            var overlay = this.createElement('div', {
                className: 'ms-modal-overlay',
                style: {
                    position: 'fixed',
                    top: '0',
                    left: '0',
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    zIndex: '9998',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: '0',
                    transition: 'opacity 0.3s ease'
                }
            });

            var modal = this.createElement('div', {
                className: 'ms-modal',
                style: {
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    padding: '20px',
                    maxWidth: '500px',
                    width: '90%',
                    maxHeight: '80vh',
                    overflow: 'auto',
                    transform: 'scale(0.8)',
                    transition: 'transform 0.3s ease'
                }
            });

            if (options.title) {
                var title = this.createElement('h2', {
                    style: {
                        margin: '0 0 15px 0',
                        color: '#333'
                    }
                }, options.title);
                modal.appendChild(title);
            }

            if (options.content) {
                var content = this.createElement('div', {
                    className: 'ms-modal-content',
                    style: {
                        marginBottom: '20px'
                    }
                });

                if (typeof options.content === 'string') {
                    content.innerHTML = options.content;
                } else if (options.content.nodeType) {
                    content.appendChild(options.content);
                }

                modal.appendChild(content);
            }

            var buttonContainer = this.createElement('div', {
                style: {
                    textAlign: 'right'
                }
            });

            if (options.buttons) {
                for (var i = 0; i < options.buttons.length; i++) {
                    var button = this.createElement('button', {
                        style: {
                            marginLeft: '10px',
                            padding: '8px 16px',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            backgroundColor: options.buttons[i].primary ? '#2196F3' : '#f5f5f5',
                            color: options.buttons[i].primary ? 'white' : '#333'
                        }
                    }, options.buttons[i].text);

                    if (options.buttons[i].click) {
                        button.addEventListener('click', options.buttons[i].click);
                    }

                    buttonContainer.appendChild(button);
                }
            } else {
                var closeButton = this.createElement('button', {
                    style: {
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: '#2196F3',
                        color: 'white'
                    }
                }, 'Close');

                closeButton.addEventListener('click', function () {
                    overlay.remove();
                });

                buttonContainer.appendChild(closeButton);
            }

            modal.appendChild(buttonContainer);
            overlay.appendChild(modal);

            // Close on overlay click
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay) {
                    overlay.remove();
                }
            });

            document.body.appendChild(overlay);

            // Animate in
            setTimeout(function () {
                overlay.style.opacity = '1';
                modal.style.transform = 'scale(1)';
            }, 10);

            return overlay;
        },

        // Create loading spinner
        $ms.loading = function (container, size) {
            ;
            size = size || 'medium';
            var sizes = {
                small: '20px',
                medium: '40px',
                large: '60px'
            };

            var spinner = this.createElement('div', {
                className: 'ms-loading',
                style: {
                    width: sizes[size] || sizes.medium,
                    height: sizes[size] || sizes.medium,
                    border: '3px solid #f3f3f3',
                    borderTop: '3px solid #2196F3',
                    borderRadius: '50%',
                    animation: 'ms-spin 1s linear infinite'
                }
            });

            // Add CSS animation
            if (!document.getElementById('ms-ui-styles')) {
                var style = this.createElement('style', {
                    id: 'ms-ui-styles'
                }, '@keyframes ms-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }');
                document.head.appendChild(style);
            }

            if (container) {
                var target = typeof container === 'string' ? document.querySelector(container) : container;
                if (target) {
                    target.appendChild(spinner);
                }
            }

            return spinner;
        }

    // Built-in UI Components
    $ms.registerComponent('button', {
        create: function (options) {
            options = options || {};
            var button = $ms.createElement('button', {
                className: (options.className || '') + ' ms-btn ms-btn-' + (options.type || 'primary'),
                style: options.style || {}
            }, options.text || 'Button');

            if (options.click) {
                button.addEventListener('click', options.click);
            }

            if (options.size) {
                button.className += ' ms-btn-' + options.size;
            }

            if (options.block) {
                button.className += ' ms-btn-block';
            }

            if (options.outline) {
                button.className = button.className.replace('ms-btn-' + (options.type || 'primary'), 'ms-btn-outline-' + (options.type || 'primary'));
            }

            return button;
        }
    });

    $ms.registerComponent('input', {
        create: function (options) {
            options = options || {};
            var container = $ms.createElement('div', {
                className: 'ms-form-group'
            });

            if (options.label) {
                var label = $ms.createElement('label', {
                    className: 'ms-form-label'
                }, options.label);
                container.appendChild(label);
            }

            var input = $ms.createElement('input', {
                type: options.type || 'text',
                placeholder: options.placeholder || '',
                className: 'ms-form-control',
                style: options.inputStyle || {}
            });

            if (options.value) {
                input.value = options.value;
            }

            if (options.change) {
                input.addEventListener('change', options.change);
            }

            if (options.keyup) {
                input.addEventListener('keyup', options.keyup);
            }

            if (options.id) {
                input.id = options.id;
                if (options.label) {
                    label.setAttribute('for', options.id);
                }
            }

            container.appendChild(input);
            return container;
        }
    });

    $ms.registerComponent('alert', {
        create: function (options) {
            options = options || {};
            var alert = $ms.createElement('div', {
                className: 'ms-alert ms-alert-' + (options.type || 'info')
            });

            if (options.dismissible) {
                alert.className += ' alert-dismissible';
                var closeButton = $ms.createElement('button', {
                    type: 'button',
                    className: 'close',
                    style: {
                        position: 'absolute',
                        top: '0.75rem',
                        right: '1.25rem',
                        background: 'none',
                        border: 'none',
                        fontSize: '1.5rem',
                        lineHeight: '1',
                        color: 'inherit',
                        cursor: 'pointer'
                    },
                    'aria-label': 'Close'
                }, '&times;');

                closeButton.addEventListener('click', function () {
                    alert.remove();
                });

                alert.appendChild(closeButton);
            }

            if (options.content) {
                if (typeof options.content === 'string') {
                    alert.innerHTML += options.content;
                } else if (options.content.nodeType) {
                    alert.appendChild(options.content);
                }
            }

            return alert;
        }
    });

    $ms.registerComponent('card', {
        create: function (options) {
            options = options || {};
            var card = $ms.createElement('div', {
                className: 'ms-card',
                style: options.style || {}
            });

            if (options.header) {
                var header = $ms.createElement('div', {
                    className: 'ms-card-header'
                });

                if (typeof options.header === 'string') {
                    header.innerHTML = options.header;
                } else if (options.header.nodeType) {
                    header.appendChild(options.header);
                }

                card.appendChild(header);
            }

            var body = $ms.createElement('div', {
                className: 'ms-card-body'
            });

            if (options.title) {
                var title = $ms.createElement('h5', {
                    className: 'ms-card-title'
                }, options.title);
                body.appendChild(title);
            }

            if (options.subtitle) {
                var subtitle = $ms.createElement('h6', {
                    className: 'ms-card-subtitle mb-2 text-muted'
                }, options.subtitle);
                body.appendChild(subtitle);
            }

            if (options.content) {
                if (typeof options.content === 'string') {
                    body.innerHTML += options.content;
                } else if (options.content.nodeType) {
                    body.appendChild(options.content);
                }
            }

            card.appendChild(body);

            if (options.footer) {
                var footer = $ms.createElement('div', {
                    className: 'ms-card-footer'
                });

                if (typeof options.footer === 'string') {
                    footer.innerHTML = options.footer;
                } else if (options.footer.nodeType) {
                    footer.appendChild(options.footer);
                }

                card.appendChild(footer);
            }

            return card;
        }
    });

    $ms.registerComponent('badge', {
        create: function (options) {
            options = options || {};
            return $ms.createElement('span', {
                className: 'ms-badge ms-badge-' + (options.type || 'primary'),
                style: options.style || {}
            }, options.text || 'Badge');
        }
    });

    $ms.registerComponent('progress', {
        create: function (options) {
            options = options || {};
            var progress = $ms.createElement('div', {
                className: 'ms-progress',
                style: options.style || {}
            });

            var progressBar = $ms.createElement('div', {
                className: 'ms-progress-bar',
                role: 'progressbar',
                style: {
                    width: (options.value || 0) + '%'
                },
                'aria-valuenow': options.value || 0,
                'aria-valuemin': options.min || 0,
                'aria-valuemax': options.max || 100
            });

            if (options.showText) {
                progressBar.textContent = (options.value || 0) + '%';
            }

            if (options.type) {
                progressBar.style.backgroundColor = 'var(--ms-' + options.type + ')';
            }

            progress.appendChild(progressBar);
            return progress;
        }
    });

    $ms.registerComponent('spinner', {
        create: function (options) {
            options = options || {};
            var spinner = $ms.createElement('div', {
                className: 'ms-spinner-border' + (options.small ? ' ms-spinner-border-sm' : ''),
                role: 'status',
                style: options.style || {}
            });

            if (options.type) {
                spinner.style.color = 'var(--ms-' + options.type + ')';
            }

            if (options.showText) {
                spinner.innerHTML = '<span class="sr-only">Loading...</span>';
            }

            return spinner;
        }
    });

    // ----------------------------------------------------
    // MS Query SPA Router ($ms.page)
    // ----------------------------------------------------
    $ms.router = {
        currentPage: null,
        routes: {},
        params: {},

        // Internal navigation handler
        navigate: function (pageName, params, callback, skipHistory) {
            params = params || {};

            // Format URL
            var url = new URL(window.location);
            url.searchParams.set('page', pageName);

            // Build query params
            for (var key in params) {
                if (params.hasOwnProperty(key)) {
                    url.searchParams.set(key, params[key]);
                }
            }

            // Push history
            if (!skipHistory) {
                window.history.pushState({ page: pageName, params: params }, '', url.toString());
            }

            this.currentPage = pageName;
            this.params = params;

            // Update UI active states (for ms-nav-link)
            $('.ms-nav-link, .ms-mobile-nav-item').removeClass('active');
            $('[data-target="' + pageName + '"]').addClass('active');

            // Create a safe ID string if pageName contains slashes (e.g. 'account/dashboard' -> 'account_dashboard')
            var safeId = pageName.replace(/\//g, '_');

            // If sections exist, toggle them, else try to create one dynamically
            var $targetSection = $('#' + safeId);
            var $targetDOM = document.getElementById(safeId);

            if (!$targetDOM) {
                var appContent = document.getElementById('app-content');
                if (appContent) {
                    $targetDOM = document.createElement('section');
                    $targetDOM.id = safeId;
                    $targetDOM.className = 'ms-section';
                    appContent.appendChild($targetDOM);
                    $targetSection = $($targetDOM);
                    $ms.log('Dynamically created section #' + safeId);
                }
            }

            if ($targetSection.length) {
                $('.ms-section').removeClass('active');
                $targetSection.addClass('active');
            }

            $ms.log('Navigated to page: ' + pageName);

            // Execute callback if provided
            if ($ms.isFunction(callback)) {
                callback(pageName, params);
            }

            // Dispatch global event for listeners (like app.js active menu checks)
            window.dispatchEvent(new CustomEvent('ms:pagechange', {
                detail: { page: pageName, params: params }
            }));
        },

        // Listen to browser Back/Forward buttons
        initHistory: function () {
            var self = this;
            window.addEventListener('popstate', function (e) {
                var state = e.state;
                var urlParams = new URLSearchParams(window.location.search);
                var pageName = state && state.page ? state.page : (urlParams.get('page') || 'home');

                // Extract params from URL
                var parsedParams = {};
                urlParams.forEach(function (value, key) {
                    if (key !== 'page') {
                        parsedParams[key] = value;
                    }
                });

                self.navigate(pageName, parsedParams, null, true); // skip pushing to history again
            });
        }
    };

    // Initialize router history listener
    $ms.ready(function () {
        $ms.router.initHistory();
    });

    /* =======================================================================
     * $ms.ui  —  UI Behaviour Framework
     * Works with ms.css class conventions exactly like Bootstrap's JS.
     *
     * Supported patterns (class-driven, zero config):
     *   .ms-dropdown + .ms-dropdown-toggle   → click to open/close dropdown
     *   .ms-navbar-toggle                    → mobile nav hamburger
     *   [data-ms-dismiss="alert"]            → close button on .ms-alert
     *   [data-ms-toggle="collapse"]          → expand/collapse a target
     *
     * Usage:
     *   $ms.ui.init()          — scan & bind ALL patterns in the document
     *   $ms.ui.init(container) — scan only inside a specific DOM element
     *   $ms.ui.dropdown.init() — bind only dropdown behaviour
     * ======================================================================= */
    $ms.ui = (function () {

        // ── Dropdown ────────────────────────────────────────────────────────
        var dropdown = {
            /**
             * Delegate a single document-level click handler for ALL dropdowns.
             * Called once on $ms.ui.init() — safe to call multiple times (idempotent).
             */
            _bound: false,
            init: function () {
                if (dropdown._bound) return;
                dropdown._bound = true;

                document.addEventListener('click', function (e) {
                    var toggleEl = e.target.closest('.ms-dropdown-toggle');
                    var dropdownEl = e.target.closest('.ms-dropdown, .ms-dropdown-submenu');
                    var isDropdownItem = e.target.closest('a, button, .ms-dropdown-item');

                    // Close every open dropdown that was NOT clicked
                    // OR if an item inside the dropdown was clicked (so it auto-closes)
                    document.querySelectorAll('.ms-dropdown.open, .ms-dropdown-submenu.open').forEach(function (el) {
                        if (el !== dropdownEl || (el === dropdownEl && isDropdownItem && !toggleEl)) {
                            el.classList.remove('open');
                        }
                    });

                    // Toggle the clicked dropdown
                    if (toggleEl && dropdownEl) {
                        dropdownEl.classList.toggle('open');
                        e.stopPropagation();
                    }
                });

                $ms.log('$ms.ui: dropdown initialized');
            }
        };

        // ── Navbar Mobile Toggle ─────────────────────────────────────────────
        var navbar = {
            _bound: false,
            init: function () {
                if (navbar._bound) return;
                navbar._bound = true;

                document.addEventListener('click', function (e) {
                    var btn = e.target.closest('[data-ms-toggle="navbar"]');
                    var targetInsideNavbar = e.target.closest('.ms-navbar, .ms-navbar-collapse');

                    // If clicking completely outside the navbar/collapse area, hide all open navbars
                    if (!targetInsideNavbar && !btn) {
                        document.querySelectorAll('.ms-navbar-collapse.show').forEach(function (el) {
                            el.classList.remove('show');
                        });
                        return;
                    }

                    if (!btn) return;

                    var targetId = btn.getAttribute('data-ms-target');
                    var target = targetId ? document.getElementById(targetId) : null;
                    if (target) {
                        target.classList.toggle('show');
                    }
                });

                $ms.log('$ms.ui: navbar toggle initialized');
            }
        };

        // ── Dismissable Alerts ───────────────────────────────────────────────
        var alert = {
            _bound: false,
            init: function () {
                if (alert._bound) return;
                alert._bound = true;

                document.addEventListener('click', function (e) {
                    var btn = e.target.closest('[data-ms-dismiss="alert"]');
                    if (!btn) return;
                    var alertEl = btn.closest('.ms-alert');
                    if (alertEl) {
                        alertEl.classList.add('ms-fade-out');
                        setTimeout(function () { alertEl.remove(); }, 300);
                    }
                });

                $ms.log('$ms.ui: alert dismiss initialized');
            }
        };

        // ── Collapse / Accordion ─────────────────────────────────────────────
        var collapse = {
            _bound: false,
            init: function () {
                if (collapse._bound) return;
                collapse._bound = true;

                document.addEventListener('click', function (e) {
                    var btn = e.target.closest('[data-ms-toggle="collapse"]');
                    if (!btn) return;
                    var targetSel = btn.getAttribute('data-ms-target');
                    var targetEl = targetSel ? document.querySelector(targetSel) : null;
                    if (targetEl) {
                        targetEl.classList.toggle('show');
                        btn.classList.toggle('collapsed');
                    }
                });

                $ms.log('$ms.ui: collapse initialized');
            }
        };

        // ── Public API ───────────────────────────────────────────────────────
        return {
            dropdown: dropdown,
            navbar: navbar,
            alert: alert,
            collapse: collapse,

            /**
             * Init all UI behaviours.
             * Safe to call multiple times — each sub-system is idempotent.
             */
            init: function () {
                dropdown.init();
                navbar.init();
                alert.init();
                collapse.init();
                $ms.log('$ms.ui: all behaviours ready');
            }
        };

    })();

    // Auto-init on DOM ready
    $ms.ready(function () {
        $ms.ui.init();
    });

    /* =======================================================================
     * $ms.i18n  —  Internationalisation System
     * Supports 5 languages: en | th | zh | fr | ja
     *
     * API:
     *   $ms.i18n.setLang('th')        — switch language globally
     *   $ms.i18n.t('nav.home')        — translate a key
     *   $ms.i18n.apply()              — re-apply translations to whole DOM
     *   $ms.i18n.apply(el)            — apply only inside a container
     *   $ms.i18n.merge({ ... })       — merge extra keys (page-level)
     *   $ms.i18n.load('th')           — returns Promise<translations>
     *
     * HTML binding (data attributes):
     *   data-ms-i18n="nav.home"                → element.textContent
     *   data-ms-i18n-html="nav.home"           → element.innerHTML
     *   data-ms-i18n-placeholder="form.email"  → element.placeholder
     *   data-ms-i18n-title="btn.save"          → element.title
     * ======================================================================= */
    $ms.i18n = (function () {

        var STORAGE_KEY = 'ms_lang';
        var SUPPORTED = ['en', 'th', 'zh', 'fr', 'ja'];
        var current = localStorage.getItem(STORAGE_KEY) || 'en';
        var fallback = 'en';
        var cache = {};   // { lang: { nested obj } }

        // ── Helpers ──────────────────────────────────────────────────────────

        /** Resolve 'a.b.c' inside obj */
        function resolve(obj, key) {
            if (!obj || !key) return null;
            // 1. Check if the exact key exists (supports flat structure like "menu.pos": "POS")
            if (obj[key] !== undefined) return obj[key];

            // 2. Otherwise follow the dot notation
            return key.split('.').reduce(function (o, k) {
                return (o && o[k] !== undefined) ? o[k] : null;
            }, obj);
        }

        /** Fetch and cache a language file */
        function load(lang) {
            if (cache[lang]) return Promise.resolve(cache[lang]);
            return fetch('lang/' + lang + '.json')
                .then(function (r) {
                    if (!r.ok) throw new Error('lang/' + lang + '.json not found');
                    return r.json();
                })
                .then(function (data) {
                    cache[lang] = data;
                    return data;
                });
        }

        /** Apply translations to DOM nodes inside root */
        function apply(root) {
            root = root || document;
            var data = cache[current] || {};
            var fbData = cache[fallback] || {};

            function val(key) {
                return resolve(data, key) || resolve(fbData, key) || key;
            }

            // textContent
            root.querySelectorAll('[data-ms-i18n]').forEach(function (el) {
                el.textContent = val(el.getAttribute('data-ms-i18n'));
            });

            // innerHTML
            root.querySelectorAll('[data-ms-i18n-html]').forEach(function (el) {
                el.innerHTML = val(el.getAttribute('data-ms-i18n-html'));
            });

            // placeholder
            root.querySelectorAll('[data-ms-i18n-placeholder]').forEach(function (el) {
                el.placeholder = val(el.getAttribute('data-ms-i18n-placeholder'));
            });

            // title
            root.querySelectorAll('[data-ms-i18n-title]').forEach(function (el) {
                el.title = val(el.getAttribute('data-ms-i18n-title'));
            });
        }

        // ── Public API ───────────────────────────────────────────────────────
        return {
            current: current,
            supported: SUPPORTED,

            load: load,

            /** Translate a key; falls back to English then the key itself */
            t: function (key) {
                var data = cache[current] || {};
                var fbData = cache[fallback] || {};
                return resolve(data, key) || resolve(fbData, key) || key;
            },

            apply: apply,

            /** Merge extra translations (e.g. page-level keys) into cache */
            merge: function (lang, data) {
                if (!cache[lang]) cache[lang] = {};
                // Deep-merge one level
                Object.keys(data).forEach(function (section) {
                    cache[lang][section] = Object.assign(cache[lang][section] || {}, data[section]);
                });
            },

            /** Switch language: load → apply → persist */
            setLang: function (lang) {
                if (SUPPORTED.indexOf(lang) === -1) {
                    $ms.log('$ms.i18n.setLang: unsupported lang "' + lang + '"', 'warn');
                    return Promise.resolve();
                }

                var self = this;

                // Always need fallback loaded for missing-key resolution
                var loaders = [load(lang)];
                if (lang !== fallback && !cache[fallback]) {
                    loaders.push(load(fallback));
                }

                return Promise.all(loaders).then(function () {
                    self.current = current = lang;
                    localStorage.setItem(STORAGE_KEY, lang);
                    apply();
                    $ms.log('$ms.i18n: language set to "' + lang + '"');
                    // Emit custom event so modules can react
                    document.dispatchEvent(new CustomEvent('ms:langchange', { detail: { lang: lang } }));
                });
            },

            /** Initialise: load current + fallback, then apply */
            init: function () {
                var self = this;
                var loaders = [load(current)];
                if (current !== fallback) loaders.push(load(fallback));

                return Promise.all(loaders).then(function () {
                    apply();
                    $ms.log('$ms.i18n: initialized with lang "' + current + '"');
                }).catch(function (err) {
                    $ms.log('$ms.i18n init error: ' + err, 'error');
                });
            }
        };

    })();

    // Auto-init i18n on DOM ready
    $ms.ready(function () {
        $ms.i18n.init();
    });


    /**
     * $ms.page() - Master Navigation SPA Method
     *
     * Handles routing (URL + history + section visibility) AND content loading.
     * Register a page loader via $ms.setPageLoader() so calling $ms.page('home')
     * automatically fetches HTML/CSS/JS without needing an explicit callback.
     *
     * @param {string} pageName - The name/ID of the page (e.g., 'home', 'login')
     * @param {object} [params] - Optional params { id: 1, action: 'edit' }
     * @param {function} [callback] - Optional override; if omitted uses registered loader
     */

    // Internal page loader function — set by starter.js or app.js via $ms.setPageLoader()
    $ms._pageLoader = null;

    /**
     * Register a page content loader.
     * The loader receives (pageName, params) and is responsible for fetching
     * and injecting the page HTML/CSS/JS into the matching <section>.
     *
     * @param {function} loaderFn - function(pageName, params) { ... }
     */
    $ms.setPageLoader = function (loaderFn) {
        if (!$ms.isFunction(loaderFn)) {
            $ms.log('$ms.setPageLoader() requires a function', 'error');
            return;
        }
        $ms._pageLoader = loaderFn;
        $ms.log('$ms: Page loader registered');
    };

    /**
     * Page cache registry — tracks which pages have had their HTML/CSS/JS loaded.
     * Key  : pageName (string)
     * Value: true (loaded) | false/absent (not yet loaded)
     */
    $ms._loadedPages = {};

    /** Clear a specific page from cache so it re-fetches on next $ms.page() call. */
    $ms.resetPage = function (pageName) {
        delete $ms._loadedPages[pageName];
        $ms.log('$ms.resetPage: cleared cache for "' + pageName + '"');
    };

    /** Clear ALL pages from cache. */
    $ms.resetAllPages = function () {
        $ms._loadedPages = {};
        $ms.log('$ms.resetAllPages: cleared all page cache');
    };

    $ms.page = function (pageName, params, callback) {
        if (!pageName || !$ms.isString(pageName)) {
            $ms.log('$ms.page() requires a valid page name string', 'error');
            return;
        }

        // Global interceptor: gracefully handle legacy DB URLs
        if (pageName.startsWith('account/')) {
            pageName = pageName.replace(/^account\//, 'user/');
        }

        // Shift arguments if params is omitted but callback is provided
        if ($ms.isFunction(params) && callback === undefined) {
            callback = params;
            params = {};
        }

        params = params || {};

        // If no explicit callback given, use the registered page loader
        var effectiveCallback = $ms.isFunction(callback)
            ? callback
            : ($ms.isFunction($ms._pageLoader)
                ? function (page, p) { $ms._pageLoader(page, p); }
                : null);

        $ms.router.navigate(pageName, params, effectiveCallback, false);
    };

    // Export to global
    global.$ms.query = MSQuery;
    global.$ = MSQuery;

})(typeof window !== 'undefined' ? window : this);
