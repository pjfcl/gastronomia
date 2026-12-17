/**
 * Caldo de Sabores — app.js
 * Motor estático para navegação a 2 níveis (Secção -> Categoria -> Documentos),
 * renderização de Markdown + YAML Frontmatter (Curto e Estendido para Receitas)
 * e pesquisa global por palavra-chave.
 */

const SECTIONS = [
    {
        id: 'oficio',
        number: '01',
        title: 'Ofício',
        subtitle: 'Notas do Artífice • Registo Auto-Etnográfico',
        description: 'Notas do artífice. Registo auto-etnográfico do quotidiano na cozinha profissional, códigos de bancada e disciplina do trabalho.',
        cta: 'Diários de Campo'
    },
    {
        id: 'receitas',
        number: '02',
        title: 'Receitas',
        subtitle: 'Arquivo Técnico • Rigor Métrico & Memória',
        description: 'Fichas técnicas estruturadas em Markdown com suporte a ingredientes formatados para futura interoperabilidade Meal-Master.',
        cta: 'Arquivo Técnico'
    },
    {
        id: 'produtos',
        number: '03',
        title: 'Produtos',
        subtitle: 'Matéria & Origem • Sazonalidade & Aproveitamento',
        description: 'O terroir, a permacultura, a soberania alimentar e a ética do aproveitamento integral na bancada.',
        cta: 'Matéria-Prima'
    },
    {
        id: 'locais',
        number: '04',
        title: 'Locais',
        subtitle: 'Topografias & Território • Geografias de Trabalho',
        description: 'Geografias de trabalho, paisagens costeiras, serranas e urbanas como enquadramento cultural e gastronómico.',
        cta: 'Território'
    },
    {
        id: 'sobre',
        number: '05',
        title: 'Sobre',
        subtitle: 'Fundamentos & Método • Culinária Integral & P.A.R.T.E.',
        description: 'O manifesto deste espaço, nota biográfica do autor, princípios de Cozinha Integral e o Protocolo P.A.R.T.E.',
        cta: 'Fundamentos'
    }
];

/**
 * Fallback de índice estático (usado caso manifest.json não exista ainda).
 * Para automatizar via Chez Scheme, gera um ficheiro manifest.json na raiz
 * com um array de caminhos relativos, ex.: ["md/receitas/fundo_galinha.md", ...]
 * ou objetos já pré-processados.
 */
const DEFAULT_FILES = [
    'md/receitas/fundo_galinha.md',
    'md/sobre/autor.md',
    'md/sobre/site.md',
    'md/sobre/integral.md',
    'md/sobre/protocolo.md'
];

const state = {
    docs: [],
    loaded: false,
    route: { type: 'home', section: null, category: null, slug: null, query: '' }
};

/* ==========================================================================
   UTILITÁRIOS & PARSERS (Zero dependências externas)
   ========================================================================== */

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function unquote(val = '') {
    const trimmed = val.trim();
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1);
    }
    return trimmed;
}

function humanizeCategory(slug = '') {
    if (!slug) return 'Geral';
    return slug
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
}

function parseSectionAndSlug(path) {
    // Espera formato: md/<seccao>/<ficheiro>.md
    const clean = path.replace(/^\.?\//, '');
    const parts = clean.split('/');
    const section = parts.length >= 2 ? parts[1] : 'geral';
    const fileName = parts[parts.length - 1] || '';
    const slug = fileName.replace(/\.md$/i, '');
    return { section, slug };
}

function parseFrontmatter(raw) {
    const normalized = raw.replace(/\r\n/g, '\n');
    const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) {
        return { meta: {}, body: normalized };
    }

    const yamlText = match[1];
    const body = match[2] || '';
    const meta = {};
    const lines = yamlText.split('\n');

    let currentListKey = null;

    for (let line of lines) {
        if (!line.trim() || line.trim().startsWith('#')) continue;

        // Item de lista YAML (- ...)
        const listMatch = line.match(/^\s*-\s+(.*)$/);
        if (listMatch && currentListKey) {
            if (!Array.isArray(meta[currentListKey])) meta[currentListKey] = [];
            meta[currentListKey].push(unquote(listMatch[1]));
            continue;
        }

        // Par chave: valor
        const kvMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
        if (kvMatch) {
            const key = kvMatch[1].trim();
            const val = kvMatch[2].trim();
            if (val === '') {
                meta[key] = '';
                currentListKey = key;
            } else if (val.startsWith('[') && val.endsWith(']')) {
                meta[key] = val.slice(1, -1).split(',').map(s => unquote(s)).filter(Boolean);
                currentListKey = null;
            } else {
                meta[key] = unquote(val);
                currentListKey = null;
            }
        }
    }

    return { meta, body };
}

