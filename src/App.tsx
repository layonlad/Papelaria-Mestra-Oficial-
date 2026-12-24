import React from 'react';
import { useRouter } from './router/useRouter';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { EmbalagensPage } from './pages/Embalagens';
import { EncadernacaoPage } from './pages/Encadernacao';
import { UnboxingPage } from './pages/Unboxing';
import { AcabamentosPage } from './pages/Acabamentos';
import { DigitalPage } from './pages/Digital';
import { PortfolioPage } from './pages/Portfolio';
import { GoogleDrivePage } from './pages/GoogleDrivePage';
import { GeracaoAutomaticaPage } from './pages/GeracaoAutomatica';

export function App() {
  const { currentRoute, navigate } = useRouter();

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case '/geracao-automatica':
        return <GeracaoAutomaticaPage navigate={navigate} />;
      case '/embalagens':
        return <EmbalagensPage />;
      case '/encadernacao':
        return <EncadernacaoPage />;
      case '/unboxing':
        return <UnboxingPage />;
      case '/acabamentos':
        return <AcabamentosPage />;
      case '/digital':
        return <DigitalPage />;
      case '/portfolio':
        return <PortfolioPage navigate={navigate} />;
      case '/drive':
        return <GoogleDrivePage navigate={navigate} />;
      case '/':
      default:
        return <Home navigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 font-sans text-stone-100 flex flex-col">
      <Header currentRoute={currentRoute} navigate={navigate} />
      <main className="flex-1">{renderCurrentPage()}</main>
    </div>
  );
}

export default App;
