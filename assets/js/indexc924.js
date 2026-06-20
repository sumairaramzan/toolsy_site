document.addEventListener('DOMContentLoaded', function () {
    const header = document.getElementById('main-header');

    if (header) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 10) {
                header.classList.add("sticky-fixed");
            } else {
                // Initial Transparent State
                header.classList.remove("sticky-fixed");
            }
        });
    }
});


// Toggle Dropdown
function toggleCurrencyDropdown(e) {
    e.stopPropagation();
    const dropdown = document.getElementById('currency-dropdown');
    const arrow = document.getElementById('currency-arrow');

    dropdown.classList.toggle('hidden');

    if (dropdown.classList.contains('hidden')) {
        arrow.classList.remove('rotate-180');
    } else {
        arrow.classList.add('rotate-180');
    }
}

// Close dropdown when clicking outside
window.addEventListener('click', function (e) {
    const dropdown = document.getElementById('currency-dropdown');
    const btn = document.getElementById('currency-btn');
    const arrow = document.getElementById('currency-arrow');

    if (dropdown && !dropdown.classList.contains('hidden') && !btn.contains(e.target)) {
        dropdown.classList.add('hidden');
        arrow.classList.remove('rotate-180');
    }
});

// Initialize currency from cookie
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

function setCurrency(code, symbol) {
    const btn = document.getElementById('currency-btn');
    if (btn) {
        btn.querySelector('.currency-symbol').textContent = symbol;
        btn.querySelector('.currency-code').textContent = code;
        document.querySelector(`#currency-dropdown [data-currency=${code}]`).classList.add("selected");
    }
}

function changeCurrency(code, symbol, refresh = true) {
    document.cookie = `currency=${code}; path=/;`;
    setCurrency(code, symbol);

    if (refresh) {
        window.location.reload();
    }
}

// On load
document.addEventListener('DOMContentLoaded', () => {
    let currency = getCookie('currency');

    if (!currency) {
        fetch(CURRENCY_API_URL)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success' && data.currency) {
                    const code = data.currency;
                    const symbol = currencies[code] || '$';
                    document.cookie = `currency=${code}; path=/;`;
                    setCurrency(code, symbol);
                }
            })
            .catch(err => console.warn('Error fetching currency:', err));

    } else {
        if (!currencies[currency]) {
            changeCurrency('USD', '$', false);
        } else {
            setCurrency(currency, currencies[currency] || '$');
        }
    }
});

// Mobile Menu
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

    if (mobileMenuBtn && closeMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('hidden');
            mobileMenuOverlay.classList.add('flex');
            document.body.style.overflow = 'hidden';
        });

        closeMenuBtn.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('flex');
            mobileMenuOverlay.classList.add('hidden');
            document.body.style.overflow = '';
        });
    }
});


// Footer
function toggleFooterMenu(button) {
    const isOpen = button.getAttribute('data-open') === 'true';
    document.querySelectorAll('.footer-menu-group button').forEach(btn => btn.setAttribute('data-open', 'false'));
    button.setAttribute('data-open', !isOpen);
}
