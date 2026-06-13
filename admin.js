document.addEventListener('DOMContentLoaded',()=>{
  const sections=document.querySelectorAll('.section');
  const navItems=document.querySelectorAll('.sidebar nav li');
  const title=document.getElementById('page-title');

  function showSection(id){
    sections.forEach(s=>s.classList.toggle('active', s.id===id));
    navItems.forEach(n=>n.classList.toggle('active', n.dataset.section===id));
    title.textContent = {
      dashboard: 'Tableau de bord', users: 'Utilisateurs', products: 'Produits', orders: 'Commandes', settings: 'Paramètres'
    }[id] || 'Admin';
  }

  navItems.forEach(item=>{ item.addEventListener('click', ()=> showSection(item.dataset.section)); });

  // sample fallback data
  const sampleUsers=[{id:1,name:'Alice',email:'alice@example.com',role:'admin'},{id:2,name:'Bob',email:'bob@example.com',role:'editor'}];
  const sampleProducts = [];
  const sampleOrders=[{id:5001,client:'Alice',total:'89.99',status:'shipped'},{id:5002,client:'Bob',total:'49.99',status:'processing'}];

  // localStorage helpers
  const KEY_PRODUCTS = 'amazone_products';
  async function getProducts(){
    try{
      const res = await fetch('/api/products');
      if(!res.ok) throw new Error('API error');
      return await res.json();
    }catch(e){
      // fallback to local
      try{ const raw = localStorage.getItem(KEY_PRODUCTS); return raw ? JSON.parse(raw) : sampleProducts.slice(); }catch(err){ return sampleProducts.slice(); }
    }
  }
  async function saveProducts(list){
    // try to push each item via API (replace local storage fallback)
    try{
      // send items via import endpoint to replace DB
      const res = await fetch('/api/import',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(list) });
      if(!res.ok) throw new Error('Import failed');
      return true;
    }catch(e){ localStorage.setItem(KEY_PRODUCTS, JSON.stringify(list)); return false; }
  }

  // generic populate for users/orders
  function populateTable(id,data,cols){
    const tbody=document.querySelector(`#${id} tbody`);
    tbody.innerHTML='';
    data.forEach(row=>{
      const tr=document.createElement('tr');
      cols.forEach(c=>{ const td=document.createElement('td'); td.textContent=row[c]||''; tr.appendChild(td); });
      const actions=document.createElement('td');
      const btn=document.createElement('button'); btn.className='action'; btn.textContent='Modifier'; actions.appendChild(btn);
      tr.appendChild(actions);
      tbody.appendChild(tr);
    });
  }

  // PRODUCTS: CRUD UI
  const prodIdInput = document.getElementById('prod-id');
  const prodNameInput = document.getElementById('prod-name');
  const prodImageInput = document.getElementById('prod-image');
  const prodAffiliateInput = document.getElementById('prod-affiliate');
  const prodDescInput = document.getElementById('prod-desc');
  const saveBtn = document.getElementById('save-product');
  const clearBtn = document.getElementById('clear-product');
  const exportBtn = document.getElementById('export-products');
  const importFile = document.getElementById('import-file');
  const clearStorageBtn = document.getElementById('clear-storage');

  async function renderProductsTable(){
    const products = await getProducts();
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';
    products.forEach(p=>{
      const tr = document.createElement('tr');
      // id
      const tdId = document.createElement('td'); tdId.textContent = p.id || ''; tr.appendChild(tdId);
      // image thumbnail
      const tdImg = document.createElement('td');
      if(p.image){ const img = document.createElement('img'); img.src = p.image; img.alt = p.name || 'image'; img.style.width='64px'; img.style.height='64px'; img.style.objectFit='cover'; img.style.borderRadius='8px'; tdImg.appendChild(img); }
      tr.appendChild(tdImg);
      // name
      const tdName = document.createElement('td'); tdName.textContent = p.name || ''; tr.appendChild(tdName);
      const actions = document.createElement('td');
      const edit = document.createElement('button'); edit.className='action'; edit.textContent='Edit'; edit.dataset.id=p.id;
      const del = document.createElement('button'); del.className='action'; del.textContent='Delete'; del.style.background='#c33'; del.style.marginLeft='8px'; del.dataset.id=p.id;
      actions.appendChild(edit); actions.appendChild(del); tr.appendChild(actions);
      tbody.appendChild(tr);
    });
    // update stats
    document.getElementById('stat-products').textContent = products.length;
  }

  function clearForm(){ prodIdInput.value=''; prodNameInput.value=''; prodImageInput.value=''; prodAffiliateInput.value=''; prodDescInput.value=''; }

  saveBtn.addEventListener('click', async ()=>{
    const idVal = prodIdInput.value.trim();
    const name = prodNameInput.value.trim();
    const image = prodImageInput.value.trim();
    const affiliate = prodAffiliateInput.value.trim();
    const desc = prodDescInput.value.trim();
    if(!name){ alert('Product name is required'); return; }
    try{
      if(idVal){
        // update
        await fetch('/api/products/' + encodeURIComponent(idVal), { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name,image,affiliate,desc}) });
      } else {
        await fetch('/api/products', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name,image,affiliate,desc}) });
      }
      await renderProductsTable(); clearForm();
    }catch(err){ alert('Save error: ' + err.message); }
  });

  clearBtn.addEventListener('click', ()=> clearForm());

  // delegate edit/delete
  document.querySelector('#products-table tbody').addEventListener('click', async (e)=>{
    const target = e.target; if(target.tagName !== 'BUTTON') return; const id = target.dataset.id; if(!id) return;
    if(target.textContent === 'Edit'){
      try{ const res = await fetch('/api/products'); const products = await res.json(); const p = products.find(x=>String(x.id)===String(id)); if(p) populateFormFor(p); showSection('products'); }catch(err){ alert('Product fetch error'); }
    } else if(target.textContent === 'Delete'){
      if(!confirm('Delete this product?')) return;
      try{ await fetch('/api/products/' + encodeURIComponent(id), { method:'DELETE' }); await renderProductsTable(); }catch(err){ alert('Delete error'); }
    }
  });

  // populate fields when editing
  function populateFormFor(p){
    prodIdInput.value = p.id || '';
    prodNameInput.value = p.name || '';
    prodImageInput.value = p.image || '';
    prodAffiliateInput.value = p.affiliate || '';
    prodDescInput.value = p.description || p.desc || '';
  }

  // export/import
  exportBtn.addEventListener('click', async ()=>{
    try{
      const res = await fetch('/api/export'); const products = await res.json(); const blob = new Blob([JSON.stringify(products, null, 2)], {type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'amazone_products.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    }catch(err){ alert('Export error'); }
  });

  importFile.addEventListener('change', (e)=>{
    const f = e.target.files && e.target.files[0]; if(!f) return; const reader = new FileReader();
    reader.onload = async ()=>{
      try{
        const parsed = JSON.parse(reader.result);
        if(!Array.isArray(parsed)) throw new Error('Invalid format');
        if(!confirm('Import and replace current products?')) return;
        // send to server
        const res = await fetch('/api/import', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(parsed) });
        if(!res.ok) throw new Error('Import API failed');
        await renderProductsTable(); alert('Import complete');
      }catch(err){ alert('Import error: ' + err.message); }
    };
    reader.readAsText(f);
    // reset input
    e.target.value = '';
  });

  clearStorageBtn.addEventListener('click', ()=>{
    if(!confirm('Clear all saved products?')) return;
    saveProducts([]); renderProductsTable();
  });

  // initial population
  populateTable('users',sampleUsers,['id','name','email','role']);
  renderProductsTable();
  populateTable('orders',sampleOrders,['id','client','total','status']);

  // stats for users and orders
  document.getElementById('stat-users').textContent = sampleUsers.length;
  document.getElementById('stat-orders').textContent = sampleOrders.length;

  // default
  showSection('dashboard');
});
