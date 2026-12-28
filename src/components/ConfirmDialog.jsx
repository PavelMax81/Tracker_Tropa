import Modal from './Modal';
import { useStore } from '../store/StoreContext';

// Глобальный диалог подтверждения (askConfirm из хранилища)
export default function ConfirmDialog() {
  const { confirmRequest, resolveConfirm } = useStore();

  if (!confirmRequest) return null;

  const {
    title = 'Подтверждение',
    message = 'Вы уверены?',
    confirmText = 'Удалить',
    cancelText = 'Отмена',
    danger = true,
  } = confirmRequest;

  return (
    <Modal
      title={title}
      onClose={() => resolveConfirm(false)}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={() => resolveConfirm(false)}>
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`}
            onClick={() => resolveConfirm(true)}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <p className="confirm-message">{message}</p>
    </Modal>
  );
}