function parseIngredientLine(line) {
    const trimmed = String(line).trim();
    if (trimmed.startsWith('---') && trimmed.endsWith('---')) {
        return { isGroup: true, label: trimmed.replace(/^-+|-+$/g, '').trim() };
    }
    if (trimmed.includes('|')) {
        const parts = trimmed.split('|').map(s => s.trim());
        return {
            isGroup: false,
            qty: parts[0] || '',
            unit: parts[1] || '',
            item: parts.slice(2).join(' | ') || ''
        };
    }
    return { isGroup: false, qty: '', unit: '', item: trimmed };
}

function renderMarkdown(md = '') {
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
        if (inUl) { html += '</ul>'; inUl = false; }
        if (inOl) { html += '</ol>'; inOl = false; }
    };

    const inline = (text) => {
        let out = escapeHtml(text);
        out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        out = out.replace(/\*(.+?)\*/g, '<em>$1</em>');
        out = out.replace(/`(.+?)`/g, '<code>$1</code>');
        out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color: var(--accent-color);">$1</a>');
        return out;
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
            closeLists();
            continue;
        }
        if (line.startsWith('### ')) {
            closeLists();
            html += `<h3>${inline(line.slice(4))}</h3>`;
        } else if (line.startsWith('## ')) {
            closeLists();
            html += `<h2>${inline(line.slice(3))}</h2>`;
        } else if (line.startsWith('# ')) {
            closeLists();
            html += `<h2>${inline(line.slice(2))}</h2>`;
        } else if (/^[-*]\s+/.test(line)) {
            if (inOl) { html += '</ol>'; inOl = false; }
            if (!inUl) { html += '<ul>'; inUl = true; }
            html += `<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`;
        } else if (/^\d+\.\s+/.test(line)) {
            if (inUl) { html += '</ul>'; inUl = false; }
            if (!inOl) { html += '<ol>'; inOl = true; }
            html += `<li>${inline(line.replace(/^\d+\.\s+/, ''))}</li>`;
        } else if (line.startsWith('> ')) {
            closeLists();
            html += `<blockquote style="border-left:3px solid var(--accent-color); padding-left:14px; color:var(--muted-color); font-style:italic;">${inline(line.slice(2))}</blockquote>`;
        } else {
            closeLists();
            html += `<p>${inline(line)}</p>`;
        }
    }
    closeLists();
    return html;
}

/* ==========================================================================
   CARREGAMENTO DO ÍNDICE E DOCUMENTOS
   ========================================================================== */

async function fetchManifestPaths() {
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('Sem manifest.json');
        const data = await res.json();
        if (Array.isArray(data)) {
            return data.map(item => (typeof item === 'string' ? item : item.path)).filter(Boolean);
        }
        if (data && Array.isArray(data.files)) {
            return data.files.map(item => (typeof item === 'string' ? item : item.path)).filter(Boolean);
        }
    } catch (_) {
        // Usa a lista fallback se manifest.json ainda não existir
    }
    return DEFAULT_FILES;
}

