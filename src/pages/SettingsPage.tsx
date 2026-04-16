import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useActivities } from '../context/ActivitiesContext';
import type { Activity, Category } from '../types';
import { CATEGORIES } from '../constants';

export const SettingsPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { activities, addNewActivity, editActivity, removeActivity, importDefaultActivities } = useActivities();
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('📝');
  const [newCategory, setNewCategory] = useState<Category>(CATEGORIES[5]);

  const emojis = ['📝', '💡', '🎯', '📞', '🎨', '🎵', '📸', '🌟', '💪', '🧠', '❤️', '🌿', '😴', '🍽️', '🚗', '💼', '📚', '🏃', '🎮', '🛒'];

  const handleAddActivity = () => {
    if (!newName.trim()) return;

    addNewActivity({
      name: newName.trim(),
      emoji: newEmoji,
      color: newCategory.color,
      category: newCategory,
      isDefault: false,
      isArchived: false,
    });

    setNewName('');
    setNewEmoji('📝');
    setShowAddModal(false);
  };

  const handleEditActivity = () => {
    if (!editingActivity || !newName.trim()) return;

    editActivity(editingActivity.id, {
      name: newName.trim(),
      emoji: newEmoji,
      color: newCategory.color,
      category: newCategory,
    });

    setEditingActivity(null);
    setNewName('');
  };

  const openEditModal = (activity: Activity) => {
    setEditingActivity(activity);
    setNewName(activity.name);
    setNewEmoji(activity.emoji);
    setNewCategory(activity.category);
  };

  const handleSignOut = async () => {
    if (confirm('确定要退出登录吗？')) {
      await signOut();
    }
  };

  const groupedActivities = activities.reduce((acc, activity) => {
    const catId = activity.category.id;
    if (!acc[catId]) {
      acc[catId] = [];
    }
    acc[catId].push(activity);
    return acc;
  }, {} as Record<string, Activity[]>);

  return (
    <div className="flex-1 overflow-auto pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 z-10">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          设置
        </h1>
      </div>

      <div className="p-4 space-y-6">
        {/* User Info */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
              {user?.displayName?.[0] || user?.email?.[0] || '?'}
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">
                {user?.displayName || '用户'}
              </p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>
        </section>

        {/* Import Default Activities */}
        {activities.length === 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="font-medium text-gray-900 dark:text-white mb-3">快速开始</h2>
            <p className="text-sm text-gray-500 mb-4">
              导入预设的活动模板，快速开始时间追踪
            </p>
            <button
              onClick={importDefaultActivities}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
            >
              导入预设活动 (25个)
            </button>
          </section>
        )}

        {/* Activities Management */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500">活动管理</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-sm text-blue-500 hover:text-blue-600 font-medium"
            >
              + 添加
            </button>
          </div>

          <div className="space-y-4">
            {Object.entries(groupedActivities).map(([catId, catActivities]) => {
              const category = catActivities[0]?.category;
              return (
                <div
                  key={catId}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
                >
                  <h3
                    className="text-sm font-medium mb-3"
                    style={{ color: category?.color }}
                  >
                    {category?.name}
                  </h3>
                  <div className="space-y-2">
                    {catActivities.map(activity => (
                      <div
                        key={activity.id}
                        className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <span className="text-lg">{activity.emoji}</span>
                        <span className="flex-1 text-gray-900 dark:text-white">
                          {activity.name}
                        </span>
                        <button
                          onClick={() => openEditModal(activity)}
                          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`确定要删除"${activity.name}"吗？`)) {
                              removeActivity(activity.id);
                            }
                          }}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Sign Out */}
        <section>
          <button
            onClick={handleSignOut}
            className="w-full py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            退出登录
          </button>
        </section>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingActivity) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingActivity ? '编辑活动' : '添加活动'}
            </h3>

            {/* Emoji */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-2">图标</label>
              <div className="flex flex-wrap gap-2">
                {emojis.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setNewEmoji(emoji)}
                    className={`w-10 h-10 text-xl rounded-lg flex items-center justify-center ${
                      newEmoji === emoji
                        ? 'bg-blue-100 dark:bg-blue-900 ring-2 ring-blue-500'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-2">名称</label>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="输入活动名称"
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category */}
            <div className="mb-6">
              <label className="block text-sm text-gray-500 mb-2">分类</label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setNewCategory(cat)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
                      newCategory.id === cat.id
                        ? 'ring-2 ring-offset-2'
                        : 'bg-gray-100 dark:bg-gray-700'
                    }`}
                    style={{
                      backgroundColor: newCategory.id === cat.id ? `${cat.color}20` : undefined,
                      '--tw-ring-color': cat.color,
                    } as React.CSSProperties}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingActivity(null);
                  setNewName('');
                  setNewEmoji('📝');
                }}
                className="flex-1 py-2 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                取消
              </button>
              <button
                onClick={editingActivity ? handleEditActivity : handleAddActivity}
                disabled={!newName.trim()}
                className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {editingActivity ? '保存' : '添加'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
