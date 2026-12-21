/**
 * Caldo de Sabores — app.js
 * Motor estático para navegação a 2 níveis (Secção -> Categoria -> Documentos),
 * página institucional avulsa (#/sobre -> md/sobre.md), leitura a partir de
 * manifest.json (com fallback para .md), suporte transparente a metadados em EN/PT,
 * canonização singular -> plural, múltiplas categorias e pesquisa global.
 */

const SECTIONS = [
    {
        id: 'oficio',
        number: '01',
        title: 'Ofício',
        image: 'img/sections/oficio.jpg',
        objectPosition: '50% 45%',
        subtitle: 'Notas do artífice',
        description: 'Nesta secção, apresento o registo etnográfico do meu quotidiano na cozinha profissional. Documento a disciplina deste artífice – aquilo que penso, aquilo que digo, aquilo que faço – espelhando a minha forma de encarar o mundo.', 
        categoriesIntro: 'Registos de observação da prática diária:',
        cta: 'Notas do artífice'
    },
    {
        id: 'receitas',
        number: '02',
        title: 'Receitas',
        image: 'img/sections/receitas.jpg',
        objectPosition: '50% 30%',
        subtitle: 'Arquivo Técnico • Rigor & Memória',
        description: 'Este espaço constitui também um arquivo de memórias culinárias, onde a prática da cozinha se regista e preserva através de várias receitas.',
        categoriesIntro: 'Fichas técnicas estruturadas por ingredientes e indicações de preparação.',
        cta: 'Arquivo Técnico'
    },
    {
        id: 'produtos',
        number: '03',
        title: 'Produtos',
        image: 'img/sections/produtos.jpg',
        objectPosition: '50% 50%',
        subtitle: 'Matéria & Origem • Sazonalidade & Aproveitamento',
        description: 'Nesta rúbrica pretende-se explorar os próprios produtos e tudo aquilo que os envolve: o terroir, a cultura, a soberania alimentar e a ética do aproveitamento integral na bancada.',
        categoriesIntro: 'Matérias-primas na despensa, agrupadas por origem e tratamento:',
        cta: 'Matéria-Prima'
    },
    {
        id: 'locais',
        number: '04',
        title: 'Locais',
        image: 'img/sections/locais.jpg',
        objectPosition: '50% 62%',
        subtitle: 'Topografias & Território • Geografias de Trabalho',
        description: 'Onde se assinala os espaços em que cozinhamos e consumimos: as geografias de trabalho, paisagens costeiras, serranas e urbanas como enquadramento cultural e gastronómico.',
        categoriesIntro: 'Territórios e espaços de passagem reunidos por tipologia:',
        cta: 'Território'
    },
    {
        id: 'fundamentos',
        number: '05',
        title: 'Fundamentos',
        image: 'img/sections/fundamentos.jpg',
        fallbackImage: 'img/sections/sobre.jpg',
        objectPosition: '50% 58%',
        subtitle: 'Cânones & Princípios • Métodos & Protocolos',
        description: 'Aproximações teóricas em forma de textos doutrinários, como sejam cânones, métodos e protocolos operativos do laboratório.',
        categoriesIntro: 'Textos de enquadramento doutrinário e método:',
        cta: 'Fundamentos'
    }
];

const CATEGORY_CANONICAL_MAP = {
    'base': 'bases',
    'bases': 'bases',
    'manteiga': 'manteigas',
    'manteigas': 'manteigas',
    'fundo': 'fundos',
    'fundos': 'fundos',
    'caldo': 'caldos',
    'caldos': 'caldos',
    'molho': 'molhos',
    'molhos': 'molhos',
    'sopa': 'sopas',
    'sopas': 'sopas',
    'marinada': 'marinadas',
    'marinadas': 'marinadas',
    'salmoura': 'salmouras',
    'salmouras': 'salmouras',
    'conserva': 'conservas',
    'conservas': 'conservas',
    'guarnicao': 'guarnições',
    'guarnição': 'guarnições',
    'guarnicoes': 'guarnições',
    'guarnições': 'guarnições',
    'massa': 'massas',
    'massas': 'massas',
    'pão': 'pão',
    'peixe': 'peixes',
    'peixes': 'peixes',
    'carne': 'carnes',
    'carnes': 'carnes',
    'sobremesa': 'sobremesas',
    'sobremesas': 'sobremesas',
    'sumo': 'sumos',
    'sumos': 'sumos',
    'extracao': 'extrações',
    'extração': 'extrações',
    'extracoes': 'extrações',
    'extrações': 'extrações',
    'arroz': 'arroz',
    'geral': 'geral',
    'cronica': 'crónicas',
    'crónica': 'crónicas',
    'cronicas': 'crónicas',
    'crónicas': 'crónicas',
    'meditacao': 'meditações',
    'meditação': 'meditações',
    'meditacoes': 'meditações',
    'meditações': 'meditações',
    'notas': 'notas-de-campo',
    'nota': 'notas-de-campo',
    'nota-de-campo': 'notas-de-campo',
    'notas-de-campo': 'notas-de-campo',
    'tecnica': 'técnicas',
    'técnica': 'técnicas',
    'tecnicas': 'técnicas',
    'técnicas': 'técnicas',
    'canon': 'cânones',
    'canone': 'cânones',
    'cânone': 'cânones',
    'canones': 'cânones',
    'cânones': 'cânones',
    'principio': 'cânones',
    'princípio': 'cânones',
    'principios': 'cânones',
    'princípios': 'cânones',
    'manifesto': 'cânones',
    'manifestos': 'cânones',
    'autor': 'autor'
};

