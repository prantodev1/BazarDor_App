import type { Href } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';

import { BottomTabBar, BottomTabButton } from '@/components/navigation/bottom-tab-bar';
import { useTranslation } from '@/i18n';

/**
 * Four Bengali bottom tabs.
 *
 * We use the headless `expo-router/ui` tabs on every platform so the same
 * design, labels and safe-area handling apply on Android, iOS and web. The tab
 * bar is rendered below the screen content (not as an absolute overlay), which
 * keeps screens free of covered headers and bottom actions.
 */
const TABS = [
  {
    name: 'home',
    href: '/home',
    label: 'হোম',
    icon: { ios: 'house.fill', android: 'home', web: 'home' },
    fallbackIcon: '🏠',
  },
  {
    name: 'categories',
    href: '/categories',
    label: 'ক্যাটাগরি',
    icon: { ios: 'square.grid.2x2.fill', android: 'grid_view', web: 'grid_view' },
    fallbackIcon: '🗂️',
  },
  {
    name: 'favorites',
    href: '/favorites',
    label: 'পছন্দের তালিকা',
    icon: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
    fallbackIcon: '❤️',
  },
  {
    name: 'profile',
    href: '/profile',
    label: 'প্রোফাইল',
    icon: { ios: 'person.fill', android: 'person', web: 'person' },
    fallbackIcon: '👤',
  },
] satisfies {
  name: string;
  href: Href;
  label: string;
  icon: { ios: string; android: string; web: string };
  fallbackIcon: string;
}[];

export default function AppTabs() {
  const { t } = useTranslation();

  return (
    <Tabs>
      <TabSlot />

      <TabList asChild>
        <BottomTabBar>
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <BottomTabButton
                label={t(tab.label)}
                icon={tab.icon}
                fallbackIcon={tab.fallbackIcon}
              />
            </TabTrigger>
          ))}
        </BottomTabBar>
      </TabList>
    </Tabs>
  );
}
