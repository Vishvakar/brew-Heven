/* =========================================
   BREW HAVEN - JavaScript
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    // ===== LOADER =====
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 1200);

    // ===== NAVBAR SCROLL =====
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // ===== MOBILE MENU =====
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.innerHTML = navMenu.classList.contains('active')
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });

    // ===== ACTIVE NAV LINK =====
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });

    // ===== SCROLL TO TOP =====
    const scrollTop = document.getElementById('scrollTop');
    window.addEventListener('scroll', () => {
        scrollTop.classList.toggle('visible', window.scrollY > 500);
    });

    scrollTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===== SCROLL DOWN INDICATOR =====
    document.getElementById('scrollDown')?.addEventListener('click', () => {
        document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
    });

    // ===== FADE-IN ON SCROLL =====
    const fadeElements = document.querySelectorAll(
        '.section-header, .menu-card, .feature-card, .gallery-item, .offer-card, .contact-card, .about-content, .about-image'
    );

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in', 'visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => {
        el.classList.add('fade-in');
        fadeObserver.observe(el);
    });

    // ===== TESTIMONIAL SLIDER =====
    const track = document.getElementById('testimonialTrack');
    const dotsContainer = document.getElementById('sliderDots');
    const cards = track.querySelectorAll('.testimonial-card');
    let currentSlide = 0;

    // Create dots
    cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.classList.add('dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.dot');

    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = `translateX(-${index * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }

    // Auto-slide
    setInterval(() => {
        currentSlide = (currentSlide + 1) % cards.length;
        goToSlide(currentSlide);
    }, 5000);

    // ===== COUNTDOWN TIMER =====
    const countdowns = document.querySelectorAll('.countdown');
    countdowns.forEach(cd => {
        let seconds = parseInt(cd.dataset.time) || 3600;
        const display = cd.querySelector('.cd-num');

        const timer = setInterval(() => {
            seconds--;
            if (seconds < 0) seconds = 86400; // Reset to 24h

            const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
            const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
            const s = String(seconds % 60).padStart(2, '0');
            display.textContent = `${h}:${m}:${s}`;
        }, 1000);
    });

    // ===== RESERVATION FORM =====
    document.getElementById('reservationForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('resName').value.trim();
        const email = document.getElementById('resEmail').value.trim();
        const phone = document.getElementById('resPhone').value.trim();
        const date = document.getElementById('resDate').value;
        const time = document.getElementById('resTime').value;
        const guests = document.getElementById('resGuests').value;

        if (!name || !email || !phone || !date || !time || !guests) {
            alert('Please fill in all required fields.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address.');
            return;
        }

        alert(`Thank you, ${name}! Your table for ${guests} is reserved on ${date} at ${time}.`);
        e.target.reset();
    });

    // ===== NEWSLETTER FORM =====
    document.getElementById('newsletterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsEmail').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address.');
            return;
        }

        alert('Thank you for subscribing! Stay tuned for updates.');
        e.target.reset();
    });

    // ===== ONLINE ORDER CART =====
    // ===== CART + DELIVERY + PROMO CODES =====
    const cart = [];
    const DELIVERY_FEE = 60;
    const FREE_DELIVERY_ITEM_COUNT = 3;
    const promoCodes = {
        WELCOME100: { type: 'delivery', label: 'First order free delivery', firstOrderOnly: true },
        FIRSTBREW: { type: 'delivery', label: 'First order free delivery', firstOrderOnly: true },
        BREW3FREE: { type: 'delivery', label: 'Free delivery on 3+ items', minItems: 3 },
        MADURAI10: { type: 'percent', value: 10, label: '10% off your order' },
        COFFEE20: { type: 'flat', value: 20, label: '₹20 off your order' }
    };
    let appliedPromo = '';

    const cartPanel = document.getElementById('cartPanel');
    const cartBackdrop = document.getElementById('cartBackdrop');
    const cartTrigger = document.getElementById('cartTrigger');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartHeaderCount = document.getElementById('cartHeaderCount');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartDelivery = document.getElementById('cartDelivery');
    const cartDiscount = document.getElementById('cartDiscount');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutModal = document.getElementById('checkoutModal');
    const checkoutClose = document.getElementById('checkoutClose');
    const checkoutForm = document.getElementById('checkoutForm');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const promoInput = document.getElementById('promoInput');
    const applyPromo = document.getElementById('applyPromo');
    const promoStatus = document.getElementById('promoStatus');
    const deliveryMessage = document.getElementById('deliveryMessage');

    function money(value) { return `₹${Math.round(value).toLocaleString('en-IN')}`; }
    function totalItems() { return cart.reduce((sum, item) => sum + item.qty, 0); }
    function subtotal() { return cart.reduce((sum, item) => sum + item.price * item.qty, 0); }
    function isFirstOrder() { return localStorage.getItem('brewHavenHasOrdered') !== 'true'; }

    function calculatePricing() {
        const count = totalItems();
        const sub = subtotal();
        let delivery = count >= FREE_DELIVERY_ITEM_COUNT ? 0 : DELIVERY_FEE;
        let discount = 0;
        let promo = appliedPromo ? promoCodes[appliedPromo] : null;

        if (promo) {
            if (promo.firstOrderOnly && !isFirstOrder()) {
                appliedPromo = '';
                promo = null;
            } else if (promo.minItems && count < promo.minItems) {
                // Keep the code visible but don't apply it until the requirement is met.
            } else if (promo.type === 'delivery') {
                delivery = 0;
            } else if (promo.type === 'percent') {
                discount = Math.round(sub * promo.value / 100);
            } else if (promo.type === 'flat') {
                discount = Math.min(promo.value, sub);
            }
        }
        const total = Math.max(0, sub + delivery - discount);
        return { count, sub, delivery, discount, total, promo };
    }

    function updateDeliveryMessage(count, delivery) {
        if (!count) deliveryMessage.textContent = 'Add 3 items for free delivery.';
        else if (count >= 3) deliveryMessage.textContent = '🎉 Free delivery unlocked — 3+ items!';
        else deliveryMessage.textContent = `Add ${3 - count} more item${3 - count === 1 ? '' : 's'} for free delivery.`;
    }

    function renderCart() {
        const pricing = calculatePricing();
        cartCount.textContent = pricing.count;
        cartHeaderCount.textContent = pricing.count;
        cartSubtotal.textContent = money(pricing.sub);
        cartDelivery.textContent = pricing.delivery === 0 ? 'FREE' : money(pricing.delivery);
        cartDiscount.textContent = `−${money(pricing.discount)}`;
        cartTotal.textContent = money(pricing.total);
        checkoutTotal.textContent = money(pricing.total);
        checkoutBtn.disabled = pricing.count === 0;
        updateDeliveryMessage(pricing.count, pricing.delivery);

        if (!cart.length) {
            cartItems.innerHTML = `<div class="cart-empty"><i class="fas fa-mug-hot"></i><p>Your cart is waiting for a fresh brew.</p><a href="#menu" class="btn btn-primary cart-shop">Shop Coffee</a></div>`;
            cartItems.querySelector('.cart-shop').addEventListener('click', closeCart);
            return;
        }

        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div>
                    <h4>${item.name}</h4>
                    <span class="cart-item-price">${money(item.price)}</span>
                    <div class="qty-controls">
                        <button data-action="minus" data-index="${index}" aria-label="Decrease ${item.name}">−</button>
                        <span>${item.qty}</span>
                        <button data-action="plus" data-index="${index}" aria-label="Increase ${item.name}">+</button>
                    </div>
                    <button class="remove-item" data-action="remove" data-index="${index}">Remove</button>
                </div>
                <strong>${money(item.price * item.qty)}</strong>
            </div>`).join('');

        if (appliedPromo) {
            const promo = promoCodes[appliedPromo];
            promoStatus.textContent = promo ? `${appliedPromo}: ${promo.label}` : '';
            promoStatus.className = 'promo-status success';
        } else {
            promoStatus.textContent = '';
            promoStatus.className = 'promo-status';
        }
    }

    function openCart() { cartPanel.classList.add('open'); cartBackdrop.classList.add('open'); document.body.style.overflow='hidden'; }
    function closeCart() { cartPanel.classList.remove('open'); cartBackdrop.classList.remove('open'); document.body.style.overflow=''; }

    document.querySelectorAll('.btn-add').forEach(button => {
        button.addEventListener('click', () => {
            const name = button.dataset.name;
            const price = Number(button.dataset.price);
            const image = button.closest('.menu-card').querySelector('img').src;
            const existing = cart.find(item => item.name === name);
            if (existing) existing.qty += 1;
            else cart.push({ name, price, image, qty: 1 });
            renderCart();
            openCart();
            button.innerHTML = '<i class="fas fa-check"></i> Added';
            setTimeout(() => button.innerHTML = '<i class="fas fa-plus"></i> Add to Cart', 900);
        });
    });

    cartItems.addEventListener('click', (e) => {
        const control = e.target.closest('[data-action]');
        if (!control) return;
        const index = Number(control.dataset.index);
        const action = control.dataset.action;
        if (action === 'plus') cart[index].qty += 1;
        if (action === 'minus') { cart[index].qty -= 1; if (cart[index].qty <= 0) cart.splice(index, 1); }
        if (action === 'remove') cart.splice(index, 1);
        renderCart();
    });

    applyPromo.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();
        if (!code) {
            promoStatus.textContent = 'Enter a promo code.';
            promoStatus.className = 'promo-status error';
            return;
        }
        const promo = promoCodes[code];
        if (!promo) {
            appliedPromo = '';
            promoStatus.textContent = 'That promo code is not active today.';
            promoStatus.className = 'promo-status error';
            renderCart();
            return;
        }
        if (promo.firstOrderOnly && !isFirstOrder()) {
            promoStatus.textContent = 'This first-order offer has already been used.';
            promoStatus.className = 'promo-status error';
            return;
        }
        if (promo.minItems && totalItems() < promo.minItems) {
            promoStatus.textContent = `Add ${promo.minItems - totalItems()} more item${promo.minItems - totalItems() === 1 ? '' : 's'} to use ${code}.`;
            promoStatus.className = 'promo-status error';
            return;
        }
        appliedPromo = code;
        promoStatus.textContent = `${code} applied — ${promo.label}.`;
        promoStatus.className = 'promo-status success';
        renderCart();
    });

    promoInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo.click(); } });

    cartTrigger.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartBackdrop.addEventListener('click', closeCart);

    checkoutBtn.addEventListener('click', () => {
        if (!cart.length) return;
        checkoutModal.classList.add('open');
        checkoutModal.setAttribute('aria-hidden','false');
    });
    function closeCheckout() { checkoutModal.classList.remove('open'); checkoutModal.setAttribute('aria-hidden','true'); }
    checkoutClose.addEventListener('click', closeCheckout);
    checkoutModal.addEventListener('click', e => { if (e.target === checkoutModal) closeCheckout(); });
    // ===== ORDER PREPARING + CELEBRATION FLOW =====
    const orderProcessing = document.getElementById('orderProcessing');
    const processingProgress = document.getElementById('processingProgress');
    const processingCount = document.getElementById('processingCount');
    const orderSuccess = document.getElementById('orderSuccess');
    const successOrderNumber = document.getElementById('successOrderNumber');
    const successOrderTotal = document.getElementById('successOrderTotal');
    const successClose = document.getElementById('successClose');
    const successContinue = document.getElementById('successContinue');
    const confetti = document.getElementById('confetti');
    let orderTimer = null;

    function setOverlay(open, element) {
        element.classList.toggle('open', open);
        element.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    function launchConfetti() {
        if (!confetti) return;
        confetti.innerHTML = '';
        const pieces = 80;
        const colors = ['#d7a75f', '#f7ead5', '#8f5f3c', '#fffaf1', '#c38b4d'];
        for (let i = 0; i < pieces; i++) {
            const piece = document.createElement('span');
            piece.className = 'confetti-piece';
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.background = colors[i % colors.length];
            piece.style.setProperty('--drift', `${(Math.random() - .5) * 260}px`);
            piece.style.animationDelay = `${Math.random() * .45}s`;
            piece.style.animationDuration = `${2.2 + Math.random() * 1.4}s`;
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            confetti.appendChild(piece);
        }
    }

    function closeSuccess() {
        setOverlay(false, orderSuccess);
        if (confetti) confetti.innerHTML = '';
        document.body.style.overflow = '';
    }

    function startOrderPreparation() {
        const name = document.getElementById('orderName').value.trim();
        const type = document.getElementById('orderType').value;
        const pricing = calculatePricing();
        const total = pricing.total;
        const orderNumber = Math.floor(1000 + Math.random() * 9000);

        closeCheckout();
        closeCart();
        setOverlay(true, orderProcessing);
        document.body.style.overflow = 'hidden';
        processingProgress.style.width = '0%';
        processingCount.textContent = '5';

        const started = Date.now();
        const duration = 5000;
        if (orderTimer) clearInterval(orderTimer);
        orderTimer = setInterval(() => {
            const elapsed = Date.now() - started;
            const progress = Math.min(100, (elapsed / duration) * 100);
            const remaining = Math.max(0, Math.ceil((duration - elapsed) / 1000));
            processingProgress.style.width = `${progress}%`;
            processingCount.textContent = remaining;

            if (elapsed >= duration) {
                clearInterval(orderTimer);
                orderTimer = null;
                setOverlay(false, orderProcessing);
                successOrderNumber.textContent = `#${orderNumber}`;
                successOrderTotal.textContent = money(total);
                setOverlay(true, orderSuccess);
                launchConfetti();
                // Keep the order data in the UI only; this is still a front-end demo.
                localStorage.setItem('brewHavenHasOrdered', 'true');
                cart.length = 0;
                appliedPromo = '';
                if (promoInput) promoInput.value = '';
                renderCart();
                checkoutForm.reset();
                // Preserve the selected name/type for a friendly confirmation if needed later.
                orderSuccess.dataset.customer = name;
                orderSuccess.dataset.type = type;
            }
        }, 100);
    }

    checkoutForm.addEventListener('submit', e => {
        e.preventDefault();
        if (!cart.length) return;
        startOrderPreparation();
    });

    successClose?.addEventListener('click', closeSuccess);
    successContinue?.addEventListener('click', closeSuccess);
    orderSuccess?.addEventListener('click', e => {
        if (e.target === orderSuccess) closeSuccess();
    });

    // ===== DAILY PROMO CORNER =====
    const dailyPromo = document.getElementById('dailyPromo');
    const dailyPromoClose = document.getElementById('dailyPromoClose');
    const dailyPromoCode = document.getElementById('dailyPromoCode');
    const dailyPromoTitle = document.getElementById('dailyPromoTitle');
    const dailyPromoText = document.getElementById('dailyPromoText');
    const dayIndex = Math.floor(Date.now() / 86400000) % 3;
    const dailyDeals = [
        { code: 'BREW3FREE', title: 'FREE DELIVERY', text: 'Buy 3+ items and your delivery is on us.' },
        { code: 'MADURAI10', title: '10% OFF', text: 'A little extra joy for your coffee break today.' },
        { code: 'FIRSTBREW', title: 'FIRST ORDER', text: 'New here? Get free delivery on your first order.' }
    ];
    const todayDeal = dailyDeals[dayIndex];
    dailyPromoCode.textContent = todayDeal.code;
    dailyPromoTitle.textContent = todayDeal.title;
    dailyPromoText.textContent = todayDeal.text;
    dailyPromoCode.addEventListener('click', () => {
        navigator.clipboard?.writeText(todayDeal.code);
        dailyPromoCode.textContent = 'COPIED!';
        setTimeout(() => dailyPromoCode.textContent = todayDeal.code, 1200);
    });
    dailyPromoClose.addEventListener('click', () => dailyPromo.classList.add('closed'));

    // Keep the daily offer focused on the home/hero area instead of covering other pages.
    const homeSection = document.getElementById('home');
    if (homeSection && dailyPromo) {
        const homeObserver = new IntersectionObserver(([entry]) => {
            dailyPromo.classList.toggle('away-from-home', !entry.isIntersecting);
        }, { threshold: 0.15 });
        homeObserver.observe(homeSection);
    }

    renderCart();

    // ===== PALETTE-AWARE NORMAL ARROW CURSOR =====
    const arrowCursor = document.getElementById('arrowCursor');
    if (arrowCursor && window.matchMedia('(pointer:fine)').matches) {
        document.body.classList.add('arrow-cursor-enabled');
        let lastTheme = '';
        const setCursorTheme = (theme) => {
            if (theme === lastTheme) return;
            lastTheme = theme;
            const palette = {
                dark: '#f7ead5',
                light: '#4a3028',
                gold: '#d7a75f'
            };
            arrowCursor.style.setProperty('--arrow-color', palette[theme] || palette.gold);
        };
        const detectCursorTheme = (x, y) => {
            const target = document.elementFromPoint(x, y);
            const section = target?.closest('section');
            if (section?.dataset.cursorTheme) {
                setCursorTheme(section.dataset.cursorTheme);
                return;
            }
            let node = section || target;
            while (node && node !== document.body) {
                const bg = getComputedStyle(node).backgroundColor;
                const match = bg.match(/rgba?\(([^)]+)\)/);
                if (match) {
                    const values = match[1].split(',').map(v => parseFloat(v.trim()));
                    if (values.length >= 3 && (values[3] === undefined || values[3] > .2)) {
                        const luminance = (values[0] * 299 + values[1] * 587 + values[2] * 114) / 1000;
                        setCursorTheme(luminance > 160 ? 'light' : 'dark');
                        return;
                    }
                }
                node = node.parentElement;
            }
            setCursorTheme(window.scrollY > 50 ? 'light' : 'dark');
        };
        window.addEventListener('mousemove', (e) => {
            arrowCursor.style.left = `${e.clientX}px`;
            arrowCursor.style.top = `${e.clientY}px`;
            arrowCursor.style.opacity = '1';
            detectCursorTheme(e.clientX, e.clientY);
        }, { passive: true });
        window.addEventListener('mouseleave', () => arrowCursor.style.opacity = '0');
        window.addEventListener('blur', () => arrowCursor.style.opacity = '0');
        setCursorTheme('dark');
    }

    // ===== DRAGGABLE CUSTOMER POLAROIDS =====
    const polaroidStage = document.getElementById('polaroidStage');
    const polaroids = document.querySelectorAll('.draggable-polaroid');
    if (polaroidStage && polaroids.length) {
        let zCounter = 10;
        polaroids.forEach(card => {
            card.addEventListener('pointerdown', (e) => {
                if (e.button !== undefined && e.button !== 0) return;
                const stageRect = polaroidStage.getBoundingClientRect();
                const cardRect = card.getBoundingClientRect();
                const currentLeft = cardRect.left - stageRect.left;
                const currentTop = cardRect.top - stageRect.top;
                card.dataset.offsetX = e.clientX - cardRect.left;
                card.dataset.offsetY = e.clientY - cardRect.top;
                card.dataset.startLeft = currentLeft;
                card.dataset.startTop = currentTop;
                card.style.left = `${currentLeft}px`;
                card.style.top = `${currentTop}px`;
                card.style.right = 'auto';
                card.style.bottom = 'auto';
                card.style.transform = 'none';
                card.classList.add('dragging');
                card.style.zIndex = ++zCounter;
                card.setPointerCapture?.(e.pointerId);
            });

            card.addEventListener('pointermove', (e) => {
                if (!card.classList.contains('dragging')) return;
                const stageRect = polaroidStage.getBoundingClientRect();
                const cardRect = card.getBoundingClientRect();
                const offsetX = Number(card.dataset.offsetX) || cardRect.width / 2;
                const offsetY = Number(card.dataset.offsetY) || cardRect.height / 2;
                const maxLeft = Math.max(0, stageRect.width - cardRect.width);
                const maxTop = Math.max(0, stageRect.height - cardRect.height);
                const left = Math.min(Math.max(0, e.clientX - stageRect.left - offsetX), maxLeft);
                const top = Math.min(Math.max(0, e.clientY - stageRect.top - offsetY), maxTop);
                card.style.left = `${left}px`;
                card.style.top = `${top}px`;
            });

            const release = (e) => {
                if (!card.classList.contains('dragging')) return;
                card.classList.remove('dragging');
                try { card.releasePointerCapture?.(e.pointerId); } catch (_) {}
            };
            card.addEventListener('pointerup', release);
            card.addEventListener('pointercancel', release);
        });
    }

    // ===== BUTTON RIPPLE EFFECT =====
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255,255,255,0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Add ripple keyframe dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to { transform: scale(2.5); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
});

// ===== LIGHTBOX =====
function openLightbox(element) {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightboxImg');
    img.src = element.querySelector('img').src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

// Close lightbox on background click
document.getElementById('lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
});

// Close lightbox on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
});