import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import Icon from './Icon';
import Modal from './Modal';
import { fullName } from '../utils/helpers';

// Кнопка «SOS / Проблема» — доступна с любого экрана в один тап
// (ТЗ 3.4, мобильные сценарии гидов в поле).
export default function SOSButton() {
  const { currentUser, askConfirm } = useStore();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const notifyStaff = async () => {
    const ok = await askConfirm({
      title: 'Отправить сигнал в штаб?',
      message:
        'Координаторы получат уведомление с вашим именем и отметкой «Проблема на маршруте».\nПродолжить?',
      confirmText: 'Отправить сигнал',
      cancelText: 'Отмена',
      danger: true,
    });
    if (ok) {
      setSent(true);
      setTimeout(() => setOpen(false), 1600);
      setTimeout(() => setSent(false), 2400);
    }
  };

  return (
    <>
      <button
        type="button"
        className="sos-btn"
        onClick={() => setOpen(true)}
        aria-label="SOS или проблема на маршруте"
        title="SOS / Проблема"
      >
        <Icon name="life-buoy" size={20} strokeWidth={1.8} />
        <span className="sos-btn__label">SOS</span>
      </button>

      {open && (
        <Modal
          title="SOS / Проблема"
          onClose={() => setOpen(false)}
          size="sm"
          footer={
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
              Закрыть
            </button>
          }
        >
          {sent ? (
            <div className="sos-sent">
              <span className="sos-sent__icon">
                <Icon name="check" size={26} />
              </span>
              <p className="sos-sent__title">Сигнал отправлен</p>
              <p className="sos-sent__hint">Штаб координаторов уведомлён, ожидайте звонка.</p>
            </div>
          ) : (
            <div className="sos-actions">
              <p className="sos-actions__hint">
                {currentUser ? `${fullName(currentUser)}, ` : ''}вы в поле — выберите действие:
              </p>

              <a className="sos-action sos-action--call" href="tel:112">
                <span className="sos-action__icon">
                  <Icon name="phone" size={20} />
                </span>
                <span className="sos-action__body">
                  <strong>Экстренные службы 112</strong>
                  <small>Мгновенный вызов с телефона</small>
                </span>
              </a>

              <button type="button" className="sos-action sos-action--staff" onClick={notifyStaff}>
                <span className="sos-action__icon">
                  <Icon name="megaphone" size={20} />
                </span>
                <span className="sos-action__body">
                  <strong>Проблема в штаб</strong>
                  <small>Уведомить координаторов о сложностях</small>
                </span>
              </button>

              <button
                type="button"
                className="sos-action sos-action--ok"
                onClick={() => setOpen(false)}
              >
                <span className="sos-action__icon">
                  <Icon name="check" size={20} />
                </span>
                <span className="sos-action__body">
                  <strong>Всё в порядке</strong>
                  <small>Группа прибыла на точку, проблем нет</small>
                </span>
              </button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
