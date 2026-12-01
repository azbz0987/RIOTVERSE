import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { CollectionProvider, useCollection } from '@/features/collection/CollectionProvider';
import { ChampionDetailPage } from '@/pages/ChampionDetailPage';
import { ChampionsPage } from '@/pages/ChampionsPage';
import { DesignSystemPreview } from '@/preview/DesignSystemPreview';

function AppHeader() {
  const { count } = useCollection();
  return <Header collectionCount={count} />;
}

/**
 * Routes so far:
 * - /champions        CHAMPIONS list (STEP 04)
 * - /champions/:id    temporary detail screen, replaced in the detail step
 * - everything else   design-system preview until the main page exists
 */
export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CollectionProvider>
        <ScrollToTop />
        <AppHeader />
        <main className="pt-header">
          <Routes>
            <Route path="/champions" element={<ChampionsPage />} />
            <Route path="/champions/:id" element={<ChampionDetailPage />} />
            <Route path="*" element={<DesignSystemPreview />} />
          </Routes>
        </main>
        <Footer githubUrl="https://github.com/azbz0987/RIOTVERSE" />
      </CollectionProvider>
    </BrowserRouter>
  );
}
