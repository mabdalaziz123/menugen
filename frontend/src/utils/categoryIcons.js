import {
  Coffee,
  UtensilsCrossed,
  Salad,
  Cake,
  Wine,
  Pizza,
  Soup,
  IceCream,
  Hamburger,
  Fish,
  Cookie,
  Croissant,
  Sandwich,
  Flame,
  CupSoda,
  Beef,
} from 'lucide-react';

/** مفاتيح الأيقونات المخزّنة في قاعدة البيانات */
export const CATEGORY_ICONS = {
  coffee: { Icon: Coffee, label: 'قهوة' },
  utensils: { Icon: UtensilsCrossed, label: 'أطباق رئيسية' },
  salad: { Icon: Salad, label: 'سلطات' },
  cake: { Icon: Cake, label: 'حلويات' },
  wine: { Icon: Wine, label: 'مشروبات' },
  pizza: { Icon: Pizza, label: 'بيتزا' },
  soup: { Icon: Soup, label: 'شوربة' },
  icecream: { Icon: IceCream, label: 'آيس كريم' },
  burger: { Icon: Hamburger, label: 'برجر' },
  fish: { Icon: Fish, label: 'مأكولات بحرية' },
  beef: { Icon: Beef, label: 'لحوم' },
  cookie: { Icon: Cookie, label: 'معجنات' },
  croissant: { Icon: Croissant, label: 'مخبوزات' },
  sandwich: { Icon: Sandwich, label: 'سندويش' },
  flame: { Icon: Flame, label: 'مشاوي' },
  cup_soda: { Icon: CupSoda, label: 'عصائر' },
};

export const DEFAULT_CATEGORY_ICON = 'coffee';

export const CATEGORY_ICON_OPTIONS = Object.entries(CATEGORY_ICONS).map(([key, { label }]) => ({
  key,
  label,
}));

export const VALID_ICON_KEYS = new Set(Object.keys(CATEGORY_ICONS));

const NAME_RULES = [
  { keys: ['مشروب', 'drink', 'beverage', 'عصير', 'قهو', 'شاي'], icon: 'wine' },
  { keys: ['حلو', 'dessert', 'sweet', 'كيك'], icon: 'cake' },
  { keys: ['مقبل', 'starter', 'appetizer', 'سلط'], icon: 'salad' },
  { keys: ['بيتز', 'pizza'], icon: 'pizza' },
  { keys: ['شورب', 'soup'], icon: 'soup' },
  { keys: ['آيس', 'ice'], icon: 'icecream' },
  { keys: ['برجر', 'burger'], icon: 'burger' },
  { keys: ['سمك', 'fish', 'بحري'], icon: 'fish' },
  { keys: ['شواء', 'مشوي', 'grill'], icon: 'flame' },
  { keys: ['رئيس', 'main', 'طبق', 'وجب'], icon: 'utensils' },
];

export const guessIconFromName = (categoryName) => {
  const name = (categoryName || '').toLowerCase();
  for (const rule of NAME_RULES) {
    if (rule.keys.some((k) => name.includes(k))) {
      return rule.icon;
    }
  }
  return DEFAULT_CATEGORY_ICON;
};

/** يعيد مكوّن الأيقونة من المفتاح المخزّن أو يخمّن من الاسم */
export const resolveCategoryIcon = (iconKey, categoryName) => {
  const key = iconKey && VALID_ICON_KEYS.has(iconKey) ? iconKey : guessIconFromName(categoryName);
  return CATEGORY_ICONS[key]?.Icon || Coffee;
};

export const getCategoryIconKey = (iconKey, categoryName) => {
  if (iconKey && VALID_ICON_KEYS.has(iconKey)) return iconKey;
  return guessIconFromName(categoryName);
};

/** @deprecated استخدم resolveCategoryIcon */
export const getCategoryIcon = (categoryName, iconKey) => resolveCategoryIcon(iconKey, categoryName);
