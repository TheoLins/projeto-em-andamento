const LOJAS_SAO_PEDRO = [
    {
        nomePainel: "Loja 1 (Matriz)",
        nomeModal: "Loja 1 (Matriz)",
        telefone: "551532634170",
        endereco: "R. Cel. Eugênio Motta, 713 - Centro, Boituva - SP, 18550-000",
        linkMaps: "https://maps.app.goo.gl/5Q5pREPy2HBJoXRM9"
    },
    {
        nomePainel: "Loja 2 (Pau D'Alho)",
        nomeModal: "Loja 2",
        telefone: "551533634636",
        endereco: "Av. Zélia de Lima Rosa, 1058 - Pau D'Alho, Boituva - SP, 18550-000",
        linkMaps: "https://share.google/4Mu2RcWTC1nqHr2nI"
    },
    {
        nomePainel: "Loja 3 (Jd. Primavera)",
        nomeModal: "Loja 3",
        telefone: "551533632526",
        endereco: "Av. Mário Pedro Vercellino, 59 - Jd Primavera, Boituva - SP, 18550-000",
        linkMaps: "https://share.google/XoTKOhmvcPIJkbcGj"
    },
    {
        nomePainel: "Loja 4 (Iperó)",
        nomeModal: "Loja 4",
        telefone: "551532661054",
        endereco: "Av. Paulo Antunes Moreira, 607 - Jardim Santa Cruz, Iperó - SP, 18560-000",
        linkMaps: "https://maps.app.goo.gl/SjvaUu5Dvk1bRTEL8"
    }
];

function gerarUrlMaps(loja) {
    if (loja && loja.linkMaps && !loja.linkMaps.includes("google.com\"")) {
        return loja.linkMaps;
    }
    if (loja && loja.endereco) {
        const destino = encodeURIComponent("São Pedro Materiais para Construção, " + loja.endereco);
        return "https://google.com" + destino;
    }
    return "https://google.com";
}


function gerarUrlWhats(telefone, mensagem) {
    return "https://wa.me/" + telefone + "?text=" + encodeURIComponent(mensagem);
}

// ================= GERENCIAMENTO DO CARRINHO E DADOS DO CLIENTE =================
const CHAVE_STORAGE = 'orcamento_sao_pedro_itens';
const CHAVE_CLIENTE = 'orcamento_sao_pedro_cliente';

function lerEstadoGlobal() {
    try {
        if (window.name && window.name.startsWith('SAO_PEDRO_DATA:')) {
            return JSON.parse(window.name.replace('SAO_PEDRO_DATA:', ''));
        }
    } catch (e) {}
    return null;
}

function gravarEstadoGlobal(itens, cliente) {
    try {
        const estado = {
            itens: itens !== undefined ? itens : obterItensOrcamento(),
            cliente: cliente !== undefined ? cliente : obterDadosCliente()
        };
        window.name = 'SAO_PEDRO_DATA:' + JSON.stringify(estado);
    } catch (e) {}
}

function obterItensOrcamento() {
    try {
        const salvoStorage = localStorage.getItem(CHAVE_STORAGE);
        if (salvoStorage) {
            const lista = JSON.parse(salvoStorage);
            if (Array.isArray(lista) && lista.length > 0) return lista;
        }
    } catch (e) {}

    const global = lerEstadoGlobal();
    if (global && Array.isArray(global.itens)) {
        return global.itens;
    }
    return [];
}

function salvarItensOrcamento(itens) {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
    } catch (e) {}
    gravarEstadoGlobal(itens, undefined);
    atualizarPainelLateral();
}

function obterDadosCliente() {
    try {
        const salvoStorage = localStorage.getItem(CHAVE_CLIENTE);
        if (salvoStorage) {
            const dados = JSON.parse(salvoStorage);
            if (dados && (dados.nome || dados.telefone || dados.endereco)) return dados;
        }
    } catch (e) {}

    const global = lerEstadoGlobal();
    if (global && global.cliente) {
        return global.cliente;
    }
    return { nome: '', telefone: '', endereco: '' };
}

function salvarDadosCliente() {
    const inputNome = document.getElementById('clienteNomeOrcamento');
    const inputTel = document.getElementById('clienteTelOrcamento');
    const inputEnd = document.getElementById('clienteEndOrcamento');
    const dados = {
        nome: inputNome ? inputNome.value.trim() : '',
        telefone: inputTel ? inputTel.value.trim() : '',
        endereco: inputEnd ? inputEnd.value.trim() : ''
    };
    try {
        localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(dados));
    } catch (e) {}
    gravarEstadoGlobal(undefined, dados);
    atualizarLinksWhatsAppPainel();
}

