import type { LanguageCode, LanguageConfig } from "@/types";

export const INITIAL_LANGUAGES: LanguageConfig[] = [
  { code: "en", name: "English", nativeName: "English", direction: "ltr", isActive: true, isDefault: true },
  { code: "si", name: "Sinhala", nativeName: "සිංහල", direction: "ltr", isActive: true, isDefault: false },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", direction: "ltr", isActive: true, isDefault: false },
  { code: "ar", name: "Arabic", nativeName: "العربية", direction: "rtl", isActive: true, isDefault: false },
  { code: "fr", name: "French", nativeName: "Français", direction: "ltr", isActive: true, isDefault: false },
  { code: "es", name: "Spanish", nativeName: "Español", direction: "ltr", isActive: true, isDefault: false },
  { code: "de", name: "German", nativeName: "Deutsch", direction: "ltr", isActive: true, isDefault: false },
];

export type TranslationKeys = {
  // Navigation & Topbar
  "nav.home": string;
  "nav.products": string;
  "nav.stores": string;
  "nav.becomeSeller": string;
  "nav.searchPlaceholder": string;
  "nav.account": string;
  "nav.cart": string;
  "nav.wishlist": string;
  "nav.language": string;
  "nav.currency": string;
  "nav.country": string;
  "nav.sellerPortal": string;
  "nav.adminPortal": string;
  "nav.customerPortal": string;
  "nav.allCategories": string;
  "nav.deals": string;
  "nav.searchBtn": string;
  "nav.about": string;
  "nav.contact": string;
  "nav.privacy": string;
  "nav.terms": string;
  "common.demoBadge": string;
  "common.activeRole": string;
  "cart.clearCart": string;
  // Hero & Homepage Sections
  "home.heroBadge": string;
  "home.heroTitle": string;
  "home.heroSubtitle": string;
  "home.exploreMarketplace": string;
  "home.startSelling": string;
  "home.featuredCategories": string;
  "home.trendingProducts": string;
  "home.featuredStores": string;
  "home.bestSelling": string;
  "home.newArrivals": string;
  "home.specialOffers": string;
  "home.recommended": string;
  "home.popularBrands": string;
  "home.becomeSellerTitle": string;
  "home.becomeSellerDesc": string;
  "home.applyAsSeller": string;
  "home.newsletterTitle": string;
  "home.newsletterDesc": string;
  "home.subscribe": string;
  "home.subscribedSuccess": string;
  "home.viewAll": string;
  "home.visitStore": string;
  // Product & Catalog
  "product.addToCart": string;
  "product.buyNow": string;
  "product.addedToCart": string;
  "product.outOfStock": string;
  "product.inStock": string;
  "product.lowStock": string;
  "product.soldBy": string;
  "product.estimatedDisplay": string;
  "product.sellerBasePrice": string;
  "product.specifications": string;
  "product.description": string;
  "product.deliveryInfo": string;
  "product.reviews": string;
  "product.relatedProducts": string;
  "product.selectSize": string;
  "product.selectColor": string;
  "product.quantity": string;
  "product.shipsTo": string;
  "product.noShippingToCountry": string;
  // Filters & Sorting
  "catalog.title": string;
  "catalog.filters": string;
  "catalog.sortBy": string;
  "catalog.sortFeatured": string;
  "catalog.sortPriceLow": string;
  "catalog.sortPriceHigh": string;
  "catalog.sortRating": string;
  "catalog.sortNewest": string;
  "catalog.allStores": string;
  "catalog.allCountries": string;
  "catalog.priceRange": string;
  "catalog.clearFilters": string;
  "catalog.resultsCount": string;
  // Cart & Checkout
  "cart.title": string;
  "cart.empty": string;
  "cart.continueShopping": string;
  "cart.groupedBySeller": string;
  "cart.sellerShipment": string;
  "cart.subtotal": string;
  "cart.shipping": string;
  "cart.total": string;
  "cart.proceedCheckout": string;
  "cart.demoNotice": string;
  "checkout.title": string;
  "checkout.shippingAddress": string;
  "checkout.paymentMethod": string;
  "checkout.settlementNotice": string;
  "checkout.placeDemoOrder": string;
  "checkout.orderSuccess": string;
  "checkout.splitOrderNote": string;
  // Order & Delivery Status
  "status.pending": string;
  "status.confirmed": string;
  "status.processing": string;
  "status.ready_for_shipment": string;
  "status.shipped": string;
  "status.out_for_delivery": string;
  "status.delivered": string;
  "status.cancelled": string;
  "status.refunded": string;
  // Seller & Admin Common
  "seller.registerTitle": string;
  "seller.dashboardTitle": string;
  "admin.dashboardTitle": string;
  "common.demoBanner": string;
  "common.save": string;
  "common.cancel": string;
  "common.delete": string;
  "common.edit": string;
  "common.approve": string;
  "common.reject": string;
  "common.suspend": string;
};