const CATEGORY_LABELS = {
    'cronicas': 'Crónicas',
    'crónicas': 'Crónicas',
    'tecnicas': 'Técnicas',
    'técnicas': 'Técnicas',
    'canones': 'Cânones',
    'cânones': 'Cânones',
    'metodo-e-protocolo': 'Método e Protocolo',
    'sobre-a-pagina': 'Sobre a Página',
    'autor': 'Autor',
    'meditacoes': 'Meditações',
    'meditações': 'Meditações',
    'notas-de-campo': 'Notas de Campo',
    'bases': 'Bases',
    'manteigas': 'Manteigas',
    'fundos': 'Fundos',
    'caldos': 'Caldos',
    'molhos': 'Molhos',
    'sopas': 'Sopas',
    'marinadas': 'Marinadas',
    'salmouras': 'Salmouras',
    'conservas': 'Conservas',
    'guarnições': 'Guarnições',
    'guarnicoes': 'Guarnições',
    'massas': 'Massas',
    'peixes': 'Peixes',
    'carnes': 'Carnes',
    'sobremesas': 'Sobremesas',
    'sumos': 'Sumos',
    'extrações': 'Extrações',
    'extracoes': 'Extrações',
    'arroz': 'Arroz',
    'geral': 'Geral'
};

const INVARIABLE_CATEGORIES = new Set(['geral', 'arroz', 'autor']);

const state = {
    docs: [],
    loaded: false,
    aboutDoc: null,
    aboutLoading: false,
    route: { type: 'home', section: null, category: null, slug: null, query: '' },
    lastRouteKey: ''
};

function compareStr(a = '', b = '') {
    const sa = String(a);
    const sb = String(b);
    if (sa < sb) return -1;
    if (sa > sb) return 1;
    return 0;
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function unquote(val = '') {
    const trimmed = String(val).trim();
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1);
    }
    return trimmed;
}

function pickMetaValue(sources, keys, fallback = '') {
    for (const src of sources) {
        if (!src || typeof src !== 'object') continue;
        for (const k of keys) {
            const val = src[k];
            if (val !== undefined && val !== null && String(val).trim() !== '') {
                return String(val).trim();
            }
        }
    }
    return fallback;
}

function pickMetaList(sources, keys) {
    for (const src of sources) {
        if (!src || typeof src !== 'object') continue;
        for (const k of keys) {
            const val = src[k];
            if (Array.isArray(val) && val.length > 0) {
                return val.map(String);
            }
        }
    }
    return [];
}

function pluralizeWordPt(word = '') {
    const w = String(word).trim().toLowerCase();
    if (!w || INVARIABLE_CATEGORIES.has(w)) return w;
    if (w.endsWith('s') || w.endsWith('x') || w.endsWith('z')) return w;
    if (w.endsWith('ão')) return w.slice(0, -2) + 'ões';
    if (w.endsWith('ao')) return w.slice(0, -2) + 'oes';
    if (w.endsWith('m')) return w.slice(0, -1) + 'ns';
    if (w.endsWith('r')) return w + 'es';
    if (w.endsWith('l') && w.length > 2) return w.slice(0, -1) + 'is';
    return w + 's';
}

function canonicalizeCategory(raw = '') {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return 'geral';
    const slug = trimmed.toLowerCase().replace(/\s+/g, '-');
    if (CATEGORY_CANONICAL_MAP[slug]) return CATEGORY_CANONICAL_MAP[slug];
    if (!slug.includes('-')) return pluralizeWordPt(slug);
    return slug;
}

