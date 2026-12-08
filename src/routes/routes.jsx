import { createRoutesFromElements, Navigate, Route } from 'react-router-dom';
import { SiteLayout } from '../components/layout/SiteLayout';
import AboutPage from '../pages/AboutPage';
import AteliePage from '../pages/AteliePage';
import BusinessPage from '../pages/BusinessPage';
import CareerPage from '../pages/CareerPage';
import career from '../data/career-public.json';
import ContentPage from '../pages/ContentPage';
import HomePage from '../pages/HomePage';
import MediaKitPage from '../pages/MediaKitPage';
import NotFoundPage from '../pages/NotFoundPage';
import ProjectsPage from '../pages/ProjectsPage';
import ProductPage from '../pages/ProductPage';
import ServicesPage from '../pages/ServicesPage';
import ThoughtsPage from '../pages/ThoughtsPage';
import TedTecCasePage from '../pages/TedTecCasePage';
import ShoppingPage from '../pages/ShoppingPage';
import ShoppingCategoryPage from '../pages/ShoppingCategoryPage';

export const routes = createRoutesFromElements(
  <Route element={<SiteLayout />}>
    <Route index element={<HomePage />} />
    <Route path="sobre" element={<AboutPage />} />
    <Route path="servicos" element={<ServicesPage />} />
    <Route path="negocios" element={<BusinessPage />} />
    <Route path="clientes" element={<ProjectsPage />} />
    <Route path="clientes/ted-tec" element={<TedTecCasePage />} />
    <Route path="pensamentos" element={<ThoughtsPage />} />
    <Route path="shopping" element={<ShoppingPage />} />
    <Route path="shopping/:categoria" element={<ShoppingCategoryPage />} />
    {/* Ferramentas virou uma categoria do Shopping JOIN. */}
    <Route path="ferramentas" element={<Navigate to="/shopping/ferramentas-digitais" replace />} />
    <Route path="carreira" element={<CareerPage />} />
    {career.profiles.map((profile) => (
      <Route
        key={profile.id}
        path={`carreira/${profile.id}`}
        element={<CareerPage profile={profile} />}
      />
    ))}
    {['career', 'curriculo', 'curriculo.html', 'sobre/curriculo'].map((alias) => (
      <Route key={alias} path={alias} element={<Navigate to="/carreira/" replace />} />
    ))}
    <Route path="midia-kit" element={<MediaKitPage />} />
    <Route path="atelie" element={<AteliePage />} />
    <Route path="embaixadora" element={<MediaKitPage />} />
    <Route path="guia-alimentar" element={<ProductPage type="guide" />} />
    <Route path="planner-treino" element={<ProductPage type="training" />} />
    {['processo', 'privacidade', 'termos', 'produtos-digitais', 'acessibilidade'].map((path) => (
      <Route key={path} path={path} element={<ContentPage path={`/${path}`} />} />
    ))}
    <Route path="*" element={<NotFoundPage />} />
  </Route>,
);
