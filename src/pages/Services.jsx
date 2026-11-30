import ResponsiveImage from '../components/ResponsiveImage';
import { approvedTeamPhoto } from '../data/approvedPhotos';
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import AboutFooterSection from '../components/AboutFooterSection';
import HomeCtaSection from '../components/HomeCtaSection';
import { allServices } from '../data/services';
import ServicesLanding from '../components/ServicesLanding';
import ServiceDetailInformation from '../components/ServiceDetailInformation';
import styles from './Services.module.css';

const benefits = {
  'hotel-security': [
    'Entrance and guest-area vigilance',
    'Visitor and vehicle monitoring',
    'Parking-area security',
    'A welcoming guest environment',
  ],
  'bank-security': [
    'Premises and entrance vigilance',
    'Controlled access to sensitive areas',
    'Visitor management',
    'Support for orderly branch operations',
  ],
  'corporate-office-security': [
    'Employee and visitor access monitoring',
    'Reception and visitor management',
    'Office premises surveillance',
    'Business-park security support',
  ],
  'industrial-security': [
    'Gate and perimeter vigilance',
    'Employee and visitor verification',
    'Material movement checks',
    'Industrial asset protection',
  ],
  'commercial-security': [
    'Building entrance monitoring',
    'Visitor and baggage screening',
    'Employee and customer safety',
    'Protection of business assets',
  ],
  'residential-security': [
    'Community entrance monitoring',
    'Visitor verification',
    'Vehicle entry management',
    'Common-area vigilance',
  ],
  'gunman-services': [
    'Armed security presence',
    'Premises protection support',
    'Assignment-specific deployment',
    'Vigilance at sensitive access points',
  ],
  'housekeeping-services': [
    'Routine floor and surface cleaning',
    'Glass and shared-area upkeep',
    'Workplace housekeeping support',
    'Clean and welcoming premises',
  ],
  'bodyguard-services': [
    'Personal security support',
    'Accompaniment during travel',
    'Public-appearance security',
    'Attention to surroundings',
  ],
  'supervisor-services': [
    'On-site security team coordination',
    'Duty and attendance monitoring',
    'Routine site inspections',
    'Incident reporting and client coordination',
  ],
  'event-management-services': [
    'Guest entry coordination',
    'Queue and access management',
    'On-site visitor assistance',
    'Support for smooth event operations',
  ],
};

export default function Services() {
  const { slug } = useParams();
  const service = allServices.find((item) => item.id === slug) || null;
  const heading = useRef(null);
  const previousServiceId = useRef(service?.id);

  useEffect(() => {
    if (previousServiceId.current === service?.id) return;
    previousServiceId.current = service?.id;
    const frame = requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [service?.id]);

  const image = service?.image || (service?.photo ? approvedTeamPhoto(service.photo) : null);
  return (
    <div className="page-wrapper">
      <main className="main-wrapper">
        {service ? (
          <section className={styles.section} aria-labelledby="service-heading">
            <div className="container-default site-container">
              <p className={styles.breadcrumb}>
                <Link to="/">Home</Link>
                <span aria-hidden="true">/</span>Services
              </p>
              <div key={service.id} className={styles.layout}>
                <div className={styles.content}>
                  <p className={styles.eyebrow}>OUR SERVICES</p>
                  <h1 id="service-heading" ref={heading} tabIndex={-1}>
                    {service.title}
                  </h1>
                  <p className={styles.description}>{service.text}</p>
                  <ul className={styles.features}>
                    {benefits[service.id].map((benefit) => (
                      <li key={benefit}>
                        <span className={styles.featureIcon}>
                          <Check size={18} aria-hidden="true" />
                        </span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact-us" className={styles.cta}>
                    Enquire About This Service
                    <span>
                      <ArrowUpRight size={22} aria-hidden="true" />
                    </span>
                  </Link>
                </div>
                <div className={styles.imageFrame}>
                  {image ? (
                    <ResponsiveImage
                      src={image}
                      loading="eager"
                      fetchPriority="high"
                      alt={
                        service.imageAlt ||
                        `${service.title} ? Hi-Tech Protection Security personnel`
                      }
                      width="1440"
                      height="1080"
                      decoding="async"
                    />
                  ) : (
                    <div className={styles.placeholder}>Service image coming soon</div>
                  )}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <ServicesLanding headingRef={heading} />
        )}
        {service && <ServiceDetailInformation service={service} />}
        <HomeCtaSection />
      </main>
      <AboutFooterSection />
    </div>
  );
}