function humanizeCategory(slug = '') {
    if (!slug) return 'Geral';
    const canon = canonicalizeCategory(slug);
    if (CATEGORY_LABELS[canon]) return CATEGORY_LABELS[canon];

    return canon
        .replace(/[-_]+/g, ' ')
        .split(/\s+/)
        .map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '')
        .join(' ');
}

function formatCategoriesLabel(doc) {
    const list = Array.isArray(doc.categories) && doc.categories.length ? doc.categories : [doc.category || 'geral'];
    return [...new Set(list.map(humanizeCategory))].join(', ');
}

function parseSectionAndSlug(path = '') {
    const clean = String(path).replace(/^\.?\//, '');
    const parts = clean.split('/');
    const section = parts.length >= 3 ? parts[1] : 'geral';
    const fileName = parts[parts.length - 1] || '';
    const slug = fileName.replace(/\.md$/i, '');
    return { section, slug };
}

function getImageCandidates(rawImg = '', section = '', category = '') {
    const clean = String(rawImg || '').trim();
    if (!clean) return [];

    if (/^https?:\/\//i.test(clean) || /^data:/i.test(clean)) {
        return [clean];
    }

    if (clean.includes('/')) {
        return [clean.replace(/^\.?\//, '')];
    }

    const sec = String(section || '').trim().toLowerCase();
    const cat = String(category || '').trim().toLowerCase();
    const candidates = [];
    if (sec && cat && cat !== 'geral') {
        candidates.push(`img/${sec}/${cat}/${clean}`);
    }
    if (sec) {
        candidates.push(`img/${sec}/${clean}`);
    }
    if (sec === 'fundamentos') {
        candidates.push(`img/sobre/${clean}`);
    }
    candidates.push(`img/sections/${clean}`);
    candidates.push(`img/${clean}`);
    return [...new Set(candidates)];
}

window.handleImgFallback = function(imgEl) {
    try {
        const list = (imgEl.getAttribute('data-candidates') || '').split('|').filter(Boolean);
        let idx = parseInt(imgEl.getAttribute('data-candidate-idx') || '0', 10) + 1;
        if (idx < list.length) {
            imgEl.setAttribute('data-candidate-idx', String(idx));
            imgEl.src = list[idx];
        } else {
            imgEl.style.display = 'none';
        }
    } catch (_) {
        imgEl.style.display = 'none';
    }
};

function renderImageTag(doc, className) {
    const candidates = getImageCandidates(doc.image, doc.section, doc.category);
    if (!candidates.length) return '';
    const first = candidates[0];
    const restAttr = escapeHtml(candidates.join('|'));
    return `<img src="${escapeHtml(first)}" alt="${escapeHtml(doc.title)}" class="${className}" loading="lazy" data-candidates="${restAttr}" data-candidate-idx="0" onerror="handleImgFallback(this)">`;
}

function parseFrontmatter(raw = '') {
    try {
        const normalized = String(raw).replace(/\r\n/g, '\n');
        const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
        if (!match) {
            return { meta: {}, body: normalized };
        }
        const meta = {};
        let currentListKey = null;
        for (const line of match[1].split('\n')) {
            if (!line.trim() || line.trim().startsWith('#')) continue;
            const listMatch = line.match(/^\s*-\s+(.*)$/);
            if (listMatch && currentListKey) {
                if (!Array.isArray(meta[currentListKey])) meta[currentListKey] = [];
                meta[currentListKey].push(unquote(listMatch[1]));
                continue;
            }
            const kvMatch = line.match(/^([a-zA-Z0-9_çãõáéíóúâêôà_-]+):\s*(.*)$/i);
            if (kvMatch) {
                const key = kvMatch[1].trim().toLowerCase();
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
        return { meta, body: match[2] || '' };
    } catch (_) {
        return { meta: {}, body: String(raw || '') };
    }
}

function parseIngredientLine(line) {
    const trimmed = String(line || '').trim();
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
    try {
        const lines = String(md).replace(/\r\n/g, '\n').split('\n');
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
    } catch (_) {
        return `<p>${escapeHtml(String(md || ''))}</p>`;
    }
}

function isStandaloneAboutPath(path = '') {
    return String(path).replace(/^\.?\//, '').toLowerCase() === 'md/sobre.md';
}

function normalizeDoc(item) {
    try {
        if (!item || typeof item !== 'object') return null;
        const path = String(item.path || '');
        if (isStandaloneAboutPath(path)) return null;

        const parsedPath = parseSectionAndSlug(path);
        const section = pickMetaValue([item], ['section', 'seccao', 'secção'], parsedPath.section || 'geral');
        const slug = String(item.slug || parsedPath.slug || 'doc');

        let meta = {};
        let body = item.body || '';
        if (!item.title && typeof item.raw === 'string') {
            const fm = parseFrontmatter(item.raw);
            meta = fm.meta;
            body = fm.body;
        }

        const sources = [item, meta];
        const title = pickMetaValue(sources, ['title', 'titulo', 'título'], humanizeCategory(slug));

        const rawCats = pickMetaList(sources, ['categories', 'categorias']);
        const rawSingleCat = pickMetaValue(sources, ['categories', 'categorias', 'category', 'categoria'], 'geral');
        const catSource = rawCats.length ? rawCats : rawSingleCat.split(',');
        const categories = [...new Set(
            catSource.flatMap(v => String(v || '').split(','))
                .map(s => canonicalizeCategory(unquote(s)))
                .filter(Boolean)
        )];
        if (!categories.length) categories.push('geral');
        const category = categories[0];

        const author = pickMetaValue(sources, ['author', 'autor'], 'Paulo Furtado Lopes');
        const date = pickMetaValue(sources, ['date', 'data'], '');
        const update = pickMetaValue(sources, ['update', 'updated', 'last_modified', 'revisao', 'revisão', 'atualizacao', 'atualização'], '');
        const rawSummary = pickMetaValue(sources, ['summary', 'resumo'], '');
        const summary = rawSummary || String(body).replace(/[#*`>_]/g, '').trim().slice(0, 160);
        const image = pickMetaValue(sources, ['image', 'imagem'], '');
        const local = pickMetaValue(sources, ['local', 'lugar'], '');
        const yieldVal = pickMetaValue(sources, ['yield', 'rendimento', 'doses'], '');
        const prep_time = pickMetaValue(sources, ['prep_time', 'tempo_prep', 'preparacao', 'preparação'], '');
        const cook_time = pickMetaValue(sources, ['cook_time', 'tempo_cozedura', 'cozedura'], '');
        const source = pickMetaValue(sources, ['source', 'origem', 'fonte'], '');
        const ingredients = pickMetaList(sources, ['ingredients', 'ingredientes']);

        const doc = {
            path,
            section,
            slug,
            title,
            category,
            categories,
            author,
            date,
            update,
            summary,
            image,
            local,
            yield: yieldVal,
            prep_time,
            cook_time,
            source,
            ingredients,
            body: String(body || '')
        };

        doc.searchIndex = [
            doc.title,
            doc.section,
            doc.categories.join(' '),
            doc.author,
            doc.date,
            doc.update,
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
}

async function loadAllDocs() {
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data && Array.isArray(data.files) ? data.files : []);

            if (list.length > 0 && typeof list[0] === 'object') {
                state.docs = list
                    .map(normalizeDoc)
                    .filter(Boolean)
                    .sort((a, b) => compareStr(b.update || b.date, a.update || a.date) || compareStr(a.title, b.title));
                state.loaded = true;
                return;
            }

            if (list.length > 0 && typeof list[0] === 'string') {
                const filteredPaths = list.filter(p => !isStandaloneAboutPath(p));
                const fetched = await Promise.all(filteredPaths.map(async (path) => {
                    try {
                        const r = await fetch(path);
                        if (!r.ok) return null;
                        const raw = await r.text();
                        if (!raw.trim() || raw.trim().length <= 2) return null;
                        const { meta, body } = parseFrontmatter(raw);
                        const { section, slug } = parseSectionAndSlug(path);
                        return normalizeDoc({ path, section, slug, ...meta, body });
                    } catch (_) {
                        return null;
                    }
                }));
                state.docs = fetched
                    .filter(Boolean)
                    .sort((a, b) => compareStr(b.update || b.date, a.update || a.date) || compareStr(a.title, b.title));
                state.loaded = true;
                return;
            }
        }
    } catch (_) {
        // Continua sem bloquear a renderização
    }

    state.docs = [];
    state.loaded = true;
}

async function loadAboutDoc() {
    if (state.aboutDoc || state.aboutLoading) return state.aboutDoc;
    state.aboutLoading = true;
    try {
        const res = await fetch('md/sobre.md', { cache: 'no-store' });
        if (!res.ok) {
            state.aboutDoc = null;
            return null;
        }
        const raw = await res.text();
        if (!raw.trim()) {
            state.aboutDoc = null;
            return null;
        }
        const { meta, body } = parseFrontmatter(raw);
        state.aboutDoc = {
            title: pickMetaValue([meta], ['title', 'titulo', 'título'], 'Sobre o Caldo de Sabores'),
            author: pickMetaValue([meta], ['author', 'autor'], 'Paulo Furtado Lopes'),
            date: pickMetaValue([meta], ['date', 'data'], ''),
            update: pickMetaValue([meta], ['update', 'updated', 'revisao', 'revisão'], ''),
            summary: pickMetaValue([meta], ['summary', 'resumo', 'description'], ''),
            body: String(body || '')
        };
        return state.aboutDoc;
    } catch (_) {
        state.aboutDoc = null;
        return null;
    } finally {
        state.aboutLoading = false;
    }
}

function parseHash() {
    try {
        const hash = window.location.hash || '#/';
        const clean = hash.replace(/^#\/?/, '');
        if (!clean) return { type: 'home', section: null, category: null, slug: null, query: '' };

        if (clean === 'sobre' || clean.startsWith('sobre/')) {
            return { type: 'about', section: null, category: null, slug: null, query: '' };
        }

        if (clean.startsWith('pesquisa')) {
            const qPart = clean.split('?')[1] || '';
            const params = new URLSearchParams(qPart);
            return { type: 'search', section: null, category: null, slug: null, query: params.get('q') || '' };
        }

        const parts = clean.split('/').map(p => {
            try { return decodeURIComponent(p); } catch (_) { return p; }
        }).filter(Boolean);

        if (parts[0] === 'doc' && parts.length >= 3) {
            return { type: 'doc', section: parts[1], category: null, slug: parts[2], query: '' };
        }
        if (parts.length === 1) {
            return { type: 'section', section: parts[0], category: 'todas', slug: null, query: '' };
        }
        if (parts.length >= 2) {
            return { type: 'section', section: parts[0], category: canonicalizeCategory(parts[1]), slug: null, query: '' };
        }
    } catch (_) {}
    return { type: 'home', section: null, category: null, slug: null, query: '' };
}

function setHeaderText(titleHtml, subtitleText) {
    try {
        const tEl = document.getElementById('page-title');
        const sEl = document.getElementById('page-subtitle');
        if (tEl) tEl.innerHTML = titleHtml;
        if (sEl) sEl.textContent = subtitleText;
    } catch (_) {}
}

function resetBrandHeader() {
    setHeaderText(
        `<a href="#/" style="text-decoration:none; color:inherit;">Caldo de Sabores</a>`,
        'Investigação Gastronómica • Antropologia do Quotidiano'
    );
}

function renderSidebar() {
    try {
        const listEl = document.getElementById('sidebar-sections');
        if (!listEl) return;
        listEl.innerHTML = SECTIONS.map(sec => {
            const count = state.docs.filter(d => d.section === sec.id).length;
            const isActive = state.route.section === sec.id;
            return `
                <li>
                    <button type="button" class="sidebar-nav-btn ${isActive ? 'active' : ''}" onclick="location.hash='#/${sec.id}'">
                        <span>${escapeHtml(sec.title)}</span>
                        <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--muted-color);">${count}</span>
                    </button>
                </li>
            `;
        }).join('');
    } catch (_) {}
}

function renderBreadcrumb() {
    try {
        const bc = document.getElementById('breadcrumb');
        if (!bc) return;
        const links = [`<a href="https://paulolopes.org" style="color: var(--accent-color); text-decoration: none;">paulolopes.org</a>`];

        if (state.route.type === 'home') {
            links.push(`<span>Gastronomia</span>`);
        } else {
            links.push(`<a href="#/" style="color: var(--accent-color); text-decoration: none;">Gastronomia</a>`);
            if (state.route.type === 'about') {
                links.push(`<span>Sobre</span>`);
            } else if (state.route.type === 'search') {
                links.push(`<span>Pesquisa</span>`);
            } else if (state.route.section) {
                const sec = SECTIONS.find(s => s.id === state.route.section);
                const secLabel = sec ? sec.title : humanizeCategory(state.route.section);
                if (state.route.type === 'doc') {
                    const doc = state.docs.find(d => d.section === state.route.section && d.slug === state.route.slug);
                    links.push(`<a href="#/${state.route.section}" style="color: var(--accent-color); text-decoration: none;">${escapeHtml(secLabel)}</a>`);
                    if (doc && doc.category) {
                        links.push(`<a href="#/${state.route.section}/${encodeURIComponent(doc.category)}" style="color: var(--accent-color); text-decoration: none;">${escapeHtml(humanizeCategory(doc.category))}</a>`);
                    }
                } else {
                    links.push(`<span>${escapeHtml(secLabel)}</span>`);
                    if (state.route.category && state.route.category !== 'todas') {
                        links.push(`<span>${escapeHtml(humanizeCategory(state.route.category))}</span>`);
                    }
                }
            }
        }
        bc.innerHTML = links.join(' / ');
    } catch (_) {}
}

function renderDocCard(doc) {
    const imgHtml = renderImageTag(doc, 'doc-card-img');
    const metaParts = [formatCategoriesLabel(doc)];
    if (doc.date) metaParts.push(doc.date);

    return `
        <div class="w3-col m6" style="margin-bottom: 20px; padding: 0 10px;">
            <article class="doc-card cursor-pointer" onclick="location.hash='#/doc/${escapeHtml(doc.section)}/${encodeURIComponent(doc.slug)}'">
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
    resetBrandHeader();

    const cardsHtml = SECTIONS.map(sec => {
        const count = state.docs.filter(d => d.section === sec.id).length;
        const pos = escapeHtml(sec.objectPosition || '50% 50%');
        const fallbackAttr = sec.fallbackImage
            ? `data-fallback="${escapeHtml(sec.fallbackImage)}" onerror="if(this.dataset.fallback && this.src.indexOf(this.dataset.fallback)===-1){this.src=this.dataset.fallback;}else{this.parentElement.style.display='none';}"`
            : `onerror="this.parentElement.style.display='none'"`;
        const mediaHtml = sec.image
            ? `
                <div class="section-card-media">
                    <img src="${escapeHtml(sec.image)}" alt="" class="section-card-img" style="object-position: ${pos};" loading="lazy" ${fallbackAttr}>
                </div>
              `
            : '';

        return `
            <div class="w3-col m6" style="margin-bottom: 20px; padding: 0 10px;">
                <div class="doc-card cursor-pointer" onclick="location.hash='#/${escapeHtml(sec.id)}'">
                    ${mediaHtml}
                    <div class="doc-card-body">
                        <div>
                            <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-color); text-transform: uppercase; display: block; margin-bottom: 6px;">
                                ${escapeHtml(sec.number)} • Secção (${count})
                            </span>
                            <h3 style="font-family: var(--font-sans); font-size: 1.2rem; font-weight: 600; margin: 0 0 8px 0;">
                                ${escapeHtml(sec.title)}
                            </h3>
                            <p style="font-size: 0.88rem; color: var(--muted-color); margin: 0 0 14px 0; line-height: 1.55;">
                                ${escapeHtml(sec.description)}
                            </p>
                        </div>
                        <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-color); font-weight: 600;">
                            ${escapeHtml(sec.cta)} &rarr;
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
    resetBrandHeader();

    const secDocs = state.docs.filter(d => d.section === sectionId);
    const categories = [...new Set(secDocs.flatMap(d => d.categories))].sort(compareStr);
    const activeCat = selectedCategory === 'todas' ? 'todas' : canonicalizeCategory(selectedCategory);
    const filteredDocs = activeCat === 'todas'
        ? secDocs
        : secDocs.filter(d => d.categories.includes(activeCat));

    const introHtml = sec.description
        ? `<p style="font-size: 1rem; color: var(--muted-color); margin: 0 0 22px 0; line-height: 1.7; text-align: justify;">${escapeHtml(sec.description)}</p>`
        : '';

    const catIntroHtml = sec.categoriesIntro
        ? `<p style="font-size: 0.96rem; color: var(--muted-color); margin: 0 0 12px 0; line-height: 1.65; text-align: justify;">${escapeHtml(sec.categoriesIntro)}</p>`
        : '';

    const pillsHtml = `
        <div style="margin-bottom: 24px;">
            ${catIntroHtml}
            <button type="button" class="cat-pill ${activeCat === 'todas' ? 'active' : ''}" onclick="location.hash='#/${escapeHtml(sectionId)}/todas'">
                Todas (${secDocs.length})
            </button>
            ${categories.map(cat => {
                const count = secDocs.filter(d => d.categories.includes(cat)).length;
                return `
                    <button type="button" class="cat-pill ${activeCat === cat ? 'active' : ''}" onclick="location.hash='#/${escapeHtml(sectionId)}/${encodeURIComponent(cat)}'">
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
        <h2 style="font-family:var(--font-sans); font-size:1.6rem; font-weight:600; text-transform:uppercase; letter-spacing:1px; color:var(--text-color); margin:0 0 6px 0;">
            ${escapeHtml(sec.title)}
        </h2>
        <p style="font-family:var(--font-mono); font-size:0.78rem; color:var(--accent-color); text-transform:uppercase; letter-spacing:1px; margin:0 0 18px 0;">
            ${escapeHtml(sec.subtitle)}
        </p>
        ${introHtml}
        ${pillsHtml}
        ${gridHtml}
    `;
}

function renderAboutView() {
    resetBrandHeader();
    const doc = state.aboutDoc;

    if (state.aboutLoading && !doc) {
        return `<p class="font-mono" style="font-size:0.85rem; color:var(--muted-color);">A carregar informação institucional...</p>`;
    }

    if (!doc) {
        return `
            <div style="margin-bottom: 18px;">
                <a href="#/" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">&larr; Voltar ao início</a>
            </div>
            <p style="color:var(--muted-color);">Documento <code>md/sobre.md</code> não encontrado ou vazio.</p>
        `;
    }

    const metaItems = [`<span><strong>Autor:</strong> ${escapeHtml(doc.author)}</span>`];
    if (doc.date) metaItems.push(`<span><strong>Data:</strong> ${escapeHtml(doc.date)}</span>`);
    if (doc.update) metaItems.push(`<span><strong>Revisão:</strong> ${escapeHtml(doc.update)}</span>`);

    return `
        <div style="margin-bottom: 18px;">
            <a href="#/" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">&larr; Voltar ao início</a>
        </div>

        <article style="background:var(--card-bg); border:1px solid var(--border-color); padding:28px;">
            <span style="font-family:var(--font-mono); font-size:0.74rem; color:var(--accent-color); text-transform:uppercase; letter-spacing:1px; display:block; margin-bottom:8px;">
                Nota Institucional • md/sobre.md
            </span>
            <h2 style="font-family:var(--font-sans); font-size:1.7rem; font-weight:600; color:var(--text-color); margin:0 0 14px 0; line-height:1.25;">
                ${escapeHtml(doc.title)}
            </h2>
            <div class="doc-meta-bar" style="font-family:var(--font-mono); font-size:0.78rem; color:var(--muted-color); display:flex; flex-wrap:wrap; gap:8px 18px; padding-bottom:14px; margin-bottom:18px; border-bottom:1px solid var(--border-color);">
                ${metaItems.join('')}
            </div>
            ${doc.summary ? `<p style="font-size:1.05rem; font-style:italic; color:var(--muted-color); margin-top:0; margin-bottom:20px;">${escapeHtml(doc.summary)}</p>` : ''}
            <div class="md-body">
                ${renderMarkdown(doc.body)}
            </div>
        </article>
    `;
}

function renderDocView(sectionId, slug) {
    const doc = state.docs.find(d => d.section === sectionId && d.slug === slug);
    if (!doc) {
        return `<p>Documento não encontrado.</p><p><a href="#/">Voltar ao início</a></p>`;
    }

    resetBrandHeader();

    const metaItems = [`<span><strong>Autor:</strong> ${escapeHtml(doc.author)}</span>`];
    if (doc.local) metaItems.push(`<span><strong>Local:</strong> ${escapeHtml(doc.local)}</span>`);
    if (doc.date) metaItems.push(`<span><strong>Data:</strong> ${escapeHtml(doc.date)}</span>`);
    if (doc.update) metaItems.push(`<span><strong>Revisão:</strong> ${escapeHtml(doc.update)}</span>`);

    const heroImg = renderImageTag(doc, 'doc-hero-img');

    let recipeBox = '';
    if (doc.section === 'receitas' || doc.ingredients.length > 0 || doc.yield) {
        const rMeta = [];
        if (doc.yield) rMeta.push(`<div><strong>Rendimento:</strong><br>${escapeHtml(doc.yield)}</div>`);
        if (doc.prep_time) rMeta.push(`<div><strong>Preparação:</strong><br>${escapeHtml(doc.prep_time)}</div>`);
        if (doc.cook_time) rMeta.push(`<div><strong>Cozedura:</strong><br>${escapeHtml(doc.cook_time)}</div>`);
        if (doc.local) rMeta.push(`<div><strong>Origem:</strong><br>${escapeHtml(doc.local)}</div>`);
        if (doc.source) rMeta.push(`<div><strong>Fonte:</strong><br>${escapeHtml(doc.source)}</div>`);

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
                ${rMeta.length ? `<div class="recipe-meta-grid">${rMeta.join('')}</div>` : ''}
                ${ingRows ? `<h3 style="font-family:var(--font-sans); font-size:0.95rem; text-transform:uppercase; letter-spacing:1px; margin:0 0 10px 0;">Ingredientes</h3><table class="recipe-ingredients-table">${ingRows}</table>` : ''}
            </section>
        `;
    }

    return `
        <div style="margin-bottom: 18px;">
            <a href="#/${escapeHtml(doc.section)}/${encodeURIComponent(doc.category)}" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">
                &larr; Voltar a ${escapeHtml(humanizeCategory(doc.category))}
            </a>
        </div>

        <article style="background:var(--card-bg); border:1px solid var(--border-color); padding:28px;">
            <span style="font-family:var(--font-mono); font-size:0.74rem; color:var(--accent-color); text-transform:uppercase; letter-spacing:1px; display:block; margin-bottom:8px;">
                ${escapeHtml(humanizeCategory(doc.section))} • ${escapeHtml(formatCategoriesLabel(doc))}
            </span>
            <h2 style="font-family:var(--font-sans); font-size:1.7rem; font-weight:600; color:var(--text-color); margin:0 0 14px 0; line-height:1.25;">
                ${escapeHtml(doc.title)}
            </h2>
            <div class="doc-meta-bar" style="font-family:var(--font-mono); font-size:0.78rem; color:var(--muted-color); display:flex; flex-wrap:wrap; gap:8px 18px; padding-bottom:14px; margin-bottom:18px; border-bottom:1px solid var(--border-color);">
                ${metaItems.join('')}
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
    const q = String(query || '').trim().toLowerCase();
    resetBrandHeader();

    const matches = q ? state.docs.filter(d => d.searchIndex.includes(q)) : [];
    const statusEl = document.getElementById('search-status');
    if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.textContent = q ? `${matches.length} documento(s) encontrado(s)` : '';
    }

    return `
        <div style="margin-bottom: 18px;">
            <a href="#/" style="font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-color); text-decoration:none;">&larr; Voltar ao índice</a>
        </div>
        <h2 style="font-family:var(--font-sans); font-size:1.4rem; font-weight:600; text-transform:uppercase; letter-spacing:1px; color:var(--text-color); margin:0 0 6px 0;">
            Pesquisa no Arquivo
        </h2>
        <p style="font-family:var(--font-mono); font-size:0.8rem; color:var(--muted-color); margin:0 0 20px 0;">
            ${q ? `Resultados para “${escapeHtml(query)}”` : 'Introduza uma palavra-chave'}
        </p>
        ${matches.length > 0
            ? `<div class="w3-row-padding" style="margin: 0 -10px;">${matches.map(renderDocCard).join('')}</div>`
            : `<p style="color:var(--muted-color);">Nenhum documento corresponde a <strong>${escapeHtml(query)}</strong>.</p>`}
    `;
}

function scrollToTopOnRouteChange() {
    try {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    } catch (_) {}
}

async function render() {
    if (!state.loaded) return;
    state.route = parseHash();

    const routeKey = [
        state.route.type,
        state.route.section || '',
        state.route.category || '',
        state.route.slug || '',
        state.route.query || ''
    ].join('|');
    const routeChanged = state.lastRouteKey !== routeKey;
    state.lastRouteKey = routeKey;

    renderBreadcrumb();
    renderSidebar();

    const view = document.getElementById('app-view');
    if (!view) return;

    try {
        const searchInput = document.getElementById('search-input');
        const searchStatus = document.getElementById('search-status');

        if (searchStatus && state.route.type !== 'search') {
            searchStatus.style.display = 'none';
        } else if (searchInput && document.activeElement !== searchInput) {
            searchInput.value = state.route.query || '';
        }

        if (state.route.type === 'home') {
            view.innerHTML = renderHome();
        } else if (state.route.type === 'about') {
            if (!state.aboutDoc) {
                view.innerHTML = renderAboutView();
                await loadAboutDoc();
            }
            view.innerHTML = renderAboutView();
        } else if (state.route.type === 'section') {
            view.innerHTML = renderSectionView(state.route.section, state.route.category);
        } else if (state.route.type === 'doc') {
            view.innerHTML = renderDocView(state.route.section, state.route.slug);
        } else if (state.route.type === 'search') {
            view.innerHTML = renderSearchView(state.route.query);
        }

        if (routeChanged) {
            scrollToTopOnRouteChange();
        }
    } catch (err) {
        view.innerHTML = `<pre style="color:#b00020; white-space:pre-wrap; font-size:0.82rem; background:var(--card-bg); padding:16px; border:1px solid var(--border-color);">Erro na renderização: ${escapeHtml(err && err.message ? err.message : String(err))}</pre>`;
    }
}

async function initApp() {
    try {
        const form = document.getElementById('search-form');
        const input = document.getElementById('search-input');

        if (form && input) {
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
        }

        window.addEventListener('hashchange', render);

        await loadAllDocs();
        await render();
    } catch (err) {
        const view = document.getElementById('app-view');
        if (view) {
            view.innerHTML = `<pre style="color:#b00020; white-space:pre-wrap; font-size:0.82rem;">Erro na inicialização: ${escapeHtml(err && err.message ? err.message : String(err))}</pre>`;
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