function adicionarItemOrcamento(codigo, nome, embalagem) {
    const itens = obterItensOrcamento();
    // Agora compara também a embalagem para não misturar 900 ml com 3,6 L
    const existente = itens.find(item => 
        item.nome === nome && 
        item.codigo === codigo && 
        item.embalagem === (embalagem || '')
    );

    if (existente) {
        existente.qtd += 1;
    } else {
        itens.push({
            codigo: codigo || '-',
            nome: nome,
            embalagem: embalagem || '',
            qtd: 1
        });
    }
    salvarItensOrcamento(itens);
    abrirPainelLateral();
}

window.alterarQuantidadeItem = function(index, delta) {
    const itens = obterItensOrcamento();
    if (!itens[index]) return;

    itens[index].qtd += delta;
    if (itens[index].qtd <= 0) {
        itens.splice(index, 1);
    }
    salvarItensOrcamento(itens);
};

window.limparOrcamento = function() {
    try {
        localStorage.removeItem(CHAVE_STORAGE);
    } catch (e) {}
    gravarEstadoGlobal([], undefined);
    atualizarPainelLateral();
};

// ================= SUBSTITUI "SOB CONSULTA" PELO BOTÃO "+ ADICIONAR AO ORÇAMENTO" =================
function transformarSobConsultaEmBotoes() {
    const linhasPreco = document.querySelectorAll('.linha-preco');

    linhasPreco.forEach((linha) => {
        const strong = linha.querySelector('strong');
        if (!strong) return;

        const texto = strong.textContent.trim().toLowerCase();
        if (texto === 'sob consulta' || texto === 'sobre consulta') {
            const card = linha.closest('.card-produto, .produto-card');
            const nomeProduto = card ? (card.querySelector('h3')?.textContent.trim() || 'Produto') : 'Produto';
            const codigoProduto = card ? (card.querySelector('.codigo-produto')?.textContent.replace(/cód\.?/i, '').trim() || '') : '';
            const embalagem = linha.querySelector('span')?.textContent.trim() || '';

            const btnAdd = document.createElement('button');
            btnAdd.type = 'button';
            btnAdd.className = 'btn-add-orcamento';
            btnAdd.innerHTML = '<span>+</span> Adicionar ao Orçamento';

            btnAdd.addEventListener('click', (e) => {
                e.preventDefault();
                adicionarItemOrcamento(codigoProduto, nomeProduto, embalagem);

                const textoOriginal = btnAdd.innerHTML;
                btnAdd.innerHTML = '✔ Adicionado!';
                btnAdd.classList.add('adicionado');
                setTimeout(() => {
                    btnAdd.innerHTML = textoOriginal;
                    btnAdd.classList.remove('adicionado');
                }, 900);
            });

            strong.replaceWith(btnAdd);
        }
    });
}

