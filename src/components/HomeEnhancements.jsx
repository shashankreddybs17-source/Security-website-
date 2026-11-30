import ResponsiveImage from './ResponsiveImage';
import { approvedTeamPhoto } from '../data/approvedPhotos';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, UserCheck, ClipboardCheck, Handshake } from 'lucide-react';
import { allServices } from '../data/services';
import styles from './HomeEnhancements.module.css';

const services = [
  'supervisor-services',
  'corporate-office-security',
  'bank-security',
  'gunman-services',
  'housekeeping-services',
  'bodyguard-services',
].map((id) => {
  const service = allServices.find((entry) => entry.id === id);
  return {
    ...service,
    image: service.image || (service.photo ? approvedTeamPhoto(service.photo) : null),
    imageAlt: service.imageAlt || `${service.title} personnel`,
  };
});
const principles = [
  {
    title: 'Our Mission',
    text: 'To provide reliable and comprehensive protection for businesses, institutions, residential communities and individuals. Our approach brings trained personnel and security practices together to meet the specific requirements of each location.',
  },
  {
    title: 'Our Vision',
    text: 'A safe and secure environment supported by training, vigilance, discipline, communication and quick response. Professional, courteous conduct and a clear understanding of responsibilities are central to this approach.',
  },
  {
    title: 'Our Core Values',
    text: 'Five principles guide every assignment.',
    points: [
      'Discipline — following procedures and maintaining professional conduct.',
      'Responsibility — taking ownership of assigned duties and entrusted premises.',
      'Professionalism — representing clients with courtesy, discipline and respect.',
      'Vigilance — staying alert to potential security risks.',
      'Integrity — maintaining honesty, confidentiality and trust.',
    ],
  },
];
const strengths = [
  {
    icon: ShieldCheck,
    title: 'Ex-Army leadership',
    text: 'Experienced and trained Ex-Army personnel bring discipline, alertness and responsibility to security operations.',
  },
  {
    icon: UserCheck,
    title: 'Prepared personnel',
    text: 'Our security personnel are selected and trained to understand their responsibilities and maintain professional conduct.',
  },
  {
    icon: ClipboardCheck,
    title: 'A site-specific approach',
    text: 'Personnel and security practices are suited to the nature of each location and its individual requirements.',
  },
  {
    icon: Handshake,
    title: 'Professional at every step',
    text: 'Courtesy, honesty, confidentiality and respect are part of the responsibility we bring to each assignment.',
  },
];
const photoUrl = (number) => approvedTeamPhoto(number);

function Section({ children, className, id, labelledBy }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.visible = 'true';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    const targets = element.querySelectorAll('[data-reveal]');
    targets.forEach((target) => observer.observe(target));
    element.dataset.motion = 'ready';
    return () => observer.disconnect();
  }, []);
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className={`${styles.section} ${className || ''}`}
    >
      {children}
    </section>
  );
}
function Label({ children }) {
  return <p className={styles.label}>{children}</p>;
}
function LinkButton({ children, to, light = false }) {
  return (
    <Link className={`${styles.button} ${light ? styles.outlineButton : ''}`} to={to}>
      {children}
      <ArrowUpRight size={19} aria-hidden="true" />
    </Link>
  );
}

