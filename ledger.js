(function(){
  const CATS = {
    groceries:{label:'Groceries', color:'var(--cat-groceries)'},
    bills:{label:'Bills & Utilities', color:'var(--cat-bills)'},
    transport:{label:'Transport', color:'var(--cat-transport)'},
    dining:{label:'Dining', color:'var(--cat-dining)'},
    subs:{label:'Subscriptions', color:'var(--cat-subs)'},
    other:{label:'Other', color:'var(--cat-other)'}
  };
  const METHODS = {
    emoney:{label:'E‑money', icon: icoWallet()},
    card:{label:'Bank card', icon: icoCard()},
    cash:{label:'Cash', icon: icoCash()}
  };

  function icoWallet(){return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="17" cy="14" r="1.4" fill="currentColor" stroke="none"/></svg>';}
  function icoCard(){return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/><path d="M6 15h4"/></svg>';}
  function icoCash(){return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>';}
  function icoCat(cat){
    const paths = {
      groceries:'M3 4h2l2.4 11.4A2 2 0 0 0 9.35 17H18a2 2 0 0 0 1.95-1.55L21.5 8H6',
      bills:'M13 2 4 14h6l-1 8 9-12h-6z',
      transport:'M3 13h18M5 13V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6M4 17h1M19 17h1M6.5 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
      dining:'M6 2v8a2 2 0 0 0 4 0V2M8 10v12M18 2c-2 0-3 2-3 5s1 4 3 4v9',
      subs:'M4 8h16M4 8l1-4h14l1 4M4 8v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M9 12h6',
      other:'M12 2 2 8l10 6 10-6-10-6ZM2 16l10 6 10-6M2 12l10 6 10-6'
    };
    return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[cat]+'"/></svg>';
  }
  function icoPencil(){return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';}

  const fmt = n => '₱' + Math.abs(n).toLocaleString('en-PH', {minimumFractionDigits:2, maximumFractionDigits:2});
  const todayISO = () => new Date().toISOString().slice(0,10);
  const daysAgo = n => { const d=new Date(); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };

  let state = {
    openingBalance:15000,
    editingOpening:false,
    filterCat:'all',
    filterMethod:'all',
    search:'',
    formType:'expense',
    transactions:[
      {id:1, date:daysAgo(12), desc:'Salary deposit', cat:'other', method:'card', type:'income', amount:22000},
      {id:2, date:daysAgo(11), desc:'SM Supermarket', cat:'groceries', method:'emoney', type:'expense', amount:1845.5},
      {id:3, date:daysAgo(10), desc:'Meralco electric bill', cat:'bills', method:'card', type:'expense', amount:2310},
      {id:4, date:daysAgo(9), desc:'Maynilad water bill', cat:'bills', method:'emoney', type:'expense', amount:640},
      {id:5, date:daysAgo(8), desc:'Grab rides', cat:'transport', method:'emoney', type:'expense', amount:385},
      {id:6, date:daysAgo(6), desc:'PLDT internet', cat:'bills', method:'card', type:'expense', amount:1699},
      {id:7, date:daysAgo(5), desc:'Jollibee dinner', cat:'dining', method:'cash', type:'expense', amount:410},
      {id:8, date:daysAgo(3), desc:'Netflix subscription', cat:'subs', method:'card', type:'expense', amount:549},
      {id:9, date:daysAgo(2), desc:'Palengke groceries', cat:'groceries', method:'cash', type:'expense', amount:920},
      {id:10, date:daysAgo(1), desc:'Spotify subscription', cat:'subs', method:'emoney', type:'expense', amount:149}
    ]
  };
  let nextId = 11;

  const ledgerBody = document.getElementById('ledgerBody');
  const catIndexEl = document.getElementById('catIndex');
  const methodIndexEl = document.getElementById('methodIndex');

  function chronological(){
    return [...state.transactions].sort((a,b)=> a.date.localeCompare(b.date) || a.id-b.id);
  }

  function computeBalances(){
    let bal = state.openingBalance;
    const withBal = {};
    chronological().forEach(t=>{
      bal += t.type==='income' ? t.amount : -t.amount;
      withBal[t.id] = bal;
    });
    return {finalBalance:bal, byId:withBal};
  }

  function passesFilters(t){
    if(state.filterCat!=='all' && t.cat!==state.filterCat) return false;
    if(state.filterMethod!=='all' && t.method!==state.filterMethod) return false;
    if(state.search && !t.desc.toLowerCase().includes(state.search.toLowerCase())) return false;
    return true;
  }

  function noFiltersActive(){
    return state.filterCat==='all' && state.filterMethod==='all' && !state.search;
  }

  function render(){
    const {finalBalance, byId} = computeBalances();
    let totalIn=0, totalOut=0;
    state.transactions.forEach(t=> t.type==='income' ? totalIn+=t.amount : totalOut+=t.amount);

    document.getElementById('sumOpening').textContent = fmt(state.openingBalance);
    document.getElementById('sumIn').textContent = fmt(totalIn);
    document.getElementById('sumOut').textContent = fmt(totalOut);
    document.getElementById('sumBalance').textContent = fmt(finalBalance);

    const display = chronological().filter(passesFilters).reverse();
    ledgerBody.innerHTML = '';
    if(display.length===0 && !noFiltersActive()){
      ledgerBody.innerHTML = '<div class="empty-state">No entries match. Try a different filter, or add one above.</div>';
    } else {
      display.forEach(t=>{
        const cat = CATS[t.cat];
        const method = METHODS[t.method];
        const row = document.createElement('div');
        row.className='row';
        row.dataset.id = t.id;
        row.innerHTML = `
          <span class="punch"></span>
          <span class="date">${formatDate(t.date)}</span>
          <span class="desc">
            <span class="stamp-badge" style="color:${cat.color}">${icoCat(t.cat)}</span>
            <span>
              <span class="txt">${escapeHtml(t.desc)}</span>
              <span class="cat-name">${cat.label}</span>
            </span>
          </span>
          <span class="method-badge">${method.icon} ${method.label}</span>
          <span class="amount ${t.type==='income'?'in':'out'}">${t.type==='income'?'+':'−'}${fmt(t.amount)}</span>
          <span class="balance">${fmt(byId[t.id])}</span>
          <button class="void-btn" title="Void this entry" aria-label="Void entry">✕</button>
        `;
        row.querySelector('.void-btn').addEventListener('click', ()=> voidEntry(t.id, row));
        ledgerBody.appendChild(row);
      });
    }

    if(noFiltersActive()){
      ledgerBody.appendChild(broughtForwardRow());
    }

    renderIndex(catIndexEl, groupTotals('cat'), CATS);
    renderIndex(methodIndexEl, groupTotals('method'), Object.fromEntries(Object.entries(METHODS).map(([k,v])=>[k,{label:v.label,color:'var(--brass)'}])), true);
  }

  function broughtForwardRow(){
    const row = document.createElement('div');
    row.className='row brought-forward';

    if(state.editingOpening){
      row.innerHTML = `
        <span class="punch"></span>
        <span class="date">—</span>
        <span class="desc">
          <span class="stamp-badge" style="color:var(--brass)">${icoPencil()}</span>
          <span><span class="txt">Balance brought forward</span><span class="cat-name">starting figure</span></span>
        </span>
        <span class="method-badge">—</span>
        <span class="amount"><input type="number" id="obInput" class="ob-input" step="0.01" value="${state.openingBalance}"></span>
        <span class="balance">${fmt(state.openingBalance)}</span>
        <button class="void-btn" title="Save" aria-label="Save opening balance">✓</button>
      `;
      const input = row.querySelector('#obInput');
      const commit = ()=>{
        const v = parseFloat(input.value);
        state.openingBalance = isNaN(v) ? state.openingBalance : v;
        state.editingOpening = false;
        render();
      };
      row.querySelector('.void-btn').addEventListener('click', commit);
      input.addEventListener('keydown', e=>{
        if(e.key==='Enter') commit();
        if(e.key==='Escape'){ state.editingOpening=false; render(); }
      });
      setTimeout(()=>{ input.focus(); input.select(); }, 0);
    } else {
      row.innerHTML = `
        <span class="punch"></span>
        <span class="date">—</span>
        <span class="desc">
          <span class="stamp-badge" style="color:var(--brass)">${icoPencil()}</span>
          <span><span class="txt">Balance brought forward</span><span class="cat-name">starting figure — click to edit</span></span>
        </span>
        <span class="method-badge">—</span>
        <span class="ob-amount" title="Click to edit opening balance">${fmt(state.openingBalance)}</span>
        <span class="balance">${fmt(state.openingBalance)}</span>
        <button class="ob-edit-btn" title="Edit opening balance" aria-label="Edit opening balance">${icoPencil()}</button>
      `;
      const openEdit = ()=>{ state.editingOpening = true; render(); };
      row.querySelector('.ob-amount').addEventListener('click', openEdit);
      row.querySelector('.ob-edit-btn').addEventListener('click', openEdit);
    }
    return row;
  }

  function groupTotals(key){
    const totals = {};
    state.transactions.forEach(t=>{
      if(t.type!=='expense') return;
      totals[t[key]] = (totals[t[key]]||0) + t.amount;
    });
    return totals;
  }

  function renderIndex(el, totals, dict, methodMode){
    const entries = Object.entries(totals).sort((a,b)=>b[1]-a[1]);
    const max = entries.length ? entries[0][1] : 1;
    if(entries.length===0){
      el.innerHTML = '<p style="font-size:12.5px;color:var(--ink-soft)">Nothing spent yet.</p>';
      return;
    }
    el.innerHTML = entries.map(([key,val])=>{
      const meta = dict[key] || {label:key, color:'var(--cat-other)'};
      const pct = Math.round((val/max)*100);
      const color = methodMode ? methodColor(key) : meta.color;
      return `
        <div class="index-row">
          <div class="top-line">
            <span class="sw" style="background:${color}"></span>
            <span class="name">${meta.label}</span>
            <span class="dots"></span>
            <span class="val">${fmt(val)}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${color}"></div></div>
        </div>`;
    }).join('');
  }
  function methodColor(k){ return k==='emoney' ? 'var(--brass)' : k==='card' ? 'var(--cat-transport)' : 'var(--credit)'; }

  function formatDate(iso){
    const d = new Date(iso+'T00:00:00');
    return d.toLocaleDateString('en-PH', {month:'short', day:'2-digit'});
  }
  function escapeHtml(s){
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function voidEntry(id, rowEl){
    rowEl.classList.add('void');
    setTimeout(()=>{
      state.transactions = state.transactions.filter(t=>t.id!==id);
      render();
    }, 400);
  }

  function playStamp(text){
    const el = document.getElementById('stampFlash');
    el.textContent = text;
    el.classList.remove('play');
    void el.offsetWidth;
    el.classList.add('play');
  }

  // Filter chips
  document.querySelectorAll('.chip').forEach(chip=>{
    chip.addEventListener('click', ()=>{
      document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      chip.classList.add('active');
      state.filterCat = chip.dataset.cat;
      render();
    });
  });
  document.getElementById('methodFilter').addEventListener('change', e=>{state.filterMethod = e.target.value; render();});
  document.getElementById('searchInput').addEventListener('input', e=>{
    state.search = e.target.value; render();
  });

  // Form open/close
  const form = document.getElementById('entryForm');
  const toggleBtn = document.getElementById('toggleFormBtn');
  toggleBtn.addEventListener('click', ()=>{
    form.classList.toggle('open');
    if(form.classList.contains('open')){
      document.getElementById('fDate').value = todayISO();
      document.getElementById('fDesc').focus();
    }
  });
  document.getElementById('cancelFormBtn').addEventListener('click', ()=>{
    form.classList.remove('open');
    form.reset();
  });

  document.querySelectorAll('.type-toggle button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.type-toggle button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state.formType = btn.dataset.type;
    });
  });

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const date = document.getElementById('fDate').value || todayISO();
    const desc = document.getElementById('fDesc').value.trim();
    const cat = document.getElementById('fCat').value;
    const method = document.getElementById('fMethod').value;
    const amount = parseFloat(document.getElementById('fAmount').value);
    if(!desc || !amount || amount<=0) return;

    const stampText = state.formType === 'income' ? 'IN' : 'PAID';

    state.transactions.push({
      id: nextId++, date, desc, cat, method, type: state.formType, amount
    });
    form.classList.remove('open');
    form.reset();
    document.querySelectorAll('.type-toggle button').forEach(b=>b.classList.remove('active'));
    document.querySelector('.type-toggle button[data-type="expense"]').classList.add('active');
    state.formType = 'expense';
    render();
    playStamp(stampText);
  });

  render();
})();
