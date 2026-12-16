import initialPosts from '../../data/mockPosts.json';
import './Header.scss';

export default function Header({ isSliderOpen, onToggleSlider }) {
  if (!isSliderOpen) return null;

  const memoryPhotos = initialPosts.filter((post) => post.imageUrl);
  const marqueeItems = [...memoryPhotos, ...memoryPhotos];

  return (
    <header className="header">
      <div className="featured-slider-wrapper">
        <div className="header__marquee">
          <span className="header__marquee-badge">FEATURED MEMORIES</span>
          <div className="header__marquee-track">
            {marqueeItems.map((post, idx) => (
              <div className="header__marquee-card" key={`${post.id}-${idx}`}>
                <img src={post.imageUrl} alt={post.title} />
                <div className="header__marquee-caption">
                  <span>{post.date}</span>
                  <strong>{post.title}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="featured-slider__close"
          onClick={onToggleSlider}
          aria-label="Згорнути стрічку спогадів"
          title="Згорнути стрічку"
        >
          ×
        </button>
      </div>
    </header>
  );
}