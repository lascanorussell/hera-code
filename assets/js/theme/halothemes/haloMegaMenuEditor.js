import haloMegaMenu from './haloMegaMenu';
    window.haloMegaMenu = haloMegaMenu;

export default function (context) {
	if (context.themeSettings.haloMegamenuType == 'Editor') {
	    var haloMegaMenu = new window.haloMegaMenu();
	    const urlImgLoad = $('.halo-global-block').data('image-load');
	    const urlStoreHash = $('.halo-global-block').data('store-hash-image');

	    var mstyle1_item = parseInt(context.themeSettings.mstyle1_item),
	        mstyle2_item = parseInt(context.themeSettings.mstyle2_item),
	        mstyle3_item = parseInt(context.themeSettings.mstyle3_item);

	    function SetItemMegaMenu(){
			$('.navPages-list-megamenu > li:not(.navPages-item-toggle)').on('mouseover', function (event) {
	            var numberItem = $(event.currentTarget).index() + 1;

	            if (!$(event.currentTarget).hasClass('has-megamenu')) {
	                LoadMegaMenu(numberItem);
	            }
	        });

			$('.navPages-list-megamenu > li:not(.navPages-item-toggle)').on('focusin', function (event) {
	            var numberItem = $(event.currentTarget).index() + 1;

	            if (!$(event.currentTarget).hasClass('has-megamenu')) {
	                LoadMegaMenu(numberItem);
	            }
	        });

	        $(document).on('click','#halo-menu-sidebar .navPages-list:not(.navPages-list--user) > li > .navPages-action' , event => {
	            var numberItem = $(event.currentTarget).parent().index() + 1;

	            if (!$(event.currentTarget).parent().hasClass('has-megamenu')) {
	                LoadMegaMenu(numberItem);
	            }
	        });

	        if(context.themeSettings.halo_menu_tab == true) {
		        $(document).ready(function() {
				 	$('body').addClass('menu-is-load');
				});
		    }
	    }
	        
	    function LoadMegaMenu(numberItem){
	        if (mstyle1_item == numberItem || numberItem === 4) {
	            haloMegaMenu.menuItem(numberItem ?? mstyle1_item).setMegaMenu({
	                style: 'style 1',
					customLocation: numberItem,
	                imageAreaWidth: context.themeSettings.mstyle1_item_img_width,
	                cateAreaWidth: context.themeSettings.mstyle1_item_col_width,
	                cateColumns: context.themeSettings.mstyle1_item_col,
	                imagesLeft: '<a class="image" href="'+context.themeSettings.mstyle1_item1_link+'">\
		                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item1_img+'" alt="'+context.themeSettings.mstyle1_item1_img+'" title="'+context.themeSettings.mstyle1_item1_img+'"/>\
		                        </a>',
	                imagesRight: '<a class="image" href="'+context.themeSettings.mstyle1_item2_link+'">\
			                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item2_img+'" alt="'+context.themeSettings.mstyle1_item2_img+'" title="'+context.themeSettings.mstyle1_item2_img+'"/>\
			                        </a>\
			                        <a class="image" href="'+context.themeSettings.mstyle1_item3_link+'">\
			                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item3_img+'" alt="'+context.themeSettings.mstyle1_item3_img+'" title="'+context.themeSettings.mstyle1_item3_img+'"/>\
			                        </a>',
	                contentLeft: '', // Kids, Teen's & YA
                    contentRight: '<h3 class="megamenu-title">'+context.themeSettings.mstyle2_item_subMenuBlock+'</h3>\
                    			   	<div class="megamenu-subMenu">\
                    			   		<ul class="navPage-subMenu-links navPage-subMenu-list">\
				                    		<li class="navPage-subMenu-item-child navPage-subMenu-item-custom">\
				                                <a class="navPage-subMenu-action navPages-action navPages-action-custom" href="'+context.themeSettings.mstyle1_item_custom_link7+'">\
				                                	<img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item_custom_img1+'" alt="'+context.themeSettings.mstyle1_item_custom_linktext7+'" title="'+context.themeSettings.mstyle1_item_custom_linktext7+'"/>\
				                                	<span class="text"><span>\
				                                		'+context.themeSettings.mstyle1_item_custom_linktext7+'\
				                                	</span></span>\
				                                </a>\
				                            </li>\
				                            <li class="navPage-subMenu-item-child navPage-subMenu-item-custom">\
				                                <a class="navPage-subMenu-action navPages-action navPages-action-custom" href="'+context.themeSettings.mstyle1_item_custom_link8+'">\
				                                	<img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item_custom_img2+'" alt="'+context.themeSettings.mstyle1_item_custom_linktext8+'" title="'+context.themeSettings.mstyle1_item_custom_linktext8+'"/>\
				                                	<span class="text"><span>\
				                                		'+context.themeSettings.mstyle1_item_custom_linktext8+'\
				                                	</span></span>\
				                                </a>\
				                            </li>\
				                            <li class="navPage-subMenu-item-child navPage-subMenu-item-custom">\
				                                <a class="navPage-subMenu-action navPages-action navPages-action-custom" href="'+context.themeSettings.mstyle1_item_custom_link9+'">\
				                                	<img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item_custom_img3+'" alt="'+context.themeSettings.mstyle1_item_custom_linktext9+'" title="'+context.themeSettings.mstyle1_item_custom_linktext9+'"/>\
				                                	<span class="text"><span>\
				                                		'+context.themeSettings.mstyle1_item_custom_linktext9+'\
				                                	</span></span>\
				                                </a>\
				                            </li>\
				                            <li class="navPage-subMenu-item-child navPage-subMenu-item-custom">\
				                                <a class="navPage-subMenu-action navPages-action navPages-action-custom" href="'+context.themeSettings.mstyle1_item_custom_link10+'">\
				                                	<img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item_custom_img4+'" alt="'+context.themeSettings.mstyle1_item_custom_linktext10+'" title="'+context.themeSettings.mstyle1_item_custom_linktext10+'"/>\
				                                	<span class="text"><span>\
				                                		'+context.themeSettings.mstyle1_item_custom_linktext10+'\
				                                	</span></span>\
				                                </a>\
				                            </li>\
				                            <li class="navPage-subMenu-item-child navPage-subMenu-item-custom">\
				                                <a class="navPage-subMenu-action navPages-action navPages-action-custom" href="'+context.themeSettings.mstyle1_item_custom_link11+'">\
				                                	<img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle1_item_custom_img5+'" alt="'+context.themeSettings.mstyle1_item_custom_linktext11+'" title="'+context.themeSettings.mstyle1_item_custom_linktext11+'"/>\
				                                	<span class="text"><span>\
				                                		'+context.themeSettings.mstyle1_item_custom_linktext11+'\
				                                	</span></span>\
				                                </a>\
				                            </li>\
			                            </ul>\
	                        		</div>'
	            });
	        } else if (mstyle2_item == numberItem){
	            haloMegaMenu.menuItem(mstyle2_item).setMegaMenu({
	                style: 'style 2',
	                imageAreaWidth: context.themeSettings.mstyle2_item_img_width,
	                cateAreaWidth: context.themeSettings.mstyle2_item_col_width,
	                cateColumns: context.themeSettings.mstyle2_item_col,
	                contentLeft: '', // Fiction
	                contentRight: '<div class="item"><a class="image" href="'+context.themeSettings.mstyle2_item_link3+'">\
	                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle2_item_img3+'" alt="'+context.themeSettings.mstyle2_item_img3+'" title="'+context.themeSettings.mstyle2_item_img3+'"/>\
	                        </a></div>',
	                products:'',
	                images: '<div class="item"><a class="image" href="'+context.themeSettings.mstyle2_item_link1+'">\
	                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle2_item_img1+'" alt="'+context.themeSettings.mstyle2_item_img1+'" title="'+context.themeSettings.mstyle2_item_img1+'"/>\
	                        </a></div>\
	                        <div class="item"><a class="image" href="'+context.themeSettings.mstyle2_item_link2+'">\
	                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle2_item_img2+'" alt="'+context.themeSettings.mstyle2_item_img2+'" title="'+context.themeSettings.mstyle2_item_img2+'"/>\
	                        </a></div>'
	            });
	        } else if (mstyle3_item == numberItem){
	            haloMegaMenu.menuItem(mstyle3_item).setMegaMenu({
	                style: 'style 3',
	                imageAreaWidth: context.themeSettings.mstyle3_item_img_width,
	                cateAreaWidth: context.themeSettings.mstyle3_item_col_width,
	                cateColumns: context.themeSettings.mstyle3_item_col,
	                content: '', // Non-Fiction
	                images: '<a class="image" href="'+context.themeSettings.mstyle3_item_link1+'">\
	                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle3_item_img1+'" alt="'+context.themeSettings.mstyle3_item_img1+'" title="'+context.themeSettings.mstyle3_item_img1+'"/>\
	                        </a>\
	                        <a class="image" href="'+context.themeSettings.mstyle3_item_link2+'">\
	                            <img class="lazyload" src="'+urlImgLoad+'" data-src="'+urlStoreHash+context.themeSettings.mstyle3_item_img2+'" alt="'+context.themeSettings.mstyle3_item_img2+'" title="'+context.themeSettings.mstyle3_item_img2+'"/>\
	                        </a>',
	                bottomCates: '<div class="megamenu-custom-list"><div class="megamenu-bottom"><span class="text"><span>'+context.themeSettings.mstyle3_item_bottomCates+'</span></span></div></div>'
	            });
	        }
	        else {
	            return;
	        }
	    }

	    function MegaMenuLabel(){
	        if (context.themeSettings.mega_menu_new_label && context.themeSettings.mega_menu_new_label_text) {
	            haloMegaMenu.menuItem(context.themeSettings.mega_menu_new_label).setMegaMenu({
	                label: context.themeSettings.mega_menu_new_label_text,
	                labelType: "new",
	                disabled: true
	            });
	        }

	        if (context.themeSettings.mega_menu_hot_label && context.themeSettings.mega_menu_hot_label_text) {
	            haloMegaMenu.menuItem(context.themeSettings.mega_menu_hot_label).setMegaMenu({
	                label: context.themeSettings.mega_menu_hot_label_text,
	                labelType: "hot",
	                disabled: true
	            });
	        }

	        if (context.themeSettings.mega_menu_sale_label && context.themeSettings.mega_menu_sale_label_text) {
	            haloMegaMenu.menuItem(context.themeSettings.mega_menu_sale_label).setMegaMenu({
	                label: context.themeSettings.mega_menu_sale_label_text,
	                labelType: "sale",
	                disabled: true
	            });
	        }
	    }

	    MegaMenuLabel();

	    var setItemMegaMenu = SetItemMegaMenu();

	    window.onload = setItemMegaMenu;
	}
}
