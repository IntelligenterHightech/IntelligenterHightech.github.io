'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('.site-header');
  const menu = $('.menu-toggle');
  const nav = $('.nav');
  const topButton = $('.back-top');
  const setMenu = (open) => {
    if (!menu || !nav) return;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    nav.classList.toggle('open', open);
  };
  menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => {
    if (!header?.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      setMenu(false); menu.focus();
    }
  });
  const wide = window.matchMedia('(min-width: 901px)');
  wide.addEventListener('change', () => setMenu(false));
  let ticking = false;
  const onScroll = () => {
    header?.classList.toggle('scrolled', window.scrollY > 30);
    topButton?.classList.toggle('visible', window.scrollY > 650);
    const progress = $('.reading-progress');
    if (progress) {
      const body = $('.article-body');
      const start = body.getBoundingClientRect().top + window.scrollY - 150;
      const distance = body.offsetHeight - window.innerHeight + 220;
      progress.style.width = `${Math.min(100, Math.max(0, (window.scrollY - start) / Math.max(1, distance) * 100))}%`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, {passive:true});
  onScroll();
  topButton?.addEventListener('click', () => window.scrollTo({top:0,behavior:reduced ? 'auto' : 'smooth'}));

  // Progressive enhancement: all text remains visible without JavaScript.
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, {threshold:0.07});
    $$('.reveal').forEach(el => observer.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));
  if (window.matchMedia('(pointer:fine)').matches && !reduced) {
    $$('.card-glow').forEach(card => card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX-r.left}px`);
      card.style.setProperty('--my', `${e.clientY-r.top}px`);
    }));
  }

  const scenes = [
    {image:'core',title:'Daten in einen Zusammenhang bringen.',description:'Quellen, Zeitbezug und Qualität bilden die Grundlage jeder nachvollziehbaren Analyse.'},
    {image:'network',title:'Muster untersuchen. Annahmen prüfen.',description:'Lernende Modelle ergänzen quantitative Verfahren. Ein separates Prüfverfahren bleibt entscheidend.'},
    {image:'workspace',title:'Technologie bewusst begleiten.',description:'Dokumentierte Abläufe und menschliche Aufsicht verbinden Analyse mit klaren Verantwortlichkeiten.'}
  ];
  const sceneImage = $('#scene-image');
  if (sceneImage && 'IntersectionObserver' in window) {
    const path = document.body.dataset.root;
    let current = -1;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('active', entry.isIntersecting);
        if (!entry.isIntersecting) return;
        const index = Number(entry.target.dataset.scene);
        if (index === current) return;
        current = index;
        const scene = scenes[index];
        sceneImage.src = `${path}assets/images/${scene.image}-small.webp`;
        sceneImage.alt = `KI-Konzeptvisualisierung: ${['Rechenkern','vernetztes Analysemodell','Forschungsarbeitsplatz'][index]}`;
        $('#scene-title').textContent = scene.title;
        $('#scene-description').textContent = scene.description;
        $$('.story-dots span').forEach((el,i) => el.classList.toggle('active', i === index));
      });
    }, {rootMargin:'-25% 0px -30% 0px',threshold:0});
    $$('.story-step').forEach(el => observer.observe(el));
  }

  // Explicitly illustrative data; no quote feed, account or execution connection.
  const demoStates = [
    {title:'Daten im Kontext.',tag:'Datenebene',description:'Illustrativer Verlauf: Einzelne Beobachtungen werden geordnet und gemeinsam betrachtet. Die Linie zeigt keine Kurs- oder Renditeentwicklung.',path:'M0 110 C20 120 25 65 50 83 S85 130 110 90 S145 40 170 66 S210 125 240 82 S280 35 310 54 S350 110 380 70 S420 35 450 63 S480 100 510 66 S555 25 600 43',metric:['Quellen prüfen','Zeitbezug klären','Lücken erkennen']},
    {title:'Muster mit Methode.',tag:'Modellebene',description:'Illustrative Analyse: Eine geglättete Struktur veranschaulicht die Idee einer Musterbetrachtung. Daraus entsteht keine Aussage über künftige Marktbewegungen.',path:'M0 100 C45 100 55 67 100 74 S160 96 200 70 S260 45 300 60 S370 88 410 62 S460 43 500 57 S555 78 600 48',metric:['Merkmale ordnen','Modelle vergleichen','Annahmen prüfen']},
    {title:'Kontrolle bleibt sichtbar.',tag:'Kontrollebene',description:'Illustrativer Prüfrahmen: Ergebnisse werden zusammen mit Datenstand, Annahmen und Kontrollpunkten betrachtet. Die Demo führt keine Orders aus.',path:'M0 94 L60 94 L60 69 L140 69 L140 83 L220 83 L220 51 L300 51 L300 67 L380 67 L380 41 L460 41 L460 61 L540 61 L540 48 L600 48',metric:['Grenzen klären','Änderungen erfassen','Aufsicht ermöglichen']}
  ];
  const demoButtons = $$('[data-demo]');
  const setDemo = index => {
    const d = demoStates[index];
    demoButtons.forEach((b,i) => {b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;});
    $('#demo-title').textContent = d.title;
    $('#demo-tag').textContent = d.tag;
    $('#demo-description').textContent = d.description;
    $('#demo-line').setAttribute('d', d.path);
    $$('#demo-metrics strong').forEach((el,i) => el.textContent=d.metric[i]);
  };
  demoButtons.forEach((b,i) => {
    b.addEventListener('click', () => setDemo(i));
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?demoButtons.length-1:(i+(e.key==='ArrowRight'?1:-1)+demoButtons.length)%demoButtons.length;
      setDemo(next);demoButtons[next].focus();
    });
  });

  const tabs = $$('[data-tab]');
  const selectTab = (button,focus=false) => {
    tabs.forEach(t => {const active=t===button;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});
    $$('[data-panel]').forEach(p => p.hidden=p.id!==button.getAttribute('aria-controls'));
    if (focus) button.focus();
  };
  tabs.forEach((b,i) => {
    b.addEventListener('click', () => selectTab(b));
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      selectTab(tabs[j],true);
    });
  });
  // FAQ filtering combines question and complete answer text.
  const faqInput = $('#faq-search');
  const faqItems = $$('.faq-item');
  const normalize = value => value.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
  if (faqInput) {
    faqInput.addEventListener('input', () => {
      const terms=normalize(faqInput.value).trim().split(/\s+/).filter(Boolean);
      let count=0;
      faqItems.forEach(item => {const text=normalize(item.textContent);item.hidden=!terms.every(t=>text.includes(t));if(!item.hidden)count++;});
      $$('.faq-group').forEach(group=>group.hidden=!$$('.faq-item',group).some(item=>!item.hidden));
      $('#faq-count').textContent=`${count} von ${faqItems.length} Fragen`;
      $('#faq-empty').hidden=count!==0;
    });
    $('#faq-expand')?.addEventListener('click', e => {
      const visible=faqItems.filter(x=>!x.hidden);
      const expand=visible.some(x=>!x.open);
      visible.forEach(x=>x.open=expand);
      e.currentTarget.textContent=expand?'Antworten schließen':'Antworten öffnen';
    });
    const openHash = () => {
      const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target?.classList.contains('faq-item')) { target.open=true;target.scrollIntoView({block:'start',behavior:'auto'}); }
    };
    openHash();window.addEventListener('hashchange',openHash);
  }
  const articleInput = $('#article-search');
  const articleCards = $$('[data-article]');
  let activeCategory='Alle';
  const filterArticles = () => {
    if (!articleInput) return;
    const terms=normalize(articleInput.value).trim().split(/\s+/).filter(Boolean);
    let count=0;
    articleCards.forEach(card=>{
      card.hidden=!(activeCategory==='Alle'||card.dataset.category===activeCategory)||!terms.every(t=>normalize(card.textContent).includes(t));
      if(!card.hidden)count++;
    });
    $('#article-count').textContent=`${count} von ${articleCards.length} Beiträgen`;
    $('#article-empty').hidden=count!==0;
  };
  articleInput?.addEventListener('input',filterArticles);
  $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
    activeCategory=b.dataset.filter;
    $$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    filterArticles();
  }));

  // Local search index; embedded as a plain JS asset so direct-file use also works.
  const dialog = $('#site-search');
  const searchInput = $('#global-search');
  const resultBox = $('#search-results');
  const searchIndex = window.OPTIMUS_SEARCH || [];
  let selected=0;
  let opener;
  const renderResults = () => {
    const terms=normalize(searchInput.value).trim().split(/\s+/).filter(Boolean);
    const items=searchIndex.filter(x=>terms.every(t=>normalize(`${x.title} ${x.text}`).includes(t))).slice(0,12);
    resultBox.replaceChildren();
    if (!items.length) {
      const p=document.createElement('p');p.textContent='Keine Ergebnisse. Versuchen Sie einen anderen Begriff, zum Beispiel Daten oder Versionen.';resultBox.append(p);return;
    }
    items.forEach(item=>{
      const a=document.createElement('a');a.href=document.body.dataset.root+item.url;
      const wrap=document.createElement('span');wrap.className='result-text';
      const type=document.createElement('span');type.className='result-type';type.textContent=item.type;
      const title=document.createElement('span');title.textContent=item.title;
      wrap.append(type,title);a.append(wrap);resultBox.append(a);
    });
    selected=0;setSelected(0);
  };
  const setSelected = i => {
    const links=$$('a',resultBox);if(!links.length)return;
    selected=(i+links.length)%links.length;
    links.forEach((a,j)=>a.classList.toggle('selected',j===selected));
    links[selected].scrollIntoView({block:'nearest'});
  };
  const openSearch = () => {
    if (!dialog) return;
    opener=document.activeElement;setMenu(false);
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('locked');searchInput.value='';renderResults();searchInput.focus();
  };
  $$('.search-open').forEach(b=>b.addEventListener('click',openSearch));
  $('.dialog-close')?.addEventListener('click',()=>dialog.close());
  dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog?.addEventListener('close',()=>{document.body.classList.remove('locked');opener?.focus();});
  searchInput?.addEventListener('input',renderResults);
  searchInput?.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setSelected(selected+(e.key==='ArrowDown'?1:-1));}
    if(e.key==='Enter'){const link=$$('a',resultBox)[selected];if(link){e.preventDefault();link.click();}}
  });
  resultBox?.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close();});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog?.open)dialog.close();else openSearch();}});
  const tocLinks=$$('.toc a');
  if(tocLinks.length && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting)tocLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${entry.target.id}`));});
    },{rootMargin:'-15% 0px -65% 0px',threshold:0});
    $$('.article-body>section').forEach(s=>observer.observe(s));
  }
  const toast = message => {
    const el=$('.toast');el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000);
  };
  $('[data-copy-link]')?.addEventListener('click',async()=>{
    const url=$('link[rel=canonical]').href;
    try{await navigator.clipboard.writeText(url);toast('Artikellink kopiert.');}
    catch{toast('Der Link steht in der Adresszeile Ihres Browsers.');}
  });
  $('[data-print]')?.addEventListener('click',()=>window.print());
})();
