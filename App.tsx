import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Instagram,
  Menu,
  Minus,
  Sparkles,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Photo = {
  src: string;
  label: string;
  slideLabel: string;
  title: string;
  alt: string;
};

type EnquiryForm = {
  fullName: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: string;
  message: string;
};

type FormStatus = 'idle' | 'submitting' | 'success' | 'demo' | 'error';

const photos: Photo[] = [
  {
    src: '/images/1000470805(1).jpg',
    label: '01 / Traditional Elegance',
    slideLabel: 'Traditional Elegance',
    title: 'A celebration of tradition',
    alt: 'Couple in elegant navy traditional Nigerian attire',
  },
  {
    src: '/images/1000470808(1).jpg',
    label: '02 / The Beauty of Tradition',
    slideLabel: 'The Beauty of Tradition',
    title: 'The art of coming together',
    alt: 'Couple in blue traditional Nigerian attire',
  },
  {
    src: '/images/1000470807(1).jpg',
    label: '03 / Celebrating Love',
    slideLabel: 'Celebrating Love',
    title: 'A moment made meaningful',
    alt: 'Couple sharing a tender moment in a pink celebration outfit',
  },
  {
    src: '/images/1000470806(1).jpg',
    label: '04 / Timeless Traditions',
    slideLabel: 'Timeless Traditions',
    title: 'Details with a sense of place',
    alt: 'Couple in ivory and green traditional Nigerian attire',
  },
];

const services = [
  {
    number: '01',
    title: 'Wedding Planning',
    description:
      'Thoughtfully coordinated wedding celebrations that honour your vision, traditions and the moments that matter most.',
    image: photos[0],
  },
  {
    number: '02',
    title: 'Birthday Celebrations',
    description:
      'Beautifully considered birthday experiences, designed around the personality and vision of each celebration.',
    image: photos[2],
  },
  {
    number: '03',
    title: 'Special Celebrations',
    description:
      'Meaningful occasions brought together through careful planning, thoughtful styling and attention to detail.',
    image: photos[3],
  },
];

const processSteps = [
  {
    number: '01',
    title: 'Discover',
    description:
      'We begin by understanding your ideas, expectations and the experience you want to create.',
  },
  {
    number: '02',
    title: 'Plan',
    description:
      'Your celebration is thoughtfully organised around your requirements and preferences.',
  },
  {
    number: '03',
    title: 'Coordinate',
    description:
      'The details are brought together with careful planning and coordination.',
  },
  {
    number: '04',
    title: 'Celebrate',
    description:
      'Enjoy your special occasion while the planned experience comes together.',
  },
];

const detailThemes = [
  {
    title: 'Thoughtful Planning',
    description: "Every celebration starts with understanding the client's vision.",
  },
  {
    title: 'Cultural Appreciation',
    description: 'Celebrations should reflect the people, traditions and meaning behind them.',
  },
  {
    title: 'Careful Coordination',
    description: 'The details matter, and every element should contribute to the overall experience.',
  },
];

const initialForm: EnquiryForm = {
  fullName: '',
  email: '',
  phone: '',
  eventType: '',
  eventDate: '',
  eventLocation: '',
  guestCount: '',
  message: '',
};

