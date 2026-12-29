import Link from 'next/link';

const base = 'inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none';

export function buttonClasses(variant = 'primary', className = '') {
  const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
    ghost: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  return `${base} ${variants[variant] || variants.primary} ${className}`;
}

export function Button({ children, className = '', onClick, type = 'button', disabled, variant = 'primary' }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={buttonClasses(variant, className)}>
      {children}
    </button>
  );
}

export function LinkButton({ href, children, className = '', variant = 'primary', ...props }) {
  return (
    <Link href={href} className={buttonClasses(variant, className)} {...props}>
      {children}
    </Link>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm ${className}`}
      {...props}
    />
  );
}

export function Card({ children, className = '' }) {
  return <div className={`rounded-lg border border-gray-200 bg-white p-6 shadow-sm ${className}`}>{children}</div>;
}