const en: TranslationKeys = {
  "nav.home": "Marketplace",
  "nav.products": "Explore Products",
  "nav.stores": "Global Stores",
  "nav.becomeSeller": "Become a Seller",
  "nav.searchPlaceholder": "Search products, brands and stores...",
  "nav.account": "Account",
  "nav.cart": "My Cart",
  "nav.wishlist": "Wishlist",
  "nav.language": "Language",
  "nav.currency": "Currency",
  "nav.country": "Ship to",
  "nav.sellerPortal": "Seller Studio",
  "nav.adminPortal": "Super Admin",
  "nav.customerPortal": "Customer View",
  "nav.allCategories": "All Categories",
  "nav.deals": "Special Offers",
  "nav.searchBtn": "Search",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.privacy": "Privacy Policy",
  "nav.terms": "Terms & Conditions",
  "common.demoBadge": "Demo Sandbox",
  "common.activeRole": "Active Role:",
  "cart.clearCart": "Clear Cart",
  "home.heroBadge": "Central International Multi-Vendor Platform",
  "home.heroTitle": "Discover Independent Stores Across Continents.",
  "home.heroSubtitle": "Shop curated boutiques, precision electronics, and artisanal goods from verified global sellers in one unified checkout.",
  "home.exploreMarketplace": "Explore Marketplace",
  "home.startSelling": "Open Your Store",
  "home.featuredCategories": "Featured Categories",
  "home.trendingProducts": "Trending Globally",
  "home.featuredStores": "Featured Seller Stores",
  "home.bestSelling": "Best-Selling Products",
  "home.newArrivals": "New Arrivals",
  "home.specialOffers": "Special Offers",
  "home.recommended": "Recommended For You",
  "home.popularBrands": "Popular Independent Brands",
  "home.becomeSellerTitle": "Launch Your Store on One Global Platform",
  "home.becomeSellerDesc": "Keep full control of your inventory, pricing, base currency, and deliveries while reaching international buyers.",
  "home.applyAsSeller": "Apply as a Seller",
  "home.newsletterTitle": "Weekly Global Store Curations",
  "home.newsletterDesc": "New independent boutiques, seasonal drops, and cross-border offers delivered to your inbox.",
  "home.subscribe": "Subscribe",
  "home.subscribedSuccess": "Subscribed to marketplace updates (Demo).",
  "home.viewAll": "View All",
  "home.visitStore": "Visit Store",
  "product.addToCart": "Add to Cart",
  "product.buyNow": "Buy Now",
  "product.addedToCart": "Added to shopping cart",
  "product.outOfStock": "Out of Stock",
  "product.inStock": "In Stock",
  "product.lowStock": "Low Stock",
  "product.soldBy": "Sold & Fulfilled by",
  "product.estimatedDisplay": "Estimated display price",
  "product.sellerBasePrice": "Seller base price",
  "product.specifications": "Specifications",
  "product.description": "Product Description",
  "product.deliveryInfo": "Seller-Managed Delivery",
  "product.reviews": "Customer Reviews",
  "product.relatedProducts": "Related Products",
  "product.selectSize": "Select Size",
  "product.selectColor": "Select Color",
  "product.quantity": "Quantity",
  "product.shipsTo": "Ships to",
  "product.noShippingToCountry": "Seller does not currently ship to selected country",
  "catalog.title": "Global Marketplace Catalog",
  "catalog.filters": "Filters",
  "catalog.sortBy": "Sort by",
  "catalog.sortFeatured": "Featured",
  "catalog.sortPriceLow": "Price: Low to High",
  "catalog.sortPriceHigh": "Price: High to Low",
  "catalog.sortRating": "Top Rated",
  "catalog.sortNewest": "Newest Arrivals",
  "catalog.allStores": "All Stores",
  "catalog.allCountries": "All Seller Countries",
  "catalog.priceRange": "Max Price (USD base)",
  "catalog.clearFilters": "Reset Filters",
  "catalog.resultsCount": "products found",
  "cart.title": "Multi-Vendor Shopping Cart",
  "cart.empty": "Your marketplace cart is currently empty.",
  "cart.continueShopping": "Explore Marketplace",
  "cart.groupedBySeller": "Items are automatically grouped by seller for independent fulfillment and shipment tracking.",
  "cart.sellerShipment": "Seller Fulfillment Group",
  "cart.subtotal": "Subtotal",
  "cart.shipping": "Estimated Shipping",
  "cart.total": "Estimated Total",
  "cart.proceedCheckout": "Proceed to Checkout",
  "cart.demoNotice": "DEMO ONLY: Payment simulation does not process real cards.",
  "checkout.title": "Unified Multi-Vendor Checkout",
  "checkout.shippingAddress": "International Shipping Address",
  "checkout.paymentMethod": "Select Payment Method (Demo Only)",
  "checkout.settlementNotice": "Actual gateway settlement currency is shown below alongside your display estimate.",
  "checkout.placeDemoOrder": "Place Demo Order",
  "checkout.orderSuccess": "Order placed & split across seller sub-orders!",
  "checkout.splitOrderNote": "One parent order creates independent seller sub-orders so each seller manages their own dispatch.",
  "status.pending": "Pending",
  "status.confirmed": "Confirmed",
  "status.processing": "Processing",
  "status.ready_for_shipment": "Ready for Shipment",
  "status.shipped": "Shipped",
  "status.out_for_delivery": "Out for Delivery",
  "status.delivered": "Delivered",
  "status.cancelled": "Cancelled",
  "status.refunded": "Refunded",
  "seller.registerTitle": "Seller Application",
  "seller.dashboardTitle": "Seller Management Studio",
  "admin.dashboardTitle": "Super Admin Control Center",
  "common.demoBanner": "Interactive Demo Mode — Switch between Customer, Seller & Super Admin views from the top bar.",
  "common.save": "Save Changes",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.approve": "Approve",
  "common.reject": "Reject",
  "common.suspend": "Suspend",
};