// ================= PAINEL LATERAL DIREITO (COMPACTO + DADOS DO CLIENTE) =================
function criarPainelLateral() {
    if (document.getElementById('painelOrcamentoDireita')) return;

    const botaoMinimizado = document.createElement('button');
    botaoMinimizado.id = 'btnAbrirPainelDireita';
    botaoMinimizado.type = 'button';
    botaoMinimizado.className = 'btn-aba-orcamento-direita';
    botaoMinimizado.innerHTML = '📋 Orçamento (<span id="badgeQtdDireita">0</span>)';
    botaoMinimizado.onclick = abrirPainelLateral;
    document.body.appendChild(botaoMinimizado);

    const clienteSalvo = obterDadosCliente();

    const htmlLojasPainel = LOJAS_SAO_PEDRO.map((loja, i) => `
        <div style="display:flex; gap:4px;">
            <a href="${gerarUrlWhats(loja.telefone, 'Olá! Gostaria de solicitar um orçamento.')}" data-telefone="${loja.telefone}" class="btn-whats-loja link-carrinho-whats" target="_blank" rel="noopener noreferrer">
                💬 ${loja.nomePainel}
            </a>
            <a href="${gerarUrlMaps(loja)}" target="_blank" rel="noopener noreferrer" class="link-maps" title="Ver Loja ${i + 1} no Google Maps" style="padding:4px 7px; margin:0; display:flex; align-items:center;">📍</a>

        </div>
    `).join('');

    const painel = document.createElement('aside');
    painel.id = 'painelOrcamentoDireita';
    painel.className = 'painel-orcamento-direita';
    painel.innerHTML = `
        <div class="painel-direita-topo">
            <div>
                <h3>📋 Seu Orçamento</h3>
                <small id="subtituloQtdDireita">0 itens adicionados</small>
            </div>
            <button type="button" class="btn-minimizar-painel" title="Minimizar" onclick="minimizarPainelLateral()">&raquo;</button>
        </div>

        <div id="listaItensCarrinhoContainer" class="painel-direita-lista"></div>

        <div class="painel-direita-rodape">
            <div class="campos-cliente-orcamento">
                <input type="text" id="clienteNomeOrcamento" placeholder="Seu nome" value="${(clienteSalvo.nome || '').replace(/"/g, '&quot;')}">
                <input type="tel" id="clienteTelOrcamento" placeholder="Seu WhatsApp / Telefone" value="${(clienteSalvo.telefone || '').replace(/"/g, '&quot;')}">
                <input type="text" id="clienteEndOrcamento" placeholder="Seu endereço / bairro" value="${(clienteSalvo.endereco || '').replace(/"/g, '&quot;')}">
            </div>

            <div class="acoes-pdf-carrinho">
                <button type="button" class="btn-gerar-pdf" onclick="baixarPDFOrcamento()">
                    📄 Gerar / Salvar PDF
                </button>
                <button type="button" class="btn-limpar-lista" onclick="limparOrcamento()">
                    🗑️ Limpar
                </button>
            </div>

            <p class="titulo-lojas-direita">Enviar para a loja mais próxima:</p>
            <div class="lista-lojas-compacta">
                ${htmlLojasPainel}
            </div>
        </div>
    `;
    document.body.appendChild(painel);

    document.getElementById('clienteNomeOrcamento').addEventListener('input', salvarDadosCliente);
    document.getElementById('clienteTelOrcamento').addEventListener('input', salvarDadosCliente);
    document.getElementById('clienteEndOrcamento').addEventListener('input', salvarDadosCliente);

    atualizarPainelLateral();
}

window.abrirPainelLateral = function() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    if (painel) painel.classList.add('aberto');
    if (aba) aba.style.display = 'none';
};

window.minimizarPainelLateral = function() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    const itens = obterItensOrcamento();
    if (painel) painel.classList.remove('aberto');
    if (aba && itens.length > 0) aba.style.display = 'flex';
};

function atualizarLinksWhatsAppPainel() {
    const painel = document.getElementById('painelOrcamentoDireita');
    if (!painel) return;

    const itens = obterItensOrcamento();
    const cliente = obterDadosCliente();

    let cabecalhoCliente = '';
    if (cliente.nome || cliente.telefone || cliente.endereco) {
        const partes = [];
        if (cliente.nome) partes.push(`*Cliente:* ${cliente.nome}`);
        if (cliente.telefone) partes.push(`*Tel:* ${cliente.telefone}`);
        if (cliente.endereco) partes.push(`*Endereço:* ${cliente.endereco}`);
        cabecalhoCliente = partes.join('\n') + '\n\n';
    }

    // Inclui a embalagem (ex: 900 ml ou 3,6 L) na linha enviada ao WhatsApp
    const linhasTexto = itens.map(i => 
        `• ${i.qtd}x ${i.nome}${i.embalagem ? ' - ' + i.embalagem : ''} (Cód. ${i.codigo})`
    ).join('\n');
    
    const mensagem = `Olá! Gostaria de solicitar um orçamento:\n\n${cabecalhoCliente}${linhasTexto}`;

    painel.querySelectorAll('.link-carrinho-whats').forEach(link => {
        const tel = link.getAttribute('data-telefone');
        if (tel) {
            link.setAttribute('href', gerarUrlWhats(tel, mensagem));
        }
    });
}

