document.addEventListener('DOMContentLoaded', function () {
    // Plan Switcher
    document.querySelectorAll('.pricing-view-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const target = this.getAttribute('data-target');

            // Update Buttons State
            document.querySelectorAll('.pricing-view-btn').forEach(b => {
                b.classList.remove('active');
            });

            this.classList.add('active');

            document.querySelectorAll('.plan-view-section').forEach(section => { section.classList.add('hidden'); });
            document.getElementById('view-' + target).classList.remove('hidden');
        });
    });

    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item button');

    faqItems.forEach(item => {
        item.addEventListener('click', function () {
            let isOpen = this.parentElement.classList.contains("collapsed");

            faqItems.forEach(el => el.parentElement.classList.add("collapsed"));

            if (isOpen) {
                this.parentElement.classList.remove("collapsed");
            } else {
                this.parentElement.classList.add("collapsed");
            }
        });
    });

    // Tool Modal
    const toolsModal = document.getElementById('tools-modal');
    const modalToolsList = document.getElementById('modal-tools-list');
    const viewToolsBtns = document.querySelectorAll('.view-tools-btn');
    const closeModalTriggers = document.querySelectorAll('.modal-close-trigger');
    const searchInput = document.getElementById('tool-search-input');

    let currentTools = [];

    const renderTools = (searchTerm = '') => {
        modalToolsList.innerHTML = '';
        const term = searchTerm.toLowerCase().trim();

        // 1. Filter tools
        const filteredTools = currentTools.filter(tool => {
            const name = typeof tool === 'string' ? tool : tool.name;
            return name.toLowerCase().includes(term);
        });

        // 2. Group by category and collect bonus tools
        const grouped = {};
        const bonusTools = [];

        filteredTools.forEach(tool => {
            const cats = tool.categories && tool.categories.length ? tool.categories : ['Others'];

            cats.forEach(cat => {
                if (!grouped[cat]){
                    grouped[cat] = [];
                }
                
                let toolName = tool.name;
                
                if(tool.is_bonus === 'true'){
                    toolName = tool.name + ' (Bonus)';
                }
                
                grouped[cat].push(toolName);
            });
        });

        // 3. Render
        if (Object.keys(grouped).length === 0 && bonusTools.length === 0) {
            modalToolsList.innerHTML = `<div class="col-span-full text-center text-gray-500 py-8">No tools found matching "${searchTerm}"</div>`;
            return;
        }

        // Sort regular categories (Others last)
        const categories = Object.keys(grouped).sort((a, b) => {
            if (a === 'Others') return 1;
            if (b === 'Others') return -1;
            return a.localeCompare(b);
        }); 

        categories.forEach(cat => {
            // Render Heading
            const heading = `<div class="col-span-full mt-4 mb-1 first:mt-0">
                <h3 class="text-md font-bold text-gray-800 border-b border-gray-200 pb-2">${cat}</h3>
            </div>`;
            modalToolsList.insertAdjacentHTML('beforeend', heading);

            // Render Tools
            grouped[cat].forEach(toolName => {
                modalToolsList.insertAdjacentHTML('beforeend', `<div class="flex items-start gap-2 text-gray-700 bg-gray-50 hover:bg-white p-3 rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all duration-200">
                    <svg class="w-5 h-5 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                    <span class="text-sm font-semibold">${toolName}</span>
                </div>`);
            });
        });
    };

    const openModal = (btn) => {
        try {
            currentTools = JSON.parse(btn.getAttribute('data-tools'));
        } catch (e) {
            currentTools = [];
        }

        if (searchInput) searchInput.value = ''; // Reset search
        renderTools();

        toolsModal.classList.remove('hidden');
        toolsModal.classList.add('flex');
        document.body.style.overflow = 'hidden';

        // Focus search
        if (searchInput) setTimeout(() => searchInput.focus(), 100);
    };

    const closeModal = () => {
        toolsModal.classList.add('hidden');
        toolsModal.classList.remove('flex');
        document.body.style.overflow = '';
    };

    viewToolsBtns.forEach(btn => {
        btn.addEventListener('click', () => openModal(btn));
    });

    closeModalTriggers.forEach(trigger => {
        trigger.addEventListener('click', closeModal);
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => renderTools(e.target.value));
    }

    // Scroll Progress
    const initScrollProgress = () => {
        const containers = document.querySelectorAll('.plan-view-section .overflow-x-auto');

        containers.forEach(container => {
            const section = container.closest('.plan-view-section');
            if (!section) return;

            const progressBar = section.querySelector('.scroll-progress-bar');
            if (!progressBar) return;

            const updateProgress = () => {
                const scrollLeft = container.scrollLeft;
                const scrollWidth = container.scrollWidth;
                const clientWidth = container.clientWidth;

                // Calculate thumb width based on visible ratio
                let widthPercentage = (clientWidth / scrollWidth) * 100;
                widthPercentage = Math.max(10, Math.min(100, widthPercentage) || 0);

                progressBar.style.width = `${widthPercentage}%`;

                // Calculate position
                const maxScrollLeft = scrollWidth - clientWidth;

                if (maxScrollLeft > 0) {
                    // Calculate track available space
                    const trackWidth = progressBar.parentElement.clientWidth;
                    const thumbWidth = (widthPercentage / 100) * trackWidth;
                    const availableSpace = trackWidth - thumbWidth;

                    const translateX = (scrollLeft / maxScrollLeft) * availableSpace;
                    progressBar.style.transform = `translateX(${translateX}px)`;
                } else {
                    progressBar.style.transform = `translateX(0px)`;
                }
            };

            container.addEventListener('scroll', updateProgress);
            window.addEventListener('resize', updateProgress);

            // Initial call
            updateProgress();
        });
    };

    // Custom Plan Slider
    const toolSlider = document.getElementById('custom-tool-slider');
    const sliderContainer = document.getElementById('custom-slider-container');
    
    if (toolSlider && sliderContainer) {
        const toolCountDisplay = document.getElementById('tool-count');
        const priceDisplay = document.getElementById('custom-price');
        const tooltip = document.getElementById('slider-tooltip');
        
        // Parse plans from data attribute
        let plans = [];
        try {
            plans = JSON.parse(sliderContainer.getAttribute('data-plans'));
        } catch (e) {
            console.error("Failed to parse custom plans", e);
        }

        const updateCustomPlan = () => {
            const index = parseInt(toolSlider.value);
            const plan = plans[index];
            
            if (!plan) return;

            // Update Text
            toolCountDisplay.innerText = plan.tools;
            
            // Update Price Display
            priceDisplay.innerText = plan.price_formatted;

            // Update CTA Link
            const ctaBtn = document.getElementById('custom-plan-cta');
            if (ctaBtn && plan.link) {
                ctaBtn.setAttribute('href', plan.link);
            }

            // Update Active Points Classes
            const points = sliderContainer.querySelectorAll('.range-slider-point');
            points.forEach((point, idx) => {
                if (idx === index) {
                    point.classList.add('active');
                } else {
                    point.classList.remove('active');
                }
            });

            // Update Tooltip Position
            const min = parseInt(toolSlider.min);
            const max = parseInt(toolSlider.max);
            const percent = ((index - min) / (max - min)) * 100;
            
            // Precise alignment
            tooltip.style.left = `calc(${percent}% + (${8 - percent * 0.16}px))`;
        };

        toolSlider.addEventListener('input', updateCustomPlan);
        
        // Initial setup
        updateCustomPlan();

        // Ensure clicking labels also updates the slider correctly
        toolSlider.addEventListener('change', updateCustomPlan);
    }

    initScrollProgress();
});
