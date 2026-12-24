// ================= CONTROLE DO IFRAME E BARRA DE BUSCA =================
const iframe = document.getElementById('conteudo-frame');
const vitrineInicial = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');

// Injeta o CSS responsável por esconder menus/carrossel/ícones no celular e adicionar a palavra "Início" sem alterar o logo
if (!document.getElementById('estilo-mobile-pagina-aberta')) {
    const styleMobile = document.createElement('style');
    styleMobile.id = 'estilo-mobile-pagina-aberta';
    styleMobile.textContent = `
        .etiqueta-inicio-logo {
            display: none;
        }

               @media (max-width: 950px) {
            /* Esconde o botão azul "Início" no celular tanto em pé quanto deitado */
            #btnInicioTopo {
                display: none !important;
            }

            .logo-botao-mobile {
                cursor: pointer !important;
            }

            /* Posiciona a palavra "Início" bem no centro da casinha laranja */
            .etiqueta-inicio-logo {
                display: block !important;
                position: absolute !important;
                bottom: 40% !important;
                left: 12.5% !important;
                transform: translateX(-50%) !important;
                font-size: 7px !important;
                font-weight: bold !important;
                color: #ffffff !important;
                background: transparent !important;
                padding: 0 !important;
                pointer-events: none !important;
                line-height: 1 !important;
                z-index: 9999 !important;
                white-space: nowrap !important;
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
            }

            body.pagina-aberta-mobile nav,
            body.pagina-aberta-mobile .menu-principal,
            body.pagina-aberta-mobile .menu-categorias,
            body.pagina-aberta-mobile .categorias-container,
            body.pagina-aberta-mobile .categoria-card,
            body.pagina-aberta-mobile .carrossel-container,
            body.pagina-aberta-mobile .slideshow-container,
            body.pagina-aberta-mobile .barra-orcamento,
            body.pagina-aberta-mobile .whatsapp-banner {
                display: none !important;
            }
            
            body.pagina-aberta-mobile #conteudo-frame {
                display: block !important;
                width: 100%;
                margin-top: 0 !important;
            }
        }
    `;
    document.head.appendChild(styleMobile);
}

