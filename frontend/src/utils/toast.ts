export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastEventDetail {
  message: string;
  type: ToastType;
}

export function showToast(message: string, type: ToastType = 'success') {
  window.dispatchEvent(
    new CustomEvent('toast', {
      detail: { message, type },
    })
  );
}
