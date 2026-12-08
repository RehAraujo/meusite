import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { site } from '../src/data/site';

const renderRoute = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );

describe('rotas essenciais', () => {
  it('renderiza a página inicial com conteúdo essencial', () => {
    renderRoute('/');
    expect(
      screen.getByRole('heading', { level: 1, name: /pensamento\s*&\s*execução/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /conhecer o diagnóstico/i })).toHaveAttribute(
      'href',
      '/servicos#diagnostico-inicial',
    );
    expect(
      screen.getByRole('heading', { name: /ideias que saíram do papel/i }),
    ).toBeInTheDocument();
    // Cards com frente e verso: o card não é um link; o CTA do case fica no verso.
    expect(screen.getByRole('link', { name: /conhecer o case/i })).toHaveAttribute(
      'href',
      '/clientes/ted-tec',
    );
    // Só o TED TEC tem verso com conteúdo real; Melben e Matula ficam estáticos.
    expect(screen.getAllByRole('button', { name: /sobre o projeto/i })).toHaveLength(1);
    expect(screen.getByRole('article', { name: /melben buffet/i })).toBeInTheDocument();
    expect(screen.queryByText(/contexto e solução serão publicados/i)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /embalagens matula café/i })).toHaveAttribute(
      'src',
      '/assets/projeto-matula-cafe-full.webp',
    );
    expect(screen.getByRole('link', { name: /conhecer meus projetos/i })).toHaveAttribute(
      'href',
      '/clientes',
    );
    expect(screen.getByRole('link', { name: /explorar shopping join/i })).toHaveAttribute(
      'href',
      '/shopping',
    );
    // Shopping (menu e rodapé) leva à página /shopping; Ferramentas é uma categoria dela.
    for (const link of screen.getAllByRole('link', { name: /^shopping$/i })) {
      expect(link).toHaveAttribute('href', '/shopping');
    }
    expect(
      screen.getByRole('link', { name: /explorar shopping join/i }).closest('section'),
    ).toHaveAttribute('id', 'shopping');
    expect(screen.getByRole('link', { name: /conhecer parcerias/i })).toHaveAttribute(
      'href',
      '/midia-kit',
    );
    expect(screen.queryByText(/a estética chama atenção/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /conte-me o que você tem em mente/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver produto/i })).toHaveAttribute(
      'href',
      'https://shopping.renatajoin.com/meu-dinheiro-minhas-regras/',
    );
    expect(screen.queryByText(/pré-lançamento/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/conhecer antecipadamente/i)).not.toBeInTheDocument();
    expect(screen.getByText('1.563.147')).toBeInTheDocument();
    expect(screen.getByText(/fonte: instagram insights · últimos 90 dias/i)).toBeInTheDocument();
    expect(screen.queryByText(/captura de/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/toda construção começa com uma conversa/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /vamos começar pelo contexto/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explorar conteúdos/i })).toHaveAttribute(
      'href',
      '/pensamentos',
    );
    const premium = screen.getByRole('button', { name: /conhecer o join premium.*em breve/i });
    expect(premium).toHaveAttribute('aria-expanded', 'false');
    expect(premium).toHaveAttribute('aria-controls', 'join-premium');
    expect(screen.queryByText(/join free/i)).not.toBeInTheDocument();
    // Home mostra só categorias com produto; com uma só (a do destaque), a grade some
    // e o caminho para a vitrine completa continua no botão.
    expect(
      screen.queryByRole('list', { name: /categorias do shopping join/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Em breve', { selector: '.rj-shop__soon' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explorar shopping join/i })).toHaveAttribute(
      'href',
      '/shopping',
    );
    // Sem área de membros ainda: nenhum botão ou link "Entrar" no topo.
    expect(screen.queryByRole('button', { name: /^entrar$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /entrar/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/^beleza$/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /ler pensamentos/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /solicitar proposta/i })).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    );
    expect(screen.queryByText(/\+10/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\+100/)).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /navegação do rodapé/i })).toBeInTheDocument();
  });

  it('preserva o formulário de consulta por WhatsApp e suas âncoras', () => {
    const { container } = renderRoute('/');
    expect(container.querySelector('#contato')).not.toBeNull();
    expect(container.querySelector('#comunidade')).not.toBeNull();
    [
      'contact-name',
      'contact-interest',
      'contact-stage',
      'contact-priority',
      'contact-message',
    ].forEach((id) => expect(container.querySelector(`#${id}`)).not.toBeNull());
    expect(
      screen.getByRole('button', { name: /iniciar conversa pelo whatsapp/i }),
    ).toBeInTheDocument();
  });

  it('apresenta a trajetória integrada e os seis perfis profissionais', () => {
    renderRoute('/carreira/');
    expect(screen.getByRole('heading', { level: 1, name: 'Renata Araujo' })).toBeInTheDocument();
    const perspectives = screen.getByRole('navigation', { name: 'Perspectivas profissionais' });
    expect(within(perspectives).getAllByRole('link')).toHaveLength(6);
    expect(screen.queryByRole('link', { name: /^currículo$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver case TED TEC/i })).toHaveAttribute(
      'href',
      '/clientes/ted-tec',
    );
  });

  it('preserva o seletor ao trocar de perspectiva e restaura o scroll normal fora da Carreira', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    renderRoute('/carreira/');
    const navigation = screen.getByRole('navigation', { name: 'Perspectivas profissionais' });
    scrollTo.mockClear();

    fireEvent.click(within(navigation).getByRole('link', { name: 'UX/UI e Product Design' }));
    const selected = within(navigation).getByRole('link', {
      name: 'UX/UI e Product Design',
      current: 'page',
    });
    expect(selected).toHaveFocus();
    expect(
      screen.getByRole('heading', { level: 1, name: 'UX/UI e Product Design' }),
    ).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('link', { name: /ver case TED TEC/i }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });

  it('oferece contato profissional por LinkedIn e WhatsApp com mensagem preenchida', () => {
    renderRoute('/carreira/produto/');
    expect(screen.getByRole('link', { name: 'Conversar pelo LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/renatajoin/',
    );
    const whatsapp = screen.getByRole('link', { name: 'Conversar pelo WhatsApp' });
    const link = new URL(whatsapp.href);
    expect(link.origin).toBe('https://wa.me');
    expect(link.pathname).toBe(`/${site.whatsapp}`);
    expect(link.searchParams.get('text')).toContain('oportunidade profissional');
  });

  it('distingue conhecimentos de gestão estudados e oferece a validação da formação complementar', () => {
    renderRoute('/carreira/gestao/');
    expect(screen.getByRole('heading', { name: 'Aplicação prática' })).toBeInTheDocument();
    const fundamentals = screen.getByRole('heading', {
      name: 'Fundamentos e metodologias estudadas',
    });
    expect(
      within(fundamentals.parentElement).getByText('Scrum, Kanban e metodologias ágeis'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Formação complementar e certificações' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Validar certificado Alura' }).href).toMatch(
      /^https:\/\/cursos\.alura\.com\.br\/.+fullCertificate\//,
    );
  });

  it.each([
    ['requisitos', 'Requisitos e Negócios'],
    ['sistemas', 'Sistemas e Tecnologia'],
    ['produto', 'Produto Digital'],
    ['design', 'UX/UI e Product Design'],
    ['branding', 'Branding, Marketing e Comunicação'],
    ['gestao', 'Gestão e Processos'],
  ])('renderiza o perfil %s e seu PDF e metadados', (id, title) => {
    const path = `/carreira/${id}/`;
    renderRoute(path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: title, current: 'page' })).toHaveAttribute(
      'href',
      path,
    );
    expect(screen.getByRole('link', { name: /baixar currículo ATS/i })).toHaveAttribute(
      'href',
      `/documents/carreira/renata-araujo-${id}.pdf`,
    );
    expect(document.title).toBe(`${title} | Renata Araujo`);
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://renatajoin.com${path}`,
    );
  });

  it.each(['/career', '/curriculo', '/curriculo.html', '/sobre/curriculo'])(
    'encaminha %s para a trajetória integrada',
    (path) => {
      renderRoute(path);
      expect(screen.getByRole('heading', { level: 1, name: 'Renata Araujo' })).toBeInTheDocument();
    },
  );

  it('responde com página de erro para uma perspectiva desconhecida', () => {
    renderRoute('/carreira/inexistente/');
    expect(
      screen.getByRole('heading', { level: 1, name: /não foi encontrada/i }),
    ).toBeInTheDocument();
  });

  it('mantém o Ateliê só no menu, fora da Home', () => {
    const { container } = renderRoute('/');
    const nav = screen.getByRole('navigation', { name: /navegação principal/i });
    const navLinks = [...nav.querySelectorAll('a.rj-nav__link')];
    expect(navLinks.at(-1)).toHaveTextContent('Ateliê');
    expect(navLinks.at(-1)).toHaveAttribute('href', '/atelie/');

    // A galeria saiu da Home; a última seção volta a ser a de contato.
    expect(container.querySelector('#atelie')).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: 'Ateliê' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /explorar o ateliê/i })).not.toBeInTheDocument();
    const sections = container.querySelectorAll('.rj-home > section');
    expect(sections[sections.length - 1]).toHaveAttribute('id', 'contato');
  });

  it('abre a página provisória do Ateliê sem 404', () => {
    renderRoute('/atelie/');
    expect(screen.getByRole('heading', { level: 1, name: 'Ateliê' })).toBeInTheDocument();
    expect(screen.getByText(/estará disponível em breve/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /destacar obra/i })).toHaveLength(5);
    expect(screen.getByRole('link', { name: /voltar ao início/i })).toHaveAttribute('href', '/');
    expect(screen.queryByText(/esta página não foi/i)).not.toBeInTheDocument();
  });

  it('abre o Shopping JOIN como vitrine de curadoria, sem compra ativa', () => {
    renderRoute('/shopping');
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /seu estilo\. suas escolhas\. suas regras\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explorar a loja/i })).toHaveAttribute(
      'href',
      '#ferramentas',
    );
    expect(screen.getByRole('link', { name: /ver categorias/i })).toHaveAttribute(
      'href',
      '#arquivo',
    );
    const tabs = within(screen.getByRole('tablist', { name: /universos do shopping join/i }));
    expect(
      tabs
        .getAllByRole('tab')
        .map((tab) => tab.querySelector('.rj-folder-card__label').textContent),
    ).toEqual([
      'Ferramentas Digitais',
      'Papelaria & Impressos',
      'Ateliê JOIN',
      'JOIN Active',
      'Lifestyle JOIN',
    ]);
    // Sem a vitrine duplicada "Seleção JOIN"; o Meu Dinheiro segue entre as ferramentas.
    expect(screen.queryByText(/por onde começar/i)).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: /ferramentas em destaque/i })).getByRole('article', {
        name: /meu dinheiro/i,
      }),
    ).toBeInTheDocument();
    // Seção editorial antiga removida; sem categorias duplicadas.
    expect(screen.queryByText(/personalidade também é produto/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^personalizados$/i)).not.toBeInTheDocument();
    // Meu Dinheiro com o preço atualizado; papelaria sem valores nem prazos.
    expect(screen.getByText('R$ 47')).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: /seleção de papelaria/i })).queryByText(/R\$/),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/dias úteis/i)).not.toBeInTheDocument();
    // Papelaria reduzida a 5 destaques, com caminho para o catálogo completo.
    expect(
      within(screen.getByRole('list', { name: /seleção de papelaria/i })).getAllByRole('article'),
    ).toHaveLength(5);
    expect(screen.getByRole('link', { name: /ver toda a papelaria/i })).toHaveAttribute(
      'href',
      '/shopping/papelaria-impressos',
    );
    expect(screen.getByRole('link', { name: /ver todas as ferramentas/i })).toHaveAttribute(
      'href',
      '/shopping/ferramentas-digitais',
    );
    for (const link of screen.getAllByRole('link', { name: /ver produto/i })) {
      expect(link.getAttribute('href')).toMatch(
        /^https:\/\/shopping\.renatajoin\.com\/meu-dinheiro-minhas-regras\/$/,
      );
    }
    // Planners ainda indisponíveis: "Em breve", sem preço nem link de produto.
    const tools = screen.getByRole('list', { name: /ferramentas em destaque/i });
    expect(within(tools).getAllByText('Em breve', { selector: 'p' })).toHaveLength(2);
    expect(within(tools).queryByText(/R\$ (67|25)/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /comprar/i })).not.toBeInTheDocument();
  });

  it('abre a página própria de um universo em breve, sem produtos fictícios', () => {
    renderRoute('/shopping/join-active');
    expect(screen.getByRole('heading', { level: 1, name: 'JOIN Active' })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /avise-me quando chegar/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/5561992191272?text='),
    );
    expect(screen.getByRole('link', { name: /voltar ao shopping/i })).toHaveAttribute(
      'href',
      '/shopping',
    );
    // O brechó saiu da experiência pública: nem na navegação, nem como rota.
    expect(screen.queryByText(/rejoin brechó/i)).not.toBeInTheDocument();
  });

  it('não expõe mais o ReJOIN Brechó', () => {
    renderRoute('/shopping/rejoin-brecho');
    expect(
      screen.getByRole('heading', { level: 1, name: /esta página não foi encontrada/i }),
    ).toBeInTheDocument();
  });

  it('responde 404 para uma categoria inexistente do Shopping', () => {
    renderRoute('/shopping/nao-existe');
    expect(
      screen.getByRole('heading', { level: 1, name: /esta página não foi encontrada/i }),
    ).toBeInTheDocument();
  });

  it('leva o endereço antigo de Ferramentas para a página da categoria', () => {
    renderRoute('/ferramentas');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Ferramentas Digitais' }),
    ).toBeInTheDocument();
  });

  it('entrega uma página 404 útil', () => {
    renderRoute('/rota-inexistente');
    expect(
      screen.getByRole('heading', { level: 1, name: /esta página não foi encontrada/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /voltar ao início/i })).toBeInTheDocument();
  });

  it('renderiza o case TED TEC com narrativa e caminhos de contato', () => {
    renderRoute('/clientes/ted-tec');
    expect(
      screen.getByRole('heading', { level: 1, name: /da identidade à experiência digital/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /nem todo problema visual é visual/i }),
    ).toBeInTheDocument();
    const whatsappLinks = screen.getAllByRole('link', { name: /no WhatsApp/i });
    expect(whatsappLinks).toHaveLength(3);
    whatsappLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', 'https://wa.me/5561992191272');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
    expect(screen.queryByRole('link', { name: /agendar uma consulta/i })).not.toBeInTheDocument();
  });
});
