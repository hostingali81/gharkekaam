type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastOptions {
  title?: string;
  message: string;
  type: ToastType;
  duration?: number;
}

class ToastManager {
  private listeners: ((toast: ToastOptions & { id: string }) => void)[] = [];
  private toastId = 0;

  subscribe(listener: (toast: ToastOptions & { id: string }) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  show(options: ToastOptions) {
    const id = `toast-${++this.toastId}`;
    const toast = { ...options, id };
    this.listeners.forEach(listener => listener(toast));
    
    // Auto dismiss after duration
    setTimeout(() => {
      this.dismiss(id);
    }, options.duration || 5000);
  }

  success(message: string, title?: string) {
    this.show({ type: 'success', message, title });
  }

  error(message: string, title?: string) {
    this.show({ type: 'error', message, title });
  }

  warning(message: string, title?: string) {
    this.show({ type: 'warning', message, title });
  }

  info(message: string, title?: string) {
    this.show({ type: 'info', message, title });
  }

  dismiss(id: string) {
    // Implementation handled by ToastContainer
  }
}

export const toast = new ToastManager();
