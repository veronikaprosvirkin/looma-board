import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const EMPTY_IDEA = {
  title: '',
  categoryId: '',
  location: '',
  link: '',
  imageUrl: '',
  description: '',
};

function flattenCategories(nodes, prefix = '') {
  return nodes.flatMap((node) => {
    const label = prefix ? `${prefix} / ${node.label}` : node.label;
    const current = [{ id: node.id, label }];
    if (node.children?.length) {
      return [...current, ...flattenCategories(node.children, label)];
    }
    return current;
  });
}

export default function IdeaFormModal({
  isOpen,
  initialIdea = null,
  categories = [],
  defaultCategory = 'all',
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_IDEA);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialIdea);
  const flatCategories = flattenCategories(categories);

  useEffect(() => {
    if (!isOpen) return;

    if (initialIdea) {
      setForm({
        title: initialIdea.title || '',
        categoryId: initialIdea.categoryPath?.[0] || '',
        location: initialIdea.location || '',
        link: initialIdea.link || '',
        imageUrl: initialIdea.imageUrl || '',
        description: initialIdea.description || '',
      });
    } else {
      setForm({
        ...EMPTY_IDEA,
        categoryId: defaultCategory !== 'all' ? defaultCategory : '',
      });
    }
    setError('');
  }, [isOpen, initialIdea, defaultCategory]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Оберіть файл зображення (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Для демо-версії оберіть фото до 2 МБ.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageUrl: String(reader.result) }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Вкажіть назву ідеї.');
      return;
    }

    const payload = {
      ...(initialIdea ? { id: initialIdea.id } : {}),
      title: form.title.trim(),
      status: 'idea',
      date: '',
      categoryPath: form.categoryId ? [form.categoryId] : [],
      location: form.location.trim(),
      link: form.link.trim(),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
      tags: initialIdea?.tags || [],
    };

    onSubmit?.(payload);
    onClose?.();
  };

  const isLocalImage = form.imageUrl.startsWith('data:');

  return (
    <Modal
      isOpen={isOpen}
      title={isEditMode ? 'Редагувати ідею' : 'Нова ідея'}
      onClose={onClose}
    >
      <form className="post-form" onSubmit={handleSubmit}>
        <div className="post-form__field">
          <label htmlFor="idea-title">Назва *</label>
          <input
            id="idea-title"
            name="title"
            type="text"
            placeholder="Наприклад: Затишна кав’ярня на Подолі"
            value={form.title}
            onChange={handleChange}
            autoFocus
          />
        </div>

        <div className="post-form__row">
          <div className="post-form__field">
            <label htmlFor="idea-category">Категорія</label>
            <select
              id="idea-category"
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
            >
              <option value="">Без категорії</option>
              {flatCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="post-form__field">
            <label htmlFor="idea-location">Локація</label>
            <input
              id="idea-location"
              name="location"
              type="text"
              placeholder="Київ, Україна"
              value={form.location}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="post-form__field">
          <label htmlFor="idea-link">Посилання (Google Maps / Instagram)</label>
          <input
            id="idea-link"
            name="link"
            type="url"
            placeholder="https://maps.app.goo.gl/..."
            value={form.link}
            onChange={handleChange}
          />
        </div>

        <div className="post-form__field">
          <label htmlFor="idea-image">Посилання на фото (URL)</label>
          <input
            id="idea-image"
            name="imageUrl"
            type="url"
            placeholder="https://..."
            value={isLocalImage ? '' : form.imageUrl}
            onChange={handleChange}
          />
        </div>

        <div className="post-form__field">
          <label htmlFor="idea-file">Або фото з комп’ютера</label>
          <input
            id="idea-file"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {form.imageUrl.trim() && (
          <div className="post-form__preview">
            <img src={form.imageUrl.trim()} alt="Прев’ю фото" />
          </div>
        )}

        <div className="post-form__field">
          <label htmlFor="idea-description">Нотатка</label>
          <textarea
            id="idea-description"
            name="description"
            rows={3}
            placeholder="Чому хочеться сюди піти..."
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {error && <p className="post-form__error">{error}</p>}

        <div className="modal-card__actions">
          <Button type="button" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" variant="primary">
            {isEditMode ? 'Зберегти' : 'Додати ідею'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}