async function loadAllDocs() {
    const paths = await fetchManifestPaths();
    const results = await Promise.all(
        paths.map(async (path) => {
            try {
                const res = await fetch(path);
                if (!res.ok) return null;
                const raw = await res.text();
                const { meta, body } = parseFrontmatter(raw);
                const { section, slug } = parseSectionAndSlug(path);

                // Ignora ficheiros de teste de 1 byte ou vazios
                if (!raw.trim() || raw.trim().length <= 2) return null;

                const doc = {
                    path,
                    section,
                    slug,
                    title: meta.title || meta.titulo || humanizeCategory(slug),
                    category: meta.category || 'geral',
                    author: meta.author || 'Paulo Furtado Lopes',
                    date: meta.date || '',
                    summary: meta.summary || body.replace(/[#*`>_]/g, '').trim().slice(0, 160),
                    image: typeof meta.image === 'string' ? meta.image.trim() : '',
                    // Campos estendidos de receita (opcionais)
                    local: meta.local || '',
                    yield: meta.yield || meta.rendimento || '',
                    prep_time: meta.prep_time || '',
                    cook_time: meta.cook_time || '',
                    source: meta.source || meta.origem || '',
                    ingredients: Array.isArray(meta.ingredients) ? meta.ingredients : (Array.isArray(meta.ingredientes) ? meta.ingredientes : []),
                    body
                };

                // Campo pré-indexado para pesquisa rápida
                doc.searchIndex = [
                    doc.title,
                    doc.section,
                    doc.category,
                    doc.author,
                    doc.date,
                    doc.local,
                    doc.summary,
                    doc.source,
                    doc.ingredients.join(' '),
                    doc.body
                ].join(' ').toLowerCase();

                return doc;
            } catch (_) {
                return null;
            }
        })
    );

    state.docs = results
        .filter(Boolean)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
    state.loaded = true;
}

/* ==========================================================================
   ROTEAMENTO VIA HASH (#/seccao, #/seccao/categoria, #/doc/seccao/slug, #/pesquisa?q=...)
   ========================================================================== */

function parseHash() {
    const hash = window.location.hash || '#/';
    const clean = hash.replace(/^#\/?/, '');

    if (!clean) {
        return { type: 'home', section: null, category: null, slug: null, query: '' };
    }

    if (clean.startsWith('pesquisa')) {
        const qPart = clean.split('?')[1] || '';
        const params = new URLSearchParams(qPart);
        return { type: 'search', section: null, category: null, slug: null, query: params.get('q') || '' };
    }

    const parts = clean.split('/').map(decodeURIComponent).filter(Boolean);
    if (parts[0] === 'doc' && parts.length >= 3) {
        return { type: 'doc', section: parts[1], category: null, slug: parts[2], query: '' };
    }
    if (parts.length === 1) {
        return { type: 'section', section: parts[0], category: 'todas', slug: null, query: '' };
    }
    if (parts.length >= 2) {
        return { type: 'section', section: parts[0], category: parts[1], slug: null, query: '' };
    }

    return { type: 'home', section: null, category: null, slug: null, query: '' };
}

/* ==========================================================================
   RENDERIZAÇÃO DA INTERFACE
   ========================================================================== */

function renderSidebar() {
    const listEl = document.getElementById('sidebar-sections');
    const catBox = document.getElementById('sidebar-categories-box');
    const catTitle = document.getElementById('sidebar-categories-title');
    const catList = document.getElementById('sidebar-categories');

    listEl.innerHTML = SECTIONS.map(sec => {
        const count = state.docs.filter(d => d.section === sec.id).length;
        const isActive = state.route.section === sec.id;
        return `
            <li>
                <button class="sidebar-nav-btn ${isActive ? 'active' : ''}" onclick="location.hash='#/${sec.id}'">
                    <span>${sec.title}</span>
                    <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--muted-color);">${count}</span>
                </button>
            </li>
        `;
    }).join('');

    // Submenu de categorias da secção ativa
    if (state.route.section && (state.route.type === 'section' || state.route.type === 'doc')) {
        const secDocs = state.docs.filter(d => d.section === state.route.section);
        const categories = [...new Set(secDocs.map(d => d.category))].sort();
        const secMeta = SECTIONS.find(s => s.id === state.route.section);

        catBox.style.display = 'block';
        catTitle.textContent = secMeta ? `Categorias • ${secMeta.title}` : 'Categorias';

        const activeCat = state.route.category || 'todas';
        catList.innerHTML = `
            <li>
                <button class="sidebar-nav-btn ${activeCat === 'todas' ? 'active' : ''}" onclick="location.hash='#/${state.route.section}/todas'">
                    <span>Todas</span>
                    <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--muted-color);">${secDocs.length}</span>
                </button>
            </li>
            ${categories.map(cat => {
                const count = secDocs.filter(d => d.category === cat).length;
                return `
                    <li>
                        <button class="sidebar-nav-btn ${activeCat === cat ? 'active' : ''}" onclick="location.hash='#/${state.route.section}/${encodeURIComponent(cat)}'">
                            <span>${escapeHtml(humanizeCategory(cat))}</span>
                            <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--muted-color);">${count}</span>
                        </button>
                    </li>
                `;
            }).join('')}
        `;
    } else {
        catBox.style.display = 'none';
    }
}

function renderBreadcrumb() {
    const bc = document.getElementById('breadcrumb');
    const links = [`<a href="https://paulolopes.org" style="color: var(--accent-color); text-decoration: none;">paulolopes.org</a>`];

    if (state.route.type === 'home') {
        links.push(`<span>Gastronomia</span>`);
    } else {
        links.push(`<a href="#/" style="color: var(--accent-color); text-decoration: none;">Gastronomia</a>`);
        if (state.route.type === 'search') {
            links.push(`<span>Pesquisa</span>`);
        } else if (state.route.section) {
            const sec = SECTIONS.find(s => s.id === state.route.section);
            const secLabel = sec ? sec.title : humanizeCategory(state.route.section);
            if (state.route.type === 'doc') {
                links.push(`<a href="#/${state.route.section}" style="color: var(--accent-color); text-decoration: none;">${escapeHtml(secLabel)}</a>`);
                links.push(`<span>${escapeHtml(state.route.slug)}</span>`);
            } else {
                links.push(`<span>${escapeHtml(secLabel)}</span>`);
                if (state.route.category && state.route.category !== 'todas') {
                    links.push(`<span>${escapeHtml(humanizeCategory(state.route.category))}</span>`);
                }
            }
        }
    }
    bc.innerHTML = links.join(' / ');
}

function renderDocCard(doc) {
    const imgHtml = doc.image
        ? `<img src="${escapeHtml(doc.image)}" alt="${escapeHtml(doc.title)}" class="doc-card-img" loading="lazy">`
        : '';
    const metaParts = [humanizeCategory(doc.category)];
    if (doc.local) metaParts.push(doc.local);
    if (doc.date) metaParts.push(doc.date);

    return `
        <div class="w3-col m6" style="margin-bottom: 20px; padding: 0 10px;">
            <article class="doc-card cursor-pointer" onclick="location.hash='#/doc/${doc.section}/${encodeURIComponent(doc.slug)}'">
                ${imgHtml}
                <div class="doc-card-body">
                    <div>
                        <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--accent-color); text-transform: uppercase; display: block; margin-bottom: 6px;">
                            ${escapeHtml(metaParts.join(' • '))}
                        </span>
                        <h3 style="font-family: var(--font-sans); font-size: 1.12rem; font-weight: 600; margin: 0 0 8px 0; color: var(--text-color);">
                            ${escapeHtml(doc.title)}
                        </h3>
                        <p style="font-size: 0.88rem; color: var(--muted-color); margin: 0 0 14px 0; line-height: 1.55;">
                            ${escapeHtml(doc.summary)}
                        </p>
                    </div>
                    <span style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-color); font-weight: 600;">
                        Ler documento &rarr;
                    </span>
                </div>
            </article>
        </div>
    `;
}

function renderHome() {
    document.getElementById('page-title').innerHTML = `<a href="#/" style="text-decoration:none; color:inherit;">Caldo de Sabores</a>`;
    document.getElementById('page-subtitle').textContent = 'Investigação Gastronómica • Antropologia do Quotidiano';

    const cardsHtml = SECTIONS.map(sec => {
        const count = state.docs.filter(d => d.section === sec.id).length;
        return `
            <div class="w3-col m6" style="margin-bottom: 20px; padding: 0 10px;">
                <div class="doc-card cursor-pointer" onclick="location.hash='#/${sec.id}'">
                    <div class="doc-card-body">
                        <div>
                            <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-color); text-transform: uppercase; display: block; margin-bottom: 6px;">
                                ${sec.number} • Secção (${count})
                            </span>
                            <h3 style="font-family: var(--font-sans); font-size: 1.2rem; font-weight: 600; margin: 0 0 8px 0;">
                                ${sec.title}
                            </h3>
                            <p style="font-size: 0.88rem; color: var(--muted-color); margin: 0 0 14px 0; line-height: 1.55;">
                                ${sec.description}
                            </p>
                        </div>
                        <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-color); font-weight: 600;">
                            ${sec.cta} &rarr;
                        </span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    return `
        <section style="background-color: var(--card-bg); border: 1px solid var(--border-color); border-left: 4px solid var(--accent-color); padding: 25px 30px; margin-bottom: 30px;">
            <h2 style="font-family: var(--font-sans); font-size: 1.1rem; text-transform: uppercase; letter-spacing: 1px; color: var(--accent-color); margin-top: 0; margin-bottom: 12px;">
                A Bancada Como Laboratório
            </h2>
            <p style="margin: 0; line-height: 1.8; text-align: justify; font-size: 1.05rem;">
                Neste espaço, a bancada de cozinha transforma-se num laboratório de investigação: pesquisamos a arte culinária; questionamos a gastronomia e os seus interlocutores; observamos o cozinheiro, o comensal e a refeição partilhada.
            </p>
        </section>

        <h2 class="font-sans" style="font-size: 1.2rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: var(--text-color); margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">
            Índice do Laboratório
        </h2>
        <div class="w3-row-padding" style="margin: 0 -10px;">
            ${cardsHtml}
        </div>
    `;
}

function renderSectionView(sectionId, selectedCategory = 'todas') {
    const sec = SECTIONS.find(s => s.id === sectionId) || { title: humanizeCategory(sectionId), subtitle: 'Arquivo em Markdown' };
    document.getElementById('page-title').innerHTML = `<a href="#/${sectionId}" style="text-decoration:none; color:inherit;">${escapeHtml(sec.title)}</a>`;
    document.getElementById('page-subtitle').textContent = sec.subtitle;

    const secDocs = state.docs.filter(d => d.section === sectionId);
    const categories = [...new Set(secDocs.map(d => d.category))].sort();
    const filteredDocs = selectedCategory === 'todas'
        ? secDocs
        : secDocs.filter(d => d.category === selectedCategory);

    const pillsHtml = `
        <div style="margin-bottom: 24px;">
            <button class="cat-pill ${selectedCategory === 'todas' ? 'active' : ''}" onclick="location.hash='#/${sectionId}/todas'">
                Todas (${secDocs.length})
            </button>
            ${categories.map(cat => {
                const count = secDocs.filter(d => d.category === cat).length;
                return `
                    <button class="cat-pill ${selectedCategory === cat ? 'active' : ''}" onclick="location.hash='#/${sectionId}/${encodeURIComponent(cat)}'">
                        ${escapeHtml(humanizeCategory(cat))} (${count})
                    </button>
                `;
            }).join('')}
        </div>
    `;

    const gridHtml = filteredDocs.length > 0
        ? `<div class="w3-row-padding" style="margin: 0 -10px;">${filteredDocs.map(renderDocCard).join('')}</div>`
        : `<p style="color:var(--muted-color); font-family:var(--font-mono); font-size:0.88rem;">Nenhum documento encontrado nesta categoria.</p>`;

    return `
        <div style="margin-bottom: 12px;">
            <a href="#/" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">&larr; Voltar às secções</a>
        </div>
        ${pillsHtml}
        ${gridHtml}
    `;
}

function renderDocView(sectionId, slug) {
    const doc = state.docs.find(d => d.section === sectionId && d.slug === slug);
    if (!doc) {
        return `<p>Documento não encontrado.</p><p><a href="#/">Voltar ao início</a></p>`;
    }

    document.getElementById('page-title').innerHTML = escapeHtml(doc.title);
    document.getElementById('page-subtitle').textContent = `${humanizeCategory(doc.section)} • ${humanizeCategory(doc.category)}${doc.local ? ' • ' + doc.local : ''}`;

    const heroImg = doc.image ? `<img src="${escapeHtml(doc.image)}" alt="${escapeHtml(doc.title)}" class="doc-hero-img">` : '';

    // Bloco técnico estendido apenas se for receita ou tiver ingredientes/rendimento
    let recipeBox = '';
    if (doc.section === 'receitas' || doc.ingredients.length > 0 || doc.yield) {
        const metaItems = [];
        if (doc.yield) metaItems.push(`<div><strong>Rendimento:</strong><br>${escapeHtml(doc.yield)}</div>`);
        if (doc.prep_time) metaItems.push(`<div><strong>Preparação:</strong><br>${escapeHtml(doc.prep_time)}</div>`);
        if (doc.cook_time) metaItems.push(`<div><strong>Cozedura:</strong><br>${escapeHtml(doc.cook_time)}</div>`);
        if (doc.local) metaItems.push(`<div><strong>Origem:</strong><br>${escapeHtml(doc.local)}</div>`);
        if (doc.source) metaItems.push(`<div><strong>Fonte:</strong><br>${escapeHtml(doc.source)}</div>`);

        const ingRows = doc.ingredients.map(line => {
            const parsed = parseIngredientLine(line);
            if (parsed.isGroup) {
                return `<tr><td colspan="3" style="font-weight:600; color:var(--accent-color); padding-top:12px;">${escapeHtml(parsed.label)}</td></tr>`;
            }
            return `
                <tr>
                    <td style="width:70px; font-family:var(--font-mono); text-align:right;">${escapeHtml(parsed.qty)}</td>
                    <td style="width:65px; font-family:var(--font-mono); color:var(--muted-color);">${escapeHtml(parsed.unit)}</td>
                    <td>${escapeHtml(parsed.item)}</td>
                </tr>
            `;
        }).join('');

        recipeBox = `
            <section class="recipe-meta-box">
                ${metaItems.length ? `<div class="recipe-meta-grid">${metaItems.join('')}</div>` : ''}
                ${ingRows ? `<h3 style="font-family:var(--font-sans); font-size:0.95rem; text-transform:uppercase; letter-spacing:1px; margin:0 0 10px 0;">Ingredientes</h3><table class="recipe-ingredients-table">${ingRows}</table>` : ''}
            </section>
        `;
    }

    return `
        <div style="margin-bottom: 18px;">
            <a href="#/${doc.section}/${encodeURIComponent(doc.category)}" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">
                &larr; Voltar a ${escapeHtml(humanizeCategory(doc.category))}
            </a>
        </div>

        <article style="background:var(--card-bg); border:1px solid var(--border-color); padding:28px;">
            <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--muted-color); margin-bottom:16px;">
                ${escapeHtml(doc.author)}${doc.date ? ' • ' + escapeHtml(doc.date) : ''}
            </div>
            ${doc.summary ? `<p style="font-size:1.05rem; font-style:italic; color:var(--muted-color); margin-top:0; margin-bottom:20px;">${escapeHtml(doc.summary)}</p>` : ''}
            ${heroImg}
            ${recipeBox}
            <div class="md-body">
                ${renderMarkdown(doc.body)}
            </div>
        </article>
    `;
}

function renderSearchView(query) {
    const q = query.trim().toLowerCase();
    document.getElementById('page-title').innerHTML = 'Pesquisa no Arquivo';
    document.getElementById('page-subtitle').textContent = q ? `Resultados para “${query}”` : 'Introduza uma palavra-chave';

    const matches = q ? state.docs.filter(d => d.searchIndex.includes(q)) : [];
    const statusEl = document.getElementById('search-status');
    statusEl.style.display = 'block';
    statusEl.textContent = q ? `${matches.length} documento(s) encontrado(s)` : '';

    return `
        <div style="margin-bottom: 18px;">
            <a href="#/" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">&larr; Voltar ao índice</a>
        </div>
        ${matches.length > 0
            ? `<div class="w3-row-padding" style="margin: 0 -10px;">${matches.map(renderDocCard).join('')}</div>`
            : `<p style="color:var(--muted-color);">Nenhum documento corresponde a <strong>${escapeHtml(query)}</strong>.</p>`}
    `;
}

function render() {
    if (!state.loaded) return;
    state.route = parseHash();

    renderBreadcrumb();
    renderSidebar();

    const view = document.getElementById('app-view');
    const searchInput = document.getElementById('search-input');
    const searchStatus = document.getElementById('search-status');

    if (state.route.type !== 'search') {
        searchStatus.style.display = 'none';
    } else if (document.activeElement !== searchInput) {
        searchInput.value = state.route.query;
    }

    if (state.route.type === 'home') {
        view.innerHTML = renderHome();
    } else if (state.route.type === 'section') {
        view.innerHTML = renderSectionView(state.route.section, state.route.category);
    } else if (state.route.type === 'doc') {
        view.innerHTML = renderDocView(state.route.section, state.route.slug);
    } else if (state.route.type === 'search') {
        view.innerHTML = renderSearchView(state.route.query);
    }
}

/* ==========================================================================
   INICIALIZAÇÃO E EVENTOS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('search-form');
    const input = document.getElementById('search-input');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        location.hash = q ? `#/pesquisa?q=${encodeURIComponent(q)}` : '#/';
    });

    input.addEventListener('input', () => {
        const q = input.value.trim();
        if (q.length >= 2) {
            location.hash = `#/pesquisa?q=${encodeURIComponent(q)}`;
        } else if (!q && state.route.type === 'search') {
            location.hash = '#/';
        }
    });

    window.addEventListener('hashchange', render);

    await loadAllDocs();
    render();
});
