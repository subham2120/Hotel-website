import { Link } from 'react-router-dom';
import { Instagram, Facebook, ArrowUpRight, MapPin, Phone, Mail } from 'lucide-react';
export default function Footer() {
    return <footer className="bg-[#292820] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4 lg:px-10">
            <div className="md:col-span-2">
                <p className="font-display text-3xl tracking-[.1em]">THE
                    <span className="text-[#d9bb91]">RAJBARI</span>
                </p>
                <p className="mt-2 text-[9px] tracking-[.34em] text-white/55">
                    KOLKATA · HOTEL & SUITES</p>
                <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">A little old Calcutta in the details. A lot of warmth in the welcome. Your comfortable address in the City of Joy.</p></div><div><p className="eyebrow text-[#d9bb91]">EXPLORE</p>
                <div className="mt-5 grid gap-3 text-sm text-white/70">
                <Link to="/about">Our story</Link>
                <Link to="/rooms">Rooms & suites</Link>
                <Link to="/restaurant">Dining</Link>
                <Link to="/facilities">Facilities</Link>
                <Link to="/contact">Contact</Link>
                </div>
            </div>
            <div>
                <p className="eyebrow text-[#d9bb91]">GET IN TOUCH</p>
                <div className="mt-5 grid gap-4 text-sm leading-6 text-white/70">
                    <p className="flex gap-3">
                        <MapPin size={16} className="mt-1 shrink-0 text-[#d9bb91]" />
                        Central Kolkata, West Bengal, India
                    </p>
                    <p className="flex gap-3">
                        <Phone size={16} className="shrink-0 text-[#d9bb91]" />
                        +91 33 4000 1200
                    </p>
                    <p className="flex gap-3">
                        <Mail size={16} className="shrink-0 text-[#d9bb91]" />
                        stay@therajbari.example
                    </p>
                </div>
                <div className="mt-5 flex gap-4 text-[#d9bb91]">
                    <Instagram size={18} />
                    <Facebook size={18} />
                    <ArrowUpRight size={18} />
                </div>
            </div>
        </div>
        <div className="border-t border-white/10 px-6 py-5 text-center text-[10px] tracking-widest text-white/40">
            © {new Date().getFullYear()} THE RAJBARI KOLKATA. ALL RIGHTS RESERVED. · CONCEPT DEMO
        </div>
    </footer>
}