function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(() => document.visibilityState === 'visible');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [form, setForm] = useState<EnquiryForm>(initialForm);
  const [formStatus, setFormStatus] = useState<FormStatus>('idle');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => setIsPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionPreferenceChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleMotionPreferenceChange();
    mediaQuery.addEventListener('change', handleMotionPreferenceChange);
    return () => mediaQuery.removeEventListener('change', handleMotionPreferenceChange);
  }, []);

  useEffect(() => {
    if (isHeroPaused || !isPageVisible || prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % photos.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [isHeroPaused, isPageVisible, prefersReducedMotion]);

  useEffect(() => {
    photos.slice(1).forEach((photo) => {
      const image = new Image();
      image.src = photo.src;
    });
  }, []);

  useEffect(() => {
    const isLocked = isMenuOpen || lightboxIndex !== null;
    document.body.style.overflow = isLocked ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen, lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowRight') {
        setLightboxIndex((current) => (current === null ? 0 : (current + 1) % photos.length));
      }
      if (event.key === 'ArrowLeft') {
        setLightboxIndex((current) =>
          current === null ? 0 : (current - 1 + photos.length) % photos.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const updateForm = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (formStatus !== 'idle') setFormStatus('idle');
    if (formError) setFormError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.eventType || !form.eventLocation.trim()) {
      setFormStatus('error');
      setFormError('Please complete your name, email, phone, event type and location.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setFormStatus('error');
      setFormError('Please enter a valid email address so we can respond to you.');
      return;
    }

    setFormStatus('submitting');

    if (!supabase) {
      setFormStatus('demo');
      return;
    }

    const { error } = await supabase.from('event_enquiries').insert({
      full_name: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      event_type: form.eventType,
      event_date: form.eventDate || null,
      event_location: form.eventLocation.trim(),
      guest_count: form.guestCount ? Number(form.guestCount) : null,
      message: form.message.trim(),
    });

    if (error) {
      setFormStatus('error');
      setFormError('We could not receive your enquiry right now. Please try again shortly.');
      return;
    }

    setForm(initialForm);
    setFormStatus('success');
  };

  const activePhoto = lightboxIndex === null ? null : photos[lightboxIndex];

  return (
    <div className="site-shell">
      <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <button className="brand-mark" onClick={() => scrollToSection('home')} aria-label="Go to home">
          <span className="brand-mark__symbol">LE</span>
          <span className="brand-mark__words">
            <strong>LUXURY EVENTS</strong>
            <small>BY FOLA</small>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Main navigation">
          {[
            ['Home', 'home'],
            ['About', 'about'],
            ['Services', 'services'],
            ['Portfolio', 'portfolio'],
            ['Our Process', 'process'],
            ['Contact', 'contact'],
          ].map(([label, id]) => (
            <button key={id} onClick={() => scrollToSection(id)}>{label}</button>
          ))}
        </nav>

        <button className="header-cta" onClick={() => scrollToSection('contact')}>
          Plan your event <ArrowUpRight size={15} strokeWidth={1.5} />
        </button>
        <button
          className="menu-toggle"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {isMenuOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </header>

      <div className={`mobile-menu ${isMenuOpen ? 'is-open' : ''}`}>
        <div className="mobile-menu__inner">
          {[
            ['01', 'Home', 'home'],
            ['02', 'About', 'about'],
            ['03', 'Services', 'services'],
            ['04', 'Portfolio', 'portfolio'],
            ['05', 'Our Process', 'process'],
            ['06', 'Contact', 'contact'],
          ].map(([number, label, id]) => (
            <button key={id} onClick={() => scrollToSection(id)}>
              <span>{number}</span>{label}<ArrowUpRight size={18} strokeWidth={1.5} />
            </button>
          ))}
          <div className="mobile-menu__footer">
            <span>Lagos · Ibadan · Ekiti</span>
            <span>2027 bookings open</span>
          </div>
        </div>
      </div>

      <main>
        <section
          id="home"
          className="hero-section"
          onMouseEnter={() => setIsHeroPaused(true)}
          onMouseLeave={() => setIsHeroPaused(false)}
        >
          <div className="hero-section__slides" aria-live="polite">
            {photos.map((photo, index) => (
              <img
                className={`hero-section__image hero-section__image--${index} ${activeSlide === index ? 'is-active' : ''}`}
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                aria-hidden={activeSlide !== index}
              />
            ))}
          </div>
          <div className="hero-section__veil" />
          <div className="hero-section__content hero-section__content--animated page-width" key={activeSlide}>
            <p className="eyebrow eyebrow--light">Luxury event planning</p>
            <h1>Beautiful moments.<br /><em>Perfectly planned.</em></h1>
            <p className="hero-section__intro">
              From meaningful traditions to extraordinary celebrations, we bring your vision to life through thoughtful planning and beautifully coordinated experiences.
            </p>
            <div className="hero-section__actions">
              <button className="button button--gold" onClick={() => scrollToSection('contact')}>
                Plan your event <ArrowUpRight size={16} strokeWidth={1.5} />
              </button>
              <button className="text-link text-link--light" onClick={() => scrollToSection('portfolio')}>
                Explore our portfolio <ArrowDown size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <div className="hero-section__controls page-width">
            <span className="hero-slide-label"><small>{String(activeSlide + 1).padStart(2, '0')}</small>{photos[activeSlide].slideLabel}</span>
            <div className="hero-controls__actions">
              <button className="hero-control" onClick={() => setActiveSlide((activeSlide - 1 + photos.length) % photos.length)} aria-label="Previous hero slide"><ArrowLeft size={17} strokeWidth={1.25} /></button>
              <div className="hero-indicators" aria-label="Choose hero slide">
                {photos.map((photo, index) => (
                  <button
                    className={`hero-indicator ${activeSlide === index ? 'is-active' : ''}`}
                    key={photo.src}
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Show slide ${index + 1}: ${photo.slideLabel}`}
                    aria-current={activeSlide === index ? 'true' : undefined}
                  />
                ))}
              </div>
              <button className="hero-control" onClick={() => setActiveSlide((activeSlide + 1) % photos.length)} aria-label="Next hero slide"><ArrowRight size={17} strokeWidth={1.25} /></button>
            </div>
          </div>
          <div className="hero-section__meta page-width">
            <span>Lagos · Ibadan · Ekiti</span>
            <span className="hero-scroll"><span /> Scroll to discover</span>
            <span>2027 bookings open</span>
          </div>
        </section>

        <section id="about" className="intro-section page-width section-pad">
          <div className="section-kicker"><span>01</span><Minus size={16} strokeWidth={1.25} />The Luxury Events by Fola experience</div>
          <div className="intro-grid">
            <div className="intro-image-wrap image-frame">
              <img src={photos[3].src} alt={photos[3].alt} loading="lazy" />
              <span className="image-caption">A celebration with a sense of place</span>
            </div>
            <div className="intro-copy">
              <p className="overline">Our approach</p>
              <h2>Every celebration<br /><em>has a story.</em></h2>
              <div className="gold-rule" />
              <p>Every special occasion deserves thoughtful attention. At Luxury Events by Fola, we believe the beauty of a celebration lives in the details — from the first conversation to the final moments of the experience.</p>
              <p>Whether you're celebrating love, family or another meaningful milestone, our approach begins with understanding your vision.</p>
              <button className="text-link" onClick={() => scrollToSection('services')}>Discover what we do <ArrowUpRight size={16} strokeWidth={1.5} /></button>
            </div>
          </div>
        </section>

        <section id="services" className="services-section section-pad section-dark">
          <div className="page-width">
            <div className="section-heading section-heading--light">
              <div className="section-kicker"><span>02</span><Minus size={16} strokeWidth={1.25} />What we do</div>
              <h2>Celebrations,<br /><em>thoughtfully curated.</em></h2>
              <p>From the first idea to the final detail, every celebration is shaped around what matters to you.</p>
            </div>
            <div className="services-list">
              {services.map((service) => (
                <article className="service-row" key={service.number}>
                  <div className="service-row__number">{service.number}</div>
                  <div className="service-row__image image-frame"><img src={service.image.src} alt={service.image.alt} loading="lazy" /></div>
                  <div className="service-row__content">
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <button className="text-link text-link--light" onClick={() => scrollToSection('contact')}>Explore service <ArrowUpRight size={15} strokeWidth={1.5} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="portfolio" className="portfolio-section page-width section-pad">
          <div className="section-heading portfolio-heading">
            <div className="section-kicker"><span>03</span><Minus size={16} strokeWidth={1.25} />Selected moments</div>
            <div className="portfolio-heading__row">
              <h2>Moments worth<br /><em>remembering.</em></h2>
              <p>Authentic moments, meaningful traditions and the quiet details that make an occasion feel entirely your own.</p>
            </div>
          </div>
          <div className="portfolio-grid">
            {photos.map((photo, index) => (
              <button
                className={`portfolio-item portfolio-item--${index + 1}`}
                key={photo.src}
                onClick={() => setLightboxIndex(index)}
                aria-label={`View ${photo.title}`}
              >
                <span className="portfolio-item__image image-frame"><img src={photo.src} alt={photo.alt} loading="lazy" /></span>
                <span className="portfolio-item__caption"><small>{photo.label}</small><strong>{photo.title}</strong><ArrowUpRight size={16} strokeWidth={1.5} /></span>
              </button>
            ))}
          </div>
          <div className="portfolio-footer"><span>Four authentic moments from the Luxury Events by Fola archive</span><span>Open an image to view full size <ArrowRight size={16} strokeWidth={1.5} /></span></div>
        </section>

        <section className="statement-section">
          <img src={photos[2].src} alt="Couple sharing a moment during a celebration" loading="lazy" />
          <div className="statement-section__veil" />
          <div className="statement-section__content page-width">
            <Sparkles size={24} strokeWidth={1} />
            <h2>Where every detail<br /><em>becomes part of the memory.</em></h2>
            <p>Because the most beautiful celebrations are never just about the occasion. They're about how every moment comes together.</p>
          </div>
        </section>

        <section id="process" className="process-section page-width section-pad">
          <div className="section-kicker"><span>04</span><Minus size={16} strokeWidth={1.25} />How we work</div>
          <div className="process-heading"><h2>From your vision<br /><em>to the celebration.</em></h2><p>A considered process that keeps your experience clear, personal and beautifully coordinated.</p></div>
          <div className="process-timeline">
            {processSteps.map((step, index) => (
              <article className="process-step" key={step.number}>
                <div className="process-step__top"><span>{step.number}</span>{index < processSteps.length - 1 && <div className="process-step__line" />}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="details-section section-pad section-beige">
          <div className="page-width details-grid">
            <div className="details-copy">
              <div className="section-kicker"><span>05</span><Minus size={16} strokeWidth={1.25} />The details matter</div>
              <h2>The beauty is<br /><em>in the details.</em></h2>
              <p className="details-lead">A beautiful occasion is felt in the way it flows. We make space for the meaning, the people and the details that make your celebration yours.</p>
              <div className="details-themes">
                {detailThemes.map((theme) => <div className="detail-theme" key={theme.title}><span><Check size={14} strokeWidth={1.5} /></span><div><h3>{theme.title}</h3><p>{theme.description}</p></div></div>)}
              </div>
            </div>
            <div className="details-image image-frame"><img src={photos[1].src} alt={photos[1].alt} loading="lazy" /><span className="image-caption">Thoughtful coordination, beautifully held</span></div>
          </div>
        </section>

        <section id="contact" className="contact-section section-pad page-width">
          <div className="contact-intro">
            <div className="section-kicker"><span>06</span><Minus size={16} strokeWidth={1.25} />Begin the conversation</div>
            <h2>Let's plan<br /><em>something beautiful.</em></h2>
            <p>Tell us a little about your upcoming celebration. We'd love to hear your ideas.</p>
            <div className="contact-notes">
              <div><span>Service locations</span><strong>Lagos · Ibadan · Ekiti, Nigeria</strong></div>
              <div><span>Booking notice</span><strong>2027 bookings open</strong></div>
              <div><span>Direct contact</span><strong>Use the enquiry form to begin</strong></div>
            </div>
          </div>
          <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
            <div className="form-intro"><span>Enquiry form</span><span>We plan, you party.</span></div>
            <div className="form-grid">
              <label><span>Full name <b>*</b></span><input name="fullName" value={form.fullName} onChange={updateForm} placeholder="Your full name" autoComplete="name" /></label>
              <label><span>Email address <b>*</b></span><input type="email" name="email" value={form.email} onChange={updateForm} placeholder="you@example.com" autoComplete="email" /></label>
              <label><span>Phone number <b>*</b></span><input type="tel" name="phone" value={form.phone} onChange={updateForm} placeholder="Your preferred number" autoComplete="tel" /></label>
              <label><span>Event type <b>*</b></span><span className="select-wrap"><select name="eventType" value={form.eventType} onChange={updateForm}><option value="">Select an event type</option><option>Wedding</option><option>Birthday</option><option>Special Celebration</option><option>Other</option></select><ChevronDown size={16} strokeWidth={1.5} /></span></label>
              <label><span>Preferred event date</span><input type="date" name="eventDate" value={form.eventDate} onChange={updateForm} /></label>
              <label><span>Event location <b>*</b></span><input name="eventLocation" value={form.eventLocation} onChange={updateForm} placeholder="City or venue area" /></label>
              <label><span>Estimated guests</span><input type="number" name="guestCount" value={form.guestCount} onChange={updateForm} placeholder="e.g. 150" min="1" /></label>
              <label className="form-grid__wide"><span>Tell us more</span><textarea name="message" value={form.message} onChange={updateForm} placeholder="Share anything that will help us understand your celebration." rows={4} /></label>
            </div>
            {formStatus === 'error' && <p className="form-message form-message--error" role="alert">{formError}</p>}
            {formStatus === 'success' && <p className="form-message form-message--success" role="status"><Check size={16} /> Thank you. Your enquiry has been received and we will be in touch.</p>}
            {formStatus === 'demo' && <p className="form-message form-message--demo" role="status">The enquiry form is ready, but the secure inbox is not connected in this preview. No message was sent.</p>}
            <div className="form-submit-row"><span><b>*</b> Required fields</span><button className="button button--dark" type="submit" disabled={formStatus === 'submitting'}>{formStatus === 'submitting' ? 'Sending enquiry…' : 'Send enquiry'} <ArrowUpRight size={16} strokeWidth={1.5} /></button></div>
          </form>
        </section>

        <section className="social-section section-beige section-pad">
          <div className="page-width">
            <div className="social-heading"><div><div className="section-kicker"><span>07</span><Minus size={16} strokeWidth={1.25} />A little more inspiration</div><h2>Follow the<br /><em>celebrations.</em></h2></div><div><p>Discover more moments, celebrations and inspiration.</p><span className="social-status"><Instagram size={17} strokeWidth={1.5} /> Instagram profile details coming soon</span></div></div>
            <div className="social-grid">{photos.map((photo, index) => <button key={photo.src} onClick={() => setLightboxIndex(index)} aria-label={`View ${photo.title}`}><img src={photo.src} alt={photo.alt} loading="lazy" /><span><Instagram size={17} strokeWidth={1.5} /></span></button>)}</div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width">
          <div className="footer-top"><div className="footer-brand"><span className="brand-mark__symbol">LE</span><div><strong>LUXURY EVENTS BY FOLA</strong><p>We plan, you party.</p></div></div><div className="footer-statement">For celebrations with meaning,<br /><em>and details that linger.</em></div></div>
          <div className="footer-middle"><div><span className="footer-label">Explore</span><button onClick={() => scrollToSection('about')}>About</button><button onClick={() => scrollToSection('services')}>Services</button><button onClick={() => scrollToSection('portfolio')}>Portfolio</button><button onClick={() => scrollToSection('process')}>Our process</button></div><div><span className="footer-label">Start here</span><button onClick={() => scrollToSection('contact')}>Plan your event <ArrowUpRight size={14} strokeWidth={1.5} /></button><span>Instagram details coming soon</span></div><div><span className="footer-label">Locations</span><span>Lagos · Ibadan · Ekiti</span><span>Nigeria</span></div></div>
          <div className="footer-bottom"><span>© 2026 Luxury Events by Fola. All rights reserved.</span><span>We plan, you party.</span></div>
        </div>
      </footer>

      {activePhoto && lightboxIndex !== null && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Portfolio image viewer" onClick={() => setLightboxIndex(null)}>
        <button className="lightbox__close" onClick={() => setLightboxIndex(null)} aria-label="Close image viewer"><X size={22} strokeWidth={1.25} /></button>
        <button className="lightbox__nav lightbox__nav--prev" onClick={(event) => { event.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length); }} aria-label="Previous image"><ArrowLeft size={22} strokeWidth={1.25} /></button>
        <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}><img src={activePhoto.src} alt={activePhoto.alt} /><figcaption><span>{activePhoto.label}</span><strong>{activePhoto.title}</strong></figcaption></figure>
        <button className="lightbox__nav lightbox__nav--next" onClick={(event) => { event.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % photos.length); }} aria-label="Next image"><ArrowRight size={22} strokeWidth={1.25} /></button>
      </div>}
    </div>
  );
}

export default App;