function abrirNoIframe(url) {
    if (vitrineInicial) {
        vitrineInicial.style.display = 'none';
    }
    if (searchInput) {
        searchInput.value = '';
    }
    if (iframe) {
        iframe.style.height = '100px'; // Reseta a altura antes de carregar a nova página
        iframe.src = url;
        iframe.style.display = 'block';
        iframe.classList.add('ativo');
    }

    // No celular, esconde os menus/banners deixando apenas o topo e a página aberta logo abaixo
        if (window.innerWidth <= 950) {
        document.body.classList.add('pagina-aberta-mobile');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

}

// Aplica a altura exata enviada pelo ajusta-iframe.js sem somar pixels extras
window.addEventListener('message', (event) => {
    if (event.data && event.data.tipo === 'alturaIframe') {
        if (iframe && iframe.classList.contains('ativo')) {
            iframe.style.height = event.data.valor + 'px';
        }
    }
});

// Esconde a barra de pesquisa duplicada dentro da página carregada no iframe
if (iframe) {
    iframe.addEventListener('load', () => {
        try {
            const docInterno = iframe.contentDocument || iframe.contentWindow.document;
            const containerInterno = docInterno.querySelector('.barra-busca-container');
            if (containerInterno) {
                containerInterno.style.display = 'none';
            }
        } catch (err) {
            console.warn('Acesso ao iframe restrito pelo navegador:', err);
        }
    });
}

// Função central para voltar à página inicial sem recarregar
function voltarParaPaginaInicial(e) {
    if (e) e.preventDefault();

    document.body.classList.remove('pagina-aberta-mobile');

    if (iframe) {
        iframe.style.display = 'none';
        iframe.src = 'about:blank';
        iframe.classList.remove('ativo');
    }
    if (vitrineInicial) {
        vitrineInicial.style.display = 'grid';
    }
    if (searchInput) {
        searchInput.value = '';
        renderGrid(listaProdutos);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Mantém o botão Início funcionando normalmente no PC
const btnInicio = document.getElementById('btnInicioTopo');
if (btnInicio) {
    btnInicio.addEventListener('click', voltarParaPaginaInicial);
}

// ================= LÓGICA DO CARROSSEL DO TOPO =================
let indiceAtual = 0;
const slides = document.querySelectorAll('.slide-produto');
let intervaloAutomatico;

function mostrarSlide(index) {
    if (slides.length === 0) return;

    slides.forEach(slide => slide.classList.remove('ativo'));

    if (index >= slides.length) {
        indiceAtual = 0;
    } else if (index < 0) {
        indiceAtual = slides.length - 1;
    } else {
        indiceAtual = index;
    }

    slides[indiceAtual].classList.add('ativo');
}

function mudarSlide(direcao) {
    mostrarSlide(indiceAtual + direcao);
    reiniciarTempo();
}

function iniciarCarrossel() {
    intervaloAutomatico = setInterval(() => {
        mostrarSlide(indiceAtual + 1);
    }, 4000);
}

function reiniciarTempo() {
    clearInterval(intervaloAutomatico);
    iniciarCarrossel();
}

// ================= LISTA E VITRINE DE PRODUTOS =================
const listaProdutos = [
    { nome: "DUCHA 4T BELLA DUCHA 220V 6800W BRANCA LORENZETTI", preco: 104.90, imagem: "img/bella_ducha_4t_220v_6800w.jpg" },
    { nome: "CIMENTO CP2 50KG SUPREMO", preco: 36.99, imagem: "img/cimento_cp2_50kg_supremo.jpg" },
    { nome: "CIMENTO CP2 50 KG VOTORAN", preco: 38.99, imagem: "img/cimento_cp2_50kg_votoram.jpg" },
    { nome: "CARRINHO DE MAO CINZA TRAMONTINA", preco: 499.90, imagem: "img/carrinho_de_mao_tramontina_sinza.jpg" },
    { nome: "CARRINHO DE MAO VERMELHO", preco: 149.90, imagem: "img/carrinho_de_mao_vermelho.jpg" },
    { nome: "ABAFADOR RUIDOS CONCHA SPA-3 DELTAPLUS", preco: 36.90, imagem: "img/abafador_01.jpg" },
    { nome: "ABRACADEIRA ACO LAMPADA FLUORESCENTE 20/40W", preco: 2.40, imagem: "img/abracadeira_01.jpg" },
    { nome: "ABRACADEIRA ANTENA INCA", preco: 5.99, imagem: "img/abracadeira_02.jpg" },
    { nome: "ABRACADEIRA CINTA PERFURADA ACO 10MT", preco: 34.00, imagem: "img/abracadeira_03.jpg" },
    { nome: "ABRACADEIRA ENCAIXE TUBO PVC SOLDA 25MM TIGRE", preco: 15.90, imagem: "img/abracadeira_04.jpg" },
    { nome: "ABRACADEIRA NYLON 2,5X100MM PCT BRANCA FERJA", preco: 8.80, imagem: "img/abracadeira_05.jpg" },
    { nome: "ALICATE BOMBA DAGUA 10 TRAMONTINA", preco: 84.90, imagem: "img/alicate_bomba_dagua_10_tramontina.jpg" },
    { nome: "TUBO SOLDAVEL 25MM 6 METROS KRONA", preco: 31.90, imagem: "img/tubosoldavel_25mm_6_metros_krona.jpg" },
    { nome: "TUBO ESGOTO 100 MM KRONA", preco: 141.90, imagem: "img/tubo_esgoto_100_mm_krona.jpg" },
    { nome: "ASSENTO SANITARIO ALMOFADADO EMBORRACHADO BRANCO ASTRA", preco: 114.90, imagem: "img/assento_almofadado_astra_01.jpg" },
    { nome: "BACIA CAIXA ACOPLADA ONE BRANCA LORENZETTI", preco: 499.90, imagem: "img/bacia_caixa_acoplada_lorenzet_01.jpg" },
    { nome: "DISCO CORTE ACO 4 POL REMAX", preco: 3.99, imagem: "img/disco_corte_aco_4_pol_remax.jpg" }
];

const productsGrid = document.getElementById('productsGrid');

if (productsGrid) {
    productsGrid.style.display = 'grid';
    productsGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
    productsGrid.style.gap = '20px';
    productsGrid.style.padding = '20px';
    productsGrid.style.fontFamily = 'Arial, sans-serif';
}

function renderGrid(produtos) {
    if (!productsGrid) return;
    productsGrid.innerHTML = '';
    
    if (produtos.length === 0) {
        productsGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #888;">Nenhum produto encontrado.</div>';
        return;
    }

    produtos.forEach((item, index) => {
        const card = document.createElement('div');
        card.style.border = '1px solid #e0e0e0';
        card.style.borderRadius = '8px';
        card.style.padding = '16px';
        card.style.backgroundColor = '#ffffff';
        card.style.position = 'relative';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.justifyContent = 'space-between';
        card.style.boxShadow = '0 2px 4px rgba(0,0,0,0.02)';
        
        const precoFormatado = item.preco.toFixed(2).replace('.', ',');
        const codigoProduto = 9100100 + index;

        card.innerHTML = 
            '<span style="position: absolute; top: 12px; right: 12px; background-color: #0c1b9e; color: white; font-size: 10px; font-weight: bold; padding: 3px 6px; border-radius: 4px; text-transform: uppercase;">Preços podem variar</span>' +
            '<div style="width: 100%; height: 150px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; margin-top: 15px;">' +
                '<img src="' + item.imagem + '" alt="' + item.nome + '" style="max-width: 100%; max-height: 100%; object-fit: contain;">' +
            '</div>' +
            '<h3 style="font-size: 13px; color: #333; font-weight: 500; margin: 0 0 6px 0; min-height: 36px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">' +
                item.nome +
            '</h3>' +
            '<span style="font-size: 11px; color: #888; display: block; margin-bottom: 6px;">Cód. ' + codigoProduto + '</span>' +
            '<div style="display: flex; align-items: center; gap: 2px; margin-bottom: 15px;">' +
            '<span style="color: #ff9800; font-size: 14px;">★★★★★</span>' +
            '<span style="font-size: 11px; color: #666; margin-left: 4px;">(5)</span>' +
        '</div>' +
        '<div>' +
            '<div style="font-size: 18px; font-weight: bold; color: #222;">' +
                'R$ ' + precoFormatado + ' <span style="font-size: 12px; font-weight: normal; color: #555;">cada</span>' +
            '</div>' +
        '</div>';

        productsGrid.appendChild(card);
    });
}

// ================= BUSCA UNIFICADA (PÁGINA INICIAL + IFRAME) =================
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value;
        const iframeAberto = iframe && iframe.classList.contains('ativo') && iframe.style.display !== 'none';

        if (iframeAberto) {
            try {
                const docInterno = iframe.contentDocument || iframe.contentWindow.document;
                const inputInterno = docInterno.querySelector('#searchInput, input[type="search"], input[type="text"]');

                if (inputInterno) {
                    inputInterno.value = term;
                    inputInterno.dispatchEvent(new Event('input', { bubbles: true }));
                }
            } catch (err) {
                console.warn('Não foi possível filtrar dentro do iframe:', err);
            }
        } else {
            document.querySelectorAll('.categoria-card').forEach(c => c.classList.remove('ativo'));
            const filtered = listaProdutos.filter(item =>
                item.nome.toLowerCase().includes(term.toLowerCase())
            );
            renderGrid(filtered);
        }
    });
}