export function HomeServicesShowcase() {
  return (
    <Section className={styles.services} id="service-overview" labelledBy="service-overview-title">
      <div className="container-default site-container">
        <div className={styles.sectionHeading} data-reveal>
          <div>
            <Label>OUR SERVICES</Label>
            <h2 id="service-overview-title">
              PROTECTION FOR
              <br />
              EVERY PURPOSE.
            </h2>
          </div>
          <p>
            Different environments. Different responsibilities.
            <br />
            Explore the places our professional security personnel support.
          </p>
        </div>
        <div className={styles.serviceGrid}>
          {services.map((service, index) => (
            <Link
              className={styles.serviceCard}
              to={`/services/${service.id}`}
              key={service.title}
              data-reveal
              aria-label={`Explore ${service.title.toLowerCase()} security coverage`}
            >
              <div className={styles.servicePhoto}>
                {service.image ? (
                  <ResponsiveImage
                    src={service.image}
                    alt={service.imageAlt}
                    sizes="(max-width: 479px) 100vw, (max-width: 991px) 50vw, 33vw"
                    loading="lazy"
                    width="1280"
                    height="960"
                  />
                ) : (
                  <div className={styles.servicePlaceholder}>
                    <ShieldCheck size={32} aria-hidden="true" />
                    <span>{service.title}</span>
                    <small>Approved photo coming soon</small>
                  </div>
                )}
              </div>
              <div className={styles.serviceBody}>
                <span className={styles.number}>0{index + 1} / SECURITY COVERAGE</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <span className={styles.cardFooter}>
                  Explore coverage
                  <span className={styles.arrow}>
                    <ArrowUpRight size={21} aria-hidden="true" />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className={styles.servicesAction}>
          <LinkButton to="/services">More Services</LinkButton>
        </div>
      </div>
    </Section>
  );
}

export function HomeWhoWeAre() {
  return (
    <Section className={styles.who} id="who-we-are" labelledBy="who-we-are-title">
      <div className="container-default site-container">
        <div className={styles.whoGrid}>
          <div className={styles.whoEditorial}>
            <header className={styles.whoHeading} data-reveal>
              <Label>01 / WHO WE ARE</Label>
              <h2 id="who-we-are-title">
                BUILT ON DISCIPLINE.
                <br />
                <span className={styles.whoHighlight}>DRIVEN BY DUTY.</span>
              </h2>
            </header>
            <div className={styles.whoIntroduction}>
              <p>
                Hi-Tech Protection Security is a Bengaluru-based security management company
                providing reliable protection for businesses, institutions, residential communities
                and individuals.
              </p>
              <p>
                We are an associated entity of Hi-Tech Security Force, established in 2008 with
                operations in Karnataka, Tamil Nadu and Kerala. Our organisation is managed by
                experienced and trained Ex-Army personnel, bringing military discipline, alertness,
                responsibility and leadership to security operations.
              </p>
              <p>
                Our personnel are selected and trained to understand their duties, maintain a safe
                environment and conduct themselves with professionalism and courtesy. We focus on
                security practices suited to the needs of each location.
              </p>
            </div>
            <div className={styles.whoAction}>
              <LinkButton to="/about-us">Get to know Hi-Tech</LinkButton>
            </div>
          </div>
          <figure className={styles.whoMedia}>
            <div className={styles.whoPhoto}>
              <ResponsiveImage
                src="/assets/hitech/new-uniform/november-2026/security-team-indoor-briefing-short-sleeves.webp"
                alt="Hi-Tech guards in short-sleeved grey uniforms listening to an instructor in a covered corridor"
                width="1448"
                height="1086"
                loading="lazy"
              />
            </div>
            <figcaption className={styles.whoPhotoNote}>
              <ShieldCheck size={18} aria-hidden="true" />
              People. Principles. Protection.
            </figcaption>
          </figure>
          <div className={styles.whoPrinciples}>
            {principles.map((principle, index) => (
              <article className={styles.whoPrinciple} key={principle.title}>
                <h3>
                  <span className={styles.whoPrincipleNumber}>0{index + 1}</span>
                  {principle.title}
                </h3>
                <p>{principle.text}</p>
                {principle.points && (
                  <ul className={styles.whoValues}>
                    {principle.points.map((point) => (
                      <li key={point}>
                        <strong>{point.split(' — ')[0]}</strong>
                        {point.slice(point.indexOf(' — '))}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

export function HomeWhyChooseUs() {
  return (
    <Section className={styles.why} id="why-hi-tech" labelledBy="why-hi-tech-title">
      <div className="container-default site-container">
        <div className={styles.sectionHeading} data-reveal>
          <div>
            <Label>THE HI-TECH DIFFERENCE</Label>
            <h2 id="why-hi-tech-title">WHY CHOOSE HI-TECH?</h2>
          </div>
          <p>
            Protection is a responsibility.
            <br />
            Our approach keeps people, preparation and professional conduct at its centre.
          </p>
        </div>
        <div className={styles.strengthGrid}>
          {strengths.map(({ icon: Icon, title, text }, index) => (
            <article className={styles.strengthCard} key={title} data-reveal>
              <div className={styles.strengthTop}>
                <Icon size={27} strokeWidth={1.5} aria-hidden="true" />
                <span>0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className={styles.whyFooter} data-reveal>
          <p>
            Tell us about your premises.
            <br />
            <strong>Let’s discuss the protection you need.</strong>
          </p>
          <LinkButton to="/contact-us">Get in touch</LinkButton>
        </div>
      </div>
    </Section>
  );
}

export { default as HomeWorkGallery } from './HomeWorkGallery';
