(function(){
  const KEY_PRODUCTS = 'amazone_products';
  const sampleProducts = [];

  async function getProducts(){
    const apiPath = window.location.protocol === 'file:' ? 'http://localhost:3000/api/products' : '/api/products';
    try{
      const res = await fetch(apiPath);
      if(res.ok) return await res.json();
      console.error('API fetch failed:', res.status, res.statusText);
      return [];
    }catch(e){
      console.error('Fetch error:', e);
      try{ const raw = localStorage.getItem(KEY_PRODUCTS); return raw ? JSON.parse(raw) : sampleProducts.slice(); }catch(err){ return sampleProducts.slice(); }
    }
  }

  function createCard(p){
    const div = document.createElement('div'); div.className='product-card';
    const imgWrap = document.createElement('div'); imgWrap.className='product-img';
    if(p.image){
      const imgEl = document.createElement('img');
      imgEl.src = p.image;
      imgEl.alt = p.name || 'product';
      imgEl.loading = 'lazy';
      imgWrap.appendChild(imgEl);
    } else {
      const fallback = document.createElement('div');
      fallback.className='product-image-fallback';
      fallback.textContent = 'Photo produit';
      imgWrap.appendChild(fallback);
    }
    const body = document.createElement('div'); body.className='product-body';
    const name = document.createElement('div'); name.className='product-name'; name.textContent = p.name || '';
    const footer = document.createElement('div'); footer.className='product-footer';
    const link = document.createElement('a'); link.className='btn-amazon'; link.textContent='Buy on Amazon';
    link.target='_blank'; link.href = p.affiliate || '#';
    link.title = 'Buy on Amazon';
    link.setAttribute('rel','noopener noreferrer nofollow');
    footer.appendChild(link);
    body.appendChild(name);
    const description = p.description || p.desc;
    if(description){ const note = document.createElement('div'); note.className='product-desc'; note.textContent = description; body.appendChild(note); }
    body.appendChild(footer);
    div.appendChild(imgWrap); div.appendChild(body);
    return div;
  }

  function matches(p, q){
    if(!q) return true;
    const query = q.trim().toLowerCase();
    const text = [p.name, p.description, p.desc, p.affiliate, p.cat, p.price, p.badge].filter(Boolean).join(' ').toLowerCase();
    return text.includes(query);
  }

  async function render(){
    const container = document.getElementById('products-grid');
    if(!container) return;
    const products = await getProducts();
    container.innerHTML = '';
    const filtered = products.filter(p => matches(p, currentQuery));
    if(filtered.length === 0){
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = currentQuery ? 'No products match your search.' : 'No products available at the moment.';
      container.appendChild(empty);
      return;
    }
    filtered.forEach(p => container.appendChild(createCard(p)));
  }

  let currentQuery = '';

  function setupFilters(){
    const search = document.getElementById('product-search');
    if(search){ search.addEventListener('input', (e)=>{ currentQuery = e.target.value || ''; render(); }); }
  }

  document.addEventListener('DOMContentLoaded', ()=>{ setupFilters(); render(); });
})();