// ================= EFEITO QUADRINHOS NO LOGO DO TOPO =================
function iniciarLogoQuadrinhos() {
    const gridOverlay = document.getElementById('logoGridOverlay');
    if (!gridOverlay) return;

    const cols = 20;
    const rows = 4;
    gridOverlay.innerHTML = '';

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const tile = document.createElement('div');
            tile.classList.add('logo-tile');
            tile.dataset.row = r;
            tile.dataset.col = c;
            gridOverlay.appendChild(tile);
        }
    }

    const tiles = gridOverlay.querySelectorAll('.logo-tile');
    requestAnimationFrame(() => {
        tiles.forEach((tile) => {
            const r = parseInt(tile.dataset.row, 10);
            const c = parseInt(tile.dataset.col, 10);
            const atraso = (r * 90) + (c * 15);

            setTimeout(() => {
                tile.classList.add('revelado');
            }, atraso);
        });
    });
}

// ================= FUNÇÃO DA LUPA NOS PRODUTOS =================
function iniciarLupaProdutos(zoom = 2.5) {
    // Injeta o estilo da lupa automaticamente na página
    if (!document.getElementById('estilo-lupa-global')) {
        const style = document.createElement('style');
        style.id = 'estilo-lupa-global';
        style.textContent = '#lupa-global { position: fixed; border: 3px solid #ff6600; border-radius: 50%; width: 170px; height: 170px; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45); pointer-events: none; display: none; background-repeat: no-repeat; background-color: #ffffff; z-index: 999999; }';
        document.head.appendChild(style);
    }

    // Cria o círculo da lupa no body caso ainda não exista
    let lupa = document.getElementById('lupa-global');
    if (!lupa) {
        lupa = document.createElement('div');
        lupa.id = 'lupa-global';
        document.body.appendChild(lupa);
    }

    // Monitora o movimento do mouse sobre qualquer produto
    document.addEventListener('mousemove', function(e) {
        const img = e.target.closest('img');

        // Ignora logotipos, ícones de categoria e imagens pequenas
        if (
            !img ||
            img.src.includes('icone_') ||
            img.src.includes('logo') ||
            img.width < 90
        ) {
            lupa.style.display = 'none';
            return;
        }

        const rect = img.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
            lupa.style.display = 'none';
            return;
        }

        img.style.cursor = 'crosshair';
        lupa.style.display = 'block';
        lupa.style.backgroundImage = "url('" + img.src + "')";
        lupa.style.backgroundSize = (rect.width * zoom) + 'px ' + (rect.height * zoom) + 'px';

        const metade = lupa.offsetWidth / 2;
        lupa.style.left = (e.clientX - metade) + 'px';
        lupa.style.top = (e.clientY - metade) + 'px';

        const bgX = (x * zoom) - metade;
        const bgY = (y * zoom) - metade;
        lupa.style.backgroundPosition = '-' + bgX + 'px -' + bgY + 'px';
    });
}

