import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { paintClass, type Paint, type Size } from './paint';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  paint?: Paint;
  size?: Size;
}

/** A painted panel you can press. */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { paint, size, className, type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={paintClass(paint, size, className)} {...rest} />;
});
export default Button;

export function PaintedLink({
  paint,
  size,
  className,
  ...rest
}: LinkProps & { paint?: Paint; size?: Size }) {
  return <Link className={paintClass(paint, size, className)} {...rest} />;
}
