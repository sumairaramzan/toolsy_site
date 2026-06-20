document.addEventListener('DOMContentLoaded', () => {
    const articleBody = document.getElementById('article-body');
    const desktopToc = document.getElementById('desktop-toc');
    const mobileTocList = document.getElementById('mobile-toc-list');

    if (!articleBody) return;

    // Generate TOC
    const headings = articleBody.querySelectorAll('h1, h2, h3');
    const tocData = Array.from(headings).map((heading, index) => {
        const id = heading.id || `section-${index}`;
        heading.id = id;
        return {
            id: id,
            text: heading.innerText,
            level: heading.tagName.toLowerCase()
        };
    });

    if (desktopToc) {
        desktopToc.innerHTML = tocData.map((item, index) => `
            <a href="#${item.id}" 
               class="toc-link group flex gap-1 block px-6 py-4 text-sm font-semibold border-l-4 text-slate-400 border-transparent hover:text-blue-400 hover:bg-blue-50/50 rounded-lg [&.active]:bg-blue-50 [&.active]:text-blue-600" 
               data-target="${item.id}">
                <span class="inline-block w-6 text-xs text-slate-300 font-bold group-[.active]:text-blue-600">${(index + 1).toString()}.</span>
                ${item.text}
            </a>
        `).join('');
    }

    if (mobileTocList) {
        mobileTocList.innerHTML = tocData.map((item, index) => `
            <li>
                <a href="#${item.id}" 
                   class="mobile-toc-link group flex items-center gap-4 p-4 rounded-2xl font-bold transition-all border text-slate-600 border-transparent active:scale-[0.98] [&.active]:bg-blue-50 [&.active]:text-blue-600 [&.active]:border-blue-100" 
                   data-target="${item.id}">
                    <span class="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 transition-colors group-[.active]:bg-blue-600 group-[.active]:text-white">
                        ${index + 1}
                    </span>
                    <span class="flex-1 text-sm">${item.text}</span>
                    <svg class="w-4 h-4 opacity-0 -translate-x-2 transition-all text-blue-600 group-[.active]:opacity-100 group-[.active]:translate-x-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7"></path></svg>
                </a>
            </li>
        `).join('');
    }

    // 4. Mobile Drawer Logic
    const mobileBtn = document.getElementById('mobile-toc-btn');
    const drawer = document.getElementById('mobile-toc-drawer');
    const backdrop = document.getElementById('mobile-toc-backdrop');
    const content = document.getElementById('mobile-toc-content');
    const closeBtn = document.getElementById('close-mobile-toc');

    const toggleDrawer = (show) => {
        if (show) {
            drawer.classList.remove('invisible');
            setTimeout(() => {
                backdrop.classList.add('opacity-100');
                content.classList.remove('translate-y-full');
            }, 10);
            document.body.style.overflow = 'hidden';
        } else {
            backdrop.classList.remove('opacity-100');
            content.classList.add('translate-y-full');
            setTimeout(() => {
                drawer.classList.add('invisible');
                document.body.style.overflow = '';
            }, 300);
        }
    };

    if (mobileBtn) mobileBtn.addEventListener('click', () => toggleDrawer(true));
    if (closeBtn) closeBtn.addEventListener('click', () => toggleDrawer(false));
    if (backdrop) backdrop.addEventListener('click', () => toggleDrawer(false));

    // Intersection Observer for highlighting
    const tocLinks = document.querySelectorAll('.toc-link, .mobile-toc-link');

    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };

    let currentActiveId = null;
    let isManualScrolling = false;

    const observer = new IntersectionObserver((entries) => {
        if (isManualScrolling) return;

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;

                if (currentActiveId === id) return;
                currentActiveId = id;

                tocLinks.forEach(link => {
                    const isActive = link.getAttribute('href') === `#${id}`;
                    link.classList.toggle('active', isActive);

                    // Scroll active link into view
                    if (isActive) {
                        if (link.classList.contains('toc-link')) {
                            link.scrollIntoView({
                                behavior: 'auto',
                                block: 'nearest',
                                inline: 'nearest'
                            });
                        }

                        if (link.classList.contains('mobile-toc-link')) {
                            link.scrollIntoView({
                                behavior: 'auto',
                                block: 'center',
                                inline: 'start'
                            });
                        }
                    }
                });
            }
        });
    }, observerOptions);

    headings.forEach(heading => observer.observe(heading));

    // Smooth Scroll
    const smoothScroll = (e) => {
        e.preventDefault();
        const targetId = e.currentTarget.getAttribute('href');
        const targetElement = document.querySelector(targetId);

        if (drawer && !drawer.classList.contains('invisible')) toggleDrawer(false);

        if (targetElement) {
            isManualScrolling = true;

            const offset = 120;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            tocLinks.forEach(link => {
                const isActive = link.getAttribute('href') === targetId;
                link.classList.toggle('active', isActive);

                if (isActive) {
                    if (link.classList.contains('toc-link')) {
                        link.scrollIntoView({
                            behavior: 'auto',
                            block: 'nearest'
                        });
                    }

                    if (link.classList.contains('mobile-toc-link')) {
                        link.scrollIntoView({
                            behavior: 'auto',
                            block: 'center'
                        });
                    }
                }
            });

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            // Re-enable observer after animation
            setTimeout(() => {
                isManualScrolling = false;
                currentActiveId = targetId.replace('#', '');
            }, 800);
        }
    };

    tocLinks.forEach(link => link.addEventListener('click', smoothScroll));
});