// ================= INICIALIZAÇÃO E CONTROLE DO IFRAME =================
document.addEventListener('DOMContentLoaded', () => {
    iniciarCarrossel();
    iniciarLogoQuadrinhos();
    renderGrid(listaProdutos);
    iniciarLupaProdutos(2.5); // Ativa a lupa em todos os produtos (2.5x de zoom)

    // Ativa o logotipo "São Pedro" como botão Início no celular sem alterar seu visual
    const alvoLogo = document.getElementById('logoGridOverlay') || document.querySelector('header svg, .logo-box, .logo-container');
    if (alvoLogo) {
        const containerLogo = alvoLogo.id === 'logoGridOverlay' ? alvoLogo.parentElement : alvoLogo;
        if (getComputedStyle(containerLogo).position === 'static') {
            containerLogo.style.position = 'relative';
        }
        containerLogo.classList.add('logo-botao-mobile');

        if (!containerLogo.querySelector('.etiqueta-inicio-logo')) {
            const spanInicio = document.createElement('span');
            spanInicio.className = 'etiqueta-inicio-logo';
            spanInicio.textContent = 'Início';
            containerLogo.appendChild(spanInicio);
        }

        containerLogo.addEventListener('click', function(e) {
            if (window.innerWidth <= 950) {
                voltarParaPaginaInicial(e);
            }
        });
    }

    // Controle dos LINKS DO MENU e CARDS DE CATEGORIA
    const linksMenu = document.querySelectorAll('.submenu a, .submenu-lateral a, .categoria-card');
    linksMenu.forEach(link => {
        link.setAttribute('target', 'conteudo-frame');
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href !== '#' && !href.startsWith('#')) {
                e.preventDefault();
                abrirNoIframe(href);
            }
        });
    });
});