const si: TranslationKeys = {
  ...en,
  "nav.home": "වෙළඳපොළ",
  "nav.products": "භාණ්ඩ ගවේෂණය",
  "nav.stores": "වෙළඳසැල්",
  "nav.becomeSeller": "විකුණුම්කරුවෙකු වන්න",
  "nav.searchPlaceholder": "භාණ්ඩ, වෙළඳසැල් හෝ සන්නාම සොයන්න...",
  "nav.account": "ගිණුම",
  "nav.cart": "කරත්තය",
  "nav.wishlist": "පැතුම් ලැයිස්තුව",
  "nav.language": "භාෂාව",
  "nav.currency": "මුදල් ඒකකය",
  "nav.country": "යවන රට",
  "nav.allCategories": "සියලු ප්‍රවර්ග",
  "nav.deals": "විශේෂ දීමනා",
  "nav.searchBtn": "සොයන්න",
  "nav.about": "අප ගැන",
  "nav.contact": "සම්බන්ධ වන්න",
  "nav.privacy": "පෞද්ගලිකත්ව ප්‍රතිපත්තිය",
  "nav.terms": "නියමයන් සහ කොන්දේසි",
  "common.demoBadge": "ආදර්ශන පද්ධතිය",
  "common.activeRole": "භූමිකාව:",
  "cart.clearCart": "කරත්තය හිස් කරන්න",
  "home.heroBadge": "මධ්‍යගත ජාත්‍යන්තර බහු-විකුණුම් වේදිකාව",
  "home.heroTitle": "ලොව පුරා ස්වාධීන වෙළඳසැල් වලින් සාප්පු සවාරි යන්න.",
  "home.heroSubtitle": "තහවුරු කළ ගෝලීය විකුණුම්කරුවන්ගෙන් උසස් තත්ත්වයේ භාණ්ඩ එක් ආරක්ෂිත පද්ධතියකින් මිලදී ගන්න.",
  "home.exploreMarketplace": "වෙළඳපොළ බලන්න",
  "home.startSelling": "ඔබේ වෙළඳසැල අරඹන්න",
  "home.featuredCategories": "ප්‍රධාන ප්‍රවර්ග",
  "home.trendingProducts": "ජනප්‍රිය භාණ්ඩ",
  "home.featuredStores": "විශේෂිත වෙළඳසැල්",
  "home.bestSelling": "වැඩිපුරම අලෙවි වන භාණ්ඩ",
  "home.newArrivals": "නවතම භාණ්ඩ",
  "home.specialOffers": "විශේෂ වට්ටම්",
  "home.recommended": "ඔබට නිර්දේශිත",
  "home.popularBrands": "ජනප්‍රිය සන්නාම",
  "home.becomeSellerTitle": "එක් ගෝලීය වේදිකාවක ඔබේ වෙළඳසැල අරඹන්න",
  "home.applyAsSeller": "විකුණුම්කරු ලෙස අයදුම් කරන්න",
  "home.viewAll": "සියල්ල බලන්න",
  "home.visitStore": "වෙළඳසැලට පිවිසෙන්න",
  "product.addToCart": "කරත්තයට එක් කරන්න",
  "product.buyNow": "දැන්ම මිලදී ගන්න",
  "product.inStock": "තොග ඇත",
  "product.outOfStock": "තොග අවසන්",
  "product.soldBy": "විකුණුම්කරු",
  "cart.title": "සාප්පු කරත්තය",
  "cart.proceedCheckout": "ගෙවීමට ඉදිරියට යන්න",
  "checkout.placeDemoOrder": "ආදර්ශන ඇණවුම තබන්න",
};

