import type { ComponentProps } from 'react'
import { buttonClass, type ButtonStyleOptions } from './button-styles'
import { Spinner } from './Spinner'

interface ButtonProps extends ComponentProps<'button'>, ButtonStyleOptions {
  /** Hiện vòng xoay và khóa nút trong lúc chờ. */
  isLoading?: boolean
}

export function Button({
  variant,
  size,
  block,
  pill,
  className,
  isLoading = false,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={buttonClass({ variant, size, block, pill, className })}
      {...props}
    >
      {isLoading && <Spinner />}
      {children}
    </button>
  )
}
