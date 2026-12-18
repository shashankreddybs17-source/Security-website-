import BrandLogo from './BrandLogo';
import { PhoneCall, Mail, MapPin, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';
import { googleBusinessProfileUrl } from '../data/siteMetadata';
import styles from './SiteFooter.module.css';

const quickLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about-us' },
  { label: 'Services', href: '/services' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact Us', href: '/contact-us' },
  { label: 'FAQ', href: '/faqs' },
];
const email = 'hitechprotectionsecurity@gmail.com';
const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/hitechprotectionsecurity/', Icon: Facebook },
  { label: 'Instagram', href: 'https://www.instagram.com/hitechprotectionsecurity_', Icon: Instagram },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/hi-tech-protection-security', Icon: Linkedin },
  { label: 'YouTube', href: 'https://www.youtube.com/@hitechprotectionsecurity', Icon: Youtube },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={`${styles.container} ${styles.main}`}>
        <div className={styles.brand}>
          <Link to="/" aria-label="Hi-Tech Protection Security home" className={styles.logoLink}>
            <BrandLogo loading="lazy" sizes="216px" className={styles.logo} />
          </Link>
          <p>Security You Can Trust. Protection You Can Rely On.</p>
          <nav className={styles.socialLinks} aria-label="Social media">
            {socialLinks.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                <Icon size={18} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        <nav className={styles.quickLinks} aria-label="Footer quick links">
          <h2>Quick Links</h2>
          <ul>
            {quickLinks.map(({ label, href }) => (
              <li key={href}>
                <Link to={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className={styles.contact}>
          <a href="tel:+917259537223" className={styles.contactItem}>
            <span className={styles.icon}>
              <PhoneCall size={18} aria-hidden="true" />
            </span>
            <span className={styles.contactText}>
              <span className={styles.label}>Contact</span>
              <strong>+91 72595 37223</strong>
            </span>
          </a>
          <a href={`mailto:${email}`} className={styles.contactItem}>
            <span className={styles.icon}>
              <Mail size={18} aria-hidden="true" />
            </span>
            <span className={styles.contactText}>
              <span className={styles.label}>Email Us</span>
              <strong>{email}</strong>
            </span>
          </a>
          <a
            href={googleBusinessProfileUrl}
            className={`${styles.contactItem} ${styles.location}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.icon}>
              <MapPin size={20} aria-hidden="true" />
            </span>
            <p>
              No. 28, Shop No. 2, 3rd Cross, Vinayaka Nagar, JP Nagar 5th Phase, Bengaluru - 560
              078.
            </p>
          </a>
        </address>
      </div>
      <div className={styles.bottomBar}>
        <div className={`${styles.container} ${styles.bottom}`}>
          <p>
            Copyright &copy; {new Date().getFullYear()} Hi-Tech Protection Security. All rights
            reserved. Designed by{' '}
            <a
              className={styles.designCredit}
              href="https://hirolainfotech.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Hirola InfoTech Solutions Pvt Ltd.
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