const ta: TranslationKeys = {
  ...en,
  "nav.home": "சந்தை",
  "nav.products": "பொருட்கள்",
  "nav.stores": "கடைகள்",
  "nav.becomeSeller": "விற்பனையாளர் ஆகுங்கள்",
  "nav.searchPlaceholder": "பொருட்கள், கடைகள் அல்லது பிராண்டுகளைத் தேடுங்கள்...",
  "nav.account": "கணக்கு",
  "nav.cart": "கூடை",
  "nav.wishlist": "விருப்பப்பட்டியல்",
  "nav.language": "மொழி",
  "nav.currency": "நாணயம்",
  "nav.country": "நாடு",
  "nav.allCategories": "அனைத்து வகைகள்",
  "nav.deals": "சிறப்பு சலுகைகள்",
  "nav.searchBtn": "தேடு",
  "nav.about": "எங்களைப் பற்றி",
  "nav.contact": "தொடர்பு கொள்ள",
  "nav.privacy": "தனியுரிமைக் கொள்கை",
  "nav.terms": "விதிமுறைகள்",
  "common.demoBadge": "டெமோ தளம்",
  "common.activeRole": "பங்கு:",
  "cart.clearCart": "கூடையை காலி செய்",
  "home.heroBadge": "சர்வதேச பல-விற்பனையாளர் தளம்",
  "home.heroTitle": "உலகம் முழுவதும் உள்ள சுயாதீன கடைகளில் ஷாப்பிங் செய்யுங்கள்.",
  "home.heroSubtitle": "சரிபார்க்கப்பட்ட உலகளாவிய விற்பனையாளர்களிடமிருந்து ஒரே தளத்தில் பொருட்களை வாங்குங்கள்.",
  "home.exploreMarketplace": "சந்தையைப் பார்க்க",
  "home.startSelling": "உங்கள் கடையைத் தொடங்குங்கள்",
  "home.featuredCategories": "சிறப்பு வகைகள்",
  "home.trendingProducts": "பிரபலமான பொருட்கள்",
  "home.featuredStores": "சிறப்பு கடைகள்",
  "home.bestSelling": "அதிகம் விற்பனையாகும் பொருட்கள்",
  "home.newArrivals": "புதிய வரவுகள்",
  "home.specialOffers": "சிறப்பு தள்ளுபடிகள்",
  "home.recommended": "உங்களுக்கான பரிந்துரைகள்",
  "home.popularBrands": "பிரபல பிராண்டுகள்",
  "home.viewAll": "அனைத்தையும் பார்",
  "home.visitStore": "கடைக்குச் செல்",
  "product.addToCart": "கூடையில் சேர்",
  "product.buyNow": "இப்போது வாங்கு",
  "product.inStock": "கையிருப்பில் உள்ளது",
  "product.outOfStock": "கையிருப்பு இல்லை",
  "product.soldBy": "விற்பனையாளர்",
  "cart.title": "ஷாப்பிங் கூடை",
  "cart.proceedCheckout": "செக்அவுட் செய்யவும்",
};

