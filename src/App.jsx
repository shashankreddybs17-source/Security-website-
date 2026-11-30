import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
  useParams,
} from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { X } from 'lucide-react';
import SiteNavbar from './components/SiteNavbar';
import FloatingContactButtons from './components/FloatingContactButtons';
import HomeHeaderHeroSection from './components/HomeHeaderHeroSection';
import { blogPosts } from './data/blogPosts';
import { allServices } from './data/services';
import { useAfterFirstPaint } from './hooks/useAfterFirstPaint';
import { initializeInteractions } from './lib/interactions';
import { updateMetadata } from './lib/metadata';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Faq = lazy(() => import('./pages/Faq'));
const Services = lazy(() => import('./pages/Services'));
const Blog = lazy(() => import('./pages/Blog'));

const loadingPage = (
  <div aria-busy="true" aria-label="Loading page" style={{ minHeight: '100vh' }} />
);

const legacyHashRoutes = {
  '#services': '/services',
  '#blog': '/blog',
  '#faq': '/faqs',
  '#faqs': '/faqs',
  '#contact': '/contact-us',
  '#contact-us': '/contact-us',
  '#about': '/about-us',
  '#about-us': '/about-us',
};

function HomePage() {
  const contentReady = useAfterFirstPaint();

  return (
    <div className="page-wrapper">
      <HomeHeaderHeroSection />
      <Suspense fallback={loadingPage}>{contentReady ? <Home /> : loadingPage}</Suspense>
    </div>
  );
}

function HomeRoute() {
  const { hash, search } = useLocation();
  const legacyPath = legacyHashRoutes[hash.toLowerCase()];

  if (legacyPath) return <Navigate replace to={{ pathname: legacyPath, search }} />;
  return <HomePage />;
}

function BlogArticleRoute() {
  const { slug } = useParams();

  if (!blogPosts.some((post) => post.slug === slug)) return <Navigate replace to="/blog" />;
  return <Blog slug={slug} />;
}

function ServicesIndexRoute() {
  const { hash, search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const service = allServices.find((item) => item.id === searchParams.get('service'));

  if (!service) return <Services />;

  searchParams.delete('service');
  const remainingSearch = searchParams.toString();
  return (
    <Navigate
      replace
      to={{
        pathname: `/services/${service.id}`,
        search: remainingSearch ? `?${remainingSearch}` : '',
        hash,
      }}
    />
  );
}

function ServiceDetailRoute() {
  const { slug } = useParams();

  if (!allServices.some((service) => service.id === slug))
    return <Navigate replace to="/services" />;
  return <Services />;
}

function AliasRoute({ to }) {
  const { hash, search } = useLocation();
  return <Navigate replace to={{ pathname: to, search, hash }} />;
}

function RouteEffects() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    updateMetadata(location.pathname, location.search, import.meta.env.VITE_SITE_URL);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (navigationType === 'POP' || location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.hash, location.key, navigationType]);

  return null;
}

export default function App() {
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const disposeInteractions = initializeInteractions();
    // Only the dedicated enquiry form is connected to the contact flow.
    const submit = (event) => {
      if (!(event.target instanceof HTMLFormElement)) return;
      if (event.target.dataset.contactEnquiry === 'true') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setNotice('Preview only — newsletter signup is not connected yet.');
    };
    document.addEventListener('submit', submit, true);
    return () => {
      disposeInteractions();
      document.removeEventListener('submit', submit, true);
    };
  }, []);

  return (
    <>
      <RouteEffects />
      <Toaster
        position="top-center"
        containerStyle={{ zIndex: 10000 }}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#080818',
            color: '#fff',
          },
        }}
      />
      <SiteNavbar />
      <Suspense fallback={loadingPage}>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/about-us" element={<About />} />
          <Route path="/services" element={<ServicesIndexRoute />} />
          <Route path="/services/:slug" element={<ServiceDetailRoute />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogArticleRoute />} />
          <Route path="/faqs" element={<Faq />} />
          <Route path="/contact-us" element={<Contact />} />
          <Route path="/faq" element={<AliasRoute to="/faqs" />} />
          <Route path="/contact" element={<AliasRoute to="/contact-us" />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Suspense>
      <FloatingContactButtons />
      {notice && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[10000] flex w-[min(92vw,480px)] -translate-x-1/2 items-center gap-4 rounded-xl bg-[#080818] px-5 py-4 text-white shadow-2xl"
        >
          <span>{notice}</span>
          <button aria-label="Dismiss notice" onClick={() => setNotice('')}>
            <X size={20} />
          </button>
        </div>
      )}
    </>
  );
}
