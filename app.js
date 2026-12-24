{
const $=i=>document.getElementById(i);
const el=(t,p={},...h)=>{const n=Object.assign(document.createElement(t),p);n.append(...h);return n};
const POR_ID=new Map(CAPAS.map(c=>[c.id,c]));
const ultima=CAPAS[CAPAS.length-1];

const PERFIL_TIKTOK=REDES.find(r=>r.nombre==='TikTok').url;
const origen=c=>c.youtube
  ?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtube)}?autoplay=1&playsinline=1&rel=0`
  :`https://www.tiktok.com/player/v1/${encodeURIComponent(c.tiktok)}?autoplay=1&rel=0`;

// El reproductor externo solo se carga al pulsar: la página abre antes y sin cookies de terceros.
function reproductor(c){
  const nombre=`${c.artista}, «${c.cancion}»`;
  const b=el('button',{type:'button',ariaLabel:`Ver ${nombre}`},el('img',{src:`img/${c.id}.jpg`,alt:''}));
  b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42" fill="#EFE7D6"/><path d="M33 25v34l28-17z" fill="#15120F"/></svg>');
  b.onclick=()=>{
    const f=el('iframe',{src:origen(c),title:nombre,allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',referrerPolicy:'strict-origin-when-cross-origin'});
    b.replaceWith(f);f.focus();
  };
  return b;
}

function paso(a,c,texto){
  a.textContent=c?`${texto}: ${c.artista}`:'';
  if(c)a.href='#capa-'+c.id;else a.removeAttribute('href');
}

function mostrar(c){
  const s=$('ver').style;
  for(const [k,v] of Object.entries({f:c.fondo,t:c.texto,ac:c.acento,s:c.secundario}))s.setProperty('--'+k,v);
  $('video').replaceChildren(reproductor(c));
  $('dato').textContent=`Capa ${c.id}${c===ultima?', la última':''} · ${c.genero}`;
  $('artista').textContent=c.artista;
  $('cancion').textContent=c.cancion;
  $('ficha').textContent=c.hallazgo;
  $('historia').replaceChildren(...c.historia.map(t=>el('p',{textContent:t})));
  const enlaces=[['Ver en TikTok',c.tiktok&&`${PERFIL_TIKTOK}/video/${c.tiktok}`],['Ver en Instagram',c.instagram]];
  $('enlaces').replaceChildren(...enlaces.filter(([,u])=>u).map(([t,u])=>el('a',{href:u,target:'_blank',rel:'noopener',textContent:t})));
  $('fuentes').replaceChildren(...c.fuentes.map(([t,u])=>el('li',{},u?el('a',{href:u,textContent:t,target:'_blank',rel:'noopener'}):t)));
  const i=CAPAS.indexOf(c);
  paso($('ant'),CAPAS[i-1],'Capa anterior');paso($('sig'),CAPAS[i+1],'Capa siguiente');
  for(const a of $('cov').children)a.toggleAttribute('aria-current',a.hash==='#capa-'+c.id);
}

$('cov').replaceChildren(...[...CAPAS].reverse().map(c=>el('a',{href:'#capa-'+c.id},
  el('img',{src:`img/${c.id}.jpg`,alt:'',loading:'lazy',width:720,height:960}),
  el('b',{textContent:c.artista}),el('span',{textContent:`${c.cancion}, ${c.anio}`}))));

$('redes').replaceChildren(...REDES.filter(r=>r.url).map(r=>
  el('a',{href:r.url,target:'_blank',rel:'noopener'},r.nombre,el('small',{textContent:r.nota}))));

function ruta(){
  const c=POR_ID.get(location.hash.replace('#capa-',''));
  if(!c)return false;
  mostrar(c);$('ver').scrollIntoView();$('artista').focus({preventScroll:true});
  return true;
}
addEventListener('hashchange',ruta);
if(!ruta())mostrar(ultima);
}
