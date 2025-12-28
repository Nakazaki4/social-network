'use client';

import { useRouter } from 'next/navigation';
import styles from '@/features/error/ErrorPage.module.css';

export default function NotFoundPage() {
  const router = useRouter();

  function goHome() {
    router.replace('/');
  }

  function goBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <main className={styles.root} role="main" aria-labelledby="error-title">
      <div className={styles.card}>

        <header className={styles.header}>
          <div className={styles.iconWrap} aria-hidden>
            <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="10" stroke="var(--primary-purple)" strokeWidth="1.5" />
              <path d="M8 8L16 16M16 8L8 16" stroke="var(--white)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>

          <div className={styles.titleGroup}>
            <h1 id="error-title" className={styles.title}>Page Not Found</h1>
            <p className={styles.status}>Status 404</p>
          </div>
        </header>

        <section className={styles.body}>
          <p className={styles.message}>
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <p className={styles.description}>
            Please check the URL or use the navigation buttons below to return to a valid page.
          </p>
        </section>

        <footer className={styles.actions}>
          <div className={styles.actionRow} role="group" aria-label="Navigation actions">
            <button
              onClick={goBack}
              className={`${styles.btn} ${styles.btnPrimary}`}
              aria-label="Go back to previous page"
            >
              Go Back
            </button>
            <button
              onClick={goHome}
              className={`${styles.btn} ${styles.btnOutline}`}
              aria-label="Go to home page"
            >
              Go Home
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}