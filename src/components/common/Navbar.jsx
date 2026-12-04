import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import brandMark from '../../assets/rajbari-mark.svg';
const links = [
    ['Home', '/'],
    ['Our story', '/about'],
    ['Rooms', '/rooms'],
    ['Dining', '/restaurant'],
    ['Experiences', '/facilities'],
    ['Gallery', '/gallery'],
    ['Contact', '/contact']
];
export default function Navbar() {
    const [open, setOpen] = useState(false); const {
        user, demoAdmin, logout } = useAuth();
    const navigate = useNavigate(); const close = () =>
        setOpen(false);
    return <header className="absolute z-30 w-full border-b border-white/20 text-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10"><Link to="/" onClick={close} className="flex items-center gap-3 font-display text-[21px] leading-none tracking-[.08em]"><img src={brandMark} alt="" className="h-10 w-10" /><span>THE <span className="text-[#e2c49b]">RAJBARI</span><span className="mt-2 block font-sans text-[8px] tracking-[.35em] text-white/75">KOLKATA · HOTEL & SUITES</span></span></Link><nav className="hidden items-center gap-7 lg:flex">{links.map(([n, p]) => <NavLink key={p} to={p} className={({ isActive }) => `text-[10px] font-bold uppercase tracking-[.13em] transition hover:text-[#e2c49b] ${isActive ? 'text-[#e2c49b]' : ''}`}>{n}</NavLink>)}</nav><div className="hidden items-center gap-4 md:flex">{user || demoAdmin ? <><Link to={demoAdmin ? '/admin' : '/dashboard'} className="text-[10px] uppercase tracking-widest hover:text-[#e2c49b]">My account</Link><button onClick={async () => { await logout(); navigate('/'); }} className="text-[10px] uppercase tracking-widest hover:text-[#e2c49b]">Sign out</button></> : <Link to="/login" aria-label="Login"><UserRound size={17} /></Link>}<Link to="/booking" className="border border-[#d9bb91] px-5 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#e2c49b] transition hover:bg-[#d9bb91] hover:text-[#292820]">Book a room</Link></div><button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button></div>{open && <div className="bg-[#292820] px-6 pb-7 md:hidden"><nav className="flex flex-col gap-5 pt-3">{links.map(([n, p]) => <Link onClick={close} key={p} to={p} className="text-xs uppercase tracking-widest">{n}</Link>)}<Link onClick={close} to="/booking" className="text-xs uppercase tracking-widest text-[#e2c49b]">Book a room</Link>{user || demoAdmin ? <><Link onClick={close} to={demoAdmin ? '/admin' : '/dashboard'} className="text-xs uppercase tracking-widest">My account</Link><button onClick={async () => { await logout(); close(); navigate('/'); }} className="text-left text-xs uppercase tracking-widest">Sign out</button></> : <Link onClick={close} to="/login" className="text-xs uppercase tracking-widest">Sign in</Link>}</nav></div>}</header>
}
