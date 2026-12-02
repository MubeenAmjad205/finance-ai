(function () {
  'use strict';

  const DATA = window.FINANCE_AI_DATA;
  if (!DATA) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const state = {
    scenarioKey: 'overview',
    stepIndex: 0,
    isPlaying: false,
    voiceEnabled: true,
    bilingual: true,
    rate: 1.0,
    selectedNodeId: 'telegram_user',
    selectedFilePath: null,
    selectedFolderPath: null,
    centerView: 'diagram',
    collapsedFolders: new Set(),
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    autoTimer: null,
    speakTimer: null,
    packetRaf: null,
    playToken: 0
  };

  // DOM References
  const el = {
    archSvg: document.getElementById('arch-svg'),
    svgViewport: document.getElementById('svg-viewport'),
    viewportGroup: document.getElementById('viewport-group'),
    zonesLayer: document.getElementById('zones-layer'),
    edgesLayer: document.getElementById('edges-layer'),
    nodesLayer: document.getElementById('nodes-layer'),
    packetLayer: document.getElementById('packet-layer'),
    packetDot: document.getElementById('packet-dot'),
    packetHalo: document.getElementById('packet-halo'),

    fileTree: document.getElementById('file-tree'),
    fileSearch: document.getElementById('file-search'),
    fileCountBadge: document.getElementById('file-count-badge'),
    btnExpandAll: document.getElementById('btn-expand-all'),
    btnCollapseAll: document.getElementById('btn-collapse-all'),

    btnViewDiagram: document.getElementById('btn-view-diagram'),
    btnViewTree: document.getElementById('btn-view-tree'),
    diagramZoomControls: document.getElementById('diagram-zoom-controls'),
    treeStage: document.getElementById('tree-stage'),
    visualFsTree: document.getElementById('visual-fs-tree'),
    btnTreeExpand: document.getElementById('btn-tree-expand'),
    btnTreeCollapse: document.getElementById('btn-tree-collapse'),

    scenarioBtns: document.querySelectorAll('.scenario-btn'),
    scenarioTitle: document.getElementById('scenario-title'),
    liveDot: document.getElementById('live-dot'),

    btnPlay: document.getElementById('btn-play'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    btnRestart: document.getElementById('btn-restart'),
    stepCounter: document.getElementById('step-counter'),
    progressTrack: document.getElementById('progress-track'),
    progressFill: document.getElementById('progress-fill'),

    btnVoiceToggle: document.getElementById('btn-voice-toggle'),
    voiceSelect: document.getElementById('voice-select'),
    speedRange: document.getElementById('speed-range'),
    speedVal: document.getElementById('speed-val'),

    stepBadge: document.getElementById('step-badge'),
    stepTitle: document.getElementById('step-title'),
    stepVocab: document.getElementById('step-vocab'),
    narrationEn: document.getElementById('narration-en'),
    narrationUr: document.getElementById('narration-ur'),

    inspLayer: document.getElementById('insp-layer'),
    inspTitle: document.getElementById('insp-title'),
    inspPath: document.getElementById('insp-path'),
    inspWhatEn: document.getElementById('insp-what-en'),
    inspWhatUr: document.getElementById('insp-what-ur'),
    inspWhy: document.getElementById('insp-why'),
    inspSymbols: document.getElementById('insp-symbols'),
    inspModuleFiles: document.getElementById('insp-module-files'),
    inspFilesWrap: document.getElementById('insp-files-wrap'),
    inspLinks: document.getElementById('insp-links'),

    btnLangMode: document.getElementById('btn-lang-mode'),
    btnVocab: document.getElementById('btn-vocab'),
    btnMermaid: document.getElementById('btn-mermaid'),
    mermaidModal: document.getElementById('mermaid-modal'),
    mermaidCode: document.getElementById('mermaid-code'),
    btnCopyMermaid: document.getElementById('btn-copy-mermaid'),
    vocabModal: document.getElementById('vocab-modal'),
    vocabGrid: document.getElementById('vocab-grid'),

    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnZoomReset: document.getElementById('btn-zoom-reset')
  };

  const nodeMap = new Map(DATA.nodes.map(n => [n.id, n]));
  const edgeMap = new Map(DATA.edges.map(e => [e.id, e]));
  const edgeEls = new Map();
  const nodeEls = new Map();

  function createSvgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function computeEdgePath(fromNode, toNode) {
    const startX = fromNode.x + fromNode.w;
    const startY = fromNode.y + fromNode.h / 2;
    const endX = toNode.x;
    const endY = toNode.y + toNode.h / 2;

    // Handle vertical / same-column connections cleanly
    if (Math.abs(fromNode.x - toNode.x) < 40) {
      const sameColDown = toNode.y > fromNode.y;
      const sx = fromNode.x + fromNode.w / 2;
      const sy = sameColDown ? fromNode.y + fromNode.h : fromNode.y;
      const ex = toNode.x + toNode.w / 2;
      const ey = sameColDown ? toNode.y : toNode.y + toNode.h;
      const cy = (sy + ey) / 2;
      return `M ${sx} ${sy} C ${sx} ${cy}, ${ex} ${cy}, ${ex} ${ey}`;
    }

    // Handle right-to-left or standard left-to-right curves
    const dx = Math.max(55, Math.abs(endX - startX) * 0.48);
    if (fromNode.x < toNode.x) {
      return `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;
    } else {
      const sx = fromNode.x;
      const ex = toNode.x + toNode.w;
      return `M ${sx} ${startY} C ${sx - dx} ${startY}, ${ex + dx} ${endY}, ${ex} ${endY}`;
    }
  }

  function renderDiagram() {
    el.archSvg.setAttribute('viewBox', '0 0 1380 730');

    // Zones
    el.zonesLayer.innerHTML = '';
    for (const z of DATA.zones) {
      const rect = createSvgEl('rect', { class: 'zone-rect', x: z.x, y: z.y, width: z.w, height: z.h });
      const text = createSvgEl('text', { class: 'zone-label', x: z.x + 14, y: z.y + 22 });
      text.textContent = z.label;
      el.zonesLayer.appendChild(rect);
      el.zonesLayer.appendChild(text);
    }

    // Edges
    el.edgesLayer.innerHTML = '';
    edgeEls.clear();
    for (const edge of DATA.edges) {
      const fromNode = nodeMap.get(edge.from);
      const toNode = nodeMap.get(edge.to);
      if (!fromNode || !toNode) continue;

      const path = createSvgEl('path', {
        id: `edge-${edge.id}`,
        class: 'edge-path',
        d: computeEdgePath(fromNode, toNode),
        'marker-end': 'url(#arrow-dim)'
      });
      el.edgesLayer.appendChild(path);
      edgeEls.set(edge.id, path);
    }

    // Nodes
    el.nodesLayer.innerHTML = '';
    nodeEls.clear();
    for (const node of DATA.nodes) {
      const g = createSvgEl('g', {
        id: `node-${node.id}`,
        class: 'node-group',
        transform: `translate(${node.x}, ${node.y})`
      });

      const rect = createSvgEl('rect', { class: 'node-rect', x: 0, y: 0, width: node.w, height: node.h });
      const tag = createSvgEl('text', { class: 'node-tag', x: 14, y: 22 });
      tag.textContent = node.tag;

      const title = createSvgEl('text', { class: 'node-title', x: 14, y: 47 });
      title.textContent = node.title;

      const sub = createSvgEl('text', { class: 'node-sub', x: 14, y: 69 });
      sub.textContent = node.sub;

      g.appendChild(rect);
      g.appendChild(tag);
      g.appendChild(title);
      g.appendChild(sub);

      g.addEventListener('click', () => {
        selectNode(node.id, null);
      });

      el.nodesLayer.appendChild(g);
      nodeEls.set(node.id, g);
    }
  }

  function buildFileSystemTree() {
    const root = {
      name: 'finance-ai/',
      path: '',
      folders: new Map(),
      files: []
    };

    let totalFiles = 0;
    for (const group of DATA.folders) {
      for (const file of group.files) {
        totalFiles++;
        let relPath = file.path;
        // Compact deep Android Java boilerplate path for readability
        relPath = relPath.replace(
          'mobile/android/app/src/main/java/com/financeai/sync/',
          'mobile/android/'
        );
        const parts = relPath.split('/');
        const fileName = parts.pop();
        let cursor = root;
        let runningPath = '';

        for (const dir of parts) {
          runningPath = runningPath ? `${runningPath}/${dir}` : dir;
          if (!cursor.folders.has(dir)) {
            cursor.folders.set(dir, {
              name: `${dir}/`,
              path: runningPath,
              folders: new Map(),
              files: []
            });
          }
          cursor = cursor.folders.get(dir);
        }

        cursor.files.push({
          ...file,
          shortName: fileName
        });
      }
    }

    return { root, totalFiles };
  }

  function countFilesRecursive(folderNode) {
    let count = folderNode.files.length;
    for (const sub of folderNode.folders.values()) {
      count += countFilesRecursive(sub);
    }
    return count;
  }

  function collectAllFolderPaths(folderNode, list = []) {
    list.push(folderNode.path);
    for (const sub of folderNode.folders.values()) {
      collectAllFolderPaths(sub, list);
    }
    return list;
  }

  function filterFolderNode(folderNode, query) {
    if (!query) return folderNode;
    const matchedFiles = folderNode.files.filter(f =>
      f.name.toLowerCase().includes(query) ||
      f.path.toLowerCase().includes(query) ||
      f.role.toLowerCase().includes(query) ||
      f.ur.toLowerCase().includes(query)
    );
    const meta = DATA.folderMeta[folderNode.path];
    const folderMatches =
      folderNode.name.toLowerCase().includes(query) ||
      (meta && (meta.en.toLowerCase().includes(query) || meta.ur.toLowerCase().includes(query)));

    const matchedSubfolders = new Map();
    for (const [k, sub] of folderNode.folders.entries()) {
      const filteredSub = filterFolderNode(sub, folderMatches ? '' : query);
      if (filteredSub) matchedSubfolders.set(k, filteredSub);
    }

    if (folderMatches || matchedFiles.length > 0 || matchedSubfolders.size > 0) {
      return {
        name: folderNode.name,
        path: folderNode.path,
        folders: matchedSubfolders,
        files: folderMatches ? folderNode.files : matchedFiles
      };
    }
    return null;
  }

  function renderSidebarBranch(folderNode, container, query) {
    const branch = document.createElement('div');
    branch.className = 'fs-branch';

    const row = document.createElement('div');
    row.className = 'fs-row';

    const isCollapsed = !query && state.collapsedFolders.has(folderNode.path);
    const totalCount = countFilesRecursive(folderNode);

    const folderBtn = document.createElement('button');
    folderBtn.className = 'tree-folder';
    if (state.selectedFolderPath === folderNode.path && !state.selectedFilePath) {
      folderBtn.classList.add('active');
    }
    folderBtn.innerHTML = `<span class="folder-label">${isCollapsed ? '▸' : '▾'} 📁 ${folderNode.name}</span><span class="folder-count">${totalCount}</span>`;
    folderBtn.title = folderNode.path || 'finance-ai/';
    folderBtn.addEventListener('click', () => {
      if (!query) {
        if (state.collapsedFolders.has(folderNode.path)) state.collapsedFolders.delete(folderNode.path);
        else state.collapsedFolders.add(folderNode.path);
      }
      selectFolder(folderNode);
    });

    row.appendChild(folderBtn);
    branch.appendChild(row);

    const childrenDiv = document.createElement('div');
    childrenDiv.className = `fs-children${isCollapsed ? ' collapsed' : ''}`;

    for (const sub of folderNode.folders.values()) {
      renderSidebarBranch(sub, childrenDiv, query);
    }

    for (const file of folderNode.files) {
      const fileBtn = document.createElement('button');
      fileBtn.className = 'tree-file';
      if (state.selectedFilePath === file.path) fileBtn.classList.add('active');
      fileBtn.textContent = `📄 ${file.shortName}`;
      fileBtn.title = file.path;
      fileBtn.addEventListener('click', () => {
        selectNode(file.node, file);
      });
      childrenDiv.appendChild(fileBtn);
    }

    branch.appendChild(childrenDiv);
    container.appendChild(branch);
  }

  function renderVisualBranch(folderNode, container, query) {
    const wrapper = document.createElement('div');
    wrapper.className = 'vfs-node';

    const meta = DATA.folderMeta[folderNode.path] || {
      title: folderNode.name,
      node: 'root_config',
      pattern: 'Directory',
      en: `Contains files under ${folderNode.path || 'root'}.`,
      ur: `${folderNode.name} folder ke andar project files rakhi hain.`,
      why: 'Logical grouping of related modules.'
    };

    const isCollapsed = !query && state.collapsedFolders.has(folderNode.path);
    const totalCount = countFilesRecursive(folderNode);

    const card = document.createElement('div');
    card.className = 'vfs-folder-card';
    if (state.selectedFolderPath === folderNode.path && !state.selectedFilePath) {
      card.classList.add('active');
    }

    card.innerHTML = `
      <div class="vfs-folder-top">
        <div class="vfs-folder-name">
          <button class="vfs-toggle" title="Expand / Collapse">${isCollapsed ? '▸' : '▾'}</button>
          <span>📁 ${meta.title}</span>
        </div>
        <div class="vfs-badges">
          <span class="vfs-pattern-badge">${meta.pattern}</span>
          <span class="vfs-count-badge">${totalCount} ${totalCount === 1 ? 'file' : 'files'}</span>
        </div>
      </div>
      <div class="vfs-desc-en">${meta.en}</div>
      <div class="vfs-ur">🇵🇰 ${meta.ur}</div>
    `;

    card.querySelector('.vfs-toggle').addEventListener('click', e => {
      e.stopPropagation();
      if (state.collapsedFolders.has(folderNode.path)) state.collapsedFolders.delete(folderNode.path);
      else state.collapsedFolders.add(folderNode.path);
      renderFileTree(el.fileSearch.value);
    });

    card.addEventListener('click', () => {
      selectFolder(folderNode);
    });

    wrapper.appendChild(card);

    const childrenDiv = document.createElement('div');
    childrenDiv.className = `vfs-children${isCollapsed ? ' collapsed' : ''}`;

    for (const sub of folderNode.folders.values()) {
      renderVisualBranch(sub, childrenDiv, query);
    }

    for (const file of folderNode.files) {
      const fCard = document.createElement('div');
      fCard.className = 'vfs-file-card';
      if (state.selectedFilePath === file.path) fCard.classList.add('active');
      fCard.innerHTML = `
        <div class="vfs-file-top">
          <span class="vfs-file-name">📄 ${file.shortName}</span>
          <span class="vfs-file-role">${file.role}</span>
        </div>
        <div class="vfs-ur">🇵🇰 ${file.ur}</div>
      `;
      fCard.addEventListener('click', () => {
        selectNode(file.node, file);
      });
      childrenDiv.appendChild(fCard);
    }

    wrapper.appendChild(childrenDiv);
    container.appendChild(wrapper);
  }

  function renderFileTree(filterText = '') {
    const query = filterText.trim().toLowerCase();
    const { root, totalFiles } = buildFileSystemTree();
    const filteredRoot = filterFolderNode(root, query);

    if (el.fileTree) el.fileTree.innerHTML = '';
    if (el.visualFsTree) el.visualFsTree.innerHTML = '';

    if (filteredRoot) {
      if (el.fileTree) renderSidebarBranch(filteredRoot, el.fileTree, query);
      if (el.visualFsTree) renderVisualBranch(filteredRoot, el.visualFsTree, query);
    } else {
      if (el.fileTree) {
        el.fileTree.innerHTML = '<p style="padding:10px;font-size:12px;color:#94a3b8;">No matching folders or files.</p>';
      }
      if (el.visualFsTree) {
        el.visualFsTree.innerHTML = '<p style="padding:12px;font-size:13px;color:#94a3b8;">No matching folders or files found.</p>';
      }
    }

    if (el.fileCountBadge) el.fileCountBadge.textContent = `${totalFiles} files`;
  }

  function collectFilesInFolder(folderNode, list = []) {
    for (const f of folderNode.files) list.push(f);
    for (const sub of folderNode.folders.values()) collectFilesInFolder(sub, list);
    return list;
  }

  function selectFolder(folderNode) {
    const meta = DATA.folderMeta[folderNode.path] || {
      title: folderNode.name,
      node: 'root_config',
      pattern: 'Directory',
      en: `Contains files under ${folderNode.path || 'root'}.`,
      ur: `${folderNode.name} folder ke andar project files rakhi hain.`,
      why: 'Keeps related code organized together.'
    };
    const node = nodeMap.get(meta.node) || nodeMap.get('root_config');

    state.selectedNodeId = node.id;
    state.selectedFilePath = null;
    state.selectedFolderPath = folderNode.path;

    for (const [id, g] of nodeEls.entries()) {
      g.classList.toggle('selected', id === node.id);
    }

    renderFileTree(el.fileSearch.value);

    el.inspLayer.textContent = `Folder • ${meta.pattern}`;
    el.inspTitle.textContent = `📁 ${meta.title}`;
    el.inspPath.textContent = folderNode.path ? `${folderNode.path}/` : 'finance-ai/';
    el.inspWhatEn.textContent = meta.en;
    el.inspWhatUr.textContent = meta.ur;
    el.inspWhy.textContent = meta.why;
    renderChips(el.inspSymbols, [meta.pattern, `${countFilesRecursive(folderNode)} files`], false);

    const folderFiles = collectFilesInFolder(folderNode);
    el.inspModuleFiles.innerHTML = '';
    el.inspFilesWrap.style.display = folderFiles.length ? 'block' : 'none';
    for (const f of folderFiles) {
      const btn = document.createElement('button');
      btn.className = 'module-file-btn';
      btn.innerHTML = `<code>${f.path}</code><span>Inspect →</span>`;
      btn.addEventListener('click', () => selectNode(f.node, f));
      el.inspModuleFiles.appendChild(btn);
    }

    el.inspLinks.innerHTML = '';
    for (const targetId of node.links || []) {
      const target = nodeMap.get(targetId);
      if (!target) continue;
      const chip = document.createElement('button');
      chip.className = 'chip link-chip';
      chip.textContent = `${target.title} →`;
      chip.addEventListener('click', () => selectNode(targetId, null));
      el.inspLinks.appendChild(chip);
    }
  }

  function getFilesForNode(nodeId) {
    const list = [];
    for (const folder of DATA.folders) {
      for (const file of folder.files) {
        if (file.node === nodeId) list.push(file);
      }
    }
    return list;
  }

  function selectNode(nodeId, specificFile) {
    const node = nodeMap.get(nodeId);
    if (!node) return;

    state.selectedNodeId = nodeId;
    state.selectedFilePath = specificFile ? specificFile.path : null;
    if (specificFile) state.selectedFolderPath = null;

    // Highlight node selection
    for (const [id, g] of nodeEls.entries()) {
      g.classList.toggle('selected', id === nodeId);
    }

    // Re-render tree highlight
    renderFileTree(el.fileSearch.value);

    // Populate Inspector
    if (specificFile) {
      el.inspLayer.textContent = `${node.layer} • File View`;
      el.inspTitle.textContent = specificFile.name;
      el.inspPath.textContent = specificFile.path;
      el.inspWhatEn.textContent = specificFile.role;
      el.inspWhatUr.textContent = specificFile.ur;
      el.inspWhy.textContent = specificFile.why;
      renderChips(el.inspSymbols, specificFile.symbols || node.symbols, false);
    } else {
      el.inspLayer.textContent = node.layer;
      el.inspTitle.textContent = node.title;
      el.inspPath.textContent = node.path;
      el.inspWhatEn.textContent = node.whatEn;
      el.inspWhatUr.textContent = node.whatUr;
      el.inspWhy.textContent = node.why;
      renderChips(el.inspSymbols, node.symbols, false);
    }

    // Module files list
    const moduleFiles = getFilesForNode(nodeId);
    el.inspModuleFiles.innerHTML = '';
    if (moduleFiles.length === 0) {
      el.inspFilesWrap.style.display = 'none';
    } else {
      el.inspFilesWrap.style.display = 'block';
      for (const f of moduleFiles) {
        const btn = document.createElement('button');
        btn.className = 'module-file-btn';
        const isCurrent = state.selectedFilePath === f.path;
        btn.style.borderColor = isCurrent ? 'var(--accent)' : '';
        btn.innerHTML = `<code>${f.name}</code><span>${isCurrent ? 'Viewing' : 'Inspect →'}</span>`;
        btn.addEventListener('click', () => selectNode(nodeId, f));
        el.inspModuleFiles.appendChild(btn);
      }
    }

    // Connected modules
    el.inspLinks.innerHTML = '';
    if (node.links && node.links.length > 0) {
      for (const targetId of node.links) {
        const target = nodeMap.get(targetId);
        if (!target) continue;
        const chip = document.createElement('button');
        chip.className = 'chip link-chip';
        chip.textContent = `${target.title} →`;
        chip.addEventListener('click', () => selectNode(targetId, null));
        el.inspLinks.appendChild(chip);
      }
    } else {
      const span = document.createElement('span');
      span.className = 'chip';
      span.textContent = 'Terminal / Storage Layer';
      el.inspLinks.appendChild(span);
    }
  }

  function renderChips(container, items, clickable) {
    container.innerHTML = '';
    for (const item of items || []) {
      const span = document.createElement('span');
      span.className = clickable ? 'chip link-chip' : 'chip';
      span.textContent = item;
      container.appendChild(span);
    }
  }

  function animatePacketAlongEdge(edgeId) {
    if (state.packetRaf) {
      cancelAnimationFrame(state.packetRaf);
      state.packetRaf = null;
    }

    const pathEl = edgeEls.get(edgeId);
    if (!pathEl) {
      el.packetLayer.style.display = 'none';
      return;
    }

    const totalLen = pathEl.getTotalLength();
    if (!totalLen || totalLen <= 0) {
      el.packetLayer.style.display = 'none';
      return;
    }

    el.packetLayer.style.display = 'block';
    const duration = 1150;
    const startTime = performance.now();

    function frame(now) {
      const rawT = Math.min(1, (now - startTime) / duration);
      // Smooth easeInOutCubic
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const pt = pathEl.getPointAtLength(t * totalLen);
      el.packetDot.setAttribute('cx', pt.x);
      el.packetDot.setAttribute('cy', pt.y);
      el.packetHalo.setAttribute('cx', pt.x);
      el.packetHalo.setAttribute('cy', pt.y);
      el.packetHalo.setAttribute('r', 12 + Math.sin(rawT * Math.PI) * 8);

      if (rawT < 1) {
        state.packetRaf = requestAnimationFrame(frame);
      } else {
        state.packetRaf = null;
      }
    }

    state.packetRaf = requestAnimationFrame(frame);
  }

  function applyStep(index, shouldSpeak) {
    const scenario = DATA.scenarios[state.scenarioKey];
    if (!scenario) return;

    const steps = scenario.steps;
    state.stepIndex = Math.max(0, Math.min(index, steps.length - 1));
    const step = steps[state.stepIndex];

    // Update UI headers & subtitle card
    el.scenarioTitle.textContent = scenario.title;
    el.stepCounter.textContent = `Step ${state.stepIndex + 1} / ${steps.length}`;
    el.progressFill.style.width = `${((state.stepIndex + 1) / steps.length) * 100}%`;
    el.stepBadge.textContent = `STEP ${state.stepIndex + 1}`;
    el.stepTitle.textContent = step.title;
    el.narrationEn.textContent = step.en;
    el.narrationUr.textContent = `Roman Urdu: ${step.ur}`;

    el.stepVocab.innerHTML = '';
    for (const v of step.vocab || []) {
      const span = document.createElement('span');
      span.className = 'vocab-pill';
      span.textContent = v;
      el.stepVocab.appendChild(span);
    }

    // Highlight scenario nodes and edges
    const scenarioNodeSet = new Set(steps.map(s => s.node));
    const visitedNodeSet = new Set(steps.slice(0, state.stepIndex).map(s => s.node));
    const scenarioEdgeSet = new Set(steps.map(s => s.edge).filter(Boolean));

    for (const [id, g] of nodeEls.entries()) {
      g.classList.toggle('active', id === step.node);
      g.classList.toggle('visited', visitedNodeSet.has(id) && id !== step.node);
      g.classList.toggle('dimmed', !scenarioNodeSet.has(id) && state.scenarioKey !== 'overview');
    }

    for (const [id, path] of edgeEls.entries()) {
      const isCurrentEdge = id === step.edge;
      const inScenario = scenarioEdgeSet.has(id);
      path.classList.toggle('active', isCurrentEdge);
      path.classList.toggle('in-scenario', inScenario && !isCurrentEdge);
      path.setAttribute('marker-end', isCurrentEdge ? 'url(#arrow-active)' : 'url(#arrow-dim)');
      path.style.opacity = state.scenarioKey === 'overview' || inScenario || isCurrentEdge ? '1' : '0.28';
    }

    // Animate moving packet along current edge
    if (step.edge) {
      animatePacketAlongEdge(step.edge);
    } else {
      el.packetLayer.style.display = 'none';
    }

    // Sync right inspector with active step's module
    selectNode(step.node, null);

    // Handle Voice-Over + Auto-Advance
    clearTimers();
    if (shouldSpeak && state.voiceEnabled) {
      speakStep(step);
    } else if (state.isPlaying) {
      scheduleNextAfterDelay(4200);
    }
  }

  function clearTimers() {
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
    if (state.speakTimer) {
      clearTimeout(state.speakTimer);
      state.speakTimer = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function scheduleNextAfterDelay(ms) {
    const token = state.playToken;
    state.autoTimer = setTimeout(() => {
      if (!state.isPlaying || token !== state.playToken) return;
      advanceOrFinish();
    }, ms);
  }

  function advanceOrFinish() {
    const scenario = DATA.scenarios[state.scenarioKey];
    if (state.stepIndex < scenario.steps.length - 1) {
      applyStep(state.stepIndex + 1, true);
    } else {
      stopPlayback();
    }
  }

  function speakStep(step) {
    if (!('speechSynthesis' in window) || !state.voiceEnabled) {
      if (state.isPlaying) scheduleNextAfterDelay(4000);
      return;
    }

    const token = state.playToken;
    const text = `${step.title}. ${step.en}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = state.rate;

    const voices = window.speechSynthesis.getVoices();
    const chosenName = el.voiceSelect ? el.voiceSelect.value : '';
    const preferredVoice =
      (chosenName && voices.find(v => v.name === chosenName)) ||
      voices.find(v => /Google US English/i.test(v.name)) ||
      voices.find(v => /^en[-_]US/i.test(v.lang));
    if (preferredVoice) utter.voice = preferredVoice;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (state.isPlaying && token === state.playToken) {
        scheduleNextAfterDelay(750);
      }
    };

    utter.onend = finish;
    utter.onerror = finish;

    // Safety fallback in case browser TTS hangs without firing onend
    const estimatedMs = Math.max(4500, Math.round((text.length / 11) * 1000 / state.rate) + 2500);
    state.autoTimer = setTimeout(finish, estimatedMs);

    // Small tick after cancel() prevents Chrome macOS TTS from dropping/muting audio
    state.speakTimer = setTimeout(() => {
      if (token !== state.playToken) return;
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
      } catch {
        finish();
      }
    }, 45);
  }

  function startPlayback() {
    const scenario = DATA.scenarios[state.scenarioKey];
    if (state.stepIndex >= scenario.steps.length - 1) {
      state.stepIndex = 0;
    }
    state.isPlaying = true;
    state.playToken += 1;
    el.btnPlay.textContent = '⏸ Pause';
    el.liveDot.classList.add('playing');
    applyStep(state.stepIndex, true);
  }

  function stopPlayback() {
    state.isPlaying = false;
    state.playToken += 1;
    clearTimers();
    el.btnPlay.textContent = '▶ Play Tour';
    el.liveDot.classList.remove('playing');
  }

  let voiceRetryCount = 0;
  function populateVoices() {
    if (!el.voiceSelect) return;
    if (!('speechSynthesis' in window)) {
      el.voiceSelect.innerHTML = '<option value="">TTS Unsupported</option>';
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      if (!el.voiceSelect.options.length) {
        el.voiceSelect.innerHTML = '<option value="">Browser Default (en-US)</option>';
      }
      if (voiceRetryCount < 5) {
        voiceRetryCount += 1;
        setTimeout(populateVoices, 250 * voiceRetryCount);
      }
      return;
    }

    const current = el.voiceSelect.value;
    let savedVoice = '';
    try {
      savedVoice = localStorage.getItem('finance_ai_explorer_voice') || '';
    } catch {
      savedVoice = '';
    }
    el.voiceSelect.innerHTML = '';

    // Sort Google US English first, then other clear English/Urdu voices
    const sorted = [...voices].sort((a, b) => {
      const score = v => {
        if (/^Google US English$/i.test(v.name) || (/Google US English/i.test(v.name) && /en[-_]US/i.test(v.lang))) return 0;
        if (/Google/i.test(v.name) && /en[-_](US|GB)/i.test(v.lang)) return 1;
        if (/en[-_](US|GB)/i.test(v.lang) && /Samantha|Daniel|Alex|Natural|Aria/i.test(v.name)) return 2;
        if (/^en/i.test(v.lang)) return 3;
        if (/^ur/i.test(v.lang)) return 4;
        return 5;
      };
      return score(a) - score(b);
    });

    for (const v of sorted) {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      el.voiceSelect.appendChild(opt);
    }

    const googleUs = sorted.find(v => /Google US English/i.test(v.name));
    if (current && sorted.some(v => v.name === current)) {
      el.voiceSelect.value = current;
    } else if (savedVoice && sorted.some(v => v.name === savedVoice)) {
      el.voiceSelect.value = savedVoice;
    } else if (googleUs) {
      el.voiceSelect.value = googleUs.name;
    }
  }

  function switchScenario(key) {
    if (!DATA.scenarios[key]) return;
    stopPlayback();
    state.scenarioKey = key;
    state.stepIndex = 0;
    el.scenarioBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scenario === key);
    });
    applyStep(0, false);
  }

  function generateMermaidSyntax() {
    const scenario = DATA.scenarios[state.scenarioKey];
    const lines = [`%% Finance AI — ${scenario.title}`, 'flowchart LR'];

    if (state.scenarioKey === 'overview') {
      for (const n of DATA.nodes) {
        const cleanTitle = n.title.replace(/[^\w\s\/\.\-\(\)&]/g, '').trim();
        lines.push(`  ${n.id}["${cleanTitle}\\n(${n.sub})"]`);
      }
      for (const e of DATA.edges) {
        lines.push(`  ${e.from} --> ${e.to}`);
      }
    } else {
      const usedNodes = new Set(scenario.steps.map(s => s.node));
      for (const nId of usedNodes) {
        const n = nodeMap.get(nId);
        if (!n) continue;
        const cleanTitle = n.title.replace(/[^\w\s\/\.\-\(\)&]/g, '').trim();
        lines.push(`  ${n.id}["${cleanTitle}"]`);
      }
      for (let i = 0; i < scenario.steps.length - 1; i++) {
        const cur = scenario.steps[i];
        const nxt = scenario.steps[i + 1];
        const label = nxt.title.replace(/^\d+\.\s*/, '').replace(/"/g, "'");
        lines.push(`  ${cur.node} -->|"${label}"| ${nxt.node}`);
      }
    }

    return lines.join('\n');
  }

  function renderVocabModal() {
    el.vocabGrid.innerHTML = '';
    for (const item of DATA.vocab) {
      const card = document.createElement('div');
      card.className = 'vocab-card';
      card.innerHTML = `
        <h4>${item.term}</h4>
        <div class="v-en">${item.en}</div>
        <div class="v-ur">🇵🇰 ${item.ur}</div>
        <div class="v-where">📍 ${item.where}</div>
      `;
      el.vocabGrid.appendChild(card);
    }
  }

  function switchCenterView(view) {
    state.centerView = view;
    const isDiagram = view === 'diagram';
    el.btnViewDiagram.classList.toggle('active', isDiagram);
    el.btnViewTree.classList.toggle('active', !isDiagram);
    el.svgViewport.classList.toggle('hidden', !isDiagram);
    el.diagramZoomControls.style.display = isDiagram ? 'flex' : 'none';
    el.treeStage.classList.toggle('hidden', isDiagram);
  }

  function expandAllFolders() {
    state.collapsedFolders.clear();
    renderFileTree(el.fileSearch.value);
  }

  function collapseAllFolders() {
    const { root } = buildFileSystemTree();
    const allPaths = collectAllFolderPaths(root, []);
    for (const p of allPaths) {
      if (p !== '') state.collapsedFolders.add(p);
    }
    renderFileTree(el.fileSearch.value);
  }

  function applyTransform() {
    el.viewportGroup.setAttribute(
      'transform',
      `translate(${state.panX}, ${state.panY}) scale(${state.zoom})`
    );
  }

  function bindEvents() {
    el.scenarioBtns.forEach(btn => {
      btn.addEventListener('click', () => switchScenario(btn.dataset.scenario));
    });

    el.btnPlay.addEventListener('click', () => {
      if (state.isPlaying) stopPlayback();
      else startPlayback();
    });

    el.btnPrev.addEventListener('click', () => {
      stopPlayback();
      applyStep(state.stepIndex - 1, state.voiceEnabled);
    });

    el.btnNext.addEventListener('click', () => {
      stopPlayback();
      applyStep(state.stepIndex + 1, state.voiceEnabled);
    });

    el.btnRestart.addEventListener('click', () => {
      stopPlayback();
      applyStep(0, state.voiceEnabled);
    });

    el.progressTrack.addEventListener('click', e => {
      const rect = el.progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const steps = DATA.scenarios[state.scenarioKey].steps;
      const idx = Math.floor(ratio * steps.length);
      stopPlayback();
      applyStep(Math.min(idx, steps.length - 1), false);
    });

    el.btnVoiceToggle.addEventListener('click', () => {
      state.voiceEnabled = !state.voiceEnabled;
      el.btnVoiceToggle.classList.toggle('active', state.voiceEnabled);
      el.btnVoiceToggle.textContent = state.voiceEnabled ? '🔊 Voice: ON' : '🔇 Voice: OFF';
      if (!state.voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    });

    el.voiceSelect.addEventListener('change', () => {
      try {
        localStorage.setItem('finance_ai_explorer_voice', el.voiceSelect.value);
      } catch {
        // Ignore storage restrictions
      }
    });

    el.speedRange.addEventListener('input', () => {
      state.rate = parseFloat(el.speedRange.value);
      el.speedVal.textContent = `${state.rate.toFixed(2).replace(/\.00$/, '.0')}x`;
    });

    el.btnLangMode.addEventListener('click', () => {
      state.bilingual = !state.bilingual;
      document.body.classList.toggle('hide-ur', !state.bilingual);
      el.btnLangMode.textContent = state.bilingual ? '🌐 Bilingual: ON' : '🇬🇧 English Only';
    });

    el.fileSearch.addEventListener('input', () => {
      renderFileTree(el.fileSearch.value);
    });

    el.btnExpandAll?.addEventListener('click', expandAllFolders);
    el.btnCollapseAll?.addEventListener('click', collapseAllFolders);
    el.btnTreeExpand?.addEventListener('click', expandAllFolders);
    el.btnTreeCollapse?.addEventListener('click', collapseAllFolders);
    el.btnViewDiagram?.addEventListener('click', () => switchCenterView('diagram'));
    el.btnViewTree?.addEventListener('click', () => switchCenterView('tree'));

    // Modals
    el.btnMermaid.addEventListener('click', () => {
      el.mermaidCode.textContent = generateMermaidSyntax();
      el.mermaidModal.classList.remove('hidden');
    });

    el.btnVocab.addEventListener('click', () => {
      el.vocabModal.classList.remove('hidden');
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.add('hidden');
      });
    });

    [el.mermaidModal, el.vocabModal].forEach(modal => {
      modal.addEventListener('click', e => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });

    el.btnCopyMermaid.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(el.mermaidCode.textContent);
        el.btnCopyMermaid.textContent = '✅ Copied!';
        setTimeout(() => { el.btnCopyMermaid.textContent = '📋 Copy Mermaid Code'; }, 1600);
      } catch {
        el.btnCopyMermaid.textContent = 'Select & Copy Manually';
      }
    });

    // Zoom & Pan
    el.btnZoomIn.addEventListener('click', () => {
      state.zoom = Math.min(2.2, +(state.zoom + 0.15).toFixed(2));
      applyTransform();
    });

    el.btnZoomOut.addEventListener('click', () => {
      state.zoom = Math.max(0.6, +(state.zoom - 0.15).toFixed(2));
      applyTransform();
    });

    el.btnZoomReset.addEventListener('click', () => {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      applyTransform();
    });

    el.svgViewport.addEventListener('wheel', e => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      state.zoom = Math.max(0.6, Math.min(2.2, +(state.zoom + delta).toFixed(2)));
      applyTransform();
    }, { passive: false });

    el.svgViewport.addEventListener('mousedown', e => {
      if (e.target.closest('.node-group')) return;
      state.isDragging = true;
      state.dragStartX = e.clientX - state.panX;
      state.dragStartY = e.clientY - state.panY;
    });

    window.addEventListener('mousemove', e => {
      if (!state.isDragging) return;
      state.panX = e.clientX - state.dragStartX;
      state.panY = e.clientY - state.dragStartY;
      applyTransform();
    });

    window.addEventListener('mouseup', () => {
      state.isDragging = false;
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isPlaying) stopPlayback();
        else startPlayback();
      } else if (e.code === 'ArrowRight') {
        stopPlayback();
        applyStep(state.stepIndex + 1, false);
      } else if (e.code === 'ArrowLeft') {
        stopPlayback();
        applyStep(state.stepIndex - 1, false);
      }
    });

    if ('speechSynthesis' in window) {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', populateVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = populateVoices;
      }
    }
  }

  function init() {
    renderDiagram();
    renderFileTree();
    renderVocabModal();
    populateVoices();
    bindEvents();
    applyStep(0, false);
  }

  init();
})();

