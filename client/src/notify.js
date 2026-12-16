import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';
import './assets/notice.css';

const notyf = new Notyf({
  duration: 3000,
  position: { x: 'right', y: 'bottom' },
  ripple: false,
  dismissible: false,
  types: [
    { type: 'success', className: 'nx-notice nx-notice--success', icon: false, background: 'transparent' },
    { type: 'error', className: 'nx-notice nx-notice--error', icon: false, background: 'transparent' },
  ],
});

export function success(message) {
  notyf.success(message);
}

export function error(message) {
  notyf.error(message);
}
