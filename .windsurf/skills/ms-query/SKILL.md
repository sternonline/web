---
name: ms-query
description: MS Query Framework - jQuery-like JavaScript framework with UI components and Bootstrap-like styling
---

MS Query is a complete JavaScript framework that provides:
- jQuery-like DOM manipulation with $() syntax
- UI component system with registry
- Bootstrap-like CSS framework
- Core utilities and module system
- Built-in components (buttons, forms, cards, alerts, modals, etc.)

## Usage Examples

### DOM Manipulation
```javascript
// Select elements
$('#app').html('New content');
$('.button').on('click', handler);
$('.item').addClass('active').show();
```

### UI Components
```javascript
// Create components
var button = $ms.ui.create('button', {
    text: 'Click Me',
    type: 'primary',
    click: function() { alert('Clicked!'); }
});

var card = $ms.ui.create('card', {
    title: 'Card Title',
    content: 'Card content here'
});
```

### Core System
```javascript
// Core utilities
$ms.core.log('System ready');
$ms.core.extend(obj1, obj2);

// Module system
$ms.moduleRegistry.register('myModule', moduleDefinition);
```

### UI Utilities
```javascript
// Notifications
$ms.ui.utils.notify('Success!', 'success');

// Modals
$ms.ui.utils.modal({
    title: 'Confirm',
    content: 'Are you sure?',
    buttons: [...]
});
```

## File Structure
- `js/ms.js` - Main framework file
- `css/ms.css` - Bootstrap-like styles
- `js/app.js` - Application logic
- `README.md` - Complete documentation

## Key Features
- No external dependencies
- Lightweight and fast
- Bootstrap-compatible CSS
- Component registry system
- Module system
- jQuery-like API
