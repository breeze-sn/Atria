'use client';

import dynamic from 'next/dynamic';

const AtriaApp = dynamic(() => import('../../src/App.jsx'), {
  ssr: false,
  loading: () => (
    <main className="atria-app-loading" aria-label="Loading Atria">
      <span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
      <span>atria.</span>
    </main>
  ),
});

export default function Page() {
  return <AtriaApp />;
}
