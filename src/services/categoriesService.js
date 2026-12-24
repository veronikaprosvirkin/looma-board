const CATEGORIES_CONFIG = {
  board: {
    key: 'looma_board_categories',
    defaults: [
      {
        id: 'travel',
        label: 'Подорожі',
        children: [
          {
            id: '2026',
            label: '2026 рік',
            children: [{ id: 'mountains', label: 'Гори' }],
          },
        ],
      },
      { id: 'personal', label: 'Особисте', children: [] },
      { id: 'study', label: 'Навчання', children: [] },
    ],
  },
  gallery: {
    key: 'looma_board_gallery_categories',
    defaults: [
      { id: 'cafes', label: 'Кафе', children: [] },
      { id: 'places', label: 'Цікаві місця', children: [] },
      { id: 'other', label: 'Інше', children: [] },
    ],
  },
};

function getConfig(scope = 'board') {
  return CATEGORIES_CONFIG[scope] || CATEGORIES_CONFIG.board;
}

function insertSubcategory(nodes, parentId, newNode) {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return { ...node, children: [...(node.children || []), newNode] };
    }
    if (node.children?.length) {
      return {
        ...node,
        children: insertSubcategory(node.children, parentId, newNode),
      };
    }
    return node;
  });
}

function updateCategoryLabel(nodes, targetId, newLabel) {
  return nodes.map((node) => {
    if (node.id === targetId) {
      return { ...node, label: newLabel.trim() };
    }
    if (node.children?.length) {
      return {
        ...node,
        children: updateCategoryLabel(node.children, targetId, newLabel),
      };
    }
    return node;
  });
}

function removeCategory(nodes, targetId) {
  return nodes
    .filter((node) => node.id !== targetId)
    .map((node) => ({
      ...node,
      children: node.children ? removeCategory(node.children, targetId) : [],
    }));
}

export const categoriesService = {
  async getCategories(scope = 'board') {
    try {
      const { key, defaults } = getConfig(scope);
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
      localStorage.setItem(key, JSON.stringify(defaults));
      return defaults;
    } catch (error) {
      throw new Error('Не вдалося завантажити категорії.', { cause: error });
    }
  },

  async addCategory(label, parentId = null, scope = 'board') {
    try {
      const { key } = getConfig(scope);
      const categories = await this.getCategories(scope);
      const newCategory = {
        id: `cat-${Date.now()}`,
        label: label.trim(),
        children: [],
      };

      const updated = parentId
        ? insertSubcategory(categories, parentId, newCategory)
        : [...categories, newCategory];

      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    } catch (error) {
      throw new Error('Не вдалося створити папку.', { cause: error });
    }
  },

  async renameCategory(id, newLabel, scope = 'board') {
    try {
      const { key } = getConfig(scope);
      const categories = await this.getCategories(scope);
      const updated = updateCategoryLabel(categories, id, newLabel);
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    } catch (error) {
      throw new Error('Не вдалося перейменувати папку.', { cause: error });
    }
  },

  async deleteCategory(id, scope = 'board') {
    try {
      const { key } = getConfig(scope);
      const categories = await this.getCategories(scope);
      const updated = removeCategory(categories, id);
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    } catch (error) {
      throw new Error('Не вдалося видалити папку.', { cause: error });
    }
  },
};