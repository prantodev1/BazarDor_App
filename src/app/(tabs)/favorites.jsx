import { PlaceholderScreen } from '@/components/navigation/placeholder-screen';

/**
 * Phase 05 placeholder. Favorites functionality belongs to a later phase; the
 * tab exists so the navigation structure is complete and honest.
 */
export default function FavoritesScreen() {
  return (
    <PlaceholderScreen
      title="পছন্দের তালিকা"
      subtitle="আপনার পছন্দের পণ্য এক জায়গায়"
      icon="❤️"
      cardTitle="পছন্দের তালিকা এখনো তৈরি হয়নি"
      message="পছন্দের পণ্য সংরক্ষণ ও দেখার সুবিধা পরবর্তী ফেজে আসছে।"
      hint="ততক্ষণ হোম ও ক্যাটাগরি থেকে আজকের বাজারদর দেখতে পারেন।"
    />
  );
}
