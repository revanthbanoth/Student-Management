import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  BsTelephone, BsEnvelope, BsList, BsX, BsPause, BsPlay,
  BsArrowRight, BsSun, BsMoon, BsGeoAlt, BsClock,
  BsMortarboard, BsPersonWorkspace, BsBuilding, BsImage
} from 'react-icons/bs';
import { schoolContent } from '../content/schoolContent';
import { useTheme } from '../context/ThemeContext';
import HandUnderline from '../components/editorial/HandUnderline';
import CountUp from '../components/editorial/CountUp';
import { API_URL } from '../config';

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#academics', label: 'Academics' },
  { href: '#campus-life', label: 'Campus Life' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#contact', label: 'Contact' }
];

const GALLERY_FILTERS = ['all', 'sports', 'science', 'arts', 'events'];

const fadeRise = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: 'easeOut' }
};

const PhotoSlot = ({ src, alt, label, className = '' }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
      />
    );
  }
  return (
    <div className={`w-full h-full bg-[#ECE7DD] dark:bg-[#232F40] flex flex-col items-center justify-center text-center p-4 ${className}`}>
      <BsImage className="text-2xl text-[#6B7785] mb-2" aria-hidden="true" />
      <span className="text-xs font-medium text-[#52606D] dark:text-[#CBD5E1]">{label || alt}</span>
    </div>
  );
};

