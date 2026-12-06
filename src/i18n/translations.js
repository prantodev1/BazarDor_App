/**
 * Bazar Dor bilingual strings.
 *
 * Bengali is the source language: every key is the exact Bengali UI text and
 * the Bengali dictionary is the identity (no duplicated map). English is a
 * lookup keyed by the normalized Bengali text. This keeps product/category
 * names untouched, because database content is never added as a key.
 *
 * `{name}` placeholders are filled by `translate()`.
 */

export const LANGUAGES = ['bn', 'en'];

export const DEFAULT_LANGUAGE = 'bn';

export const LANGUAGE_META = {
  bn: { label: 'বাংলা', native: 'বাংলা', short: 'বাং' },
  en: { label: 'English', native: 'English', short: 'EN' },
};

export function normalizeLanguage(value) {
  return LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE;
}

export const en = {
  /* ------------------------------- Tabs ---------------------------------- */
  'হোম': 'Home',
  'ক্যাটাগরি': 'Categories',
  'পছন্দের তালিকা': 'Favorites',
  'প্রোফাইল': 'Profile',

  /* ----------------------------- Onboarding ------------------------------ */
  'সহজে বাজারদর জানুন': 'Know market prices easily',
  'সহজেই জেনে নিন বাজারদর': 'Check market prices with ease',
  'নিত্যপ্রয়োজনীয় পণ্যের বর্তমান বাজারদর দেখুন সহজেই, এক জায়গায়।':
    'See current prices of everyday essentials easily, all in one place.',
  'পণ্য খুঁজুন সহজে': 'Find products easily',
  'প্রয়োজনীয় পণ্য খুঁজুন': 'Search for the products you need',
  'বিভিন্ন ক্যাটাগরির পণ্য খুঁজুন এবং তাদের দাম সম্পর্কে জানুন।':
    'Browse products across categories and learn their prices.',
  'স্মার্ট বাজার পরিকল্পনা': 'Smart shopping planning',
  'সচেতন হোন, সাশ্রয়ী থাকুন': 'Shop smart, spend less',
  'বাজারদর সম্পর্কে জেনে নিজের কেনাকাটার পরিকল্পনা আরও সহজ করুন।':
    'Plan your shopping better by knowing market prices.',
  'এড়িয়ে যান': 'Skip',
  'অনবোর্ডিং এড়িয়ে যান': 'Skip onboarding',
  'আগের': 'Back',
  'আগের স্লাইডে যান': 'Go to the previous slide',
  'পরবর্তী': 'Next',
  'পরবর্তী স্লাইডে যান': 'Go to the next slide',
  'শুরু করুন': 'Get started',
  'বাজার দর শুরু করুন': 'Start Bazar Dor',
  'স্লাইড {index}: {eyebrow}': 'Slide {index}: {eyebrow}',

  /* ------------------------------ Language ------------------------------- */
  'বাংলা': 'Bengali',
  'ইংরেজি': 'English',
  'অ্যাপের ডিফল্ট ভাষা': "The app's default language",
  'অ্যাপটি ইংরেজিতে ব্যবহার করুন': 'Use the app in English',
  'ভাষা পরিবর্তন সাথে সাথে পুরো অ্যাপে প্রয়োগ হয় এবং পরের বার অ্যাপ খুললেও থাকবে।':
    'Language changes apply instantly across the app and persist after restart.',

  /* ------------------------------- Brand --------------------------------- */
  'বাজার দর': 'Bazar Dor',
  'বাজার দর লোগো': 'Bazar Dor logo',
  'প্রতিদিনের বাজারদর, হাতের মুঠোয়': 'Daily market prices, in your pocket',

  /* -------------------------------- Home --------------------------------- */
  'আজকের বাজারদর দেখুন': "Today's market prices",
  'পণ্য খুঁজুন...': 'Search products...',
  'পণ্য খুঁজুন': 'Search products',
  'সার্চ মুছুন': 'Clear search',
  'পণ্য': 'Products',
  'বাজার': 'Markets',
  'আজকের বাজারদর': "Today's market prices",
  'নিত্যপ্রয়োজনীয় পণ্যের সর্বশেষ দাম': 'Latest prices of everyday essentials',
  'আজকের উল্লেখযোগ্য পরিবর্তন': "Today's notable changes",
  'আজ উল্লেখযোগ্য দাম পরিবর্তন নেই।': 'No notable price changes today.',
  'পণ্যের ক্যাটাগরি': 'Product categories',
  'সব দেখুন': 'See all',
  'নিত্যপ্রয়োজনীয় পণ্য': 'Latest products',
  'প্রতিটি ক্যাটাগরি থেকে একটি করে পণ্য': 'One product from each category',
  'পণ্য নেই': 'No products',
  'এই মুহূর্তে পণ্যের তথ্য পাওয়া যায়নি।':
    'No product information available right now.',
  'ক্যাটাগরির পণ্যের তালিকা দেখতে খুলুন':
    'Open to see products in this category',

  /* ----------------------------- Categories ------------------------------ */
  'সকল ক্যাটাগরি': 'All categories',
  'আপনার প্রয়োজনীয় পণ্য খুঁজে নিন': 'Find the products you need',
  'এই ক্যাটাগরির পণ্যের তালিকা দেখতে খুলুন':
    'Open to see products in this category',

  /* ------------------------------- Status -------------------------------- */
  'বাজারদর লোড হচ্ছে...': 'Loading market prices...',
  'বাজারদর লোড করা যায়নি': 'Could not load market prices',
  'আবার চেষ্টা করুন': 'Try again',
  'বাজারদর আবার লোড করুন': 'Reload market prices',
  'কোনো পণ্যের তথ্য পাওয়া যায়নি': 'No product data found',
  'API এখন কোনো পণ্য বা ক্যাটাগরি ফেরত দিচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।':
    'The API is not returning any products or categories right now. Please try again shortly.',
  'পণ্যের তথ্য আবার লোড করুন': 'Reload product data',
  'বার্তা বন্ধ করুন': 'Dismiss message',
  'ক্যাটাগরি লোড হচ্ছে...': 'Loading categories...',
  'ক্যাটাগরি লোড করা যায়নি': 'Could not load categories',
  'কোনো ক্যাটাগরি পাওয়া যায়নি': 'No categories found',
  'API এখন কোনো ক্যাটাগরি ফেরত দিচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।':
    'The API is not returning any categories right now. Please try again shortly.',
  'ক্যাটাগরি আবার লোড করুন': 'Reload categories',
  'পণ্য লোড হচ্ছে...': 'Loading products...',
  'পণ্য লোড করা যায়নি': 'Could not load products',
  'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'Check your internet connection and try again.',
  'কোনো পণ্য পাওয়া যায়নি': 'No products found',
  'এই মুহূর্তে কোনো পণ্যের তথ্য পাওয়া যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।':
    'No product information is available right now. Please try again shortly.',
  'পণ্যটি পাওয়া যায়নি': 'Product not found',
  'এই পণ্যটি আর পাওয়া যাচ্ছে না। অন্য পণ্য দেখুন।':
    'This product is no longer available. Please check other products.',
  'ফিরে যান': 'Go back',

  /* ------------------------------- Products ------------------------------ */
  'পণ্যের বিস্তারিত': 'Product details',
  'আজকের বাজার দর': "Today's market price",
  'দাম পাওয়া যায়নি': 'Price unavailable',
  'গতকালের তুলনায়': 'Compared to yesterday',
  'আগের দাম': 'Previous prices',
  'গতকাল': 'Yesterday',
  'গত সপ্তাহে': 'Last week',
  'গত মাসে': 'Last month',
  'বাজারভিত্তিক দাম': 'Prices by market',
  'সর্বনিম্ন – সর্বোচ্চ': 'Min – Max',
  'অজানা বাজার': 'Unknown market',
  'অপরিবর্তিত': 'Unchanged',
  'পণ্যের ছবি': 'Product image',
  'পণ্যের বিস্তারিত দেখতে খুলুন': 'Open product details',
  'এই পণ্যের বিস্তারিত বিবরণ ও সর্বশেষ হালনাগাদের সময় এই মুহূর্তে পাওয়া যায় না। দাম বাজারভেদে ভিন্ন হতে পারে।':
    'Detailed description and last-updated time are not available right now. Prices may vary by market.',
  'পণ্যের ছবি দেখুন': 'View product image',

  /* -------------------------------- Search ------------------------------- */
  'সব': 'All',
  'ফিল্টার': 'Filters',
  'সাজান': 'Sort',
  'প্রাসঙ্গিক': 'Relevance',
  'দাম: কম → বেশি': 'Price: Low to High',
  'দাম: বেশি → কম': 'Price: High to Low',
  'নাম (ক → হ)': 'Name (A → Z)',
  'নির্বাচিত': 'Selected',
  'সাম্প্রতিক সার্চ': 'Recent searches',
  'সব মুছুন': 'Clear all',
  'সার্চ ইতিহাস মুছবেন?': 'Clear search history?',
  'সাম্প্রতিক সব সার্চ এই ডিভাইস থেকে মুছে যাবে।':
    'All recent searches will be removed from this device.',
  'বাতিল': 'Cancel',
  'দামের সীমা': 'Price range',
  'সর্বনিম্ন দাম': 'Minimum price',
  'সর্বোচ্চ দাম': 'Maximum price',
  'যেমন ৫০': 'e.g. 50',
  'যেমন ৫০০': 'e.g. 500',
  'রিসেট': 'Reset',
  'প্রয়োগ করুন': 'Apply',
  'ফিল্টার বন্ধ করুন': 'Close filters',
  'সাজানোর তালিকা বন্ধ করুন': 'Close sort options',
  'ফিল্টার খুলুন': 'Open filters',
  'ফিল্টার রিসেট করুন': 'Reset filters',
  'সব পণ্য দেখুন': 'View all products',
  'দাম বাজারভেদে ভিন্ন হতে পারে।': 'Prices may vary by market.',
  'পণ্যের নাম লিখে খুঁজুন': 'Search by product name',
  'বাংলা বা ইংরেজি নাম, আংশিক শব্দ কিংবা ক্যাটাগরি দিয়েও খোঁজা যায়। যেমন: চাল, ডাল, chal।':
    'Search by Bengali or English name, partial words, or category. e.g. rice, dal, chal.',
  'সাম্প্রতিক সার্চ শুধু এই ডিভাইসে সংরক্ষিত থাকে।':
    'Recent searches are stored only on this device.',
  'ফিল্টারগুলো বর্তমানে লোড করা বাস্তব পণ্যের তথ্যের ওপর কাজ করে। ইন্টারনেট বন্ধ থাকলে আগের লোড করা তালিকা ব্যবহার হবে।':
    'Filters apply to the currently loaded real product data. When offline, the previously loaded list is used.',
  'সর্বনিম্ন দামে শুধু সঠিক সংখ্যা লিখুন।':
    'Enter a valid number for the minimum price.',
  'সর্বোচ্চ দামে শুধু সঠিক সংখ্যা লিখুন।':
    'Enter a valid number for the maximum price.',
  'সর্বনিম্ন দাম সর্বোচ্চ দামের চেয়ে বেশি হতে পারে না।':
    'Minimum price cannot be greater than the maximum price.',
  'ফাঁকা রাখলে দামের সীমা প্রয়োগ হবে না। বাংলা বা ইংরেজি সংখ্যা দুটোই লিখতে পারেন।':
    'Leave blank to skip the price range. Bengali or English digits are both accepted.',
  'দামের ফিল্টার সরান': 'Remove price filter',
  'কোনো মিল নেই': 'No matches',
  'সাজানোর': 'Sort by',
  '{count}টি ক্যাটাগরি': '{count} categories',
  '{count}টি পণ্য': '{count} products',
  '{count}টি মিল': '{count} matches',
  '{label}, {count}টি পণ্য': '{label}: {count} products',
  'দামের ফিল্টার {range}, সরিয়ে ফেলুন': 'Remove the price filter {range}',
  'সব পণ্য': 'All products',
  'সব ফলাফল দেখুন': 'View all results',
  'সব সার্চ ইতিহাস মুছুন': 'Clear all search history',
  'সাজান, বর্তমানে {sort}': 'Sort, currently {sort}',
  'ফিল্টার, {count}টি সক্রিয়': 'Filters, {count} active',

  '{count}টি সংরক্ষিত পণ্য এই মুহূর্তে পাওয়া যাচ্ছে না।':
    '{count} saved products are unavailable right now.',
  '{name} ক্যাটাগরি': 'The {name} category',
  '{name} পছন্দের তালিকা থেকে সরান': 'Remove {name} from favorites',
  '{name} পছন্দের তালিকায় যোগ করুন': 'Add {name} to favorites',
  '{count}টি সংরক্ষিত পণ্য': '{count} saved products',
  '{name}, {price}। বিস্তারিত দেখতে খুলুন।': '{name}, {price}. Open product details.',
  '{name} এর ছবি': 'Image of {name}',
  'সার্চ বাতিল করুন': 'Clear search',
  'আগের দাম {price}': 'Previous price: {price}',
  '{name}, {price}{previous}। {change}।': '{name}, {price}{previous}. {change}.',
  'মোট {count}টি পণ্য': 'Total {count} products',
  'ক্যাটাগরিটি পাওয়া যায়নি': 'Category not found',
  'ক্যাটাগরিটি পাওয়া যায়নি।': 'Category not found.',
  'এই ক্যাটাগরির কোনো তথ্য পাওয়া যাচ্ছে না। অন্য ক্যাটাগরি দেখুন।':
    'No data is available for this category. Please try another category.',
  'ক্যাটাগরিতে ফিরে যান': 'Go back to categories',
  '{term} আবার সার্চ করুন': 'Search again with {term}',
  '{term} সার্চ ইতিহাস থেকে মুছুন': 'Remove {term} from search history',
  '"{query}" এর সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি।':
    'No products found matching "{query}".',
  'এই ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি।':
    'No products found for these filters.',
  'বানান ঠিক আছে কিনা দেখুন অথবা অন্য শব্দ দিয়ে খুঁজুন।':
    'Check the spelling or try another word.',
  '{price} থেকে': 'From {price}',
  '{price} পর্যন্ত': 'Up to {price}',
  '"{query}" এর ফলাফল': '"{query}" Results',
  '{name}, {price}। পণ্যের বিস্তারিত খুলুন।': '{name}, {price}. Open product details.',
  'বাজারদর লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'Could not load market prices. Check your internet connection and try again.',
  'সার্ভার থেকে {status} কোড পাওয়া গেছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।':
    'The server returned code {status}. Please try again later.',
  'সার্ভার থেকে সঠিক ডেটা পাওয়া যায়নি। আবার চেষ্টা করুন।':
    'Correct data could not be fetched from the server. Please try again.',
  'সার্ভারে পৌঁছাতে বেশি সময় লাগছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'It took longer than expected to reach the server. Check your internet connection and try again.',
  'ইন্টারনেট সংযোগ পাওয়া যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'Internet connection not found. Please check and try again.',
  'ক্যাটাগরির তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।':
    'Category data could not be fetched correctly. Please try again.',
  'পণ্যের তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।':
    'Product data could not be fetched correctly. Please try again.',
  'ক্যাটাগরির নাম পাওয়া যায়নি। আবার চেষ্টা করুন।':
    'Category name could not be fetched. Please try again.',
  'পণ্যটি পাওয়া যায়নি।': 'Product not found.',
  'পণ্যের তালিকা': 'Product list',
  'পণ্যের তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'Could not load product data. Check your internet connection and try again.',
  'আমার বাজার তালিকা': 'My shopping list',
  'মোট হিসাব': 'Total',
  'সাশ্রয়': 'Saved',
  'ডেভেলপার: অনবোর্ডিং রিসেট': 'Developer: Reset onboarding',
  'ডেভেলপার: অনবোর্ডিং আবার দেখুন': 'Developer: Replay onboarding',
  /* ------------------------------ Favorites ------------------------------ */
  'আমার পছন্দের পণ্য': 'My favorite products',
  'দাম বদলালেও আপনার পছন্দের পণ্য এখানেই থাকবে':
    'Your favorites stay here even when prices change',
  'পছন্দের তালিকা ডিভাইসে সংরক্ষণ করা যাচ্ছে না। এখনকার পরিবর্তনগুলো অ্যাপ বন্ধ হলে হারিয়ে যেতে পারে।':
    'Favorites cannot be saved on this device. Changes may be lost when the app closes.',
  'পছন্দের পণ্য লোড হচ্ছে...': 'Loading favorite products...',
  'এই মুহূর্তে পাওয়া যাচ্ছে না।': 'are unavailable right now.',
  'অনুপলব্ধ পণ্য সরান': 'Remove unavailable products',
  'এখনো কোনো পণ্য পছন্দের তালিকায় যোগ করেননি।':
    'You have not added any products to favorites yet.',
  'হোম, ক্যাটাগরি বা পণ্যের বিস্তারিত পাতায় ♥ চাপ দিয়ে পছন্দের তালিকায় যোগ করুন।':
    'Tap ♥ on Home, Categories, or a product page to add favorites.',
  'পছন্দের তালিকা থেকে সরান': 'Remove from favorites',
  'পছন্দের তালিকায় যোগ করুন': 'Add to favorites',
  'পছন্দের তালিকা পরিবর্তন করে': 'Changes your favorites',

  /* ------------------------------- Profile ------------------------------- */
  'অ্যাপের তথ্য ও পছন্দসমূহ': 'App information and preferences',
  'আজকের বাজারের দাম এক নজরে দেখুন, ক্যাটাগরি ও পণ্য খুঁজুন এবং পছন্দের পণ্য এই ডিভাইসে সংরক্ষণ করুন।':
    "See today's market prices, browse categories and products, and save favorites on this device.",
  'অ্যাপ': 'App',
  'সেটিংস': 'Settings',
  'থিম, ভাষা ও সার্চ ইতিহাস': 'Theme, language and search history',
  'অ্যাপ সম্পর্কে': 'About app',
  'সংস্করণ, ডেটা সূত্র ও ডেভেলপার': 'Version, data source and developer',
  'লিংক': 'Links',
  'ওয়েবসাইট': 'Website',
  'GitHub রিপোজিটরি': 'GitHub repository',
  'প্রকল্পের সোর্স কোড': 'Project source code',
  'এই অ্যাপে কোনো অ্যাকাউন্ট বা ব্যক্তিগত তথ্য প্রয়োজন হয় না।':
    'This app does not require an account or personal information.',
  'অ্যাপটি কোনো অ্যাকাউন্ট, লোকেশন বা ব্যক্তিগত তথ্য সংগ্রহ করে না। পছন্দের তালিকা, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে থাকে।':
    'The app does not collect accounts, location, or personal data. Favorites, search history, and theme preferences stay on your device.',
  'অ্যাপটি কোনো লগইন, ব্যক্তিগত প্রোফাইল বা লোকেশন সংগ্রহ করে না। পছন্দের পণ্য, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে সংরক্ষিত থাকে। এই তথ্য কোনো সার্ভারে পাঠানো হয় না।':
    'The app does not collect logins, personal profiles, or location. This data is never sent to any server.',
  'সংস্করণ {version}': 'Version {version}',
  'prantodev1 · GitHub রিপোজিটরি': 'prantodev1 · GitHub Repository',

  /* ------------------------------ Settings ------------------------------- */
  'থিম': 'Theme',
  'থিম পরিবর্তন সাথে সাথে পুরো অ্যাপে প্রয়োগ হয় এবং পরের বার অ্যাপ খুললেও থাকবে।':
    'Theme changes apply instantly across the app and persist after restart.',
  'হালকা': 'Light',
  'সবসময় উজ্জ্বল সবুজ-সাদা থিম': 'Always a bright green-and-white theme',
  'গাঢ়': 'Dark',
  'কম আলোতে চোখের আরামের জন্য': 'Easier on the eyes in low light',
  'সিস্টেম ডিফল্ট': 'System default',
  'ফোনের ডার্ক/লাইট সেটিং অনুসরণ করে':
    "Follows your phone's dark/light setting",
  'ভাষা': 'Language',
  'অ্যাপের ভাষা বেছে নিন': 'Choose the app language',
  'এই সংস্করণে অ্যাপের ভাষা বাংলা।':
    'The app language in this version is Bengali.',
  'বাংলা (ডিফল্ট)': 'Bengali (default)',
  'সক্রিয়': 'Active',
  'তথ্য': 'Data',
  'সার্চ ইতিহাস': 'Search history',
  'সাম্প্রতিক সার্চগুলো শুধু এই ডিভাইসে সংরক্ষিত থাকে।':
    'Recent searches are stored only on this device.',
  'সার্চ ইতিহাস মুছুন': 'Clear search history',
  'সার্চ ইতিহাস মুছে ফেলা হয়েছে।': 'Search history cleared.',
  'সার্চ ইতিহাস মুছতে পারেনি। আবার চেষ্টা করুন।':
    'Could not clear search history. Please try again.',
  'অ্যাপটি কোনো অ্যাকাউন্ট, লোকেশন বা ব্যক্তিগত তথ্য সংগ্রহ করে না।':
    'The app does not collect accounts, location, or personal data.',
  'পছন্দের তালিকা, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে থাকে।':
    'Favorites, search history, and theme preferences stay on your device.',

  /* -------------------------------- About -------------------------------- */
  'বাংলাদেশের নিত্যপ্রয়োজনীয় পণ্যের আজকের বাজারদর দেখার একটি সহজ, বাংলা-প্রথম মোবাইল অ্যাপ।':
    "A simple, Bengali-first mobile app to view today's market prices for everyday essentials in Bangladesh.",
  'ডেটা ও প্রকল্প': 'Data & project',
  'ডেটা সূত্র': 'Data source',
  'পণ্য, ক্যাটাগরি ও বাজারদর সরাসরি Bazar Dor API থেকে আসে। অ্যাপে কোনো পণ্য বা দাম নিজে থেকে তৈরি করা হয় না।':
    'Products, categories, and prices come directly from the Bazar Dor API. The app never invents products or prices.',
  'ডেভেলপার': 'Developer',
  'গোপনীয়তা': 'Privacy',
  'অ্যাপটি কোনো লগইন, ব্যক্তিগত প্রোফাইল বা লোকেশন সংগ্রহ করে না।':
    'The app does not collect logins, personal profiles, or location.',
  'পছন্দের পণ্য, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে সংরক্ষিত থাকে। এই তথ্য কোনো সার্ভারে পাঠানো হয় না।':
    'Favorite products, search history, and theme preferences are stored only on your device. This data is never sent to a server.',
  'এই সংস্করণে আলাদা অনলাইন প্রাইভেসি পলিসি পেজ নেই, তাই কোনো অনুমানভিত্তিক লিংক দেখানো হচ্ছে না।':
    'This version has no separate online privacy policy page, so no guessed link is shown.',
  'এটি মূল Bazar Dor ওয়েবসাইটের মোবাইল অ্যাপ সংস্করণ। মূল ওয়েবসাইট বা ব্যাকএন্ডের কোনো পরিবর্তন করা হয়নি।':
    'This is the mobile app version of the original Bazar Dor website. The website and backend were not modified.',

  /* ------------------------------- Alerts -------------------------------- */
  'লিংক খোলা যায়নি': 'Could not open link',
  'ব্রাউজার খুলতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।':
    'There was a problem opening the browser. Check your internet connection and try again.',
  'অনুপলব্ধ পণ্য সরান?': 'Remove unavailable products?',
  'সংরক্ষিত কিন্তু অনুপলব্ধ পণ্যগুলো পছন্দের তালিকা থেকে সরানো হবে।':
    'Saved but unavailable products will be removed from favorites.',

  /* ------------------------------- Common -------------------------------- */
  'বন্ধ করুন': 'Close',
  'মুছুন': 'Delete',
  'লোড হচ্ছে': 'Loading',
  'প্রস্তাবিত পণ্য': 'Suggested products',
  'টি মিল': 'matches',

  /* ------------------------------- Auth --------------------------------- */
  'অ্যাকাউন্ট': 'Account',
  'লগইন': 'Log in',
  'রেজিস্টার': 'Register',
  'লগআউট': 'Log out',
  'লগইন করুন': 'Log in',
  'নতুন অ্যাকাউন্ট খুলুন': 'Create a new account',
  'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন':
    'Already have an account? Log in',
  'অ্যাকাউন্ট নেই? রেজিস্টার করুন': "Don't have an account? Register",
  'নাম': 'Name',
  'আপনার নাম': 'Your name',
  'ইমেইল': 'Email',
  'ইমেইল ঠিকানা': 'Email address',
  'পাসওয়ার্ড': 'Password',
  'পাসওয়ার্ড নিশ্চিত করুন': 'Confirm password',
  'পাসওয়ার্ড দেখুন': 'Show password',
  'পাসওয়ার্ড লুকান': 'Hide password',
  'পাসওয়ার্ড ভুলে গেছেন?': 'Forgot password?',
  'অ্যাকাউন্ট তৈরি করুন': 'Create account',
  'নিরাপদে লগইন করুন': 'Log in securely',
  'লগআউট করুন': 'Log out',
  'আমার অ্যাকাউন্ট': 'My account',
  'লগইন করা আছে': 'Logged in',
  'অতিথি হিসেবে ব্যবহার করছেন': 'Using as guest',
  'অ্যাকাউন্ট সেবা এখনো কনফিগার করা হয়নি':
    'Account service is not configured yet',
  'এই অ্যাপের ব্যাকএন্ড এখনো সংযুক্ত হয়নি, তাই লগইন বা রেজিস্ট্রেশন এখন কাজ করবে না। ডেটা এই ডিভাইসেই থাকবে।':
    'The backend for this app is not connected yet, so login or registration will not work. Your data stays on this device.',
  'ইমেইল ও পাসওয়ার্ড দিন': 'Enter your email and password',
  'সঠিক ইমেইল ঠিকানা দিন': 'Enter a valid email address',
  'পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে': 'Password must be at least 8 characters',
  'পাসওয়ার্ড মিলছে না': 'Passwords do not match',
  'নাম প্রয়োজন': 'Name is required',
  'লগইন সফল হয়নি': 'Login failed',
  'রেজিস্ট্রেশন সফল হয়নি': 'Registration failed',
  'লগআউট করা হয়েছে': 'Logged out',
  'সার্ভারে সংযোগ করা যাচ্ছে না': 'Cannot reach the server',
  'সার্ভার এখনো প্রস্তুত নয়': 'The server is not ready yet',
  'সেশন যাচাই করা যাচ্ছে না': 'Could not verify the session',
  'আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।':
    'Your session has expired. Please log in again.',
  'অ্যাকাউন্ট তৈরি হয়েছে': 'Account created',
  'স্বাগতম': 'Welcome',
  'নিরাপদ সেশন': 'Secure session',
  'টোকেন শুধু ডিভাইসের সুরক্ষিত স্টোরেজে রাখা হয়।':
    'Your token is stored only in the device secure storage.',
  'লগইন হচ্ছে...': 'Logging in...',
  'রেজিস্ট্রেশন হচ্ছে...': 'Registering...',
  'লগআউট হচ্ছে...': 'Logging out...',
  'সেশন যাচাই হচ্ছে...': 'Verifying your session...',
  'ভুল ইমেইল বা পাসওয়ার্ড': 'Incorrect email or password',
  'এই ইমেইলে আগেই অ্যাকাউন্ট আছে': 'An account with this email already exists',
  'অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।':
    'There was a problem with the account. Please try again.',
  'আপনার অ্যাকাউন্ট': 'Your account',
  'সব ফিল্ড পূরণ করুন': 'Please fill in all fields',
  'সার্ভার সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।':
    'Server is temporarily unavailable. Please try again later.',
  'সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি। আবার চেষ্টা করুন।':
    'Could not get correct data from the server. Please try again.',
};
