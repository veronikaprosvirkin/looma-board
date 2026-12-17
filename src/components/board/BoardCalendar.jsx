import { useMemo, useState } from 'react';
import './BoardCalendar.scss';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

function toDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export default function BoardCalendar({ posts = [], onSelectPost, onCreatePost }) {
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const postsByDate = useMemo(() => {
    const map = {};
    posts.forEach((post) => {
      if (!post.date) return;
      if (!map[post.date]) map[post.date] = [];
      map[post.date].push(post);
    });
    return map;
  }, [posts]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;

  const monthLabel = currentDate
    .toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })
    .replace(/\s*р\.?$/i, '');

  const todayKey = useMemo(() => {
    const now = new Date();
    return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  return (
    <div className="board-calendar">
      <div className="board-calendar__header">
        <h3 className="board-calendar__title">{monthLabel}</h3>
        <div className="board-calendar__nav">
          <button type="button" onClick={handlePrevMonth} aria-label="Попередній місяць">
            ←
          </button>
          <button type="button" onClick={handleToday}>
            Сьогодні
          </button>
          <button type="button" onClick={handleNextMonth} aria-label="Наступний місяць">
            →
          </button>
        </div>
      </div>

      <div className="board-calendar__weekdays">
        {WEEKDAYS.map((day) => (
          <div key={day} className="board-calendar__weekday">
            {day}
          </div>
        ))}
      </div>

      <div className="board-calendar__grid">
        {Array.from({ length: startOffset }).map((_, idx) => (
          <div key={`empty-${idx}`} className="board-calendar__cell is-empty" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const dateKey = toDateKey(year, month, day);
          const dayPosts = postsByDate[dateKey] || [];
          const primaryPost = dayPosts[0];
          const isToday = dateKey === todayKey;

          return (
            <button
              key={dateKey}
              type="button"
              className={`board-calendar__cell ${primaryPost ? 'has-post' : 'is-day-empty'} ${
                isToday ? 'is-today' : ''
              }`}
              onClick={() => {
                if (primaryPost) {
                  onSelectPost?.(primaryPost);
                } else {
                  onCreatePost?.(dateKey);
                }
              }}
              title={primaryPost ? primaryPost.title : `Додати запис на ${dateKey}`}
            >
              {primaryPost?.imageUrl && (
                <img
                  src={primaryPost.imageUrl}
                  alt={primaryPost.title}
                  className="board-calendar__thumb"
                />
              )}

              <span className="board-calendar__day">{day}</span>

              {primaryPost && (
                <div className="board-calendar__indicators">
                  <span
                    className={`board-calendar__dot ${
                      primaryPost.status === 'memory' ? 'is-memory' : 'is-plan'
                    }`}
                  />
                  {dayPosts.length > 1 && (
                    <span className="board-calendar__more">+{dayPosts.length - 1}</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}