import utils from '@bigcommerce/stencil-utils';
import { defaultModal } from '../global/modal';
import haloNewsletterPopup from './haloNewsletterPopup';
import haloRecentlyBoughtPopup from './haloRecentlyBoughtPopup';
import haloRecentlyViewedProduct from './haloRecentlyViewedProduct';
import haloBeforeYouLeave from './haloBeforeYouLeave';
import haloMegaMenuEditor from './haloMegaMenuEditor';
import haloMegaMenuEditorCustom from './haloMegaMenuEditorCustom';
import haloAjaxLoginPopup from './haloAjaxLoginPopup';
import haloAddOptionForProduct from './haloAddOptionForProduct';
import AZBrands from './haloAZbrands';
import haloAjaxAddToCart from './haloAjaxAddToCart';
import haloHomeProductLookbook from './haloHomeProductLookbook';
import mobileMenuToggle from '../global/mobile-menu-toggle';
import quickView from '../global/quick-view';
import menu from '../global/menu';
import privacyCookieNotification from '../global/cookieNotification';
import loadingProgressBar from '../global/loading-progress-bar';
import quickSearch from '../global/quick-search';
import haloAskAnExpertPopup from './haloAskAnExpertPopup';

export default function(context) {
    const $context = context,
        theme_settings = context.themeSettings;

    // 1. Initialize variables with 0 to prevent blocking reads
    var $header = $('header.header'),
        height_promotion = 0,
        height_header = 0;

    // 2. Batch the heavy layout measurements after the initial paint
    requestAnimationFrame(() => {
        if ($('.halo-topHeader').length) {
            height_promotion = $('.halo-topHeader').outerHeight();
        }
        
        height_header = $header.outerHeight();

        if ($('.header-layout-2').length) {
            height_header = $header.outerHeight() - $('.bottomHeader-container').outerHeight();
        }

        if ($('.header-layout-4').length) {
            height_header = 0;
        }
    });

    var scroll_position = $(window).scrollTop();

    var checkJS_load = true,
        check_loadProductCarousel = true,
        check_loadProductGrid = true,
        check_homeProductTabByCategory = true,
        check_homeLPCarousel = true,
        check_homeImageCarousel = true,
        check_homeImageInstagramCarousel = true,
        check_homeImageInstagram2Carousel = true,
        check_homeImageGalleryCarousel = true,
        check_homePopularCategoryCarousel = true,
        check_homeLookBook1Carousel = true,
        check_homeLookBook2Carousel = true,
        check_homeCustomerCarousel = true,
        check_homeBlogPostsCarousel = true,
        check_homeImagePolicyCarousel = true,
        check_homeCategoryCarousel = true;

    if ($('#haloAZBrandsTable').length) {
        AZBrands(context);
    }

    function loadFunction() {
        if (checkJS_load) {
            checkJS_load = false;

            if (context.themeSettings.halo_ask_an_expert && context.themeSettings.halo_ask_an_expert_pagelink) haloAskAnExpertPopup(context);

            if (context.themeSettings.halo_menu_tab == false) {
                haloMegaMenuEditor($context);
                mobileMenuToggle();
            }

            haloRecentlyBoughtPopup($context);
            haloBeforeYouLeave($context);
            haloAjaxAddToCart($context);
            haloHomeProductLookbook($context);
            quickView($context);
            quickSearch($context);
            menu();
            privacyCookieNotification();
            loadingProgressBar();

            if (theme_settings.halo_recently_viewed_products) {
                haloRecentlyViewedProduct($context);
            }

            if (theme_settings.halo_newsletter_popup) {
                haloNewsletterPopup($context);
            }

            haloAjaxLoginPopup();
            activeMenuMobile();
            variantImageColor();
            footerMobileToggle();
            checkCookiesPopup();
            backToTop();
            blogTags();
        }
    }

    function eventLoad() {
        $(document).ready(function() {
            const wWidth = window.innerWidth,
                tScroll = $(this).scrollTop();

            var productCarousel = $('.productCarousel'),
                showDotbars = productCarousel.data('dots-bar');

            if (context.themeSettings.halo_menu_tab == false) {
                $('body').addClass('menu-is-load');
            }
            searchFormMobile();
            
            // ==========================================
            // DESKTOP MENU ACCESSIBILITY FIX (ON LOAD)
            // ==========================================
            if ($(window).width() > 1024) {
                $('#menu').attr('aria-hidden', 'false');
            }
            
            // ==========================================
            // SLICK CAROUSEL ACCESSIBILITY FIX
            // ==========================================
            function fixSlickA11y() {
                // 1. The ul container is the tablist
                $('.slick-dots').attr('role', 'tablist');
                
                $('.slick-dots li').each(function() {
                    var $li = $(this);
                    var $btn = $li.find('button');
                    
                    // Transfer valid ARIA properties (Ignore the broken aria-controls)
                    var isSelected = $li.attr('aria-selected');
                    if (isSelected) {
                        $btn.attr('aria-selected', isSelected);
                    }
                    
                    // Give the button a guaranteed accessible name
                    var slideNumber = $li.index() + 1;
                    $btn.attr('aria-label', 'Go to slide ' + slideNumber);
                    
                    // Clean up the LI
                    $li.attr('role', 'presentation')
                       .removeAttr('aria-hidden aria-selected aria-controls');
                       
                    // Make the button the actual accessible tab
                    $btn.attr('role', 'tab').removeAttr('aria-controls');
                });
                
                // 2. Fix the slides: prevent keyboard users from tabbing into hidden slides
                $('.slick-slider').each(function() {
                    $(this).find('.slick-slide[aria-hidden="true"]').find('a, button, input, select, textarea').attr('tabindex', '-1');
                    $(this).find('.slick-slide[aria-hidden="false"]').find('a, button, input, select, textarea').removeAttr('tabindex');
                });

                // 3. Fix the "nameless listbox" error on the slick track
                $('.slick-track[role="listbox"]').attr('aria-label', 'Product Carousel');
            }

            // Run cleanup after carousels initialize
            setTimeout(fixSlickA11y, 500); 

            // Re-run cleanup every time a user swipes or clicks a carousel
            $(document).on('afterChange', '.slick-slider', function() {
                fixSlickA11y();
            });
            // ==========================================
            
            // 1. DO THE MATH NOW THAT THE HTML IS FULLY BUILT
            if (typeof recalculateSimpleOffsets === 'function') recalculateSimpleOffsets();
            if (typeof cacheImageCarouselOffsets === 'function') cacheImageCarouselOffsets();
            if (typeof cacheParallaxMeasurements === 'function') cacheParallaxMeasurements();
            if (typeof cacheFadeInMeasurements === 'function') cacheFadeInMeasurements();

            // 2. Execute the scroll checks
            setTimeout(function() {
                loadOptionForProductCarousel(tScroll);
                loadProductGrid(tScroll);
                loadProductTabByCategory(tScroll);
                hoverMenu();
                homeImageCarousel(tScroll);
                homeParallax(tScroll);
                halofadeInUp(tScroll);
            }, 50);

            if (showDotbars) {
                productCarousel.each((index, element) => {
                    var $prodWrapId = $(element).attr('id'),
                        wrap = $(`#${$prodWrapId}`);

                    slickDots(wrap[0], wrap);
                });
            }
        });

        let isScrolling = false;
        
        $(window).on('scroll', () => {
            if (!isScrolling) {
                window.requestAnimationFrame(() => {
                    const tScroll = $(window).scrollTop();

                    loadFunction();
                    if (typeof haloStickyHeader === 'function') haloStickyHeader(tScroll);
                    if (typeof loadOptionForProductCarousel === 'function') loadOptionForProductCarousel(tScroll);
                    if (typeof loadProductGrid === 'function') loadProductGrid(tScroll);
                    if (typeof loadProductTabByCategory === 'function') loadProductTabByCategory(tScroll);
                    if (typeof homeImageCarousel === 'function') homeImageCarousel(tScroll);
                    if (typeof homeParallax === 'function') homeParallax(tScroll);
                    if (typeof halofadeInUp === 'function') halofadeInUp(tScroll);

                    isScrolling = false;
                });
                isScrolling = true;
            }
        });

        $(document).on('keydown mousemove touchstart', (e) => {
            loadFunction();
        });

        //
        // Resize
        // -----------------------------------------------------------------------------
        $(window).on('resize', (e) => {
            checkCookiesPopup();
            activeMenuMobile();
            searchFormMobile();
            
            // ==========================================
            // DESKTOP MENU ACCESSIBILITY FIX (ON RESIZE)
            // ==========================================
            if ($(window).width() > 1024) {
                $('#menu').attr('aria-hidden', 'false');
            } else if (!$('body').hasClass('has-activeNavPages')) {
                $('#menu').attr('aria-hidden', 'true');
            }
            // ==========================================
            
            // Refresh our performance caches because the layout shifted!
            if (typeof recalculateSimpleOffsets === 'function') recalculateSimpleOffsets();
            if (typeof cacheImageCarouselOffsets === 'function') cacheImageCarouselOffsets();
            if (typeof cacheParallaxMeasurements === 'function') cacheParallaxMeasurements();
            if (typeof cacheFadeInMeasurements === 'function') cacheFadeInMeasurements();
        });
    }
    eventLoad();

    function Event() {
        //
        // Change Option
        // // -----------------------------------------------------------------------------
        const btn_cardOption = '.card-option .form-option-swatch';

        $(document).on('click', btn_cardOption, e => {
            e.preventDefault();
            const $targer = $(e.currentTarget),
                thisTitle = $targer.find('.form-option-variant').attr('title');

            $(btn_cardOption).removeClass('is-active');
            $targer.addClass('is-active');
            $targer.parents('.card').find('.card-name').text(` - ${thisTitle}`);
        });

        //
        // Close
        // -----------------------------------------------------------------------------
        const $btn_close = $('.btn-close');
        const $btn_mobileMenu = $('.mobileMenu-toggle');
        const $beforeYouLeave = $('#before-you-leave');

        $btn_close.on('click', (e) => {
            e.preventDefault();
            const $target = $(e.currentTarget);

            $target.parents('.halo-side-block').removeClass('is-open');

            if ($('body').hasClass('openBeforeYouLeave')) {
                $('body').removeClass('openBeforeYouLeave');

                setTimeout(function() {
                    $beforeYouLeave.hide();
                }, 200);
            } else {
                $('body').removeClass('is-side-block');

                setTimeout(function() {
                    $sideLogin.hide();
                    $sideCart.hide();
                    $('#sideBlock_category').hide();
                    $('#sideBlock_search').hide();
                    $('#sideBlock_brand').hide();
                    $('#sideBlock_blog').hide();
                }, 200);
            }

            if ($('body').hasClass('has-activeNavPages')) {
                $btn_mobileMenu.trigger('click');
            }
        });

        //
        // Login Form
        // -----------------------------------------------------------------------------
        if (!$('body').hasClass('page-type-login')) {
            $('[data-login-form]').on('click', event => {
                event.preventDefault();
                if ($('.halo-auth-sidebar').hasClass('is-open')) {
                    $('.halo-auth-sidebar').removeClass('is-open');
                    $('body').removeClass('openAuthSidebar');
                } else {
                    $('.halo-auth-sidebar').addClass('is-open');
                    $('body').addClass('openAuthSidebar');
                }
            });
        } else {
            $('[data-login-form]').on('click', event => {
                event.preventDefault();

                $('html, body').animate({
                    scrollTop: $('.login').offset().top,
                }, 700);
            });
        }

        //
        // Account Form
        // -----------------------------------------------------------------------------
        $('.halo-auth-sidebar .halo-sidebar-header .close').on('click', event => {
            event.preventDefault();

            $('.halo-auth-sidebar').removeClass('is-open');
            $('body').removeClass('openAuthSidebar');
        });

        $(document).on('click', event => {
            if ($('.halo-auth-sidebar').hasClass('is-open')) {
                if (($(event.target).closest('.halo-auth-sidebar').length === 0) && ($(event.target).closest('[data-login-form]').length === 0)) {
                    $('.halo-auth-sidebar').removeClass('is-open');
                    $('body').removeClass('openAuthSidebar');
                }
            }
        });

        //
        // Live Help Popup
        // -----------------------------------------------------------------------------
        $('[data-header-liveHelp]').on('click', event => {
            event.preventDefault();

            if ($(window).width() < 1025) {
                if ($('#halo-live-help').hasClass('is-open')) {
                    $('#halo-live-help').removeClass('is-open');
                    $('body').removeClass('openLiveHelp');
                } else {
                    $('#halo-live-help').addClass('is-open');
                    $('body').addClass('openLiveHelp');
                }
            } else {
                if ($('#dropdown-liveHelp').hasClass('is-open')) {
                    $('#dropdown-liveHelp').removeClass('is-open');
                    $('body').removeClass('openLiveHelp');
                } else {
                    $('#dropdown-liveHelp').addClass('is-open');
                    $('body').addClass('openLiveHelp');
                }
            }
        });

        $(document).on('click', '[data-close-live-help-popup]', event => {
            event.preventDefault();
    
            $('.halo-live-help').removeClass('is-open');
            $('body').removeClass('openLiveHelp');
        });

        $(document).on('click', event => {
            if ($('.halo-live-help').hasClass('is-open')) {
                if (($(event.target).closest('.navUser-item--liveHelp').length === 0)) {
                    $('.halo-live-help').removeClass('is-open');
                    $('body').removeClass('openLiveHelp');
                }
            }
        });

        //
        // Add To Wish List
        // -----------------------------------------------------------------------------
        $(document).on('click', '.card .wishlist', (e) => {
            e.preventDefault();
            var $this_wl = $(e.currentTarget);
            var url_awl = $this_wl.attr('href');

            if ($('body').hasClass('is-login')) {
                $.post(url_awl).done(function() {
                    window.location.href = url_awl;
                });
            } else {
                window.location.href = '/login.php';
            }
        });

        //
        // Footer Info Heading Toggle
        // -----------------------------------------------------------------------------
        const $footerHeadingToggle = $('.footer-info-heading--toggle');

        $footerHeadingToggle.on('click', (e) => {
            e.preventDefault();
            const wWidth = window.innerWidth;

            if (wWidth < 768) {
                const $target = $(e.currentTarget);
                const $thisFooterInfo = $target.parents('.footer-info-col');
                const $thisFooterInfo_list = $thisFooterInfo.find('.footer-info-list');

                $thisFooterInfo.toggleClass('open-dropdown');

                if ($thisFooterInfo.hasClass('open-dropdown')) {
                    $thisFooterInfo_list.slideDown(400);
                } else {
                    $thisFooterInfo_list.slideUp(400);
                }
            }
        });
    }
    Event();

    function hoverMenu() {
        if ($(window).width() > 1024) {
            if ($('.navPages-list:not(.navPages-list--user) > .navPages-item.has-dropdown').length) {
                $('.navPages-list:not(.navPages-list--user) > .navPages-item.has-dropdown').on('mouseover', event => {
                    $('body').addClass('openMenuPC');
                })
                .on('mouseleave', event => {
                    $('body').removeClass('openMenuPC');
                });
            }
        }
    }

    function searchFormMobile() {
        if(context.themeSettings.halo_header_layout == 'header_layout_3' || context.themeSettings.halo_header_layout == 'header_layout_4') {
            if ($('.bottomHeader-item #quickSearch').length) {
                $('.bottomHeader-item #quickSearch').appendTo('#halo-search-sidebar .halo-sidebar-search');
            }
        } else {
            if ($(window).width() < 1025) {
                if ($('.bottomHeader-item #quickSearch').length) {
                    $('.bottomHeader-item #quickSearch').appendTo('#halo-search-sidebar .halo-sidebar-search');
                }
            } else {
                if (!$('.item--quicksearch #quickSearch').length) {
                    $('#halo-search-sidebar #quickSearch').appendTo('.item--quicksearch');
                }
            }
        }
    }

    function activeMenuMobile() {
        $('.halo-menu-sidebar .halo-sidebar-close').on('click', event => {
            event.preventDefault();

            if ($('body').hasClass('has-activeNavPages')) {
                $('.mobileMenu-toggle').trigger('click');
            }
        });

        $(document).on('click', event => {
            if ($('body').hasClass('has-activeNavPages')) {
                if (($(event.target).closest('.halo-menu-sidebar').length === 0) && ($(event.target).closest('.mobileMenu-toggle').length === 0)) {
                    $('.mobileMenu-toggle').trigger('click');
                }
            }
        });

        var $menuPc = $('.halo-bottomHeader .navPages-list:not(.navPages-list--user)'),
            $menuMobile = $('#halo-menu-sidebar .navPages-list:not(.navPages-list--user)');

        if ($(window).width() <= 1024) {
            $('.mobileMenu-toggle').on('click', event => {
                if ($menuPc.length) {
                    if (!$menuMobile.children().length) {
                        $menuPc.children().appendTo($menuMobile);
                    }
                }
            });
        }
    }

    function variantImageColor() {
        $(document).on('click', '.card .card-option .form-option', function() {
            var self = $(this),
                newImageVariant = self.data('image'),
                productItemElm = self.closest('.card'),
                variantTitle = self.data('title');

            productItemElm.find('.variant_color_name').html(variantTitle)
            self.parents('.card-option').find('.form-option').removeClass('active');
            self.addClass('active');
            if (newImageVariant != "undefined") {
                productItemElm.find('.card-img-container img').attr({
                    "src": newImageVariant,
                    "srcset": newImageVariant

                });
                return false;
            }
        });
    }

    function footerMobileToggle() {
        $('.footer-info-col--mobile .footer-info-heading').on('click', event => {
            $('.footer-info-col--mobile .footer-info-heading').not($(event.currentTarget)).removeClass('is-clicked');

            if ($(event.currentTarget).hasClass('is-clicked')) {
                $(event.currentTarget).removeClass('is-clicked');
            } else {
                $(event.currentTarget).addClass('is-clicked');
            }

            $('.footer-info-col--mobile').each((index, element) => {
                if ($('.footer-info-heading', element).hasClass('is-clicked')) {
                    $(element).find('.footer-info-wrapper').slideDown("slow");
                } else {
                    $(element).find('.footer-info-wrapper').slideUp("slow");
                }
            });
        });
    }

    function checkCookiesPopup() {
        if ($('#consent-manager').length) {
            var height = $('#consent-manager').height() + 15;

            $('#recently_bought_list').css('bottom', height);
        }
    }

    function backToTop() {
        var offset = $(window).height() / 2;
        const backToTop = $('#haloBackToTop');

        $(window).scroll(event => {
            ($(event.currentTarget).scrollTop() > offset) ? backToTop.addClass('is-visible'): backToTop.removeClass('is-visible');
        });

        backToTop.on('click', event => {
            event.preventDefault();

            $('body,html').animate({
                scrollTop: 0
            }, 1000);
        });
    }

    function haloStickyHeader(tScroll) {
        if (theme_settings.halo_headerSticky) {
            if (tScroll > height_promotion && tScroll < scroll_position) {
                // if ($(window).width() > 1024) {
                //     if ($('.halo-search-sticky').length) {
                //         $('.halo-search-main #quickSearch').appendTo('.halo-search-sticky');
                //     }
                // }
                // if (!$('.header-height').length) {
                //     $header.before('<div class="header-height" style="height: ' + height_header + 'px"></div>');
                // }
                // $header.addClass('is-sticky');
                // $header.css('animation-name', 'fadeInDown');
            } else {
                if ($('.halo-search-main').length) {
                    $('.halo-search-sticky #quickSearch').appendTo('.halo-search-main');
                }
                $header.removeClass('is-sticky');
                $('.header-height').remove();
                $header.css('animation-name', '');
            }

            scroll_position = tScroll;
        }
    }

    // 1. Create the variables
    let cachedCarouselTop = 0, cachedGridTop = 0, cachedTabsTop = 0;

    // 2. Wrap the math in the function you are calling at the top!
    function recalculateSimpleOffsets() {
        if ($('.productCarousel').length) {
            cachedCarouselTop = $('.productCarousel').offset().top - screen.height;
        }
        if ($('.productGrid:not(.productListing)').length) {
            cachedGridTop = $('.productGrid:not(.productListing)').offset().top - screen.height;
        }
        if ($('.halo-block-product-tabs .productCarousel-tabs').length) {
            cachedTabsTop = $('.halo-block-product-tabs .productCarousel-tabs').offset().top - screen.height;
        }
    }
    
    // Inside your scroll event listener:
    function loadOptionForProductCarousel(tScroll) {
        if (tScroll > cachedCarouselTop && check_loadProductCarousel) {
            check_loadProductCarousel = false;
            
            $('.productCarousel').each((index, element) => {
                var $prodWrapId = $(element).attr('id');
                haloAddOptionForProduct($context, $prodWrapId);
            });
        }
    }

    // 2. Use the cached variable inside the scroll function
    function loadProductGrid(tScroll) {
        if (tScroll > cachedGridTop && check_loadProductGrid) {
            check_loadProductGrid = false;
    
            if ($('.productGrid:not(.productListing)').length > 0) {
                const col = context.themeSettings.home_product_block_col,
                    limitProduct = 2 * parseInt(col);
    
                $('.productGrid:not(.productListing)').each((index, element) => {
                    var $prodWrapId = $(element).attr('id');
    
                    $(element).find('.product:visible').css('display', 'none');
                    $(element).find('.product:hidden').slice(0, limitProduct).css('display', 'inline-block');
    
                    if ($(element).find('.product').length > limitProduct) {
                        $(element).after('<div class="productGrid-showMore"><a class="button button--primary" href="#" data-href="' + $prodWrapId + '">Show More</a></div>');
                    }
    
                    haloAddOptionForProduct($context, $prodWrapId);
                });
    
                $('.productGrid-showMore .button').on('click', event => {
                    event.preventDefault();
                    var target = $(event.currentTarget),
                        targetId = target.data('href');
    
                    target.blur();
    
                    $('[data-block=' + targetId + ']').find('.product:hidden').slice(0, limitProduct).css('display', 'inline-block');
    
                    if ($('[data-block=' + targetId + ']').find('.product:hidden').length == 0) {
                        target.addClass('disable').text('No more items');
                    }
                });
            }
        }
    }

    // 2. Use the cached variable inside the scroll function
    function loadProductTabByCategory(tScroll) {
        if (tScroll > cachedTabsTop && check_homeProductTabByCategory) {
            check_homeProductTabByCategory = false;
    
            const options = {
                template: 'products/carousel-3'
            };
    
            if ($('.productCarousel-tabs').length > 0) {
                if (!$('.productCarousel-tabs .tab-content.is-active .productCarousel .productCarousel-slide:not(.product-sample)').length) {
                    var block = $('.productCarousel-tabs .tab-content.is-active'),
                        wrap = block.find('.productCarousel'),
                        catId = block.data('tab-category-id'),
                        catUrl = block.data('tab-category-url'),
                        blockId = block.attr('id');
    
                    loadCategory(catId, catUrl, options, wrap, blockId);
                }
    
                $('.productCarousel-tabs [data-tab]').on('toggled', (event, tab) => {
                    if (!$('.productCarousel-tabs .tab-content.is-active .productCarousel .productCarousel-slide:not(.product-sample)').length) {
                        var block = $('.productCarousel-tabs .tab-content.is-active'),
                            wrap = block.find('.productCarousel'),
                            catId = block.data('tab-category-id'),
                            catUrl = block.data('tab-category-url'),
                            blockId = block.attr('id');
    
                        if (!$(event.currentTarget).find('.productCarousel').hasClass('slick-initialized')) {
                            loadCategory(catId, catUrl, options, wrap, blockId);
                        }
                    }
                });
            }
        }
    }

    function loadCategory(id, url, option, wrap, blockId) {
        utils.api.getPage(url, option, (err, response) => {
            if (!wrap.find('.productCarousel-slide:not(.product-sample)').length) {
                wrap.html(response);
                slickCarousel(wrap);
                wrap.parents('.tab-content').find('.loadingOverlay').remove();
                wrap.find('.product-sample').remove();

                haloAddOptionForProduct($context, blockId);
            }
        });
    }

    function slickCarousel(wrap) {
        wrap.slick({
          dots: true,
          arrows: true,
          infinite: false,
          mobileFirst: true,
          slidesToShow: 2,
          slidesToScroll: 1,
          responsive: [
            {
              breakpoint: 1399,
              settings: {
                arrows: true,
                slidesToShow: parseInt(
                  $context.themeSettings.home_product_block_tab_col
                ),
              },
            },
            {
              breakpoint: 1024,
              settings: {
                slidesToShow: parseInt(
                  $context.themeSettings.home_product_block_tab_col
                ),
              },
            },
            {
              breakpoint: 900,
              settings: {
                slidesToShow:
                  parseInt($context.themeSettings.home_product_block_tab_col) -
                  1,
              },
            },
            {
              breakpoint: 767,
              settings: {
                slidesToShow:
                  parseInt($context.themeSettings.home_product_block_tab_col) -
                  2,
              },
            },
          ],
        });
    }

    function slickDots(wrap, productCarousel) {
        const slickDots = wrap.querySelectorAll('.slick-dots li')
        const totalSlideStepCount = slickDots.length
        const dotbars = wrap.parentElement.querySelector('[data-bars]')
        const dots = wrap.querySelector('.slick-dots')
        const barThumb = dotbars.querySelector('.bar-thumb')
        const barThumbWidth = dotbars.clientWidth / totalSlideStepCount
        barThumb.style.width = `calc(100%/${totalSlideStepCount})`;
        const dotsBarLeft = dotbars.getBoundingClientRect().x

        if (slickDots.length === 0) {
            dotbars.remove()
            return
        }

        productCarousel.on('beforeChange', function(event, slick, currentSlide, nextSlide) {
            const slickDots = wrap.querySelectorAll('.slick-dots li')
            const totalSlideStepCount = slickDots.length
            const dotsActive = dots.querySelector('.slick-active').dataset.index;

            if (totalSlideStepCount == dotsActive) {
                barThumb.style.left = '0';
            } else {
                barThumb.style.left = `calc(100%/${totalSlideStepCount} * ${dotsActive})`;
            }
        });

        dotbars.addEventListener('click', e => {
            const clickedIndex = Math.floor((e.pageX - dotsBarLeft) / barThumbWidth)
            slickDots[clickedIndex].click()
        })
    }

    // 1. Create a cache object for all these carousels
    let imageCarouselCache = {};

    function cacheImageCarouselOffsets() {
        if ($('.home-landing-page .heroCarousel').length) imageCarouselCache.lp = $('.home-landing-page .heroCarousel').offset().top - screen.height;
        if ($('#homeBanner2 .homeBanner2__carousel').length) imageCarouselCache.banner = $('#homeBanner2 .homeBanner2__carousel').offset().top - screen.height;
        if ($('#halo_instagram .halo-image-instagram').length) imageCarouselCache.insta1 = $('#halo_instagram .halo-image-instagram').offset().top - screen.height;
        if ($('#halo_instagram_2 .halo-image-instagram').length) imageCarouselCache.insta2 = $('#halo_instagram_2 .halo-image-instagram').offset().top - screen.height;
        if ($('#halo_image_gallery .halo-image-gallery').length) imageCarouselCache.gallery = $('#halo_image_gallery .halo-image-gallery').offset().top - screen.height;
        if ($('#popularCategory .popularCategory__carousel').length) imageCarouselCache.popular = $('#popularCategory .popularCategory__carousel').offset().top - screen.height;
        if ($('#lookBook1 .lookBook1__carousel').length) imageCarouselCache.look1 = $('#lookBook1 .lookBook1__carousel').offset().top - screen.height;
        if ($('#lookBook2 .lookBook2__carousel').length) imageCarouselCache.look2 = $('#lookBook2 .lookBook2__carousel').offset().top - screen.height;
        if ($('.customerReviews__carousel').length) imageCarouselCache.customer = $('.customerReviews__carousel').offset().top - screen.height;
        if ($('.halo-block-post .halo-recent-post').length) imageCarouselCache.blog = $('.halo-block-post .halo-recent-post').offset().top - screen.height;
        if ($('#policyBlock .policyBlock__container').length) imageCarouselCache.policy = $('#policyBlock .policyBlock__container').offset().top - screen.height;
        if ($('#halo_shop_category .halo-shop-category').length) imageCarouselCache.category = $('#halo_shop_category .halo-shop-category').offset().top - screen.height;
    }

    // 2. The highly optimized carousel loader
    function homeImageCarousel(tScroll) {
        const $homeLPCarousel = $('.home-landing-page .heroCarousel'),
            $homeImageCarousel = $('#homeBanner2 .homeBanner2__carousel'),
            $homeImageInstagramCarousel = $('#halo_instagram .halo-image-instagram'),
            $homeImageInstagram2Carousel = $('#halo_instagram_2 .halo-image-instagram'),
            $homeImageGalleryCarousel = $('#halo_image_gallery .halo-image-gallery'),
            $homePopularCategoryCarousel = $('#popularCategory .popularCategory__carousel'),
            $homeLookBook1Carousel = $('#lookBook1 .lookBook1__carousel'),
            $homeLookBook2Carousel = $('#lookBook2 .lookBook2__carousel'),
            $homeCustomerCarousel = $('.customerReviews__carousel'),
            $homeBlogPostsCarousel = $('.halo-block-post .halo-recent-post'),
            $homeImagePolicyCarousel = $('#policyBlock .policyBlock__container'),
            $homeCategoryCarousel = $('#halo_shop_category .halo-shop-category');

        if ($homeLPCarousel.length && tScroll > imageCarouselCache.lp && check_homeLPCarousel) {
            check_homeLPCarousel = false;
            $homeLPCarousel.slick({
                fade: true, dots: true, arrows: context.mainCarouselArrow, mobileFirst: true, slidesToShow: 1, slidesToScroll: 1, autoplay: true, autoplaySpeed: context.mainCarouselSpeed, slide: '[data-hero-slide]',
                customPaging: (slider, i) => { return '<button data-carousel-dot type="button"><span>' + String(i + 1).padStart(2, '') + '</span><span data-dots-totals>|</span><span>' + slider.slideCount + '</span></button>'; }
            });
        }

        if ($homeImageCarousel.length && tScroll > imageCarouselCache.banner && check_homeImageCarousel) {
            check_homeImageCarousel = false;
            $homeImageCarousel.slick({ fade: true, dots: false, arrows: true, infinite: false, mobileFirst: false, autoplay: true, slidesToShow: 1, slidesToScroll: 1 });
        }

        if ($homeImageInstagramCarousel.length && tScroll > imageCarouselCache.insta1 && check_homeImageInstagramCarousel) {
            check_homeImageInstagramCarousel = false;
            $homeImageInstagramCarousel.slick({ dots: false, arrows: true, infinite: false, mobileFirst: true, autoplay: false, slidesToShow: 2, slidesToScroll: 2, responsive: [{ breakpoint: 1399, settings: { arrows: true, slidesToShow: 5, slidesToScroll: 5 } }, { breakpoint: 1024, settings: { slidesToShow: 4, slidesToScroll: 4 } }, { breakpoint: 767, settings: { slidesToShow: 3, slidesToScroll: 3 } }, { breakpoint: 550, settings: { slidesToShow: 2, slidesToScroll: 2 } }] });
        }

        if ($homeImageInstagram2Carousel.length && tScroll > imageCarouselCache.insta2 && check_homeImageInstagram2Carousel) {
            check_homeImageInstagram2Carousel = false;
            $homeImageInstagram2Carousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: true, autoplay: false, slidesToShow: 1, slidesToScroll: 1, responsive: [{ breakpoint: 1399, settings: { slidesToShow: 3, slidesToScroll: 3 } }, { breakpoint: 550, settings: { slidesToShow: 2, slidesToScroll: 2 } }] });
        }

        if ($homeImageGalleryCarousel.length && tScroll > imageCarouselCache.gallery && check_homeImageGalleryCarousel) {
            check_homeImageGalleryCarousel = false;
            $homeImageGalleryCarousel.slick({ dots: false, arrows: true, infinite: false, mobileFirst: true, autoplay: false, slidesToShow: 2, slidesToScroll: 2, responsive: [{ breakpoint: 1024, settings: { slidesToShow: 4, slidesToScroll: 4 } }, { breakpoint: 767, settings: { slidesToShow: 3, slidesToScroll: 3 } }, { breakpoint: 550, settings: { slidesToShow: 2, slidesToScroll: 2 } }] });
        }

        if ($homePopularCategoryCarousel.length && tScroll > imageCarouselCache.popular && check_homePopularCategoryCarousel) {
            check_homePopularCategoryCarousel = false;
            $homePopularCategoryCarousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: true, slidesToShow: 2, slidesToScroll: 2, responsive: [{ breakpoint: 1599, settings: { slidesToShow: 5, slidesToScroll: 5 } }, { breakpoint: 1399, settings: { slidesToShow: 4, slidesToScroll: 4 } }, { breakpoint: 767, settings: { slidesToShow: 3, slidesToScroll: 3 } }] });
        }

        if ($homeLookBook1Carousel.length && tScroll > imageCarouselCache.look1 && check_homeLookBook1Carousel) {
            check_homeLookBook1Carousel = false;
            $homeLookBook1Carousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: false, slidesToShow: 1, slidesToScroll: 1 });
        }

        if ($homeLookBook2Carousel.length && tScroll > imageCarouselCache.look2 && check_homeLookBook2Carousel) {
            check_homeLookBook2Carousel = false;
            $homeLookBook2Carousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: true, slidesToShow: 1, slidesToScroll: 1, responsive: [{ breakpoint: 551, settings: { slidesToShow: 2, slidesToScroll: 2, arrows: true } }, { breakpoint: 1200, settings: { slidesToShow: 3, slidesToScroll: 3, arrows: true } }, { breakpoint: 1600, settings: { slidesToShow: 4, slidesToScroll: 4, arrows: true } }] });
        }

        if ($homeCustomerCarousel.length && tScroll > imageCarouselCache.customer && check_homeCustomerCarousel) {
            check_homeCustomerCarousel = false;
            let dots = true, arrows = true;
            if ($homeCustomerCarousel.length) { dots = true; arrows = false; } else { dots = false; arrows = true; }
            $homeCustomerCarousel.slick({ dots: dots, arrows: arrows, infinite: true, mobileFirst: true, slidesToShow: 1, slidesToScroll: 1, responsive: [ { breakpoint: 767, settings: { slidesToShow: 2, slidesToScroll: 2 } } ] });
        }

        if ($homeBlogPostsCarousel.length && tScroll > imageCarouselCache.blog && check_homeBlogPostsCarousel) {
            check_homeBlogPostsCarousel = false;
            let dots = true, arrows = true, fade = false, column = 1;
            if (context.themeSettings.homeBlogPostsColumn == 1) { dots = true; arrows = false; fade = true; } else { dots = false; arrows = true; fade = false; }
            column = context.themeSettings.homeBlogPostsColumn > 1 ? context.themeSettings.homeBlogPostsColumn - 1 : context.themeSettings.homeBlogPostsColumn;
            $homeBlogPostsCarousel.slick({ dots: dots, arrows: arrows, fade: fade, infinite: true, mobileFirst: false, slidesToShow: context.themeSettings.homeBlogPostsColumn, slidesToScroll: context.themeSettings.homeBlogPostsColumn, responsive: [{ breakpoint: 1200, settings: { slidesToShow: column, slidesToScroll: column, } }, { breakpoint: 768, settings: { slidesToShow: 1, slidesToScroll: 1, } }] });
        }

        if ($homeImagePolicyCarousel.length && tScroll > imageCarouselCache.policy && check_homeImagePolicyCarousel) {
            check_homeImagePolicyCarousel = false;
            $homeImagePolicyCarousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: true, autoplay: false, slidesToShow: 1, slidesToScroll: 1, responsive: [{ breakpoint: 1399, settings: { slidesToShow: 4, slidesToScroll: 1 } }, { breakpoint: 1024, settings: { slidesToShow: 3, slidesToScroll: 1 } }, { breakpoint: 550, settings: { slidesToShow: 2, slidesToScroll: 1 } }] });
        }

        if ($homeCategoryCarousel.length && tScroll > imageCarouselCache.category && check_homeCategoryCarousel) {
            check_homeCategoryCarousel = false;
            $homeCategoryCarousel.slick({ dots: false, arrows: true, infinite: true, mobileFirst: true, autoplay: false, slidesToShow: 1, slidesToScroll: 1, responsive: [{ breakpoint: 1399, settings: { slidesToShow: 4, slidesToScroll: 4 } }, { breakpoint: 767, settings: { slidesToShow: 3, slidesToScroll: 3 } }, { breakpoint: 550, settings: { slidesToShow: 2, slidesToScroll: 2 } }] });
        }
    }

    function loadMenuTab() {
        const $options = {
            template: 'search/halo-menu-tab'
        }

        var canonical = $('[canonical-shop-url]').attr('canonical-shop-url'),
            pageUrl = $.cookie('page-url'),
            menuTabItem;

        if (document.URL != canonical) {
            if (pageUrl != null) {
                menuTabItem = $(`[data-load-page="${pageUrl}"]`);
            } else {
                menuTabItem = $('[data-load-page].active');
            }

            var menuTab = menuTabItem.closest('[data-menu-tab]');

            menuTabItem.addClass('active');
            menuTab.find('[data-load-page]').not(menuTabItem).removeClass('active');
        }

        var keyword = $('[data-menu-tab] li.active').data('load-page'),
            url = $('[data-menu-tab] li.active a').attr('href');

        if (keyword != '/') {
            utils.api.getPage(`/search.php?search_query=${keyword}`, $options, (error, content) => {
                if ($(window).width() < 1025) {
                    $('#halo-menu-sidebar .navPages-list:not(.navPages-list--user)').append($(content).find('.navPages-list').children());
                } else {
                    $('.halo-bottomHeader [data-menu] .navPages').remove();
                    $('.halo-bottomHeader [data-menu]').append(content);
                }

                $('body').addClass('menu-custom-is-load');
                $('.header-logo .header-logo__link').attr('href', url);
                haloMegaMenuEditorCustom($context);
                mobileMenuToggle();
            });
        } else {
            haloMegaMenuEditor($context);
            mobileMenuToggle();
        }

        $(document).on('click', '[data-menu-tab] li', (event) => {
            var active = $(event.currentTarget).data('load-page'),
                href = $(event.currentTarget).attr('href');

            $.cookie('page-url', active, {
                expires: 1,
                path: '/'
            });
        });
    }

    if (context.themeSettings.halo_menu_tab == true) {
        loadMenuTab();
    }

    function blogTags() {
        if ($('body[data-page-type="blog"]').length) {
            let arr = {};

            $('#blog-tags .recentPosts_tags [data-tag]').each(function(i) {
                var txt = $(this).data('tag');

                if (arr[txt]) {
                    $(this).remove();
                } else {
                    arr[txt] = true;
                }
            });

            $('#blog-tags .recentPosts_tags').show();
        } else if ($('body[data-page-type="blog_post"]').length) {
            const url_blogTags = '/blog';

            $.get(url_blogTags, function(data) {
                let arr = {};
                const response = $(data).find('#blog-tags .recentPosts_tags').html();

                $('#blog-tags .recentPosts_tags').html(response);

                $('#blog-tags .recentPosts_tags [data-tag]').each(function(i) {
                    var txt = $(this).data('tag');

                    if (arr[txt]) {
                        $(this).remove();
                    } else {
                        arr[txt] = true;
                    }
                });

                $('#blog-tags .recentPosts_tags').show();
            });
        }
    }

    // 1. Create a cache to hold our exact measurements
    let parallaxCache = [];
    
    // 2. Build a function that calculates the math ONCE (run this on page load)
    function cacheParallaxMeasurements() {
        parallaxCache = []; // Clear it out first
        const $homeParallax = $('.haloBannerParallax');
        
        if ($homeParallax.length) {
            $homeParallax.each(function(i, el) {
                const $el = $(el);
                parallaxCache.push({
                    $element: $el,
                    $img: $el.find('img'),
                    $haloImg: $el.find('.haloBannerParallax__img'),
                    halfHeight: $el.outerHeight() / 2,
                    top: $el.offset().top - screen.height,
                    bottom: $el.offset().top + $el.outerHeight()
                });
            });
        }
    }
    
    // 4. The highly optimized scroll function
    function homeParallax(tScroll) {
        // Only run if we actually have cached banners
        if (parallaxCache.length > 0) {
            parallaxCache.forEach((cache) => {
                
                // NO DOM READS HAPPEN HERE! We just use the cached math variables.
                if (tScroll < cache.bottom && tScroll > cache.top) {
                    cache.$haloImg.addClass('is-zoom');
                } else {
                    cache.$haloImg.removeClass('is-zoom');
                }
    
                if ((tScroll > cache.bottom - cache.halfHeight) && (tScroll < cache.bottom)) {
                    cache.$img.css({
                        top: '-20%',
                        transform: 'translate(0, 20%) scale3d(1.1, 1.1, 1.1)',
                        transition: 'all .8s ease'
                    });
                } else if (tScroll < cache.bottom - cache.halfHeight - screen.height) {
                    cache.$img.css({
                        top: '20%',
                        transform: 'translate(0, -20%) scale3d(1.1, 1.1, 1.1)',
                        transition: 'all .8s ease'
                    });
                } else {
                    cache.$img.css({
                        top: '',
                        transform: '',
                        transition: ''
                    });
                }
            });
        }
    }

    // 1. Create a cache to hold all the block measurements
    let fadeInCache = [];
    
    // 2. Build a function to calculate the math ONCE (run this on page load)
    function cacheFadeInMeasurements() {
        fadeInCache = []; // Clear it out first
        const $haloBlock = $('.halo-fadeInUp');
        
        if ($haloBlock.length) {
            $haloBlock.each(function(i, el) {
                const $el = $(el);
                fadeInCache.push({
                    $element: $el,
                    top: $el.offset().top - screen.height + 50,
                    bottom: $el.offset().top + screen.height - 50,
                    isAnimated: false // Track if we've already faded it in
                });
            });
        }
    }
    
    // 4. The optimized scroll function
    function halofadeInUp(tScroll) {
        if (fadeInCache.length > 0) {
            fadeInCache.forEach((cache) => {
                
                // If it hasn't been animated yet, and it's in the viewport
                if (!cache.isAnimated && tScroll < cache.bottom && tScroll > cache.top) {
                    cache.$element.addClass('animated');
                    cache.isAnimated = true; // Mark it so we never touch this DOM element again
                }
                
            });
        }
    }
}