const Home = () => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [activeAcademic, setActiveAcademic] = useState(schoolContent.academics[0].id);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [publicInfo, setPublicInfo] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    // Fetch public non-sensitive school branding & live aggregate counts (also wakes free-tier backend)
    if (API_URL) {
      fetch(`${API_URL}/settings/public`, { method: 'GET', mode: 'cors' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setPublicInfo(data);
        })
        .catch(() => {});
    }
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const displayName = publicInfo?.schoolName || schoolContent.name;
  const displayYear = publicInfo?.academicYear || schoolContent.academicYear;
  const liveNumbers = publicInfo?.counts
    ? [
        { value: publicInfo.counts.students || 0, suffix: '', label: 'Active Students' },
        { value: publicInfo.counts.teachers || 0, suffix: '', label: 'Teachers & Staff' },
        { value: publicInfo.counts.classes || 0, suffix: '', label: 'Classes & Sections' }
      ].filter((item) => item.value > 0)
    : [];

  const currentAcademic = schoolContent.academics.find((a) => a.id === activeAcademic) || schoolContent.academics[0];
  const filteredGallery =
    galleryFilter === 'all'
      ? schoolContent.gallery
      : schoolContent.gallery.filter((item) => item.category === galleryFilter);

  const hasAchievementsOrVoices =
    schoolContent.achievements.length > 0 || schoolContent.parentVoices.length > 0;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] overflow-x-hidden">
      {/* 1. Top strip */}
      <div className="bg-[#1E3A5F] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {schoolContent.phone && (
              <a href={`tel:${schoolContent.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 hover:underline">
                <BsTelephone aria-hidden="true" /> {schoolContent.phone}
              </a>
            )}
            {schoolContent.email && (
              <a href={`mailto:${schoolContent.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                <BsEnvelope aria-hidden="true" /> {schoolContent.email}
              </a>
            )}
          </div>
          {schoolContent.admissionsNotice && (
            <a href="#admissions" className="font-medium text-[#F6D58E] hover:underline">
              {schoolContent.admissionsNotice}
            </a>
          )}
        </div>
      </div>

      {/* 2. Sticky header (shrinks on scroll) */}
      <header
        className={`sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)] transition-all duration-200 ${
          scrolled ? 'py-2.5 shadow-sm' : 'py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <BsBuilding aria-hidden="true" className="text-lg" />
            </div>
            <div className="truncate">
              <span className="block font-bold text-sm md:text-base leading-tight truncate">{displayName}</span>
              <span className="block text-xs text-[var(--color-muted)]">{displayYear}</span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-[var(--color-muted)] hover:text-[#1E3A5F] dark:hover:text-white transition-colors">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="w-11 h-11 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)] transition-colors"
            >
              {theme === 'dark' ? <BsSun aria-hidden="true" /> : <BsMoon aria-hidden="true" />}
            </button>
            <Link
              to="/login/student"
              className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162C49] transition-transform active:scale-[0.98]"
            >
              Portal Login <BsArrowRight aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-11 h-11 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center"
            >
              <BsList size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen slide-in menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="fixed inset-0 z-50 bg-[var(--color-surface)] flex flex-col p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
          >
            <div className="flex items-center justify-between pb-6 border-b border-[var(--color-border)]">
              <span className="font-bold text-lg">{schoolContent.shortName}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-11 h-11 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center"
              >
                <BsX size={24} aria-hidden="true" />
              </button>
            </div>
            <nav className="flex flex-col py-6 divide-y divide-[var(--color-border)] text-lg font-medium">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-4 text-[var(--color-text)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-auto space-y-3">
              <Link to="/login/student" onClick={() => setMenuOpen(false)} className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-[6px] bg-[#1E3A5F] text-white font-semibold">
                Portal Login <BsArrowRight aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Hero */}
      <section id="top" className="max-w-7xl mx-auto px-4 md:px-8 pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-block text-xs font-semibold uppercase tracking-widest text-[#A4432F] border-b border-[#A4432F]/40 pb-1"
            >
              {schoolContent.hero.eyebrow}
            </motion.p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[var(--color-text)]">
              <motion.span className="block" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
                {schoolContent.hero.headlineLine1}
              </motion.span>
              <motion.span className="block mt-1" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
                {schoolContent.hero.headlineLine2}{' '}
                <span className="relative inline-block">
                  <span>{schoolContent.hero.headlineHighlight}</span>
                  <HandUnderline className="absolute left-0 -bottom-1.5" />
                </span>
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="text-base md:text-lg text-[var(--color-muted)] max-w-xl leading-relaxed"
            >
              {schoolContent.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.32 }}
              className="flex flex-wrap gap-3 pt-2"
            >
              <a
                href="#admissions"
                className="min-h-[48px] px-6 inline-flex items-center justify-center rounded-[6px] bg-[#1E3A5F] text-white font-semibold text-sm hover:bg-[#162C49] transition-transform active:scale-[0.98]"
              >
                {schoolContent.hero.primaryCta}
              </a>
              <Link
                to="/login/student"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] font-semibold text-sm hover:bg-[var(--color-paper)] transition-transform active:scale-[0.98]"
              >
                {schoolContent.hero.secondaryCta} <BsArrowRight aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          {/* Photo collage */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="lg:col-span-6 grid grid-cols-12 gap-3"
          >
            <div className="group col-span-12 sm:col-span-7 h-64 sm:h-80 rounded-[8px] overflow-hidden border border-[var(--color-border)]">
              <PhotoSlot {...schoolContent.hero.photos[0]} />
            </div>
            <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3">
              <div className="group h-32 sm:h-[154px] rounded-[8px] overflow-hidden border border-[var(--color-border)]">
                <PhotoSlot {...schoolContent.hero.photos[1]} />
              </div>
              <div className="group h-32 sm:h-[154px] rounded-[8px] overflow-hidden border border-[var(--color-border)]">
                <PhotoSlot {...schoolContent.hero.photos[2]} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. Scrolling notice ticker with pause button */}
      <section aria-label="School notices" className="border-y border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-[#A4432F]">Notices</span>
          <div className="flex-1 overflow-hidden">
            <div className={`animate-school-ticker gap-12 text-sm text-[var(--color-text)] ${tickerPaused ? 'paused' : ''}`}>
              {[...schoolContent.notices, ...schoolContent.notices].map((notice, idx) => (
                <span key={idx} className="whitespace-nowrap flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C98A1B]" aria-hidden="true" />
                  {notice}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTickerPaused((p) => !p)}
            aria-label={tickerPaused ? 'Resume notices' : 'Pause notices'}
            className="shrink-0 min-h-[40px] px-3 rounded-[6px] border border-[var(--color-border)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--color-paper)]"
          >
            {tickerPaused ? <BsPlay aria-hidden="true" /> : <BsPause aria-hidden="true" />}
            <span className="hidden sm:inline">{tickerPaused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </section>

      {/* 5. Quick links for Students and Teachers (Admin login is kept private) */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {[
            { to: '/login/student', title: 'Students', desc: 'Attendance, timetable, homework, results, hall tickets, and fee receipts.', icon: BsMortarboard, accent: '#1E3A5F' },
            { to: '/login/teacher', title: 'Teachers', desc: 'Daily classes, period attendance, marks entry, homework, and notices.', icon: BsPersonWorkspace, accent: '#C98A1B' }
          ].map(({ to, title, desc, icon: Icon, accent }) => (
            <Link
              key={to}
              to={to}
              className="group bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 flex flex-col justify-between gap-4 hover:border-[#1E3A5F] transition-colors"
            >
              <div className="space-y-2">
                <Icon size={24} style={{ color: accent }} aria-hidden="true" />
                <h2 className="text-xl font-bold">{title}</h2>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">{desc}</p>
              </div>
              <span className="text-sm font-semibold text-[#1E3A5F] dark:text-[#93C5FD] inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                Sign in <BsArrowRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. About & Principal's Message */}
      <section id="about" className="paper-bg border-y border-[var(--color-border)] py-14 md:py-20">
        <motion.div {...fadeRise} className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{schoolContent.about.heading}</h2>
            {schoolContent.about.paragraphs.map((p, i) => (
              <p key={i} className="text-base text-[var(--color-muted)] leading-relaxed">{p}</p>
            ))}
          </div>

          <div className="lg:col-span-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 md:p-8 flex flex-col sm:flex-row gap-6">
            <div className="w-28 h-32 shrink-0 rounded-[6px] overflow-hidden border border-[var(--color-border)]">
              <PhotoSlot src={schoolContent.about.principalMessage.photo} alt="Principal portrait" label="Principal Photo" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C98A1B]">{schoolContent.about.principalMessage.heading}</p>
              <blockquote className="text-sm md:text-base text-[var(--color-text)] leading-relaxed">
                “{schoolContent.about.principalMessage.quote}”
              </blockquote>
              <div className="text-xs text-[var(--color-muted)]">
                <p className="font-semibold text-[var(--color-text)]">{schoolContent.about.principalMessage.author}</p>
                <p>{schoolContent.about.principalMessage.role}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 7. Numbers (shown only when real live counts exist) */}
      {liveNumbers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 border-b border-[var(--color-border)] pb-12">
            {liveNumbers.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-4xl md:text-5xl font-bold text-[#1E3A5F] dark:text-[#93C5FD]">
                  <CountUp value={item.value} suffix={item.suffix} />
                </p>
                <p className="text-sm text-[var(--color-muted)]">{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Academics Tabs */}
      <section id="academics" className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-14">
        <motion.div {...fadeRise} className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Academics</h2>
            <div className="flex overflow-x-auto gap-2 pb-1" role="tablist" aria-label="School levels">
              {schoolContent.academics.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  role="tab"
                  aria-selected={activeAcademic === level.id}
                  onClick={() => setActiveAcademic(level.id)}
                  className={`whitespace-nowrap min-h-[44px] px-4 rounded-[6px] text-sm font-semibold transition-colors ${
                    activeAcademic === level.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-paper)]'
                  }`}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentAcademic.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#C98A1B]">{currentAcademic.grades}</p>
                <h3 className="text-2xl font-bold">{currentAcademic.label}</h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">{currentAcademic.summary}</p>
              </div>
              <ul className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {currentAcademic.highlights.map((h) => (
                  <li key={h} className="border-l-2 border-[#1E3A5F] pl-3 py-1.5 text-[var(--color-text)] font-medium">{h}</li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 9. A day at our school timeline */}
      <section className="paper-bg border-y border-[var(--color-border)] py-14 md:py-20 mt-8">
        <motion.div {...fadeRise} className="max-w-5xl mx-auto px-4 md:px-8 space-y-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">A day at our school</h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">From morning assembly to home time.</p>
          </div>
          <ol className="relative border-l-2 border-[#1E3A5F]/30 ml-3 space-y-6">
            {schoolContent.dayTimeline.map((slot) => (
              <li key={slot.time} className="pl-6 relative">
                <span className="w-3 h-3 rounded-full bg-[#C98A1B] border-2 border-[var(--color-paper)] absolute -left-[7px] top-1.5" aria-hidden="true" />
                <p className="text-xs font-bold text-[#1E3A5F] dark:text-[#93C5FD] tabular-nums">{slot.time}</p>
                <h3 className="text-lg font-bold leading-snug">{slot.title}</h3>
                <p className="text-sm text-[var(--color-muted)]">{slot.detail}</p>
              </li>
            ))}
          </ol>
        </motion.div>
      </section>

      {/* 10. Campus life gallery with filters & lightbox */}
      <section id="campus-life" className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-20 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Campus life</h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">Filter by activity or tap any photo to view larger.</p>
          </div>
          <div className="flex overflow-x-auto gap-2 pb-1">
            {GALLERY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryFilter(cat)}
                className={`capitalize whitespace-nowrap min-h-[40px] px-4 rounded-[6px] text-sm font-medium transition-colors ${
                  galleryFilter === cat
                    ? 'bg-[#1E3A5F] text-white'
                    : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-paper)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Swipeable on mobile, clean grid on md+ */}
        <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2">
          {filteredGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group snap-start shrink-0 w-[82%] sm:w-[46%] md:w-auto text-left bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-hidden"
            >
              <div className="h-52 overflow-hidden">
                <PhotoSlot src={item.src} alt={item.alt} label={item.title} />
              </div>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{item.title}</span>
                <span className="text-xs capitalize text-[var(--color-muted)]">{item.category}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[var(--color-surface)] rounded-[8px] max-w-2xl w-full overflow-hidden border border-[var(--color-border)]"
            >
              <div className="h-72 sm:h-96">
                <PhotoSlot src={lightboxItem.src} alt={lightboxItem.alt} label={`${lightboxItem.title} — replace with real photo`} />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold">{lightboxItem.title}</p>
                  <p className="text-xs capitalize text-[var(--color-muted)]">{lightboxItem.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  className="min-h-[40px] px-4 rounded-[6px] border border-[var(--color-border)] text-sm font-semibold"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 11. Upcoming events & calendar */}
      <section className="paper-bg border-y border-[var(--color-border)] py-14 md:py-20">
        <motion.div {...fadeRise} className="max-w-7xl mx-auto px-4 md:px-8 space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Upcoming events</h2>
          <div className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px]">
            {schoolContent.events.map((ev, i) => (
              <div key={i} className="p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <span className="shrink-0 w-24 text-xs font-bold uppercase tracking-wider text-[#A4432F] tabular-nums">{ev.dateLabel}</span>
                <div>
                  <h3 className="font-bold text-base">{ev.title}</h3>
                  <p className="text-sm text-[var(--color-muted)]">{ev.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 12. Achievements & Parent Voices (HIDDEN until real items are added to schoolContent.js) */}
      {hasAchievementsOrVoices && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-8">
          {schoolContent.achievements.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-3xl font-bold">Achievements</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {schoolContent.achievements.map((a, i) => (
                  <div key={i} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
                    <p className="font-bold">{a.title}</p>
                    <p className="text-sm text-[var(--color-muted)] mt-1">{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {schoolContent.parentVoices.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-3xl font-bold">Parent voices</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schoolContent.parentVoices.map((v, i) => (
                  <blockquote key={i} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
                    <p className="text-sm leading-relaxed">“{v.quote}”</p>
                    <footer className="text-xs text-[var(--color-muted)] mt-3">— {v.name}</footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 13. Admissions steps (4 stages + email/phone enquiry) */}
      <section id="admissions" className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-20 space-y-8">
        <motion.div {...fadeRise} className="space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Admissions</h2>
            <p className="text-sm md:text-base text-[var(--color-muted)] mt-2">
              A simple four-step process to join {schoolContent.name}.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {schoolContent.admissionsSteps.map((s) => (
              <div key={s.step} className="border-t-2 border-[#1E3A5F] pt-4 space-y-1.5">
                <span className="text-xs font-bold text-[#C98A1B] tabular-nums">Step {s.step}</span>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">{s.detail}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {schoolContent.email && (
              <a
                href={`mailto:${schoolContent.email}?subject=Admissions%20Enquiry`}
                className="min-h-[48px] px-6 rounded-[6px] bg-[#1E3A5F] text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#162C49]"
              >
                <BsEnvelope aria-hidden="true" /> Email Admissions
              </a>
            )}
            {schoolContent.phone && (
              <a
                href={`tel:${schoolContent.phone.replace(/\s+/g, '')}`}
                className="min-h-[48px] px-6 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[var(--color-paper)]"
              >
                <BsTelephone aria-hidden="true" /> Call School Office
              </a>
            )}
          </div>
        </motion.div>
      </section>

      {/* 14. Footer */}
      <footer id="contact" className="bg-[#1E3A5F] text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-2">
            <p className="font-bold text-lg">{schoolContent.name}</p>
            <p className="text-white/80">{schoolContent.tagline}</p>
          </div>
          <div className="space-y-2 text-white/85">
            {schoolContent.address && (
              <p className="flex items-start gap-2"><BsGeoAlt className="mt-1 shrink-0" aria-hidden="true" /> {schoolContent.address}</p>
            )}
            {schoolContent.mapUrl && (
              <a href={schoolContent.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-[#F6D58E] hover:underline">
                View on map →
              </a>
            )}
            {schoolContent.officeHours && (
              <p className="flex items-start gap-2"><BsClock className="mt-1 shrink-0" aria-hidden="true" /> {schoolContent.officeHours}</p>
            )}
          </div>
          <div className="space-y-2 text-white/85">
            {schoolContent.phone && <p><a href={`tel:${schoolContent.phone.replace(/\s+/g, '')}`} className="hover:underline">{schoolContent.phone}</a></p>}
            {schoolContent.email && <p><a href={`mailto:${schoolContent.email}`} className="hover:underline">{schoolContent.email}</a></p>}
            <p className="pt-2"><Link to="/login/student" className="text-[#F6D58E] font-semibold hover:underline">Portal Login →</Link></p>
          </div>
        </div>
        <div className="border-t border-white/15 py-4 px-4 md:px-8 text-center text-xs text-white/70">
          © {new Date().getFullYear()} {schoolContent.name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
