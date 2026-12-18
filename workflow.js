(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    NS = 'http://www.w3.org/2000/svg',
    svg = $('#graph'),
    viewport = $('#viewport'),
    panel = $('#inspector-content');
  let graph,
    nodesById,
    view = { x: 0, y: 0, w: 10000, h: 10000 },
    baseWidth = 10000,
    selected = null,
    drag = null,
    moved = false,
    currentGroup = 'all';
  const names = {
    world: '世界设定',
    storyboard: '分镜首尾帧',
    motion: '动态镜头',
    sound: '声音设计',
    experiment: '风格实验',
    final: '成片',
  };
  const typeNames = { image: '图像', video: '视频', audio: '音频' };
  function el(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text) e.textContent = text;
    return e;
  }
  function renderView() {
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    $('#zoom-label').textContent = Math.round((baseWidth / view.w) * 100) + '%';
  }
  function fit(list) {
    if (!list.length) return;
    let x = Math.min(...list.map((n) => n.x)),
      y = Math.min(...list.map((n) => n.y - 45)),
      r = Math.max(...list.map((n) => n.x + n.w)),
      b = Math.max(...list.map((n) => n.y + n.h + 50));
    let w = r - x + 180,
      h = b - y + 180;
    const ratio = viewport.clientWidth / viewport.clientHeight;
    if (w / h < ratio) w = h * ratio;
    else h = w / ratio;
    view = { x: (x + r - w) / 2, y: (y + b - h) / 2, w, h };
    renderView();
  }
  function zoom(f, cx = 0.5, cy = 0.5) {
    const w = Math.max(300, Math.min(60000, view.w * f)),
      h = (w * viewport.clientHeight) / viewport.clientWidth;
    view = { x: view.x + (view.w - w) * cx, y: view.y + (view.h - h) * cy, w, h };
    renderView();
  }
  function stage(group) {
    currentGroup = group;
    document
      .querySelectorAll('[data-group]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.group === group));
    fit(group === 'all' ? graph.nodes : graph.nodes.filter((n) => n.group === group));
  }
  function text(tag, content, className) {
    const e = document.createElement(tag);
    e.textContent = content;
    if (className) e.className = className;
    return e;
  }
  const originalTitle = document.title;
  const inPage = window.self !== window.top;
  function nodeURL(id) {
    const u = new URL(location.href);
    if (id) u.searchParams.set('node', id);
    else u.searchParams.delete('node');
    return u;
  }
  function remember(id, mode) {
    if (inPage || mode === 'silent') return;
    const u = nodeURL(id);
    if (u.href !== location.href)
      history[mode === 'replace' ? 'replaceState' : 'pushState'](null, '', u);
  }
  function clearSearch() {
    $('#node-search').value = '';
    $('#search-results').replaceChildren();
  }
  function showNode(n, focus = false, mode = 'push') {
    if (!n) return;
    clearSearch();
    selected = n.id;
    remember(n.id, mode);
    document.title = n.title + ' · 寄居蟹制作画布';
    document
      .querySelectorAll('.node')
      .forEach((e) => e.classList.toggle('selected', e.dataset.id === n.id));
    document
      .querySelectorAll('.edge')
      .forEach((e) => e.classList.toggle('active', e.dataset.from === n.id || e.dataset.to === n.id));
    panel.replaceChildren();
    const back = text('button', '← 返回完整画布', 'back-overview');
    back.onclick = () => overview();
    panel.append(
      back,
      text('span', `${names[n.group]} / ${typeNames[n.type]}`, 'eyebrow'),
      text('h2', n.featured ? '循环房东实验版 · 完整成片' : n.title),
    );
    if (n.featured) panel.append(text('p', '网页播放版 · 720p · 中英字幕', 'muted'));
    if (n.id === 'n124')
      panel.append(text('p', '无声画面。点尾帧看第 7 镜，点 EN-04-1 听旁白。', 'node-note'));
    if (n.id === 'n58')
      panel.append(
        text('p', '这张图同时连到了第 6 镜和第 7 镜。沿「后续节点」看看它们怎样接起来。', 'node-note'),
      );

    if (n.media) {
      let media;
      if (n.type === 'image') {
        media = document.createElement('img');
        media.src = n.media;
        media.alt = n.title;
      } else {
        media = document.createElement(n.type);
        media.controls = true;
        media.setAttribute('aria-label', n.title);
        media.preload = 'metadata';
        media.src = n.media;
        if (n.thumb) media.poster = n.thumb;
        if (n.type === 'video') media.playsInline = true;
      }
      panel.append(media);
      const link = text('a', '单独打开素材', 'media-link');
      link.href = n.media;
      link.target = '_blank';
      link.rel = 'noopener';
      panel.append(link);
    } else panel.append(text('p', n.note || '该节点保留原始连接结构。'));
    const incoming = graph.edges.filter((e) => e.to === n.id).map((e) => nodesById.get(e.from)),
      outgoing = graph.edges.filter((e) => e.from === n.id).map((e) => nodesById.get(e.to));
    for (const [label, list] of [
      ['上游素材', incoming],
      ['后续节点', outgoing],
    ]) {
      panel.append(text('h3', `${label} · ${list.length}`));
      if (!list.length) panel.append(text('p', '无连接', 'muted'));
      for (const related of list) {
        const b = text('a', related.title, 'relation');
        b.href = nodeURL(related.id).href;
        b.dataset.node = related.id;
        b.addEventListener('click', (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          showNode(related, true);
        });
        panel.append(b);
      }
    }
    const permalink = text('a', '在新窗口打开此节点 ↗', 'media-link');
    permalink.href = nodeURL(n.id).href;
    permalink.target = '_blank';
    permalink.rel = 'noopener';
    panel.append(permalink);
    $('#inspector').scrollTop = 0;
    if (focus) fit([n]);
  }
  let initial;
  function overview(mode = 'push') {
    clearSearch();
    document.title = originalTitle;
    remember(null, mode);
    panel.innerHTML = initial;
    $('#start-shot').disabled = false;
    $('#watch-film').disabled = false;
    $('#start-shot').onclick = () => showNode(nodesById.get('n124'), true);
    $('#inspector').scrollTop = 0;
    stage('all');
    $('#node-count').textContent = graph.nodes.length;
    $('#edge-count').textContent = graph.edges.length;
    $('#watch-film').onclick = () =>
      showNode(
        graph.nodes.find((n) => n.featured),
        true,
      );
    document
      .querySelectorAll('.selected,.edge.active')
      .forEach((e) => e.classList.remove('selected', 'active'));
    selected = null;
  }
  function build() {
    nodesById = new Map(graph.nodes.map((n) => [n.id, n]));
    const ef = document.createDocumentFragment(),
      nf = document.createDocumentFragment();
    for (const e of graph.edges) {
      const a = nodesById.get(e.from),
        b = nodesById.get(e.to);
      if (!a || !b) continue;
      const x1 = a.x + a.w,
        y1 = a.y + a.h / 2,
        x2 = b.x,
        y2 = b.y + b.h / 2,
        d = Math.max(150, Math.abs(x2 - x1) * 0.45);
      ef.append(
        el('path', {
          d: `M${x1},${y1} C${x1 + d},${y1} ${x2 - d},${y2} ${x2},${y2}`,
          class: 'edge',
          'data-from': e.from,
          'data-to': e.to,
        }),
      );
    }
    for (const n of graph.nodes) {
      const g = el('g', {
        class: 'node',
        transform: `translate(${n.x},${n.y})`,
        'data-id': n.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `${n.title}，${typeNames[n.type]}`,
      });
      g.append(el('rect', { x: 0, y: -40, width: n.w, height: n.h + 72, rx: 4, class: 'surface' }));
      g.append(
        el(
          'text',
          { x: 12, y: -12, class: 'node-title' },
          n.title.length > Math.floor(n.w / 23)
            ? n.title.slice(0, Math.floor(n.w / 23) - 1) + '…'
            : n.title,
        ),
      );
      if (n.thumb) {
        const thumb = el('image', {
          'data-src': n.thumb,
          x: 4,
          y: 0,
          width: n.w - 8,
          height: n.h,
          preserveAspectRatio: 'xMidYMid meet',
        });
        g.append(thumb);
      } else {
        g.append(el('rect', { x: 4, y: 0, width: n.w - 8, height: n.h, class: 'media-placeholder' }));
        g.append(
          el(
            'text',
            { x: n.w / 2, y: n.h / 2, 'text-anchor': 'middle', class: 'node-title' },
            n.type === 'audio' ? '声音素材' : '参考节点',
          ),
        );
      }
      g.append(
        el(
          'text',
          { x: 12, y: n.h + 23, class: 'node-type' },
          typeNames[n.type] + ' / ' + names[n.group],
        ),
      );
      g.addEventListener('click', () => {
        if (!moved) showNode(n);
      });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showNode(n, true);
        }
      });
      nf.append(g);
    }
    $('#edges').append(ef);
    $('#nodes').append(nf);
    initial = panel.innerHTML;
    stage('all');
    baseWidth = view.w;
    renderView();
    function openFromURL() {
      const requested = new URL(location.href).searchParams.get('node');
      if (nodesById.has(requested)) {
        showNode(nodesById.get(requested), true, 'silent');
      } else {
        overview('replace');
      }
    }
    openFromURL();
    window.addEventListener('popstate', openFromURL);
    // Apply the requested view before starting thumbnail requests.
    const showThumb = (img) => {
      img.setAttribute('href', img.dataset.src);
      img.removeAttribute('data-src');
    };
    const thumbs = document.querySelectorAll('#nodes image[data-src]');
    if ('IntersectionObserver' in window) {
      const observed = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            showThumb(entry.target);
            observed.unobserve(entry.target);
          }
        },
        { root: viewport, rootMargin: '50px' },
      );
      thumbs.forEach((img) => observed.observe(img));
    } else thumbs.forEach(showThumb);
    if ($('#node-search').value) $('#node-search').dispatchEvent(new Event('input'));
    $('#loading').hidden = true;
  }
  $('#node-search').addEventListener('input', (e) => {
    const results = $('#search-results');
    results.replaceChildren();
    const q = e.target.value.trim().toLowerCase();
    if (!q || !graph) return;
    const matches = graph.nodes.filter((n) => n.title.toLowerCase().includes(q) || n.id === q);
    results.append(text('p', `${matches.length} 个匹配节点`, 'muted'));
    for (const n of matches) {
      const b = text('button', n.title, 'relation');
      b.onclick = () => {
        showNode(n, true);
        results.replaceChildren();
        $('#node-search').value = '';
      };
      results.append(b);
    }
  });
  document.querySelectorAll('[data-group]').forEach(
    (b) =>
      (b.onclick = () => {
        if (!graph) return;
        if (selected) overview();
        stage(b.dataset.group);
      }),
  );
  $('#zoom-in').onclick = () => zoom(0.7);
  $('#zoom-out').onclick = () => zoom(1.4);
  $('#fit').onclick = () => {
    if (graph) stage(currentGroup);
  };
  $('#fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $('#canvas-app').requestFullscreen();
    } catch {
      $('#fullscreen').textContent = '请单独打开画布';
    }
  };
  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const r = viewport.getBoundingClientRect();
      zoom(e.deltaY > 0 ? 1.12 : 0.89, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    },
    { passive: false },
  );
  viewport.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
    moved = false;
    drag = { x: e.clientX, y: e.clientY, v: { ...view }, id: e.pointerId };
    viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) {
      moved = true;
      viewport.setPointerCapture(e.pointerId);
    }
    view.x = drag.v.x - (dx * view.w) / viewport.clientWidth;
    view.y = drag.v.y - (dy * view.h) / viewport.clientHeight;
    renderView();
  });
  const end = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    viewport.classList.remove('dragging');
    setTimeout(() => {
      moved = false;
    }, 0);
  };
  window.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  viewport.addEventListener('keydown', (e) => {
    if (e.target !== viewport) return;
    const step = view.w * 0.1;
    if (e.key === 'ArrowLeft') view.x -= step;
    else if (e.key === 'ArrowRight') view.x += step;
    else if (e.key === 'ArrowUp') view.y -= step;
    else if (e.key === 'ArrowDown') view.y += step;
    else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoom(0.8);
      return;
    } else if (e.key === '-') {
      e.preventDefault();
      zoom(1.2);
      return;
    } else return;
    e.preventDefault();
    renderView();
  });

  let previousSize = '';
  new ResizeObserver(() => {
    if (!graph || !nodesById || !viewport.clientWidth || !viewport.clientHeight) return;
    const size = viewport.clientWidth + 'x' + viewport.clientHeight;
    if (previousSize === size) return;
    previousSize = size;

    fit(graph.nodes);
    baseWidth = view.w;
    if (selected) fit([nodesById.get(selected)]);
    else if (currentGroup !== 'all') stage(currentGroup);
    else renderView();
  }).observe(viewport);
  document.addEventListener('fullscreenchange', () => {
    $('#fullscreen').textContent = document.fullscreenElement ? '退出全屏' : '全屏';
  });

  fetch('assets/workflow/graph.json')
    .then((r) => {
      if (!r.ok) throw Error('load');
      return r.json();
    })
    .then((d) => {
      graph = d;
      build();
    })
    .catch(() => {
      const loading = $('#loading');
      loading.hidden = false;
      const msg = text('p', '暂时无法读取画布。');
      const retry = text('button', '重新加载');
      retry.onclick = () => location.reload();
      const film = text('a', '直接看短片 ↗', 'media-link');
      film.href = 'frameweave.html#film';
      film.target = '_top';
      msg.append(retry, film);
      loading.replaceChildren(msg);
    });
})();