function atualizarPainelLateral() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    const container = document.getElementById('listaItensCarrinhoContainer');
    const subtitulo = document.getElementById('subtituloQtdDireita');
    const badge = document.getElementById('badgeQtdDireita');

    if (!painel || !container) return;

    const itens = obterItensOrcamento();
    const totalUnidades = itens.reduce((acc, item) => acc + item.qtd, 0);

    if (badge) badge.textContent = totalUnidades;
    if (subtitulo) {
        subtitulo.textContent = `${totalUnidades} ${totalUnidades === 1 ? 'item' : 'itens'} (${itens.length} ${itens.length === 1 ? 'produto' : 'produtos'})`;
    }

    if (itens.length === 0) {
        painel.classList.remove('aberto');
        if (aba) aba.style.display = 'none';
        container.innerHTML = '<p class="carrinho-vazio-msg">Nenhum produto adicionado.</p>';
        return;
    }

    if (!painel.classList.contains('aberto') && aba) {
        aba.style.display = 'flex';
    }

    container.innerHTML = itens.map((item, idx) => `
        <div class="linha-item-carrinho">
            <div class="dados-item-carrinho">
                <strong>${item.nome}${item.embalagem ? ' - ' + item.embalagem : ''}</strong>
                <small>Cód: ${item.codigo}</small>
            </div>
            <div class="controles-qtd-carrinho">
                <button type="button" onclick="alterarQuantidadeItem(${idx}, -1)">-</button>
                <span>${item.qtd}</span>
                <button type="button" onclick="alterarQuantidadeItem(${idx}, 1)">+</button>
            </div>
        </div>
    `).join('');

    atualizarLinksWhatsAppPainel();
}

// ================= GERAÇÃO DE PDF NATIVA NA PRÓPRIA PÁGINA (WINDOW.PRINT) =================
window.baixarPDFOrcamento = function() {
    const itens = obterItensOrcamento();
    if (itens.length === 0) {
        alert('Adicione pelo menos um produto antes de gerar o PDF.');
        return;
    }

    salvarDadosCliente();
    const cliente = obterDadosCliente();

    // CAMINHO DA SUA IMAGEM DO LOGOTIPO DO ORÇAMENTO
    const caminhoLogo = '../img/logo-sao-pedro.png';


    let areaImpressao = document.getElementById('areaImpressaoOrcamento');
    if (!areaImpressao) {
        areaImpressao = document.createElement('div');
        areaImpressao.id = 'areaImpressaoOrcamento';
        document.body.appendChild(areaImpressao);
    }

    let estiloPrint = document.getElementById('estiloImpressaoIsolada');
    if (!estiloPrint) {
        estiloPrint = document.createElement('style');
        estiloPrint.id = 'estiloImpressaoIsolada';
        estiloPrint.innerHTML = `
            #areaImpressaoOrcamento {
                display: none;
            }
                        @media print {
                html, body {
                    height: auto !important;
                    min-height: 0 !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                }
                body > *:not(#areaImpressaoOrcamento) {
                    display: none !important;
                }
                #areaImpressaoOrcamento {
                    display: block !important;
                    position: static !important;
                    width: 100% !important;
                    background: #ffffff !important;
                    color: #000000 !important;
                    padding: 15px !important;
                    box-sizing: border-box !important;
                }
                .pdf-cabecalho {
                    border-bottom: 2px solid #003380;
                    padding-bottom: 12px;
                    margin-bottom: 15px;
                    text-align: center;
                }
                .pdf-logo-topo {
                    max-width: 100%;
                    max-height: 75px;
                    height: auto;
                    margin-bottom: 8px;
                    display: inline-block;
                }
                .pdf-titulo-doc {
                    margin: 4px 0 2px 0;
                    font-size: 20px;
                    font-weight: bold;
                    letter-spacing: 1.5px;
                    color: #003380;
                    text-transform: uppercase;
                }
                .pdf-data-emissao {
                    margin: 0;
                    font-size: 12px;
                    color: #444;
                }
                .pdf-dados-cliente {
                    background: #f5f5f5 !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                    padding: 10px;
                    border: 1px solid #ddd;
                    margin-bottom: 15px;
                    font-size: 13px;
                    line-height: 1.5;
                }
                .pdf-tabela-itens {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                    font-size: 13px;
                }
                .pdf-tabela-itens tr {
                    break-inside: avoid;
                    page-break-inside: avoid;
                }
                .pdf-tabela-itens th,
                .pdf-tabela-itens td {
                    border: 1px solid #ccc;
                    padding: 8px;
                    text-align: left;
                }
                .pdf-tabela-itens th {
                    background-color: #eee !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
            }
        `;
        document.head.appendChild(estiloPrint);
    }

    const linhasTabela = itens.map(item =>
        '<tr>' +
            '<td style="text-align:center;"><strong>' + item.qtd + '</strong></td>' +
            '<td>' + item.codigo + '</td>' +
            '<td>' + item.nome + (item.embalagem ? ' (' + item.embalagem + ')' : '') + '</td>' +
        '</tr>'
    ).join('');

    areaImpressao.innerHTML =
        '<div class="pdf-cabecalho">' +
            '<img id="imgLogoPrint" src="' + caminhoLogo + '" alt="São Pedro Materiais para Construção" class="pdf-logo-topo">' +
            '<div class="pdf-titulo-doc">ORÇAMENTO</div>' +
            '<p class="pdf-data-emissao">Emitido em ' + new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</p>' +
        '</div>' +
        '<div class="pdf-dados-cliente">' +
            '<div><strong>Cliente:</strong> ' + (cliente.nome || 'Não informado') + '</div>' +
            '<div><strong>Telefone / WhatsApp:</strong> ' + (cliente.telefone || 'Não informado') + '</div>' +
            '<div><strong>Endereço:</strong> ' + (cliente.endereco || 'Não informado') + '</div>' +
        '</div>' +
                '<table class="pdf-tabela-itens">' +
            '<thead>' +
                '<tr>' +
                    '<th style="width: 60px; text-align:center;">QTD</th>' +
                    '<th style="width: 100px;">CÓDIGO</th>' +
                    '<th>DESCRIÇÃO DO PRODUTO</th>' +
                '</tr>' +
            '</thead>' +
            '<tbody>' + linhasTabela + '</tbody>' +
        '</table>';

    const executarImpressao = () => {
        const tituloOriginal = document.title;
        document.title = 'Orcamento_Sao_Pedro_Materiais';
        window.print();
        document.title = tituloOriginal;
    };

    // Garante que a imagem carregue antes de abrir a tela de PDF
    const imgLogo = document.getElementById('imgLogoPrint');
    if (imgLogo && !imgLogo.complete) {
        imgLogo.onload = executarImpressao;
        imgLogo.onerror = executarImpressao;
    } else {
        executarImpressao();
    }
};