const ar: TranslationKeys = {
  ...en,
  "nav.home": "السوق الرئيسي",
  "nav.products": "استكشف المنتجات",
  "nav.stores": "المتاجر العالمية",
  "nav.becomeSeller": "ابدأ البيع معنا",
  "nav.searchPlaceholder": "ابحث عن المنتجات أو المتاجر أو العلامات التجارية...",
  "nav.account": "حسابي",
  "nav.cart": "السلة",
  "nav.wishlist": "المفضلة",
  "nav.language": "اللغة",
  "nav.currency": "العملة",
  "nav.country": "الشحن إلى",
  "nav.sellerPortal": "لوحة البائع",
  "nav.adminPortal": "الإدارة العليا",
  "nav.customerPortal": "عرض المشتري",
  "nav.allCategories": "جميع الفئات",
  "nav.deals": "عروض خاصة",
  "nav.searchBtn": "بحث",
  "nav.about": "عن السوق",
  "nav.contact": "اتصل بنا",
  "nav.privacy": "سياسة الخصوصية",
  "nav.terms": "الشروط والأحكام",
  "common.demoBadge": "بيئة تجريبية",
  "common.activeRole": "الدور النشط:",
  "cart.clearCart": "إفراغ السلة",
  "home.heroBadge": "منصة سوق دولية متعددة البائعين",
  "home.heroTitle": "اكتشف متاجر مستقلة عبر القارات في مكان واحد.",
  "home.heroSubtitle": "تسوّق من متاجر عالمية موثقة وإلكترونيات دقيقة ومنتجات مختارة بتجربة دفع موحدة.",
  "home.exploreMarketplace": "استكشف السوق",
  "home.startSelling": "افتح متجرك",
  "home.featuredCategories": "الفئات المميزة",
  "home.trendingProducts": "الأكثر رواجاً عالمياً",
  "home.featuredStores": "متاجر بائعين مميزة",
  "home.bestSelling": "المنتجات الأكثر مبيعاً",
  "home.newArrivals": "وصل حديثاً",
  "home.specialOffers": "عروض خاصة",
  "home.recommended": "موصى به لك",
  "home.popularBrands": "علامات مستقلة شائعة",
  "home.becomeSellerTitle": "أطلق متجرك المستقل على منصة عالمية واحدة",
  "home.becomeSellerDesc": "تحكم بالكامل في مخزونك وأسعارك وعملتك الأساسية وشحناتك مع الوصول إلى مشترين دوليين.",
  "home.applyAsSeller": "قدّم طلب كبائع",
  "home.newsletterTitle": "نشرة المتاجر العالمية الأسبوعية",
  "home.newsletterDesc": "أحدث المتاجر المستقلة والإصدارات الموسمية والعروض الدولية.",
  "home.subscribe": "اشترك",
  "home.subscribedSuccess": "تم الاشتراك في تحديثات السوق (نسخة تجريبية).",
  "home.viewAll": "عرض الكل",
  "home.visitStore": "زيارة المتجر",
  "product.addToCart": "أضف إلى السلة",
  "product.buyNow": "اشترِ الآن",
  "product.addedToCart": "تمت الإضافة إلى السلة",
  "product.outOfStock": "نفد المخزون",
  "product.inStock": "متوفر في المخزون",
  "product.lowStock": "مخزون منخفض",
  "product.soldBy": "يُباع ويُشحن بواسطة",
  "product.estimatedDisplay": "سعر العرض التقديري",
  "product.sellerBasePrice": "السعر الأساسي للبائع",
  "product.specifications": "المواصفات",
  "product.description": "وصف المنتج",
  "product.deliveryInfo": "توصيل بإدارة البائع",
  "product.reviews": "تقييمات العملاء",
  "product.relatedProducts": "منتجات ذات صلة",
  "product.selectSize": "اختر المقاس",
  "product.selectColor": "اختر اللون",
  "product.quantity": "الكمية",
  "product.shipsTo": "يشحن إلى",
  "product.noShippingToCountry": "لا يشحن هذا البائع حالياً إلى الدولة المختارة",
  "catalog.title": "كتالوج السوق العالمي",
  "catalog.filters": "تصفية",
  "catalog.sortBy": "ترتيب حسب",
  "catalog.sortFeatured": "المميزة",
  "catalog.sortPriceLow": "السعر: من الأقل إلى الأعلى",
  "catalog.sortPriceHigh": "السعر: من الأعلى إلى الأقل",
  "catalog.sortRating": "الأعلى تقييماً",
  "catalog.sortNewest": "الأحدث",
  "catalog.allStores": "جميع المتاجر",
  "catalog.allCountries": "جميع دول البائعين",
  "catalog.priceRange": "أقصى سعر (بالدولار الأساسي)",
  "catalog.clearFilters": "إعادة ضبط",
  "catalog.resultsCount": "منتج",
  "cart.title": "سلة التسوق متعددة البائعين",
  "cart.empty": "سلة التسوق فارغة حالياً.",
  "cart.continueShopping": "تصفح السوق",
  "cart.groupedBySeller": "يتم تجميع المنتجات تلقائياً حسب كل بائع لإدارة الشحن والتتبع بشكل مستقل.",
  "cart.sellerShipment": "شحنة البائع",
  "cart.subtotal": "المجموع الفرعي",
  "cart.shipping": "الشحن التقديري",
  "cart.total": "الإجمالي التقديري",
  "cart.proceedCheckout": "متابعة الدفع",
  "cart.demoNotice": "نسخة تجريبية فقط: لا تتم معالجة بطاقات حقيقية.",
  "checkout.title": "إتمام الطلب متعدد البائعين",
  "checkout.shippingAddress": "عنوان الشحن الدولي",
  "checkout.paymentMethod": "اختر وسيلة الدفع (تجريبي فقط)",
  "checkout.settlementNotice": "يتم عرض عملة التسوية الفعلية لبوابة الدفع أدناه بجانب التقدير المعروض.",
  "checkout.placeDemoOrder": "تأكيد الطلب التجريبي",
  "checkout.orderSuccess": "تم إنشاء الطلب وتقسيمه إلى طلبات فرعية لكل بائع!",
  "checkout.splitOrderNote": "ينشئ الطلب الرئيسي طلبات فرعية مستقلة لكي يدير كل بائع شحنه الخاص.",
  "status.pending": "قيد الانتظار",
  "status.confirmed": "مؤكد",
  "status.processing": "قيد التجهيز",
  "status.ready_for_shipment": "جاهز للشحن",
  "status.shipped": "تم الشحن",
  "status.out_for_delivery": "خارج للتوصيل",
  "status.delivered": "تم التوصيل",
  "status.cancelled": "ملغي",
  "status.refunded": "مسترد",
  "seller.registerTitle": "طلب تسجيل بائع",
  "seller.dashboardTitle": "استوديو إدارة البائع",
  "admin.dashboardTitle": "مركز تحكم المشرف العام",
  "common.demoBanner": "وضع العرض التفاعلي — بدّل بين أدوار العميل والبائع والمشرف العام من الشريط العلوي.",
  "common.save": "حفظ التغييرات",
  "common.cancel": "إلغاء",
  "common.delete": "حذف",
  "common.edit": "تعديل",
  "common.approve": "موافقة",
  "common.reject": "رفض",
  "common.suspend": "إيقاف",
};

