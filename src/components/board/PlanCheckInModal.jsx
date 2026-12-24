import { Sparkles, CalendarClock, Trash2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function PlanCheckInModal({
  plan,
  onMarkAsMemory,
  onReschedule,
  onDelete,
  onDismiss,
}) {
  return (
    <Modal
      isOpen={Boolean(plan)}
      title="Час підбити підсумок"
      onClose={onDismiss}
    >
      {plan && (
        <div className="idea-actions">
          {plan.imageUrl && (
            <img
              src={plan.imageUrl}
              alt={plan.title}
              className="idea-actions__img"
            />
          )}

          <p className="idea-actions__desc">
            Настав день плану <strong>«{plan.title}»</strong> ({plan.date}). Чи вдалося його реалізувати?
          </p>

          <div className="idea-actions__buttons">
            <Button
              type="button"
              variant="primary"
              onClick={() => onMarkAsMemory(plan)}
            >
              <Sparkles size={15} /> Так, це спогад
            </Button>

            <Button
              type="button"
              onClick={() => onReschedule(plan)}
            >
              <CalendarClock size={15} /> Перенести
            </Button>

            <Button
              type="button"
              variant="danger"
              onClick={() => onDelete(plan)}
            >
              <Trash2 size={15} /> Видалити
            </Button>

            <Button type="button" onClick={onDismiss}>
              Нагадати пізніше
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}