// ================= CRIA O MODAL INDIVIDUAL AUTOMATICAMENTE =================
function garantirEstruturaModal() {
    let modal = document.getElementById('modalOrcamento');
    if (modal) return modal;

    const htmlLojasModal = LOJAS_SAO_PEDRO.map((loja) =>
        '<div class="item-loja">' +
            '<div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">' +
                '<a href="' + gerarUrlWhats(loja.telefone, 'Olá! Gostaria de solicitar um orçamento.') + '" data-telefone="' + loja.telefone + '" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">' +
                    '<span>💬</span> ' + loja.nomeModal +
                '</a>' +
              '<a href="' + gerarUrlMaps(loja) + '" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>' +

            '</div>' +
            '<div class="info-endereco">' +
                '<span>' + loja.endereco + '</span>' +
            '</div>' +
        '</div>'
    ).join('');

    modal = document.createElement('div');
    modal.id = 'modalOrcamento';
    modal.className = 'modal-overlay';
    modal.innerHTML =
        '<div class="modal-box">' +
            '<button class="btn-fechar-modal" type="button" onclick="fecharModal()">&times;</button>' +
            '<h3>Escolha a loja mais perto de você</h3>' +
            '<p class="modal-subtitulo" id="produtoSelecionadoTexto">Solicitar orçamento</p>' +
            '<div class="lista-lojas">' + htmlLojasModal + '</div>' +
        '</div>';

    document.body.appendChild(modal);
    return modal;
}

window.fecharModal = function() {
    const modal = document.getElementById('modalOrcamento');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('ativo');
    }
};

window.fecharModalFora = function(event) {
    const modal = document.getElementById('modalOrcamento');
    if (event && event.target === modal) {
        window.fecharModal();
    }
};

