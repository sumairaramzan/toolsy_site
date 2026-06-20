document.addEventListener('DOMContentLoaded', () => {
    const leftArrow = document.querySelector(".scroll-left");
    const rightArrow = document.querySelector(".scroll-right");
    const cardsContainer = document.querySelector(".categories-wrapper");
    const searchBox = document.querySelector(".search-box");
    const categoryBtns = document.querySelectorAll(".category-btn");
    const toolsContainer = document.querySelector("#tools-container");
    const notFoundState = document.querySelector(".search-not-found");
    const skeletonTemplate = document.querySelector("#skeleton-template");
    const loadingSentinel = document.querySelector("#loading-sentinel");
    const scrollAmount = 200;

    let currentPage = 2;
    let isLoading = false;
    let hasMore = toolsContainer ? toolsContainer.getAttribute('data-has-more') === 'true' : false;
    const limit = 12;

    function updateArrowState() {
        if (!cardsContainer || !leftArrow || !rightArrow) return;
        const maxScrollLeft = cardsContainer.scrollWidth - cardsContainer.clientWidth;
        if (Math.ceil(cardsContainer.scrollLeft) <= 0) leftArrow.classList.add("hidden");
        else leftArrow.classList.remove("hidden");
        if (Math.ceil(cardsContainer.scrollLeft) >= Math.ceil(maxScrollLeft)) rightArrow.classList.add("hidden");
        else rightArrow.classList.remove("hidden");
    }

    function scrollBy(amount) {
        cardsContainer.scrollBy({ left: amount, behavior: "smooth" });
        setTimeout(updateArrowState, 500);
    }

    if (leftArrow) leftArrow.addEventListener("click", () => scrollBy(-scrollAmount));
    if (rightArrow) rightArrow.addEventListener("click", () => scrollBy(scrollAmount));
    if (cardsContainer) {
        cardsContainer.addEventListener("scroll", updateArrowState);
        updateArrowState();
        window.addEventListener('resize', updateArrowState);

        // Drag to scroll
        let isDown = false, startX, scrollLeftPos;
        cardsContainer.addEventListener('mousedown', (e) => {
            isDown = true; cardsContainer.classList.add('active');
            startX = e.pageX - cardsContainer.offsetLeft;
            scrollLeftPos = cardsContainer.scrollLeft;
        });
        cardsContainer.addEventListener('mouseleave', () => { isDown = false; cardsContainer.classList.remove('active'); });
        cardsContainer.addEventListener('mouseup', () => { isDown = false; cardsContainer.classList.remove('active'); });
        cardsContainer.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - cardsContainer.offsetLeft;
            const walk = (x - startX) * 2;
            cardsContainer.scrollLeft = scrollLeftPos - walk;
        });
    }

    // Tool Fetching
    function showSkeletons(count = 4) {
        if (!skeletonTemplate || !toolsContainer) return;
        for (let i = 0; i < count; i++) {
            const clone = skeletonTemplate.firstElementChild.cloneNode(true);
            clone.classList.add('skeleton-loader-item');
            toolsContainer.appendChild(clone);
        }
    }

    function removeSkeletons() {
        document.querySelectorAll('.skeleton-loader-item').forEach(el => el.remove());
    }

    function renderToolCard(tool) {
        const categoriesHtml = tool.categories.map(cat =>
                `<span class="inline-block px-3 py-1 border-1 border-gray-200 bg-gray-100 text-gray-500 text-[10px] font-semibold rounded-full">${cat}</span>`
            ).join('');

        let imageUrl = `${ASSETS_URL}${tool.image_url}`;
        const toolUrl = `${BASE_URL}/tools/${tool.slug}`;

        return `
            <div class="tool-card group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full" data-categories='${JSON.stringify(tool.categories)}'>
                <a href="${toolUrl}" class="relative aspect-[1/1] overflow-hidden">
                    <div class="absolute inset-0 p-4 md:p-5 bg-cover bg-center transition-transform duration-500 group-hover:scale-105 bg-gray-100" style="background-image: url('${imageUrl}');"></div>
                </a>

                <div class="p-4 md:p-5 flex flex-col flex-grow">
                    <div class="flex gap-2 flex-wrap mb-2">
                        ${categoriesHtml}
                    </div>

                    <h3 class="text-lg md:text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 hover:underline transition-colors line-clamp-2 min-h-[3.5rem]">
                        <a href="${toolUrl}">${tool.name}</a>
                    </h3>
                    
                    <div class="flex items-baseline gap-1 mb-6">
                        <span class="text-2xl md:text-2xl font-bold text-gray-900">${CURRENCY_SYMBOL}${tool.pricing[CURRENCY_CODE]}</span>
                        <span class="text-gray-400 text-sm font-semibold">/ Month</span>
                    </div>

                    <div class="mt-auto">
                        <button onclick="window.location.href='${CHECKOUT_URL}${tool.id}'" class="w-full flex items-center justify-center gap-3 bg-primary-light hover:bg-primary text-white font-semibold py-3 px-8 rounded-lg transition-all shadow-xl shadow-primary-light/20 group text-lg cursor-pointer">
                            Purchase Now
                            <svg class="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    async function fetchTools(reset = false) {
        if (isLoading || (!hasMore && !reset)) return;

        isLoading = true;

        if (reset) {
            currentPage = 1;
            toolsContainer.innerHTML = '';
            notFoundState.classList.add("hidden");
        }

        showSkeletons(reset ? 8 : 4);

        const activeCategory = document.querySelector(".category-btn.active").textContent.trim();
        const searchKeyword = searchBox.value.trim();

        const url = new URL(BASE_URL + "/api/tools");
        url.searchParams.append('page', currentPage);
        url.searchParams.append('limit', limit);
        if (activeCategory !== 'All') url.searchParams.append('category', activeCategory);
        if (searchKeyword) url.searchParams.append('search', searchKeyword);
        if (window.REQUIRED_CATEGORY) url.searchParams.append('required_category', window.REQUIRED_CATEGORY);

        try {
            const response = await fetch(url);
            const result = await response.json();

            removeSkeletons();

            if (result.status === 'success') {
                const tools = result.data;
                const meta = result.meta;

                tools.forEach(tool => {
                    const cardHtml = renderToolCard(tool);
                    toolsContainer.insertAdjacentHTML('beforeend', cardHtml);
                });

                hasMore = meta.has_more;
                currentPage = meta.current_page + 1;

                if (toolsContainer.children.length === 0) {
                    notFoundState.classList.remove("hidden");
                }
            }
        } catch (error) {
            console.error("Failed to fetch tools:", error);
            removeSkeletons();
        } finally {
            isLoading = false;
            loadingSentinel.classList.add("opacity-0");
        }
    }

    // Infinite Scroll
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
            loadingSentinel.classList.remove("opacity-0");
            fetchTools();
        }
    }, { threshold: 0.1 });

    if (loadingSentinel) observer.observe(loadingSentinel);

    function gbsTrackSearch(searchTerm) {
        const cleanSearchTerm = String(searchTerm || '').trim();

        if (cleanSearchTerm.length < 2) return;

        window.dataLayer = window.dataLayer || [];

        if (window.__gbsLastTrackedSearchTerm === cleanSearchTerm.toLowerCase()) {
            return;
        }

        window.__gbsLastTrackedSearchTerm = cleanSearchTerm.toLowerCase();

        window.dataLayer.push({
            event: 'gbs_search',
            event_id: 'search_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10),
            search_term: cleanSearchTerm,
            content_name: cleanSearchTerm,
            content_type: 'search'
        });
    }

    // Filter Events
    let searchTimeout;
    function handleFilters(isSearched = false) {
        if (isSearched) {
            categoryBtns.forEach(b => b.classList.remove("active"));
            document.querySelector(".category-btn").classList.add("active");
        }
        fetchTools(true);
    }

    categoryBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            categoryBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            handleFilters();
        });
    });

    if (searchBox) {
        searchBox.addEventListener("input", () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const searchKeyword = searchBox.value.trim();
                gbsTrackSearch(searchKeyword);
                handleFilters(true);
            }, 500);
        });
    }

    // Back to Top
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.remove('translate-y-20', 'opacity-0');
            } else {
                backToTopBtn.classList.add('translate-y-20', 'opacity-0');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});