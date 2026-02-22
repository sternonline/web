// Promotions Page Module Logic
$ms.moduleRegistry.register('promotions', {
    name: 'Promotions Page Module',
    version: '1.4.0',
    init: function(container) {
        $ms.core.log('Initializing Promotions module...');
        this.renderPromos();
    },
    
    renderPromos: function() {
        var promoList = document.getElementById('promotions-list');
        var promoTitle = document.getElementById('promotions-title');
        var promoActions = document.getElementById('promotions-actions');
        if (!promoList) return;
        
        // Use global app state to determine if user is logged in
        var isLoggedIn = window.app && window.app.isLoggedIn;
        
        if (isLoggedIn) {
            promoTitle.innerText = 'Manage Promotions';
            promoActions.className = 'ms-d-block';
        } else {
            promoTitle.innerText = 'Latest Promotions';
            promoActions.className = 'ms-d-none';
        }
        
        var promos = [
            { title: 'Summer Sale', business: 'Cafe Amazon', discount: '50% OFF', desc: 'All iced drinks.', img: 'ms-bg-primary' },
            { title: 'Buy 1 Get 1', business: 'Burger King', discount: 'BOGO', desc: 'Every Tuesday.', img: 'ms-bg-warning' },
            { title: 'New Member', business: 'Fitness First', discount: 'Free Month', desc: 'Sign up today.', img: 'ms-bg-success' },
            { title: 'Flash Deal', business: 'Tech Store', discount: '20% OFF', desc: 'On selected gadgets.', img: 'ms-bg-danger' }
        ];
        
        // If logged in, show only business promos (mock logic)
        if (isLoggedIn) {
            promos = [promos[0], promos[1]];
        }
        
        promoList.innerHTML = ''; // clear before render
        
        promos.forEach(function(promo) {
            var col = document.createElement('div');
            col.className = 'ms-col-6 ms-mb-4';
            
            var cardHtml = 
                '<div class="ms-card">' +
                    '<div style="height:120px; border-radius:4px 4px 0 0;" class="' + promo.img + ' ms-d-flex ms-align-items-center ms-justify-content-center ms-text-white">' +
                        '<h3>' + promo.discount + '</h3>' +
                    '</div>' +
                    '<div class="ms-card-body">' +
                        '<h5>' + promo.title + '</h5>' +
                        (isLoggedIn ? '' : '<p class="ms-text-muted ms-mb-1"><small>By ' + promo.business + '</small></p>') +
                        '<p>' + promo.desc + '</p>';
            
            if (isLoggedIn) {
                cardHtml += '<button class="ms-btn ms-btn-secondary ms-d-block" style="width: 100%;">Edit</button>';
            } else {
                cardHtml += '<button class="ms-btn ms-btn-primary ms-d-block" style="width: 100%;" onclick="$ms.ui.utils.notify(\'Promotion saved to your device!\', \'success\')">Get Deal</button>';
            }
            
            cardHtml += '</div></div>';
                
            col.innerHTML = cardHtml;
            promoList.appendChild(col);
        });
    },
    
    destroy: function() {
        $ms.core.log('Destroying Promotions module...');
    }
});