window.window.abrirModalLoja = function(nomeProduto, elementoReferencia) {
    const modal = garantirEstruturaModal();
    const caixaModal = modal.querySelector('.modal-box');
    const textoSubtitulo = document.getElementById('produtoSelecionadoTexto');
    const linksWhats = modal.querySelectorAll('.link-dinamico-whats');

    if (textoSubtitulo) {
        textoSubtitulo.textContent = nomeProduto ? `Orçamento: ${nomeProduto}` : 'Solicitar orçamento';
    }

    const mensagem = nomeProduto
        ? `Olá! Gostaria de solicitar um orçamento para: ${nomeProduto}`
        : 'Olá! Gostaria de solicitar um orçamento.';

    linksWhats.forEach((link) => {
        const telefone = link.getAttribute('data-telefone');
        if (telefone) {
            link.setAttribute('href', gerarUrlWhats(telefone, mensagem));
        }
    });

    modal.style.display = 'flex';
    modal.classList.add('ativo');

    // Se estiver FORA do iframe (tela cheia no celular), fixa na tela
    if (window.self === window.top) {
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        if (caixaModal) caixaModal.style.marginTop = '0px';
    } else {
        // Se estiver DENTRO do iframe (PC), posiciona onde a tela está agora e pede sincronização
        document.body.style.position = 'relative';
        modal.style.position = 'absolute';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.alignItems = 'flex-start';
        modal.style.justifyContent = 'center';

        if (caixaModal && elementoReferencia) {
            const card = elementoReferencia.closest('.produto-card, .card-produto') || elementoReferencia;
            const rectProduto = card.getBoundingClientRect();
            const rectBody = document.body.getBoundingClientRect();
            const distanciaDoTopo = Math.round(rectProduto.top - rectBody.top);
            caixaModal.style.marginTop = Math.max(15, distanciaDoTopo - 40) + 'px';
        }
        window.parent.postMessage({ tipo: 'PEDIR_POSICAO_ORCAMENTO' }, '*');
    }
};

// ================= INICIALIZAÇÃO E EVENTOS DE CLIQUE =================
document.addEventListener('DOMContentLoaded', () => {
    transformarSobConsultaEmBotoes();
    criarPainelLateral();
    ativarFlutuanteMobile();
    const modal = garantirEstruturaModal();

    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-fechar-modal') || e.target === modal) {
            e.preventDefault();
            window.fecharModal();
            return;
        }

        const botao = e.target.closest('.btn-orcamento, button, a');
        if (!botao) return;

        if (botao.textContent.trim().toLowerCase().includes('solicitar orçamento')) {
            e.preventDefault();

            const card = botao.closest('.produto-card, .card-produto') || botao.parentElement;
            const tituloProduto = card ? (card.querySelector('h3')?.textContent.trim() || '') : '';

            window.abrirModalLoja(tituloProduto, card);
        }
    });

