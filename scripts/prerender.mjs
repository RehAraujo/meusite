import { readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import career from '../src/data/career-public.json' with { type: 'json' };
import { careerMeta } from '../src/data/careerMeta.js';

const careerPages = [
  careerMeta(career),
  ...career.profiles.map((profile) => careerMeta(career, profile)),
];
const careerRoutes = careerPages.map(({ path }) => path);

// Páginas próprias de cada universo do Shopping JOIN (ids em src/data/shopping.js).
const shoppingCategoryMeta = {
  'papelaria-impressos': [
    'Papelaria & Impressos',
    'Certificados, tags, etiquetas, adesivos, cartões, blocos e impressões fotográficas, com arte inclusa.',
  ],
  'ferramentas-digitais': [
    'Ferramentas Digitais',
    'Templates Notion, sistemas, planners e recursos de produtividade.',
  ],
  'atelie-join': [
    'Ateliê JOIN',
    'Criações autorais em pequenos lotes: velas, aromatizantes, presentes, objetos artesanais e coleções limitadas.',
  ],
  'join-active': [
    'JOIN Active',
    'Moda fitness e acessórios esportivos. Fornecedores em definição.',
  ],
  lifestyle: [
    'Lifestyle JOIN',
    'Favoritos, recomendações pessoais e marcas parceiras, sempre com a relação comercial identificada.',
  ],
};
const shoppingCategoryRoutes = Object.keys(shoppingCategoryMeta).map((id) => `/shopping/${id}`);

const routes = [
  '/',
  '/sobre',
  '/servicos',
  '/negocios',
  '/clientes',
  '/clientes/ted-tec',
  '/pensamentos',
  '/shopping',
  ...shoppingCategoryRoutes,
  ...careerRoutes,
  '/midia-kit',
  '/embaixadora',
  '/atelie',
  '/processo',
  '/guia-alimentar',
  '/planner-treino',
  '/privacidade',
  '/termos',
  '/produtos-digitais',
  '/acessibilidade',
  '/404',
];

const metadata = {
  '/': [
    'Renata Join — Pensamento & Execução | Estratégia, Design e Tecnologia',
    'Uno estratégia, design e tecnologia para ajudar negócios a fortalecer seu posicionamento, comunicar melhor suas ofertas e organizar seus processos.',
  ],
  '/sobre': [
    'Sobre | Renata Join',
    'Conheça a trajetória de Renata Araujo entre identidade, design, tecnologia, comunicação e sistemas.',
  ],
  '/servicos': [
    'Como posso ajudar | Renata Join',
    'Soluções em identidade, posicionamento, sites, sistemas e organização.',
  ],
  '/negocios': [
    'Para o seu negócio | Renata Join',
    'Estratégia, identidade, sites, sistemas e processos para negócios.',
  ],
  '/clientes': [
    'Construções | Renata Join',
    'Projetos organizados pelo desafio, pelo raciocínio e pelas soluções construídas.',
  ],
  '/clientes/ted-tec': [
    'TED TEC — Da identidade à experiência digital | Renata Join',
    'Case TED TEC: identidade visual, estratégia, UX/UI, desenvolvimento WordPress, motion e integração de avaliações do Google.',
  ],
  '/pensamentos': [
    'Pensamentos | Renata Join',
    'Textos sobre identidade, design, tecnologia, comunicação, fé e trabalho.',
  ],
  '/shopping': [
    'Shopping JOIN | Renata Join',
    'Ferramentas, criações e descobertas para diferentes momentos da sua vida.',
  ],
  ...Object.fromEntries(
    Object.entries(shoppingCategoryMeta).map(([id, [label, description]]) => [
      `/shopping/${id}`,
      [`${label} | Shopping JOIN`, description],
    ]),
  ),
  ...Object.fromEntries(
    careerPages.map(({ path, title, description }) => [path, [title, description]]),
  ),
  '/midia-kit': [
    'Parcerias e Mídia Kit | Renata Join',
    'Parcerias, conteúdo, campanhas e colaborações com Renata Join.',
  ],
  '/embaixadora': [
    'Embaixadora e Parcerias | Renata Join',
    'Parcerias, conteúdo e presença de marca com Renata Join.',
  ],
  '/processo': [
    'Processo | Renata Join',
    'Um processo orientado por contexto, requisitos, estrutura, construção e validação.',
  ],
  '/guia-alimentar': [
    'Planner Anti-Inflamatório | Renata Join',
    'Planejamento alimentar, mercado, substituições e rotina em uma estrutura editável.',
  ],
  '/planner-treino': [
    'Planner de Treino | Renata Join',
    'Registre treinos, acompanhe evolução e transforme constância em informação útil.',
  ],
  '/privacidade': [
    'Política de Privacidade | Renata Join',
    'Política de Privacidade e proteção de dados do site Renata Join.',
  ],
  '/termos': [
    'Termos de Uso | Renata Join',
    'Termos e condições gerais de utilização do site Renata Join.',
  ],
  '/produtos-digitais': [
    'Política de Produtos Digitais | Renata Join',
    'Condições de entrega, licença, uso e suporte dos produtos digitais.',
  ],
  '/acessibilidade': [
    'Acessibilidade | Renata Join',
    'Compromisso contínuo com uma experiência digital mais acessível.',
  ],
  '/atelie': ['Ateliê | Renata Join', 'Entre o que crio, o que vejo e o que me inspira.'],
  '/404': ['Página não encontrada | Renata Join', 'Esta página não foi encontrada.'],
};

const escapeAttribute = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const createHead = (route) => {
  const [title, description] = metadata[route];
  const canonical = `https://renatajoin.com${route}`;
  const noindex = route === '/404' || route === '/atelie';
  return `
    <title>${title}</title>
    <meta name="description" content="${escapeAttribute(description)}" />
    <meta name="robots" content="${noindex ? 'noindex, nofollow, noarchive' : 'index, follow'}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:site_name" content="Renata Join" />
    <meta property="og:title" content="${escapeAttribute(title)}" />
    <meta property="og:description" content="${escapeAttribute(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="https://renatajoin.com/assets/renata-join-social.jpg?v=join-by-renata" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="JOIN by Renata — Design · Tecnologia · Estratégia" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttribute(title)}" />
    <meta name="twitter:description" content="${escapeAttribute(description)}" />
    <meta name="twitter:image" content="https://renatajoin.com/assets/renata-join-social.jpg?v=join-by-renata" />
    <meta name="twitter:image:alt" content="JOIN by Renata — Design · Tecnologia · Estratégia" />`;
};

const template = await readFile(resolve('dist/index.html'), 'utf8');
const serverEntry = pathToFileURL(resolve('.prerender/entry-server.js')).href;
const { render } = await import(serverEntry);

for (const route of routes) {
  const html = template
    .replace('<!--app-head-->', createHead(route))
    .replace('<!--app-html-->', render(route));
  const directory = route === '/' ? resolve('dist') : resolve('dist', route.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), html);
}

const sitemapPath = resolve('dist/sitemap.xml');
const sitemap = await readFile(sitemapPath, 'utf8');
const careerEntries = careerRoutes
  .map((route) => `  <url><loc>https://renatajoin.com${route}</loc></url>`)
  .join('\n');
await writeFile(sitemapPath, sitemap.replace('</urlset>', `${careerEntries}\n</urlset>`));

await rm(resolve('.prerender'), { recursive: true, force: true });
