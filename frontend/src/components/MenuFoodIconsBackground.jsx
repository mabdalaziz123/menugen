import React, { useMemo } from 'react';
import { CATEGORY_ICONS, getCategoryIconKey } from '../utils/categoryIcons';

/** مواقع ثابتة لتوزيع الأيقونات على الخلفية */
const PLACEMENTS = [
  { top: '6%', left: '4%', size: 44, rotate: -14, duration: 24, delay: 0 },
  { top: '12%', right: '7%', size: 32, rotate: 10, duration: 20, delay: 2 },
  { top: '28%', left: '12%', size: 28, rotate: -8, duration: 26, delay: 4 },
  { top: '22%', right: '18%', size: 40, rotate: 16, duration: 22, delay: 1 },
  { top: '42%', left: '3%', size: 36, rotate: 6, duration: 28, delay: 3 },
  { top: '38%', right: '5%', size: 30, rotate: -12, duration: 19, delay: 5 },
  { top: '55%', left: '18%', size: 26, rotate: 18, duration: 25, delay: 2 },
  { top: '52%', right: '14%', size: 38, rotate: -6, duration: 23, delay: 0 },
  { top: '68%', left: '8%', size: 34, rotate: 12, duration: 21, delay: 4 },
  { top: '72%', right: '6%', size: 42, rotate: -16, duration: 27, delay: 1 },
  { top: '84%', left: '22%', size: 30, rotate: -4, duration: 24, delay: 3 },
  { top: '88%', right: '20%', size: 28, rotate: 8, duration: 20, delay: 5 },
  { top: '18%', left: '42%', size: 24, rotate: -10, duration: 29, delay: 2 },
  { top: '62%', left: '45%', size: 22, rotate: 14, duration: 26, delay: 4 },
];

const ALL_ICON_KEYS = Object.keys(CATEGORY_ICONS);

const buildIconKeys = (categories) => {
  const fromMenu = categories.map((c) => getCategoryIconKey(c.icon, c.name));
  const unique = [...new Set(fromMenu)];

  for (const key of ALL_ICON_KEYS) {
    if (unique.length >= PLACEMENTS.length) break;
    if (!unique.includes(key)) unique.push(key);
  }

  while (unique.length < PLACEMENTS.length) {
    unique.push(ALL_ICON_KEYS[unique.length % ALL_ICON_KEYS.length]);
  }

  return unique.slice(0, PLACEMENTS.length);
};

const MenuFoodIconsBackground = ({ accent = '#d97706', categories = [] }) => {
  const iconKeys = useMemo(() => buildIconKeys(categories), [categories]);

  return (
    <div
      className="menu-food-icons-bg pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{ '--menu-accent': accent }}
    >
      {PLACEMENTS.map((place, i) => {
        const { Icon } = CATEGORY_ICONS[iconKeys[i]] || CATEGORY_ICONS.coffee;
        const posStyle = {
          top: place.top,
          ...(place.left != null ? { left: place.left } : {}),
          ...(place.right != null ? { right: place.right } : {}),
          '--icon-rotate': `${place.rotate}deg`,
          '--icon-duration': `${place.duration}s`,
          '--icon-delay': `${place.delay}s`,
        };

        return (
          <div
            key={`${iconKeys[i]}-${i}`}
            className="menu-food-icons-bg__item"
            style={posStyle}
          >
            <Icon
              size={place.size}
              strokeWidth={1.25}
              className="menu-food-icons-bg__icon"
            />
          </div>
        );
      })}
      <div className="menu-food-icons-bg__fade" />
    </div>
  );
};

export default MenuFoodIconsBackground;