const fr: TranslationKeys = {
  ...en,
  "nav.home": "Place de marché",
  "nav.products": "Explorer",
  "nav.stores": "Boutiques",
  "nav.becomeSeller": "Devenir Vendeur",
  "nav.searchPlaceholder": "Rechercher produits, boutiques, marques...",
  "nav.account": "Compte",
  "nav.cart": "Panier",
  "nav.wishlist": "Favoris",
  "nav.language": "Langue",
  "nav.currency": "Devise",
  "nav.country": "Livrer vers",
  "nav.allCategories": "Toutes les catégories",
  "nav.deals": "Offres spéciales",
  "nav.searchBtn": "Rechercher",
  "nav.about": "À propos",
  "nav.contact": "Contact",
  "nav.privacy": "Confidentialité",
  "nav.terms": "Conditions",
  "common.demoBadge": "Mode Démo",
  "common.activeRole": "Rôle actif :",
  "cart.clearCart": "Vider le panier",
  "home.heroTitle": "Découvrez des boutiques indépendantes à travers le monde.",
  "home.exploreMarketplace": "Explorer le catalogue",
  "home.startSelling": "Ouvrir ma boutique",
  "home.featuredCategories": "Catégories populaires",
  "home.trendingProducts": "Tendances mondiales",
  "home.featuredStores": "Boutiques en vedette",
  "home.bestSelling": "Meilleures ventes",
  "home.newArrivals": "Nouveautés",
  "home.specialOffers": "Offres spéciales",
  "home.recommended": "Recommandé pour vous",
  "home.popularBrands": "Marques populaires",
  "home.viewAll": "Voir tout",
  "home.visitStore": "Visiter la boutique",
  "product.addToCart": "Ajouter au panier",
  "product.buyNow": "Acheter maintenant",
  "product.inStock": "En stock",
  "product.outOfStock": "Rupture de stock",
  "product.soldBy": "Vendu et expédié par",
  "cart.title": "Panier Multi-Vendeurs",
  "cart.proceedCheckout": "Passer la commande",
  "checkout.placeDemoOrder": "Confirmer la commande démo",
};

