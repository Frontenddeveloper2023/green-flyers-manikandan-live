import React, { Suspense, lazy } from 'react';
import Hero from '../Pages/Hero/Hero';
import useLandingData from '../hooks/useLandingData';

// Lazy load below-the-fold components
const HowItWorks = lazy(() => import('../Pages/How-it-work/HowItWorks'));
const Vendors = lazy(() => import('../Pages/Vendors/Vendors'));
const Faq = lazy(() => import('../Pages/Faq/Faq'));
const Contact = lazy(() => import('../Pages/Contact/Contact'));

const Home = () => {
  const { data, loading, error } = useLandingData();

  if (error) {
    return <div>Something went wrong...</div>;
  }

  return (
    <>
      <Hero slides={data?.carousel || []} loading={loading} />

      <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
        <HowItWorks
          steps={data?.cards || []}
          title={data?.cardTitle}
          cta={data?.callToAction1}
          loading={loading}
        />
      </Suspense>

      <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
        <Vendors 
          vendors={data?.vendors || []}
          vendorContent={data?.vendorContent}
          loading={loading}
        />
      </Suspense>

      <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
        <Faq
          faqData={data?.faq || []}
          visual={data?.faqVisual}
          title={data?.faqTitle}
          description={data?.faqDescription}
          loading={loading}
        />
      </Suspense>

      <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
        <Contact
          cta={data?.callToAction2}
          formContent={data?.formContent}
          loading={loading}
        />
      </Suspense>
    </>
  );
};

export default Home;