import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';

const notyf = new Notyf({
  duration: 3000,
  position: { x: 'right', y: 'top' },
  ripple: false,
});

export function success(message) {
  notyf.success(message);
}

export function error(message) {
  notyf.error(message);
}
