import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, MapPin, Phone, Mail, Facebook, Twitter, Instagram, Youtube, Heart, ShieldCheck } from 'lucide-react';
import { ORG_INFO } from '../utils/constants';
import { Button } from '../components/ui';

const NAV_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/work', label: 'Our Work' },
  { to: '/projects', label: 'Projects' },
  { to: '/impact', label: 'Our Impact' },
  { to: '/news', label: 'News' },
  { to: '/members', label: 'Team' },
  { to: '/vacancies', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <nav
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md py-2.5 border-b border-slate-100'
            : 'bg-slate-900/75 backdrop-blur-md py-3.5'
        }`}
      >
        <div className="container-app flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0" onClick={() => setMenuOpen(false)}>
            <img
              src={ORG_INFO.logo}
              alt={ORG_INFO.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-sky-400/70 bg-white"
            />
            <div className="leading-tight">
              <span className={`block text-sm font-extrabold font-heading ${scrolled ? 'text-slate-900' : 'text-white'}`}>
                {ORG_INFO.nepaliName}
              </span>
              <span className={`block text-[11px] font-medium ${scrolled ? 'text-sky-600' : 'text-sky-300'}`}>
                Kalikamai Youth Society
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-sky-500 bg-sky-500/10'
                      : scrolled
                      ? 'text-slate-700 hover:text-sky-600 hover:bg-slate-100'
                      : 'text-slate-100 hover:text-amber-300 hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link to="/admin/login">
              <Button variant={scrolled ? 'ghost' : 'outline-light'} size="sm">
                <ShieldCheck className="w-4 h-4" /> Login
              </Button>
            </Link>
            <Link to="/donate">
              <Button variant="primary" size="sm">
                <Heart className="w-4 h-4" /> Support Us
              </Button>
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className={`lg:hidden p-2 rounded-xl transition ${scrolled ? 'text-slate-800 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 shadow-xl px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-sky-50 text-sky-600' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-100 flex gap-2">
              <Link to="/admin/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">Login</Button>
              </Link>
              <Link to="/donate" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="primary" size="sm" className="w-full">Support Us</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
        <div className="container-app grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div>
            <Link to="/" className="inline-flex items-center gap-3 mb-4">
              <img src={ORG_INFO.logo} alt={ORG_INFO.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-sky-400/50 bg-white" />
              <div>
                <p className="text-white font-bold font-heading leading-tight">{ORG_INFO.nepaliName}</p>
                <p className="text-xs text-sky-400 font-medium">{ORG_INFO.name}</p>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              Dedicated to inspiring change, transforming lives, and fostering resilient communities through active youth participation in Parsa, Nepal.
            </p>
            <div className="flex items-center gap-2.5">
              {[
                { href: ORG_INFO.socials.facebook, icon: Facebook, label: 'Facebook' },
                { href: ORG_INFO.socials.twitter, icon: Twitter, label: 'Twitter' },
                { href: ORG_INFO.socials.instagram, icon: Instagram, label: 'Instagram' },
                { href: ORG_INFO.socials.youtube, icon: Youtube, label: 'YouTube' },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-slate-800 hover:bg-sky-500 text-slate-300 hover:text-white flex items-center justify-center transition"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold font-heading text-base mb-4">Our Focus</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/work" className="hover:text-sky-400 transition">Youth & Education</Link></li>
              <li><Link to="/work" className="hover:text-sky-400 transition">Health & Child Protection</Link></li>
              <li><Link to="/work" className="hover:text-sky-400 transition">Women's Rights & Justice</Link></li>
              <li><Link to="/work" className="hover:text-sky-400 transition">Environment & Culture</Link></li>
              <li><Link to="/impact" className="hover:text-sky-400 transition">Community Impact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold font-heading text-base mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-sky-400 transition">About Us</Link></li>
              <li><Link to="/mission-vision" className="hover:text-sky-400 transition">Mission & Vision</Link></li>
              <li><Link to="/leadership" className="hover:text-sky-400 transition">Leadership</Link></li>
              <li><Link to="/volunteer" className="hover:text-sky-400 transition">Volunteer With Us</Link></li>
              <li><Link to="/vacancies" className="hover:text-sky-400 transition">Careers & Vacancies</Link></li>
              <li><Link to="/donate" className="hover:text-sky-400 transition">Support Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold font-heading text-base mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <span>{ORG_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <a href={`tel:${ORG_INFO.phone}`} className="hover:text-sky-400 transition">{ORG_INFO.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <a href={`mailto:${ORG_INFO.email}`} className="hover:text-sky-400 transition break-all">{ORG_INFO.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="container-app pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} {ORG_INFO.name}. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-sky-400 transition">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-sky-400 transition">Terms & Conditions</Link>
            <Link to="/developer" className="text-sky-400 hover:text-sky-300 font-medium transition">Developer Info</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
