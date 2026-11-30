import ResponsiveImage from '../components/ResponsiveImage';
import { Link } from 'react-router-dom';
import AboutFooterSection from '../components/AboutFooterSection';
import BlogListing from '../components/BlogListing';
import { blogPosts } from '../data/blogPosts';
import styles from './Blog.module.css';

export default function Blog({ slug }) {
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return <BlogListing />;
  return (
    <div className="page-wrapper">
      <main className="main-wrapper">
        <section className={styles.banner}>
          <div className="container-default site-container">
            <p className={styles.breadcrumb}>
              <Link to="/">Home</Link> / <Link to="/blog">Blog</Link>
            </p>
            <h1>{post.title}</h1>
            <p>Draft — Demo Content</p>
          </div>
        </section>
        <article className={styles.article}>
          <ResponsiveImage
            src={post.image}
            alt="Hi-Tech Protection Security personnel and training"
          />
          <p className={styles.notice}>
            Demo article for preview. This content is awaiting client review.
          </p>
          {post.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className={styles.actions}>
            <Link className="secondary-button site-inline-block" to="/blog">
              All articles
            </Link>
            <Link className="secondary-button site-inline-block" to="/contact-us">
              Discuss your requirements
            </Link>
          </div>
        </article>
      </main>
      <AboutFooterSection />
    </div>
  );
}
