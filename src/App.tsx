import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { PageLoader } from '@/components/ui/Loading';
import { CollectionProvider, useCollection } from '@/features/collection/CollectionProvider';
import { ChampionDetailPage } from '@/pages/ChampionDetailPage';
import { ChampionsPage } from '@/pages/ChampionsPage';
import { DesignSystemPreview } from '@/preview/DesignSystemPreview';

// The skins page carries ~2,000 entries of data: load it only when visited.
const SkinsPage = lazy(() => import('@/pages/SkinsPage').then((m) => ({ default: m.SkinsPage })));

function AppHeader() {
  const { count } = useCollection();
  return <Header collectionCount={count} />;
}

/**
 * Routes so far:
 * - /champions        CHAMPIONS list
 * - /champions/:id    CHAMPION DETAIL (one template, data per champion)
 * - /skins            SKINS gallery
 * - everything else   design-system preview until the main page exists
 */
export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CollectionProvider>
        <ScrollToTop />
        <AppHeader />
        <main className="pt-header">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/champions" element={<ChampionsPage />} />
              <Route path="/champions/:id" element={<ChampionDetailPage />} />
              <Route path="/skins" element={<SkinsPage />} />
              <Route path="*" element={<DesignSystemPreview />} />
            </Routes>
          </Suspense>
        </main>
        <Footer githubUrl="https://github.com/azbz0987/RIOTVERSE" />
      </CollectionProvider>
    </BrowserRouter>
  );
}
