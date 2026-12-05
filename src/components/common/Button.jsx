
import { Link } from 'react-router-dom';

const variants = {
    gold: `
    border border-[#b18a5a]
    bg-[#b18a5a] text-[#24251f]
    hover:bg-[#9e774b] hover:border-[#9e774b]
    hover:text-white
  `,
    light: `
    border border-[#f4efe6]
    bg-[#f4efe6] text-[#24251f]
    hover:bg-white hover:border-white
  `,
    outline: `
    border border-[#b18a5a]/70
    bg-transparent text-[#b18a5a]
    hover:bg-[#b18a5a] hover:text-[#24251f]
  `
};

export default function Button({
    children,
    to,
    onClick,
    type = 'button',
    variant = 'gold',
    className = '',
    disabled = false
}) {
    const styles = `
  inline-flex min-h-[46px]
  items-center justify-center
  rounded-sm
  px-6 py-3
  text-[11px] font-semibold
  uppercase tracking-[0.14em]
  transition-colors duration-200
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-[#b18a5a]
  focus-visible:ring-offset-2
  disabled:cursor-not-allowed disabled:opacity-50
  ${variants[variant] || variants.gold}
  ${className}
`;

    if (to) {
        return (
            <Link to={to} className={styles}>
                {children}
            </Link>
        );
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={styles}
        >
            {children}
        </button>
    );
}