const es: TranslationKeys = {
  ...en,
  "nav.home": "Mercado",
  "nav.products": "Explorar Productos",
  "nav.stores": "Tiendas Globales",
  "nav.becomeSeller": "Vender aquí",
  "nav.searchPlaceholder": "Buscar productos, tiendas o marcas...",
  "nav.account": "Cuenta",
  "nav.cart": "Carrito",
  "nav.wishlist": "Favoritos",
  "nav.language": "Idioma",
  "nav.currency": "Moneda",
  "nav.country": "Enviar a",
  "nav.allCategories": "Todas las categorías",
  "nav.deals": "Ofertas",
  "nav.searchBtn": "Buscar",
  "nav.about": "Acerca de",
  "nav.contact": "Contacto",
  "nav.privacy": "Privacidad",
  "nav.terms": "Términos",
  "common.demoBadge": "Entorno Demo",
  "common.activeRole": "Rol activo:",
  "cart.clearCart": "Vaciar carrito",
  "home.heroTitle": "Descubre tiendas independientes en todo el mundo.",
  "home.exploreMarketplace": "Explorar Mercado",
  "home.startSelling": "Abrir tu Tienda",
  "home.featuredCategories": "Categorías Destacadas",
  "home.trendingProducts": "Tendencias Globales",
  "home.featuredStores": "Tiendas Destacadas",
  "home.bestSelling": "Más Vendidos",
  "home.newArrivals": "Novedades",
  "home.specialOffers": "Ofertas Especiales",
  "home.recommended": "Recomendado para ti",
  "home.popularBrands": "Marcas Populares",
  "home.viewAll": "Ver todo",
  "home.visitStore": "Visitar Tienda",
  "product.addToCart": "Añadir al carrito",
  "product.buyNow": "Comprar ahora",
  "product.inStock": "En stock",
  "product.outOfStock": "Agotado",
  "product.soldBy": "Vendido por",
  "cart.title": "Carrito Multi-Vendedor",
  "cart.proceedCheckout": "Finalizar compra",
  "checkout.placeDemoOrder": "Realizar pedido demo",
};

