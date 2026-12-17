import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import './PostFormModal.scss';

const EMPTY_FORM = {
  title: '',
  date: '',
  status: 'memory',
  location: '',
  tags: '',
  imageUrl: '',
  description: '',
};

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function PostFormModal({
  isOpen,
  initialPost = null,
  onClose,
  onSubmit,
  defaultDate = '',
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialPost);

  useEffect(() => {
    if (!isOpen) return;

    if (initialPost) {
      setForm({
        title: initialPost.title || '',
        date: initialPost.date || getTodayKey(),
        status: initialPost.status || 'memory',
        location: initialPost.location || '',
        tags: Array.isArray(initialPost.tags) ? initialPost.tags.join(', ') : '',
        imageUrl: initialPost.imageUrl || '',
        description: initialPost.description || '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        date: defaultDate || getTodayKey(),
      });
    }
    setError('');
  }, [isOpen, initialPost, defaultDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  // Винесено назовні з handleSubmit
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
      setError('Вкажіть назву запису.');
      return;
    }

    if (!form.date) {
      setError('Оберіть дату.');
      return;
    }

    const parsedTags = form.tags
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    const payload = {
      ...(initialPost ? { id: initialPost.id } : {}),
      title: form.title.trim(),
      date: form.date,
      status: form.status,
      location: form.location.trim(),
      tags: parsedTags,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    };

    onSubmit?.(payload);
    onClose?.();
  };

  const isLocalImage = form.imageUrl.startsWith('data:');

  return (
    <Modal
      isOpen={isOpen}
      title={isEditMode ? 'Редагувати запис' : 'Новий запис'}
      onClose={onClose}
    >
      <form className="post-form" onSubmit={handleSubmit}>
        <div className="post-form__field">
          <label htmlFor="post-title">Назва *</label>
          <input
            id="post-title"
            name="title"
            type="text"
            placeholder="Наприклад: Поїздка в Карпати"
            value={form.title}
            onChange={handleChange}
            autoFocus
          />
        </div>

        <div className="post-form__row">
          <div className="post-form__field">
            <label htmlFor="post-date">Дата *</label>
            <input
              id="post-date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          <div className="post-form__field">
            <label htmlFor="post-status">Тип запису</label>
            <select
              id="post-status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="memory">Спогад (минуле)</option>
              <option value="plan">План (майбутнє)</option>
            </select>
          </div>
        </div>

        <div className="post-form__row">
          <div className="post-form__field">
            <label htmlFor="post-location">Локація</label>
            <input
              id="post-location"
              name="location"
              type="text"
              placeholder="Київ, Україна"
              value={form.location}
              onChange={handleChange}
            />
          </div>

          <div className="post-form__field">
            <label htmlFor="post-tags">Теги (через кому)</label>
            <input
              id="post-tags"
              name="tags"
              type="text"
              placeholder="подорож, гори, друзі"
              value={form.tags}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="post-form__field">
          <label htmlFor="post-image">Посилання на фото (URL)</label>
          <input
            id="post-image"
            name="imageUrl"
            type="url"
            placeholder="https://..."
            value={isLocalImage ? '' : form.imageUrl}
            onChange={handleChange}
          />
        </div>

        <div className="post-form__field">
          <label htmlFor="post-file">Або фото з комп’ютера</label>
          <input
            id="post-file"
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

        {form.imageUrl.trim() && (
          <button
            type="button"
            className="post-form__clear-img"
            onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
          >
            Прибрати фото
          </button>
        )}

        <div className="post-form__field">
          <label htmlFor="post-description">Опис</label>
          <textarea
            id="post-description"
            name="description"
            rows={4}
            placeholder="Короткі нотатки, деталі або емоції..."
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {error && <p className="post-form__error">{error}</p>}

        <div className="modal-card__actions">
          <button type="button" onClick={onClose}>
            Скасувати
          </button>
          <button type="submit" className="is-primary">
            {isEditMode ? 'Зберегти зміни' : 'Створити запис'}
          </button>
        </div>
      </form>
    </Modal>
  );
}