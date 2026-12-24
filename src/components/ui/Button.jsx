export default function Button({
  variant = 'default',
  className = '',
  children,
  ...props
}) {
  const variantClass =
    variant === 'primary'
      ? 'is-primary'
      : variant === 'danger'
        ? 'is-danger'
        : '';

  return (
    <button
      className={[variantClass, className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}