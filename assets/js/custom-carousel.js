function initBCCarousels() {
    if (!window.BCCarouselConfigs || !window.BCCarouselConfigs.length) {
        console.warn("No carousel configs found. Skipping init.");
        return;
    }

    const setCarouselTitle = (containerId, headingText) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        const placeholder = container.querySelector('.js-title-placeholder');
        if (placeholder) placeholder.textContent = headingText;
    };

    const fetchProductCard = (id) => {
        return new Promise((resolve) => {
            stencilUtils.api.getPage(
                id,
                { template: "products/card-single" },
                (err, response) => {
                    if (err) {
                        console.error(`Error fetching product ID ${id}:`, err);
                        resolve('');
                    } else {
                        resolve(`
                            <div data-product-slide class="productCarousel-slide">
                                ${response}
                            </div>
                        `);
                    }
                }
            );
        });
    };

    const getTargetCategoryFromBreadcrumbs = (group) => {
        const breadcrumbItems = Array.from(
            document.querySelectorAll(".breadcrumbs .breadcrumb:not(.is-active) a")
        );
        if (breadcrumbItems.length === 0) return null;

        const targetIndex =
            group === "sub" && breadcrumbItems.length > 1
                ? breadcrumbItems.length - 1
                : breadcrumbItems.length - 2;

        if (targetIndex < 0) return null;

        const el = breadcrumbItems[targetIndex];
        return {
            name: el.textContent.trim(),
            link: new URL(el.href).pathname
        };
    };

    const getSearchProductUrls = (searchQuery, callback) => {
        const options = {
            template: 'search/product-listing'
        };
        
        stencilUtils.api.search.search(searchQuery, options, (err, response) => {
            if (err) {
            callback(err, null);
            return;
            }
            
            // Parse the HTML response
            const parser = new DOMParser();
            const doc = parser.parseFromString(response, 'text/html');
            
            // Select product links - adjust selector based on your theme
            const productLinks = doc.querySelectorAll('.product-title a, .card-title a, [data-product-title] a');
            
            // Extract URLs, remove query parameters, and limit to first 10
            const productUrls = Array.from(productLinks)
            .slice(0, 10)
            .map(link => {
                const href = link.getAttribute('href');
                // Remove query parameters (everything after ?)
                return href ? href.split('?')[0] : href;
            });
            
            callback(null, productUrls);
        });
    };

    const renderProductsFromIds = async (bcUrldArray, heading, link, containerId, buttonName, group) => {
        const MIN_PRODUCTS = 5;
        if (bcUrldArray.length === 0) {
            document.getElementById(containerId)?.remove();
            return;
        }

        try {
            const cardPromises = bcUrldArray.map(url => fetchProductCard(url));
            const cardsHtmlArray = await Promise.all(cardPromises);
            const validCards = cardsHtmlArray.filter(html => html.trim() !== '');

            if (validCards.length < MIN_PRODUCTS) {
                document.getElementById(containerId)?.remove();
                return;
            }

            const cardsHtml = validCards.join('');
            const contentWrapper = document.createElement("div");
            contentWrapper.classList.add("carousel-content");

            const section = document.createElement("section");
            section.className = "productCarousel";
            section.innerHTML = cardsHtml;
            
            const viewMoreButton = document.createElement("div");
            viewMoreButton.classList.add("text-center");
            viewMoreButton.innerHTML = `<a href="${link}" class="button button-primary" style="display: inline-block; margin-top: 20px;">${buttonName}</a>`;

            if (group === 'product'){
                contentWrapper.append(section);    
            }else{
                contentWrapper.append(section, viewMoreButton);    
            }
            

            const container = document.getElementById(containerId);
            if (container) {
                const loader = container.querySelector('.carousel-content-loader');
                if (loader) loader.replaceWith(contentWrapper);
                container.classList.remove('carousel-loading');
                container.classList.add('carousel-ready');

                $(section).not('.slick-initialized').slick({
                    slidesToShow: 5,
                    slidesToScroll: 5,
                    autoplay: false,
                    dots: true,
                    arrows: true,
                    responsive: [
                        { breakpoint: 1400, settings: { slidesToShow: 5, slidesToScroll: 5 } },
                        { breakpoint: 1024, settings: { slidesToShow: 4, slidesToScroll: 4 } },
                        { breakpoint: 768, settings: { slidesToShow: 3, slidesToScroll: 3 } },
                        { breakpoint: 480, settings: { slidesToShow: 2, slidesToScroll: 2 } }
                    ]
                });
            }
        } catch (err) {
            console.error(`Error rendering products for group '${group}':`, err);
            document.getElementById(containerId)?.remove();
        }
    };

    const renderProductFromUrl = async (containerId, url, buttonName) => {
        const MIN_PRODUCTS = 5;
        const container = document.getElementById(containerId);
        if (!container) {
            console.warn(`Container not found: ${containerId}`);
            return;
        }

        const loader = container.querySelector('.carousel-content-loader');
        if (!loader) {
            console.warn(`Loader element not found in container: ${containerId}`);
            return;
        }

        try {
            // Fetch carousel HTML using BigCommerce API
            console.log(containerId, url);
            
            const response = await new Promise((resolve, reject) => {
                stencilUtils.api.getPage(
                    url,
                    { template: "products/carousel-3" },
                    (err, response) => err ? reject(err) : resolve(response)
                );
            });

            const parser = new DOMParser();
            const doc = parser.parseFromString(response, 'text/html');
            const productCount = doc.querySelectorAll('.productCarousel-slide').length;

            if( productCount < MIN_PRODUCTS ){
                document.getElementById(containerId)?.remove();
                return;
            }

            const contentWrapper = document.createElement("div");
            contentWrapper.classList.add("carousel-content");

            const section = document.createElement("section");
            section.className = "productCarousel";
            section.innerHTML = response;

            const viewMoreButton = document.createElement("div");
            viewMoreButton.classList.add("text-center");
            viewMoreButton.innerHTML = `<a href="${url}" class="button button-primary" style="display: inline-block; margin-top: 20px;">${buttonName}</a>`;

            contentWrapper.append(section, viewMoreButton);    

            // Replace loader with actual content
            loader.replaceWith(contentWrapper);
            container.classList.remove('carousel-loading');
            container.classList.add('carousel-ready');

            // Initialize Slick carousel on the new content
            const carouselSection = contentWrapper.querySelector('.productCarousel');
            if (carouselSection && typeof $(carouselSection).slick === 'function') {
                if ($(carouselSection).hasClass('slick-initialized')) {
                    $(carouselSection).slick('unslick');
                }
                
                $(carouselSection).slick({
                    slidesToShow: 5,
                    slidesToScroll: 5,
                    autoplay: false,
                    dots: true,
                    arrows: true,
                    responsive: [
                        { breakpoint: 1400, settings: { slidesToShow: 5, slidesToScroll: 5 } },
                        { breakpoint: 1024, settings: { slidesToShow: 4, slidesToScroll: 4 } },
                        { breakpoint: 768, settings: { slidesToShow: 3, slidesToScroll: 3 } },
                        { breakpoint: 480, settings: { slidesToShow: 2, slidesToScroll: 2 } }
                    ]
                });
            } else {
                console.warn(`Slick carousel not initialized for container: ${containerId}`);
            }
        } catch (err) {
            console.error(`Error fetching carousel from URL: ${url}`, err);
            container.remove();
        }
    };

    // === Main loop ===
    window.BCCarouselConfigs.forEach(config => {
        const { containerId, PDP_FLAG, group, buttonName, customFields, products, url } = config;
        const MIN_PRODUCTS = 5;
        // const BASE_URL = "https://ghsquh7ktvm6ne6rvjaa2udz5y0akfdx.lambda-url.ap-southeast-2.on.aws/prod/api";
        const BASE_URL = null

        let customFieldsRaw = customFields || "[]";
        customFieldsRaw = customFieldsRaw.replace(/&quot;/g, '"');
        const parsedCustomFields = PDP_FLAG ? JSON.parse(customFieldsRaw) : null;
        const authorField = PDP_FLAG
            ? parsedCustomFields.find(f => f.name === "Author")
            : null;

        let apiUrl = "";
        let heading = "";
        let fallbackLink = "";

        if (group === "main" || group === "sub") {
            const targetCategory = getTargetCategoryFromBreadcrumbs(group);
            if (!targetCategory) {
                document.getElementById(containerId)?.remove();
                return;
            }
            const { name, link } = targetCategory;
            heading = `More From ${name}`;
            fallbackLink = link + "?sort=newest";
            apiUrl = `${BASE_URL}/products?category=${encodeURIComponent(name)}`;
            setCarouselTitle(containerId, heading);

            if(!BASE_URL) {
                renderProductFromUrl(containerId, link, buttonName);
                return;
            }
        } else if (group === "author") {
            if (!authorField?.value) {
                document.getElementById(containerId)?.remove();
                return;
            }
            heading = `More From: ${authorField.value}`;
            fallbackLink = `/search.php?search_query=${encodeURIComponent(authorField.value)}`;
            apiUrl = `${BASE_URL}/author-products?author=${encodeURIComponent(authorField.value)}`;

            if(!BASE_URL) {
                // renderProductFromUrl(containerId, fallbackLink, buttonName);
                const searchTerm = authorField.value;
                getSearchProductUrls(searchTerm, (err, urls) => {
                    if (err) {
                        console.error('Error fetching search results:', err);
                        return;
                    }
                    
                    renderProductsFromIds(urls, heading, fallbackLink, containerId, buttonName, group);
                });
                return;
            }
        } else if (group === "fiction") {
            return;
            heading = "New Releases in Fiction";
            fallbackLink = "/fiction";
            apiUrl = `${BASE_URL}/like-products?subjectCode=F`;
        } else if (group === "kids") {
            return;
            heading = "New Releases in Kids";
            fallbackLink = "/kids-teens-and-ya";
            apiUrl = `${BASE_URL}/like-products?subjectCode=Y`;
        } else if (group === "non-fiction") {
            return;
            heading = "New Releases in Non-Fiction";
            fallbackLink = "/non-fiction";
            apiUrl = `${BASE_URL}/non-fiction-products`;
        } else if (group === "product") {
            const MAX_PRODUCT = 20;

            if (!products) return;

            let p = products.split(',');

            // If there are more than MAX_PRODUCT, take only the first MAX_PRODUCT
            if (p.length > MAX_PRODUCT) {
                console.log(`Product list too long (${p.length}). Only taking the first ${MAX_PRODUCT}.`);
                p = p.slice(0, MAX_PRODUCT);
            }

            renderProductsFromIds(p, heading, fallbackLink, containerId, buttonName, group);
            return;
        } else if (group === "url") {
            // Validate URL exists in config
            if (!url) {
                return; 
            }
            renderProductFromUrl(containerId, url, buttonName);
            return;
        }
        else {
            console.warn(`Unsupported group: ${group}`);
            document.getElementById(containerId)?.remove();
            return;
        }

        fetch(apiUrl)
            .then(res => res.json())
            .then(async data => {
                if (!data.products || data.products.length < MIN_PRODUCTS) {
                    document.getElementById(containerId)?.remove();
                    return;
                }
                const bcProductURLArray = data.products.map(p => p.BCProductURL);
                await renderProductsFromIds(bcProductURLArray, heading, fallbackLink, containerId, buttonName, group);
            })
            .catch(err => {
                console.error(`Carousel failed for group='${group}':`, err);
                document.getElementById(containerId)?.remove();
            });
    });
}

// Run on initial page load
document.addEventListener('DOMContentLoaded', initBCCarousels);

// Run again when navigating with Stencil (AJAX)
window.addEventListener('stencil-route-change', initBCCarousels);