// ================= FAZ O BOTÃO E O PAINEL ACOMPANHAREM A ROLAGEM (PC, CELULAR E FILE://) =================
function ativarFlutuanteMobile() {
    const estiloMobile = document.createElement('style');
    estiloMobile.innerHTML = `
        #btnAbrirPainelDireita {
            position: fixed !important;
            right: 16px !important;
            bottom: 20px !important;
            top: auto !important;
            height: auto !important;
            width: auto !important;
            z-index: 9998 !important;
        }
        #painelOrcamentoDireita {
            display: none !important;
            position: fixed !important;
            right: 16px !important;
            top: 20px !important;
            width: 340px !important;
            max-width: 92vw !important;
            height: auto !important;
            max-height: 85vh !important;
            overflow: hidden !important;
            border-radius: 10px !important;
            box-shadow: 0 8px 25px rgba(0,0,0,0.25) !important;
            z-index: 9999 !important;
        }
        #painelOrcamentoDireita.aberto {
            display: flex !important;
            flex-direction: column !important;
        }
        #listaItensCarrinhoContainer {
            flex: 1 1 auto !important;
            overflow-y: auto !important;
            max-height: 32vh !important;
            min-height: 60px !important;
        }
        @media print {
            #btnAbrirPainelDireita,
            #painelOrcamentoDireita,
            #painelOrcamentoDireita.aberto {
                display: none !important;
            }
        }
    `;
    document.head.appendChild(estiloMobile);

    function aplicarPosicaoRecebida(dados) {
        const painel = document.getElementById('painelOrcamentoDireita');
        const botao = document.getElementById('btnAbrirPainelDireita');
        const modal = document.getElementById('modalOrcamento');
        const itens = obterItensOrcamento();

        // 1. Botão flutuante "Orçamento (X)"
        if (botao) {
            if (itens.length > 0 && (!painel || !painel.classList.contains('aberto'))) {
                botao.style.setProperty('display', 'flex', 'important');
                const alturaBotao = botao.offsetHeight || 42;
                botao.style.setProperty('position', 'absolute', 'important');
                botao.style.setProperty('transform', 'none', 'important');
                botao.style.setProperty('bottom', 'auto', 'important');
                botao.style.setProperty('top', Math.max(15, dados.baseVisivel - alturaBotao - 20) + 'px', 'important');
            } else {
                botao.style.setProperty('display', 'none', 'important');
            }
        }

        // 2. Painel lateral do orçamento
        if (painel && painel.classList.contains('aberto')) {
            const alturaPainel = painel.offsetHeight || 380;
            const topoMaximo = Math.max(15, dados.alturaIframe - alturaPainel - 15);
            const topoFinal = Math.min(Math.max(15, dados.topoVisivel + 15), topoMaximo);

            painel.style.setProperty('position', 'absolute', 'important');
            painel.style.setProperty('transform', 'none', 'important');
            painel.style.setProperty('bottom', 'auto', 'important');
            painel.style.setProperty('top', topoFinal + 'px', 'important');
            painel.style.setProperty('height', 'auto', 'important');
            painel.style.setProperty('max-height', Math.min(dados.alturaJanela - 30, 560) + 'px', 'important');
        }

        // 3. Modal "Escolha a loja mais perto de você"
        if (modal && modal.classList.contains('ativo')) {
            const caixaModal = modal.querySelector('.modal-box');
            if (caixaModal) {
                const alturaModal = caixaModal.offsetHeight || 340;
                const centroVisivel = dados.topoVisivel + Math.max(15, (dados.alturaJanela - alturaModal) / 2);
                const topoMaximoModal = Math.max(15, dados.alturaIframe - alturaModal - 15);
                const topoFinalModal = Math.min(Math.max(15, centroVisivel), topoMaximoModal);

                caixaModal.style.setProperty('margin-top', topoFinalModal + 'px', 'important');
            }
        }
    }

    window.addEventListener('message', (event) => {
        if (event.data && event.data.tipo === 'SINCRONIZAR_ORCAMENTO_SCROLL') {
            aplicarPosicaoRecebida(event.data);
        }
    });

    // 1) Se estiver DENTRO de um iframe (PC ou celular), pede a posição ao index_presente.html
    if (window.self !== window.top) {
        const pedirPosicao = () => window.parent.postMessage({ tipo: 'PEDIR_POSICAO_ORCAMENTO' }, '*');
        pedirPosicao();
        document.addEventListener('click', () => setTimeout(pedirPosicao, 40));
    } else {
        // 2) Se estiver FORA do iframe (tela cheia no celular), acompanha a rolagem e o zoom/teclado do celular
        const ajustarTelaCheiaMobile = () => {
            const painel = document.getElementById('painelOrcamentoDireita');
            const botao = document.getElementById('btnAbrirPainelDireita');
            const itens = obterItensOrcamento();
            const vv = window.visualViewport;
            const alturaVisivel = vv ? vv.height : window.innerHeight;
            const topoOffset = vv ? vv.offsetTop : 0;

            if (botao) {
                if (itens.length > 0 && (!painel || !painel.classList.contains('aberto'))) {
                    botao.style.setProperty('display', 'flex', 'important');
                    botao.style.setProperty('position', 'fixed', 'important');
                    botao.style.setProperty('bottom', '16px', 'important');
                    botao.style.setProperty('top', 'auto', 'important');
                } else {
                    botao.style.setProperty('display', 'none', 'important');
                }
            }

            if (painel && painel.classList.contains('aberto')) {
                painel.style.setProperty('position', 'fixed', 'important');
                painel.style.setProperty('top', (topoOffset + 10) + 'px', 'important');
                painel.style.setProperty('height', 'auto', 'important');
                painel.style.setProperty('max-height', (alturaVisivel - 20) + 'px', 'important');
            }
        };

        window.addEventListener('scroll', ajustarTelaCheiaMobile, { passive: true });
        window.addEventListener('resize', ajustarTelaCheiaMobile, { passive: true });
        if (window.visualViewport) {
            window.visualViewport.addEventListener('scroll', ajustarTelaCheiaMobile, { passive: true });
            window.visualViewport.addEventListener('resize', ajustarTelaCheiaMobile, { passive: true });
        }
        document.addEventListener('click', () => setTimeout(ajustarTelaCheiaMobile, 40));
        ajustarTelaCheiaMobile();
    }

}

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.fecharModal();
            window.minimizarPainelLateral();
        }
    });
});
