(function () {
    const products = [
        { id: 1, title: 'Букет из 9 белых пионов', price: '8 435 ₽', image: 'https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcRfj-6UepJdhzVdHUGme6KpNAf8cX_ETDN7cyCfKJRhRzjnCr3U', alt: 'Букет из 9 белых пионов', composition: ['Пионы - 9 шт', 'Лента', 'Дизайнерское оформление'] },
        { id: 2, title: 'Букет из 15 белых роз', price: '5 300 ₽', image: 'https://i.pinimg.com/474x/67/f4/0d/67f40db42b95969c9a34ae72450d062d.jpg', alt: 'Букет из 15 белых роз', composition: ['Розы белые - 15 шт', 'Зелень', 'Упаковка'] },
        { id: 3, title: 'Букет из 15 тюльпанов', price: '2 500 ₽', image: 'https://nflo.ru/upload/iblock/bd6/9fonlbeehtt9ga54ytmmxf5dsrr5dx4h.webp', alt: 'Букет из 15 тюльпанов', composition: ['Тюльпаны - 15 шт', 'Зелень', 'Упаковка'] },
        { id: 4, title: 'Букет из 9 гербер', price: '3 200 ₽', image: 'https://magicalflower.ru/image/cache/catalog/28.04/3333/28.04.21_1044-700x700.webp', alt: 'Букет из 9 гербер', composition: ['Герберы - 9 шт', 'Зелень', 'Упаковка'] },
        { id: 5, title: 'Букет из 15 красных роз', price: '4 700 ₽', image: 'https://lillepidu.ee/wp-content/uploads/2016/10/Kimp-Punaste-roosidega2.jpg', alt: 'Букет из 15 красных роз', composition: ['Розы красные - 15 шт', 'Зелень', 'Упаковка'] },
        { id: 6, title: 'Букет из 11 эустом', price: '5 000 ₽', image: 'https://avatars.mds.yandex.net/get-mpic/4343059/2a00000191dc15db413ba7eb139c60bb4cdf/orig', alt: 'Букет из 11 эустом', composition: ['Эустомы - 11 шт', 'Зелень', 'Упаковка'] },
        { id: 7, title: 'Букет из 7 нарциссов', price: '1 800 ₽', image: 'https://azalianow.ru/images/15941f99-c4d3-40ac-9586-6e7ed7c42516_small.webp', alt: 'Букет из 7 нарциссов', composition: ['Нарциссы - 7 шт', 'Зелень', 'Упаковка'] },
        { id: 8, title: 'Букет из 9 гортензий', price: '3 900 ₽', image: 'https://spb.magicalflower.ru/image/cache/catalog/28.04/6666/28.04.21_1418-1000x1000.webp', alt: 'Букет из 9 гортензий', composition: ['Гортензии - 9 шт', 'Зелень', 'Упаковка'] },
        { id: 9, title: 'Букет из 9 фрезий с зеленью', price: '2 500 ₽', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSisQ24h3jYxBkk_4s4F7-LzjC99KffyVNcfoS27h3H2wlMJs9cFZ3Zy1J0&s=10', alt: 'Букет из 9 фрезий с зеленью', composition: ['Фрезии - 9 шт', 'Зелень', 'Упаковка'] }
    ];

    function getProductById(id) {
        return products.find(p => String(p.id) === String(id));
    }

    function parsePrice(str) {
        return parseInt(String(str).replace(/[^\d]/g, ''), 10) || 0;
    }

    function formatPrice(n) {
        return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
    }

    const CART_KEY = 'flowhour_cart_v2';
    let cart = [];

    function loadCart() {
        const raw = localStorage.getItem(CART_KEY);
        if (raw === null) {
            cart = [
                { id: 1, qty: 1 },
                { id: 2, qty: 1 },
                { id: 3, qty: 1 },
                { id: 4, qty: 1 }
            ];
            saveCart();
            return;
        }
        try {
            const parsed = JSON.parse(raw);
            cart = Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            cart = [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (e) {}
        updateCartBadge();
    }

    function updateCartBadge() {
        const count = cart.reduce((s, i) => s + (i.qty || 0), 0);
        document.querySelectorAll('.action-bar .cart-link').forEach(el => {
            el.textContent = '🛒 Корзина' + (count > 0 ? ' (' + count + ')' : '');
        });
    }

    function addToCart(id) {
        const existing = cart.find(i => String(i.id) === String(id));
        if (existing) existing.qty = Math.min(99, existing.qty + 1);
        else cart.push({ id: Number(id), qty: 1 });
        saveCart();
        renderCart();
    }

    function changeQty(id, delta) {
        const item = cart.find(i => String(i.id) === String(id));
        if (!item) return;
        item.qty = Math.max(1, Math.min(99, item.qty + delta));
        saveCart();
        renderCart();
    }

    function removeFromCart(id) {
        cart = cart.filter(i => String(i.id) !== String(id));
        saveCart();
        renderCart();
    }

    function renderCart() {
        const table = document.getElementById('cart-table');
        const empty = document.getElementById('cart-empty');
        const bottom = document.querySelector('#page-cart .cart-bottom');
        const totalEl = document.querySelector('#page-cart .total-price-value');
        const checkoutTotal = document.getElementById('checkout-total');

        if (!table) return;

        if (cart.length === 0) {
            table.innerHTML = '';
            if (empty) empty.style.display = 'block';
            if (bottom) bottom.style.display = 'none';
            if (totalEl) totalEl.textContent = formatPrice(0);
            if (checkoutTotal) checkoutTotal.textContent = formatPrice(0);
            return;
        }

        if (empty) empty.style.display = 'none';
        if (bottom) bottom.style.display = '';

        let total = 0;

        table.innerHTML = cart.map(item => {
            const p = getProductById(item.id);
            if (!p) return '';
            const price = parsePrice(p.price);
            const lineTotal = price * item.qty;
            total += lineTotal;
            return `
                <div class="cart-item" data-id="${p.id}" data-price="${price}">
                    <div class="item-img-box">
                        <img src="${p.image}" alt="${p.alt}">
                    </div>
                    <div class="item-name">${p.title}</div>
                    <div class="item-price">${formatPrice(lineTotal)}</div>
                    <div class="item-quantity">
                        <button class="quantity-btn" type="button" data-action="dec" aria-label="Уменьшить количество">−</button>
                        <span class="item-qty">${item.qty}</span>
                        <button class="quantity-btn" type="button" data-action="inc" aria-label="Увеличить количество">+</button>
                    </div>
                    <button class="remove-btn" type="button" data-action="remove" aria-label="Удалить товар">×</button>
                </div>
            `;
        }).join('');

        if (totalEl) totalEl.textContent = formatPrice(total);
        if (checkoutTotal) checkoutTotal.textContent = formatPrice(total);
    }

    let currentProductId = '1';

    function getSimilarProducts(currentId) {
        const idx = products.findIndex(p => String(p.id) === String(currentId));
        if (idx === -1) return products.slice(0, 4);
        const result = [];
        for (let i = 1; i <= 4; i++) result.push(products[(idx + i) % products.length]);
        return result;
    }

    function renderSimilar(currentId) {
        const grid = document.getElementById('similar-grid');
        if (!grid) return;
        grid.innerHTML = getSimilarProducts(currentId).map(p => `
            <div class="product-card" data-product-id="${p.id}">
                <img src="${p.image}" alt="${p.alt}">
                <div class="product-card-title">${p.title}</div>
                <div class="product-card-price">${p.price}</div>
            </div>
        `).join('');
    }

    function populateProduct(id) {
        const product = getProductById(id);
        if (!product) return;
        currentProductId = String(product.id);

        const img = document.getElementById('product-image');
        if (img) { img.src = product.image; img.alt = product.alt; }

        const titleEl = document.getElementById('product-title');
        if (titleEl) titleEl.textContent = product.title;

        const priceEl = document.getElementById('product-price');
        if (priceEl) priceEl.textContent = product.price;

        const compEl = document.getElementById('product-composition');
        if (compEl) {
            compEl.innerHTML = product.composition
                .map(item => '<li>' + item + '</li>')
                .join('');
        }

        document.title = 'FlowHour - ' + product.title;
        renderSimilar(product.id);
    }

    const pages = Array.from(document.querySelectorAll('.page'));

    function showPage() {
        let hash = location.hash.slice(1) || 'home';
        let pageId = hash;
        let productId = null;

        if (hash.startsWith('product/')) {
            pageId = 'product';
            productId = hash.split('/')[1];
        } else if (hash === 'product') {
            pageId = 'product';
            productId = '1';
        } else if (hash.startsWith('page-')) {
            pageId = hash.slice(5);
        }

        pages.forEach(p => p.classList.remove('active'));

        const targetPage = document.getElementById('page-' + pageId);
        if (targetPage) {
            targetPage.classList.add('active');

            if (pageId === 'product' && productId) {
                populateProduct(productId);
            } else if (pageId === 'cart') {
                renderCart();
                if (targetPage.dataset.title) document.title = targetPage.dataset.title;
            } else if (targetPage.dataset.title) {
                document.title = targetPage.dataset.title;
            }
        } else {
            const home = document.getElementById('page-home');
            if (home) home.classList.add('active');
            document.title = 'FlowHour - Доставка цветов';
        }

        window.scrollTo(0, 0);
    }

    document.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card[data-product-id]');
        if (!card) return;
        location.hash = 'product/' + card.dataset.productId;
    });

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('#page-cart .quantity-btn, #page-cart .remove-btn');
        if (!btn) return;
        const item = btn.closest('.cart-item');
        if (!item) return;
        const id = item.dataset.id;

        if (btn.classList.contains('remove-btn')) {
            removeFromCart(id);
            return;
        }

        const action = btn.dataset.action;
        changeQty(id, action === 'inc' ? 1 : -1);
    });

    const addBtn = document.getElementById('add-to-cart-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            addToCart(currentProductId);
            location.hash = 'cart';
        });
    }

    document.querySelectorAll('#page-login .auth-form, #page-register .auth-form').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        location.hash = 'profile';
        });
    });

    const categories = document.querySelector('.categories');
    if (categories) {
        const mq = window.matchMedia('(max-width: 900px)');
        function syncCategories() {
            if (mq.matches) categories.removeAttribute('open');
            else categories.setAttribute('open', '');
        }
        syncCategories();
        mq.addEventListener('change', syncCategories);
    }
    

    loadCart();
    updateCartBadge();
    renderCart();

    window.addEventListener('hashchange', showPage);
    showPage();
    
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault(); 

            let isValid = true;
            const city = document.getElementById('co-city');
            const address = document.getElementById('co-address');
            const date = document.getElementById('co-date');
            const name = document.getElementById('co-name');
            const time = document.getElementById('co-time');
            const phone = document.getElementById('co-phone');

            // Очищаем старые ошибки
            document.querySelectorAll('#checkout-form .form-group').forEach(group => {
                group.classList.remove('has-error');
                const errorMsg = group.querySelector('.error-message');
                if (errorMsg) errorMsg.remove();
            });

            // Функция для показа ошибки
            function showError(input, message) {
                const formGroup = input.closest('.form-group');
                formGroup.classList.add('has-error');
                const error = document.createElement('span');
                error.className = 'error-message';
                error.textContent = message;
                formGroup.appendChild(error);
                isValid = false;
            }

            // 1. Проверка города
            if (city.value.trim() === '') showError(city, 'Укажите город');

            // 2. Проверка адреса
            if (address.value.trim() === '') showError(address, 'Укажите адрес доставки');

            // 3. Проверка даты (не должна быть в прошлом)
            if (date.value.trim() === '') {
                showError(date, 'Выберите дату');
            } else {
                const selectedDate = new Date(date.value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) {
                    showError(date, 'Дата не может быть в прошлом');
                }
            }

            // 4. Проверка имени
            if (name.value.trim() === '') showError(name, 'Укажите имя получателя');

            // 5. Проверка времени
            if (time.value.trim() === '') showError(time, 'Выберите время доставки');

            // 6. Проверка телефона (проверяем, чтобы было хотя бы 10 цифр)
            const phoneDigits = phone.value.replace(/\D/g, ''); // Удаляем всё, кроме цифр
            if (phone.value.trim() === '') {
                showError(phone, 'Укажите номер телефона');
            } else if (phoneDigits.length < 10) {
                showError(phone, 'Введите корректный номер телефона');
            }

            // Если всё заполнено верно
            if (isValid) {
                // 1. Очищаем корзину
                cart = [];
                saveCart();
                renderCart();

                // 2. Показываем сообщение об успехе
                alert('Спасибо! Ваш заказ успешно оформлен. Мы свяжемся с вами в ближайшее время.');
                
                // 3. Очищаем форму и переходим на главную
                checkoutForm.reset();
                location.hash = 'home';
            }
        });
    }
})();