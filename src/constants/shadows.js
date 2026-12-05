/**
 * Bazar Dor shadow presets.
 *
 * A slightly green-tinted shadow keeps cards feeling warm and on-brand
 * instead of using pure black.
 */

import { Platform } from 'react-native';

const shadowColor = '#0B2A18';

function createShadow({ offsetY, opacity, radius, elevation }) {
  return Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: {
      elevation,
    },
    default: {
      shadowColor,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
  });
}

export const shadows = {
  none: {},
  subtle: createShadow({ offsetY: 1, opacity: 0.06, radius: 2, elevation: 1 }),
  card: createShadow({ offsetY: 2, opacity: 0.08, radius: 8, elevation: 3 }),
  elevated: createShadow({ offsetY: 6, opacity: 0.12, radius: 16, elevation: 8 }),
};