const de: TranslationKeys = {
  ...en,
  "nav.home": "Marktplatz",
  "nav.products": "Produkte entdecken",
  "nav.stores": "Globale Shops",
  "nav.becomeSeller": "Verkäufer werden",
  "nav.searchPlaceholder": "Produkte, Shops oder Marken suchen...",
  "nav.account": "Konto",
  "nav.cart": "Warenkorb",
  "nav.wishlist": "Wunschliste",
  "nav.language": "Sprache",
  "nav.currency": "Währung",
  "nav.country": "Liefern nach",
  "nav.allCategories": "Alle Kategorien",
  "nav.deals": "Angebote",
  "nav.searchBtn": "Suchen",
  "nav.about": "Über uns",
  "nav.contact": "Kontakt",
  "nav.privacy": "Datenschutz",
  "nav.terms": "AGB",
  "common.demoBadge": "Demo-Modus",
  "common.activeRole": "Aktive Rolle:",
  "cart.clearCart": "Warenkorb leeren",
  "home.heroTitle": "Entdecken Sie unabhängige Shops weltweit.",
  "home.exploreMarketplace": "Marktplatz entdecken",
  "home.startSelling": "Shop eröffnen",
  "home.featuredCategories": "Beliebte Kategorien",
  "home.trendingProducts": "Weltweit im Trend",
  "home.featuredStores": "Ausgewählte Verkäufer-Shops",
  "home.bestSelling": "Bestseller",
  "home.newArrivals": "Neuheiten",
  "home.specialOffers": "Sonderangebote",
  "home.recommended": "Für Sie empfohlen",
  "home.popularBrands": "Beliebte Marken",
  "home.viewAll": "Alle ansehen",
  "home.visitStore": "Shop besuchen",
  "product.addToCart": "In den Warenkorb",
  "product.buyNow": "Jetzt kaufen",
  "product.inStock": "Auf Lager",
  "product.outOfStock": "Ausverkauft",
  "product.soldBy": "Verkauft von",
  "cart.title": "Multi-Vendor Warenkorb",
  "cart.proceedCheckout": "Zur Kasse",
  "checkout.placeDemoOrder": "Demo-Bestellung aufgeben",
};

export const DICTIONARIES: Record<LanguageCode, TranslationKeys> = {
  en,
  si,
  ta,
  ar,
  fr,
  es,
  de,
};

export function translate(lang: LanguageCode, key: keyof TranslationKeys): string {
  return DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
}
