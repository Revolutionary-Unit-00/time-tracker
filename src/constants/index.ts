import type { Category, Activity } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'physiological', name: '生理需求', color: '#3B82F6' },
  { id: 'work-learning', name: '工作/学习', color: '#22C55E' },
  { id: 'transport', name: '移动/交通', color: '#F97316' },
  { id: 'leisure', name: '休闲/放松', color: '#A855F7' },
  { id: 'social', name: '社交/情感', color: '#EF4444' },
  { id: 'other', name: '其他', color: '#6B7280' },
];

export const DEFAULT_ACTIVITIES: Omit<Activity, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] = [
  // 生理需求
  { name: '睡眠', emoji: '😴', color: '#3B82F6', category: CATEGORIES[0], isDefault: true, isArchived: false },
  { name: '吃饭', emoji: '🍽️', color: '#3B82F6', category: CATEGORIES[0], isDefault: true, isArchived: false },
  { name: '上厕所', emoji: '🚽', color: '#3B82F6', category: CATEGORIES[0], isDefault: true, isArchived: false },
  { name: '洗漱/沐浴', emoji: '🚿', color: '#3B82F6', category: CATEGORIES[0], isDefault: false, isArchived: false },
  { name: '穿衣整理', emoji: '👔', color: '#3B82F6', category: CATEGORIES[0], isDefault: false, isArchived: false },

  // 工作/学习
  { name: '工作', emoji: '💼', color: '#22C55E', category: CATEGORIES[1], isDefault: true, isArchived: false },
  { name: '学习', emoji: '📚', color: '#22C55E', category: CATEGORIES[1], isDefault: true, isArchived: false },
  { name: '阅读', emoji: '📖', color: '#22C55E', category: CATEGORIES[1], isDefault: false, isArchived: false },
  { name: '会议', emoji: '👥', color: '#22C55E', category: CATEGORIES[1], isDefault: false, isArchived: false },
  { name: '写作/创作', emoji: '✍️', color: '#22C55E', category: CATEGORIES[1], isDefault: false, isArchived: false },

  // 移动/交通
  { name: '开车', emoji: '🚗', color: '#F97316', category: CATEGORIES[2], isDefault: true, isArchived: false },
  { name: '公共交通', emoji: '🚌', color: '#F97316', category: CATEGORIES[2], isDefault: false, isArchived: false },
  { name: '步行', emoji: '🚶', color: '#F97316', category: CATEGORIES[2], isDefault: true, isArchived: false },
  { name: '骑车', emoji: '🚴', color: '#F97316', category: CATEGORIES[2], isDefault: false, isArchived: false },
  { name: '等候', emoji: '⏳', color: '#F97316', category: CATEGORIES[2], isDefault: false, isArchived: false },

  // 休闲/放松
  { name: '看视频/刷手机', emoji: '📱', color: '#A855F7', category: CATEGORIES[3], isDefault: false, isArchived: false },
  { name: '玩游戏', emoji: '🎮', color: '#A855F7', category: CATEGORIES[3], isDefault: false, isArchived: false },
  { name: '运动锻炼', emoji: '🏃', color: '#A855F7', category: CATEGORIES[3], isDefault: false, isArchived: false },
  { name: '冥想/放空', emoji: '🧘', color: '#A855F7', category: CATEGORIES[3], isDefault: false, isArchived: false },
  { name: '走神/发呆', emoji: '💭', color: '#A855F7', category: CATEGORIES[3], isDefault: true, isArchived: false },

  // 社交/情感
  { name: '家庭时间', emoji: '👨‍👩‍👧', color: '#EF4444', category: CATEGORIES[4], isDefault: false, isArchived: false },
  { name: '与朋友相处', emoji: '🤝', color: '#EF4444', category: CATEGORIES[4], isDefault: false, isArchived: false },

  // 其他
  { name: '做家务', emoji: '🏠', color: '#6B7280', category: CATEGORIES[5], isDefault: false, isArchived: false },
  { name: '做饭', emoji: '🍳', color: '#6B7280', category: CATEGORIES[5], isDefault: false, isArchived: false },
  { name: '购物', emoji: '🛒', color: '#6B7280', category: CATEGORIES[5], isDefault: false, isArchived: false },
];

export const getCategoryById = (id: string): Category | undefined => {
  return CATEGORIES.find(c => c.id === id);
};
