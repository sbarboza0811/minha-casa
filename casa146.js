(()=>{'use strict';
const qs=new URLSearchParams(location.search);if(qs.has('budget_catalog')&&window.parent!==window)return;
const rooms=[['kitchen','Cozinha','Ilha, bancadas e equipamentos'],['living','Sala','Jantar, estar e esquadrias'],['lavabo','Lavabo','Louças e revestimentos'],['laundry','Lavanderia','Tanque, máquina e armários'],['rearSide','Área lateral','Portão e acesso'],['exterior','Área externa','Escada, pia e drenagem']];
const names=Object.fromEntries([['all','Casa completa'],...rooms.map(x=>x.slice(0,2))]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:3});
const m=n=>num(n)+' m';
const catalog=()=>casaBudgetCatalog().items;
const roomOf=x=>({Cozinha:'kitchen',Sala:'living',Lavabo:'lavabo',Lavanderia:'laundry','Área lateral':'rearSide',Escada:'kitchen',Geral:'all'}[x.room]||'all');
const defs=[
['island','kitchen','Península','Tampo, base, banquetas e instalações','Ilha',/^(granito-ilha|ilha-wood|armario-ilha|banquetas|cooktop|port-)/,'electric'],
['sink','kitchen','Pia e bancada','Cuba, torneira, armários e pedra','Pia da cozinha',/^(granito-pia|armario-pia|aereos-pia|cuba-pia|torneira-pia|sifao-pia)/,'water'],
['coffee','kitchen','Bancadas e café','Bancadas de apoio e tomadas','Bancadas e café',/^(armario-cafe|aereo-cafe|granito-cafe|granito-frig|armario-frig|aereo-frig)/,'electric'],
['fridge','kitchen','Geladeira','Nicho, energia e água','Geladeira',/^geladeira$/,'electric'],
['dishwasher','kitchen','Lava-louças','Nicho e instalações','Lava-louças',/^lava-loucas$/,'water'],
['tower','kitchen','Torre quente','Forno e micro-ondas','Torre quente',/^(torre|forno|micro)$/,'electric'],
['hood','kitchen','Coifa e exaustão','Alimentação e duto','Coifa',/^(coifa|forro-proposta|duto-proposta)$/,'gas'],
['filter','kitchen','Filtro de água','Água e energia','Filtro de água',/^filtro$/,'water'],
['innerstairs','kitchen','Escada interna','Vão e degraus em L',null,/^(escada-estrutura|escada-revest|guarda-corpo)$/,'structure'],
['kfloor','kitchen','Piso e rodapé','Paginação e revestimento',null,/^piso-cozinha$/,'floor'],
['klight','kitchen','Iluminação','Luminárias convencionais, comandos e fitas LED','Iluminação da cozinha',/^led-/,'lighting'],
['dining','living','Mesa de jantar','Mesa e cadeiras',null,/^(mesa|cadeiras|flores)$/,'furn'],
['sofa','living','Sofá e tapete','Mobiliário e circulação',null,/^(sofa|tapete|almofadas)$/,'furn'],
['tv','living','Painel de TV','Rack, painel e tomada','Sala e jantar',/^(rack|painel|tv)$/,'electric'],
['openings','living','Portas e janelas','Vãos e esquadrias',null,/^abertura-/,'openings'],
['lfloor','living','Piso e rodapé','Paginação e acabamento',null,/^piso-sala$/,'floor'],
['llight','living','Iluminação e tomadas','Instalações da sala','Sala e jantar',null,'lighting'],
['wc','lavabo','Vaso sanitário','Água e esgoto','Vaso sanitário',/^vaso$/,'water'],
['basin','lavabo','Lavatório','Cuba, torneira e instalações','Lavatório',/^(cuba-lavabo|torneira-lavabo|sifao-lavabo|espelho-lavabo)$/,'water'],
['bathfinish','lavabo','Piso e revestimentos','Paginação e impermeabilização',null,/^(piso-lavabo|parede-lavabo|impermeabilizacao)$/,'floor'],
['bathwindow','lavabo','Porta e janela','Vãos e esquadrias',null,/^(janela-lavabo|abertura-)/,'openings'],
['bathpoints','lavabo','Ralo e iluminação','Instalações do lavabo','Lavabo',null,'water'],
['laundrysink','laundry','Tanque','Bancada, água e esgoto','Lavanderia',null,'water'],
['washer','laundry','Máquina de lavar','Água, esgoto e energia','Lavanderia',null,'water'],
['laundrydrain','laundry','Ralo','Drenagem e posição','Lavanderia',null,'water'],
['storage','laundry','Armários e despensa','Armazenamento',null,null,'furn'],
['laundryfloor','laundry','Piso e revestimentos','Paginação e acabamento',null,/^piso-lavanderia$/,'floor'],
['laundrylight','laundry','Iluminação e tomadas','Instalações da lavanderia','Lavanderia',null,'lighting'],
['gate','rearSide','Portão e acesso','Esquadria e circulação',null,/^portao-lateral$/,'openings'],
['sidefloor','rearSide','Piso e soleiras','Paginação e passagem',null,/^(piso-lateral|piso-vao)$/,'floor'],
['outerstairs','exterior','Escada externa','Degraus e revestimento',null,null,'structure'],
['outersink','exterior','Pia sob a escada','Bancada e instalações',null,null,'water'],
['drain','exterior','Grelha de drenagem','Grelha e caimento',null,null,'water']
].map(([id,r,n,d,g,rx,l])=>({id,r,n,d,g,rx,l}));
for(const [r] of rooms)for(const [id,n,d,l] of [['structure','Paredes, pilares e estrutura','Alvenaria e vãos','structure'],['ceiling','Teto e forro','Alturas e iluminação','lighting'],['paint','Pintura e acabamentos','Paredes e teto','structure']])defs.push({id:r+'-'+id,r,n,d,g:null,rx:id==='paint'?/^(pintura-|teto-)/:null,l});
defs.push(...[
 ['cooktop','kitchen','Cooktop','Recorte e alimentação','Ilha',/^cooktop$/,'electric'],['seats','kitchen','Banquetas','Alturas e circulação','Ilha',/^banquetas$/,'circulation'],['cabinet','kitchen','Marcenaria','Armários inferiores e superiores',null,/^(armario-|aereo|ferragens)/,'upper'],['clock','kitchen','Relógio','Posição e vista no 3D',null,null,'furn'],['kdoors','kitchen','Portas e circulação','Abertura e passagem',null,null,'openings'],['baththreshold','lavabo','Soleira','Granito São Gabriel',null,null,'floor'],['laundrythreshold','laundry','Soleira','Granito São Gabriel',null,null,'floor'],['outercover','exterior','Cobertura e guarda-corpo','Estrutura e proteção',null,null,'structure'],['outerlight','exterior','Iluminação da escada','LED sob os degraus',null,null,'lighting']
].map(([id,r,n,d,g,rx,l])=>({id,r,n,d,g,rx,l})));
const obj=id=>defs.find(x=>x.id===id);
const points=o=>utilityModel().filter(x=>{if(o.id==='cooktop')return x.id==='E6';if(o.id==='seats')return [].includes(x.id);if(o.id==='tv')return x.id==='E12';if(o.id==='dining')return ['PD','I5'].includes(x.id);if(o.id==='llight')return netRoom(x)==='living'&&!['E12','PD','I5'].includes(x.id);if(o.id.endsWith('-ceiling'))return netRoom(x)===o.r&&x.layer==='lighting';if(o.r==='laundry')return ({laundrysink:['AF7','ES5'],washer:['E19','AF8','ES6'],laundrydrain:['RL2'],laundrylight:['I7','LL1','LED3']}[o.id]||[]).includes(x.id);return o.g&&utilityGroup(x)===o.g&&netRoom(x)===o.r});
const specs=o=>{switch(o.id){
case 'cabinet':return [['Inferiores da pia','Filtro, coleta dupla de 50 cm, acesso hidráulico de 100 cm e vão de 64 cm para a Electrolux'],['Parede da geladeira','Café à esquerda e três gavetas à direita'],['Superiores','Nicho sobre a cuba, portas marfim e maleiros em carvalho até 2,70 m'],['Torre quente','Formas embaixo e armários acima dos eletros'],['Puxadores','Barras pretas foscas, dimensionadas por frente']];
case 'island':{const walls=islandWallPlan(p.IX-p.IW/2,p.IY-p.IH/2,p.IH),a=walls[0],b=walls[1],datum=p.T/2;return [['Comprimento',m(p.IH)],['Largura',m(p.IW)],['Tampo do cooktop','0,90 m'],['Tampo das banquetas','1,10 m'],['Largura dos tampos',m(penLowWidth())+' / '+m(p.IW-penLowWidth())+' (40 cm em balanço)'],['Posição','Encostada à parede da geladeira'],['Vão para pernas','0,40 m bruto; 0,39 m após porcelanato de 1 cm'],['Revestimento sob banquetas','Porcelanato amadeirado na face do bloco, no mesmo tom dos armários; modelo a definir'],['Armários inferiores','3 módulos nos 3 vãos da alvenaria'],['Larguras úteis',islandCabinetPlan(p.IX-p.IW/2,p.IY-p.IH/2,p.IH).map(a=>num(a.d*100)+' cm').join(' / ')],['Acabamento','Portas e gavetões sobrepostos às pontas da alvenaria; com puxadores pretos foscos; rodapé recuado'],['Organização','Canto com prateleiras / duas gavetas sob o cooktop / três gavetas de preparo'],['Profundidade modelada','62 cm'],['Reserva sob cooktop','17 cm com painel ventilado removível (a validar no manual)'],['A1 longitudinal',m(a.d)+' × '+m(a.w)+' · H '+m(a.h)],['A2 e A5 — extremidades',m(b.w)+' × '+m(b.d)+' · H '+m(b.h)],['A3 e A4 — internas 2 e 3',m(walls[2].w)+' × '+m(walls[2].d)+' · H '+m(walls[2].h)],['Vãos brutos',m(walls[2].z-b.z-b.d)+' cada'],['P1 até a alvenaria — lateral',m(b.x-kitchenAccessGeometry().px)],['Recuo longitudinal do bloco em relação à face P1',num(Math.round((kitchenAccessGeometry().pz-a.z-a.d)*10000)/100)+' cm'],['Comprimento bruto da alvenaria',m(a.d)],['Alinhamento da ponta acabada',Math.abs(kitchenAccessGeometry().pz-kitchenAccessGeometry().tip)<.001?'Granito alinhado à face P1; bloco atrás da pedra de 2 cm':'Conferir diferença entre granito e face P1'],['Parede esquerda até A1',m(a.x-datum)],['Parede esquerda até A2–A5',m(b.x-datum)],['Marcação dos muros desde a parede do fundo',walls.slice(1).map(w=>w.id+': '+num(Math.round((w.z-datum)*10000)/100)+' cm').join(' / ')],['Paredes esquerda / direita',m(p.IX-p.IW/2-p.T/2)+' / '+m(p.W-p.IX-p.IW/2)],['Blocos','14 cm (A1, A2 e A5) e 10 cm (A3 e A4) · sem complemento superior'],['Pedra','Preto São Gabriel'],['Espessura prevista','2 cm']];}
case 'laundrysink':{const a=laundrySpec()[0];return [['Largura modelada',m(a.w)],['Profundidade modelada',m(a.d)],['Bancada prevista','Granito'],['Torneira','Centralizada']]}
case 'washer':{const a=laundrySpec()[1];return [['Nicho modelado',m(a.w)+' × '+m(a.d)],['Equipamento','Lava e seca']]}
case 'laundrydrain':return [['Ralo modelado',m(laundryDrain().size)],['Posição','Eixo do tanque · provisória']];
case 'storage':return laundrySpec().filter(x=>['storage','pantry'].includes(x.kind)).map(x=>[x.kind==='storage'?'Armário':'Despensa',m(x.w)+' × '+m(x.d)]);
case 'openings':return livingLayout().doors.filter(x=>x.type!=='open'&&x.name!=='Banheiro').map((x,i)=>[(x.type==='glass'?'Porta-balcão':x.type==='window'?'Janela':'Porta')+' '+(i+1),m(x.w)+' × '+m(x.h)]);
case 'dining':{const a=livingLayout().table;return [['Mesa',m(a.w)+' × '+m(a.d)],['Cadeiras','12 previstas']]}
case 'sofa':return [['Sofá','Com chaise · 3 m no modelo']];
case 'tv':return [['Painel / rack',m(livingLayout().tv.d)]];
case 'fridge':return [['Modelo',FRIDGE.name+' · '+FRIDGE.liters+' L'],['Largura × altura × profundidade',[FRIDGE.w,FRIDGE.h,FRIDGE.d].map(m).join(' × ')],['Nicho superior','1,10 m'],['Abertura simulada',FRIDGE.angle+'° por porta'],['Largura aberta de referência',FRIDGE.openW?m(FRIDGE.openW):'Confirmar manual'],['Folga traseira modelada',num(FRIDGE.back*100)+' cm']];
case 'tower':return [['Torre','0,65 × 0,65 m'],['Altura','2,25 m']];
case 'dishwasher':return [['Modelo','Electrolux LL14X · Inox'],['Capacidade','14 serviços · 220 V'],['L × A × P','59,8 × 84,5 × 61 cm'],['Nicho mínimo (L × A × P)','64 × 86 × 63 cm'],['Profundidade aberta','121 cm'],['Da parede à frente','65 cm fechada · 125 cm aberta']];
case 'cooktop':return [['Referência do equipamento','75 × 52 cm'],['Recorte','Conferir manual']];
case 'seats':return [['Assento','80 cm (provisório)'],['Tampo','1,10 m']];
case 'baththreshold':case 'laundrythreshold':{const a=finishThresholdSpecs().find(x=>x.name.includes(o.r==='lavabo'?'banheiro':'lavanderia'));return [['Material','Preto São Gabriel'],['Dimensão modelada',a?m(a.w)+' × '+m(a.d):'A conferir']]}
case 'outerlight':return [['Posição prevista','Sob cada degrau'],['Cor','Luz quente']];
case 'sink':return [['Ecosul TriPlus','84 × 48 × 25 cm'],['ES1 · eixo sobre o piso','40 cm'],['Parede da bancada',m(p.K)],['Material','Preto São Gabriel']];
case 'innerstairs':return [['Largura',m(stair.width)],['Vão em L',m(stair.openA)+' × '+m(stair.openB)],['Degraus modelados',String(stair.n1+stair.ng+stair.n2)]];
case 'outerstairs':{const x=exteriorSpec();return [['Degraus',String(x.n)],['Largura',m(x.stepW)],['Pisada / espelho',m(x.tread)+' / '+m(x.rise)]]}
case 'drain':{const x=exteriorSpec();return [['Comprimento pretendido',m(x.drainTarget)],['Comprimento modelado',m(x.drainW)]]}
case 'outersink':{const x=exteriorSpec();return [['Bancada modelada',m(x.sinkD)+' × '+m(x.sinkW)]]}
case 'bathwindow':{const q=lavaboSpec(),w=q.window;return [['Janela modelada',m(w.w)+' × '+m(w.h)],['Peitoril (piso acabado)',m(w.sill)],['Distância da parede lateral',m(w.x-q.bx)]];}
case 'kfloor':case 'lfloor':case 'laundryfloor':return [['Piso previsto','Embramaco Vogue Plus · 83 × 83 cm'],['Rodapé previsto','15 cm']];
case 'bathfinish':return [['Piso e laterais','Cimento Marfim Satin · 90 × 90 cm'],['Parede do fundo','Terrazzo Veneziano Avorio · 90 × 90 cm']];
default:return []}};
const notes={island:'Conferir a base de alvenaria, apoios, balanços e recortes com o marmorista. Prever os eletrodutos vindos da parede lateral antes de fechar a alvenaria. Apoios metálicos, se necessários, serão dimensionados pelo instalador.',innerstairs:'Conferir abertura da laje, altura livre e dimensionamento estrutural. Não confundir com a escada externa.',outerstairs:'Conferir cada degrau, acabamento antiderrapante e drenagem. Medidas externas são provisórias.',drain:'Conferir comprimento disponível, nível, caimento e destino da água.',laundrydrain:'Conferir interferência com a viga e saída de esgoto. Não cortar elemento estrutural.',laundrysink:'Conferir água, esgoto, sifão, bancada e torneira.',bathfinish:'Conferir juntas, paginação, impermeabilização e medidas reais antes do assentamento.'};
const note=o=>notes[o.id]||'Conferir medidas, posição, materiais e condições reais com o profissional responsável antes de executar.';
const jobs=[
['base-island','island','Construir base da ilha','Alvenaria'],['electric-island','island','Preparar eletrodutos e tomadas da ilha','Elétrica'],['stone-island','island','Conferir e instalar tampos da ilha','Granitos'],['sink','sink','Conferir bancada e pontos hidráulicos','Granitos / hidráulica'],['stair-inner','innerstairs','Conferir vão e altura livre da escada interna','Estrutura'],['floor-k','kfloor','Conferir paginação do piso da cozinha','Revestimentos'],['floor-l','lfloor','Conferir paginação do piso da sala','Revestimentos'],['doors','openings','Conferir vãos e esquadrias','Esquadrias'],['wc','wc','Conferir e instalar vaso','Hidráulica'],['basin','basin','Conferir e instalar lavatório','Hidráulica'],['bath','bathfinish','Conferir paginação do lavabo','Revestimentos'],['tank','laundrysink','Conferir e instalar tanque','Hidráulica'],['washer','washer','Conferir pontos da máquina','Instalações'],['drain-l','laundrydrain','Conferir posição do ralo','Hidráulica'],['floor-laundry','laundryfloor','Conferir paginação da lavanderia','Revestimentos'],['outer-stair','outerstairs','Conferir e revestir degraus externos','Revestimentos'],['outer-drain','drain','Conferir caimento e instalar grelha','Hidráulica']
].map(([id,o,n,trade])=>({id,o,n,trade,r:obj(o).r}));
const tasks=()=>[...jobs,...catalog().filter(x=>x.category==='Mão de obra').map(x=>({id:'cat-'+x.id,n:x.name,trade:x.category,r:roomOf(x),spec:x.spec}))];
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return {}}};
const ak='minhaCasa.v121.activities';let acts=load(ak),storageError='';
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));storageError=''}catch{storageError='Não foi possível salvar neste aparelho.'}};
const paths={house:'M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7',work:'M4 18h16M5 15v-3a7 7 0 0 1 14 0v3M10 5v7M14 5v7M3 15h18v3H3z',cart:'M3 4h2l3 12h11l3-9H6M9 21h.01M18 21h.01',settings:'M9.67 3.2 10.2 1.9h3.6l.53 1.3.35 1.23 1.48.85 1.24-.32 1.45-.3 1.8 3.12-.99 1.1-.9.9v1.7l.9.9.99 1.1-1.8 3.12-1.45-.3-1.24-.32-1.48.85-.35 1.23-.53 1.3h-3.6l-.53-1.3-.35-1.23-1.48-.85-1.24.32-1.45.3-1.8-3.12.99-1.1.9-.9v-1.7l-.9-.9-.99-1.1 1.8-3.12 1.45.3 1.24.32 1.48-.85z M15.1 12a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0z',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',cube:'m12 3 9 5v8l-9 5-9-5V8zm0 10 9-5M3 8l9 5v8',plan:'M3 3h18v18H3zM3 12h10V3m0 9h8m-8 0v9',share:'M12 16V3m-5 5 5-5 5 5M4 13v8h16v-8',bolt:'m13 2-9 12h7l-1 8 10-12h-7z',water:'M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z'};
const ico=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.cube)+'"/></svg>';
const host=document.createElement('div');host.id='casa121';host.style.cssText='position:fixed;inset:0;z-index:2147483000;display:none';document.body.append(host);const sh=host.attachShadow({mode:'open'});
const css=':host{font:15px/1.45 system-ui,sans-serif;--bg:#eef1f4;--panel:#fff;--ink:#263746;--muted:#657687;--line:#dce3e9;--accent:#263d4a;--soft:#e3ebef;--warn:#80500c;color:var(--ink)}:host([dark]){--bg:#111820;--panel:#1b2530;--ink:#e1e9ee;--muted:#a9bac7;--line:#344454;--accent:#a4cce6;--soft:#25323f;--warn:#edc68b;color-scheme:dark}*{box-sizing:border-box}button,input,select{font:inherit;color:inherit}button{cursor:pointer;background:none;border:0}button:focus-visible,input:focus-visible,select:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.app{height:100%;height:100dvh;background:var(--bg);display:flex;flex-direction:column;overflow:hidden}.top{display:flex;align-items:center;gap:12px;min-height:62px;padding:12px 16px;background:var(--panel);border-bottom:1px solid var(--line);flex:none}.brand{background:var(--accent);color:var(--panel);border-radius:11px;padding:10px;display:grid;place-items:center}.title{font-size:18px;font-weight:750;line-height:1.1}.sub,.small{font-size:12px;color:var(--muted)}.grow{flex:1;min-width:0}.ico{width:22px;height:22px;flex:none;vertical-align:middle}.iconbtn{display:grid;place-items:center;min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:12px}.content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:18px 16px 24px}.wrap{max-width:1000px;margin:auto}.nav{display:flex;gap:4px;background:var(--panel);border-top:1px solid var(--line);padding:6px 12px max(8px,env(safe-area-inset-bottom));flex:none}.nav button{flex:1;border-radius:12px;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:650;color:var(--muted)}.nav button.active{color:var(--accent);background:var(--soft)}h1{font-size:26px;line-height:1.15;margin:0 0 6px;letter-spacing:-.6px}h2{font-size:17px;margin:20px 0 10px}p{margin:6px 0 12px;color:var(--muted)}.card{background:var(--panel);border:1px solid var(--line);border-radius:15px;padding:14px;margin:10px 0}.map{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px;display:grid;place-items:center}.map svg{width:100%;height:auto;max-height:380px;display:block}.map [data-go]{cursor:pointer}.map text{pointer-events:none;fill:var(--ink);font-weight:600}.map rect{fill:var(--soft);stroke:var(--accent);stroke-width:.045}.map .inside{fill:var(--accent);stroke:none;fill-opacity:.5}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.tile{padding:14px;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:14px;min-height:100px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.tile small{color:var(--muted);font-size:12px}.row{display:flex;align-items:center;gap:11px;padding:12px;border-bottom:1px solid var(--line)}.row:last-child{border:0}.linkrow{width:100%;display:flex;align-items:center;gap:10px;text-align:left;min-height:62px;padding:12px;background:var(--panel);border-bottom:1px solid var(--line)}.linkrow:last-child{border:0}.list{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel)}.linkrow strong,.row strong{display:block;overflow-wrap:anywhere}.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:11px 14px;font-weight:650;text-align:center;min-height:46px}.primary{background:var(--accent);color:var(--panel);border-color:var(--accent)}.crumb{display:flex;align-items:center;gap:4px;color:var(--muted);padding:0 0 13px;font-size:13px;min-height:38px}.search{display:flex;align-items:center;gap:9px;background:var(--panel);border:1px solid var(--line);border-radius:13px;padding:11px 12px;margin:12px 0}.search input{width:100%;border:0;outline:none;background:none;min-width:0}.segments{display:flex;gap:4px;padding:4px;background:var(--soft);border-radius:12px;margin:13px 0}.segments button{flex:1;padding:9px 5px;font-size:13px;font-weight:650;border-radius:9px;min-height:40px}.segments button.active{background:var(--panel);color:var(--accent)}.facts{margin:0}.facts div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:10px 0}.facts div:last-child{border:0}.facts dt{color:var(--muted);font-size:13px}.facts dd{margin:0;text-align:right;font-weight:650}.warn{border-left:3px solid var(--warn);color:var(--warn);padding:10px 12px;background:var(--panel);border-radius:8px;margin:12px 0;font-size:13px}.tag{font-size:11px;color:var(--muted);border:1px solid var(--line);border-radius:20px;padding:3px 8px;display:inline-block}.filters{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.filters select{flex:1;min-width:130px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px;max-width:100%}.checkbox{width:23px;height:23px;accent-color:var(--accent);flex:none;cursor:pointer}.bar{height:6px;background:var(--line);border-radius:9px;overflow:hidden;margin:10px 0}.bar div{height:100%;background:var(--accent)}.qty{font-size:13px;font-weight:650;text-align:right;max-width:88px}.empty{padding:22px;text-align:center;color:var(--muted)}.diagram{display:block;width:100%;max-height:220px}.actions{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.actions .btn{flex:1}.headerline{display:flex;gap:8px;align-items:center;justify-content:space-between}.screen-grid{display:grid;gap:12px}@media(min-width:700px){.content{padding:26px}.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.screen-grid{grid-template-columns:1fr 1fr;align-items:start}.nav{justify-content:center}.nav button{max-width:200px}}@media(max-height:450px) and (orientation:landscape){.top{min-height:48px;padding-block:5px}.nav button{min-height:42px;flex-direction:row;gap:8px}.content{padding-block:10px}.map svg{max-height:280px}}';
sh.innerHTML='<style>'+css+'</style><div class="app"><header class="top"></header><main class="content"><div class="wrap"></div></main><nav class="nav" aria-label="Navegação principal"></nav></div>';
const extra=document.createElement('style');extra.textContent=':host{font-size:15px}.top{min-height:58px;padding-top:max(10px,env(safe-area-inset-top))}.brand{background:#263d4a;color:#fff}.tile{min-height:82px;gap:5px}.tile .ico{width:20px;height:20px}.map svg{max-height:300px}.card,.tile,.map,.list{border-radius:11px}.btn,.search,.iconbtn{border-radius:9px}.project-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.project-grid .btn{justify-content:flex-start;font-size:13px;text-align:left}.control{padding:10px 0;border-bottom:1px solid var(--line)}.control input[type=range]{width:100%;accent-color:#397dad}.control select{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:11px}.control:last-child{border:0}.swatch{width:56px;height:56px;border-radius:6px;background-size:cover;background-position:center;border:1px solid var(--line);flex:none}[hidden]{display:none!important}@media(max-width:380px){.content{padding-inline:12px}.project-grid .btn{font-size:12px;padding:9px 8px}}';sh.append(extra);
const design=document.createElement('style');design.textContent=`
:host{--accent:#155ac1;--soft:#e7efff;--bg:#f4f6fa;--ink:#172b43;--muted:#52647b;--line:#dce3ef;--blue:#155ac1;--orange:#b45309;--teal:#087889;--purple:#6d42b8}
:host([dark]){--accent:#8db9ff;--soft:#233959;--bg:#111a28;--panel:#1b293b;--ink:#ecf2fb;--muted:#b1c1d6;--line:#34465f;--blue:#8db9ff;--orange:#ffc078;--teal:#69d6df;--purple:#c6afff}
.top{gap:9px;background:var(--panel);padding:10px 12px;min-height:60px}.brand{background:#155ac1;color:#fff;border-radius:12px;padding:9px}.top .title{font-size:18px}.top .sub{font-size:11px}.update-top{color:#155ac1;background:#e7efff;display:flex;align-items:center;gap:5px;min-height:40px;border-radius:10px;padding:8px 10px;font-size:13px;font-weight:750;white-space:nowrap}.update-top .ico{width:17px;height:17px}:host([dark]) .update-top{color:#c4dbff;background:#294569}.top .iconbtn{min-width:38px;min-height:40px}
.content{padding:16px 14px 24px}.wrap{max-width:900px}.nav button{font-size:12px;font-weight:700}.nav button[data-go="#casa"]{--tab:#155ac1;--tint:#e7efff}.nav button[data-go="#obra"]{--tab:#b45309;--tint:#fff1df}.nav button[data-go="#compras"]{--tab:#087889;--tint:#dff6f8}.nav button.active{color:var(--tab);background:var(--tint)}:host([dark]) .nav button[data-go="#casa"]{--tab:#9cc4ff;--tint:#263e60}:host([dark]) .nav button[data-go="#obra"]{--tab:#ffbd75;--tint:#493522}:host([dark]) .nav button[data-go="#compras"]{--tab:#7ae0e5;--tint:#183d47}
h1{font-size:23px;letter-spacing:-.5px}h2{font-size:16px;margin:19px 0 9px}.hero{background:linear-gradient(125deg,#174a9e,#226ed9);color:#fff;border-radius:17px;padding:17px;position:relative;overflow:hidden;min-height:132px;display:flex;flex-direction:column;justify-content:center;gap:9px}.hero:after{content:"";position:absolute;right:-25px;top:-40px;width:170px;height:170px;border:1px solid #ffffff35;border-radius:24px;transform:rotate(30deg);box-shadow:0 0 0 20px #ffffff0a,0 0 0 40px #ffffff09;pointer-events:none}.hero strong{font-size:20px;font-weight:750}.hero p{color:#e2edff;margin:0;font-size:13px}.hero .actions{position:relative;z-index:1;margin:3px 0 0;max-width:360px}.hero .btn{background:white;color:#174a9e;border:0;min-height:44px}.hero .btn+button{color:white;background:#ffffff24;border:1px solid #ffffff50}.hero .ico{width:21px;height:21px}
.room-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.room-tile{display:flex;align-items:center;gap:9px;min-height:67px;padding:10px;background:var(--panel);border:1px solid var(--line);border-radius:12px;text-align:left;font-weight:680;font-size:14px}.room-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;color:var(--rc);background:var(--rb);flex:none}.room-icon .ico{width:21px;height:21px}.room-tile .grow{overflow-wrap:anywhere}.room-tile .next{width:14px;height:14px;color:var(--muted)}.room-tile:active,.linkrow:active{opacity:.7}.home-search{margin:10px 0 14px}.home-search input{font-size:14px}.room-tile small{display:none}.simple-link{margin:10px 0}.simple-link .linkrow{min-height:54px}.linkrow{min-height:52px;padding:10px 12px}.linkrow .small:empty{display:none}.linkrow .small{font-size:12px}.linkrow>.ico:first-child{color:var(--accent)}.linkrow>.ico:last-child{width:16px;height:16px;color:var(--muted)}
.fold{border:1px solid var(--line);border-radius:12px;background:var(--panel);margin:8px 0;overflow:hidden}.fold summary{cursor:pointer;min-height:52px;display:flex;align-items:center;gap:11px;padding:12px;list-style:none;font-weight:700}.fold summary::-webkit-details-marker{display:none}.fold summary .ico:last-child{width:16px;height:16px;color:var(--muted);transition:transform .15s}.fold[open] summary .ico:last-child{transform:rotate(90deg)}.fold[open] summary{border-bottom:1px solid var(--line)}.fold .list{border:0;border-radius:0}.fold .row:last-child{border:0}.count{font-size:12px;font-weight:600;color:var(--muted);white-space:nowrap}.mini-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mini-grid .room-tile{min-height:56px;font-size:13px}.mini-grid .room-icon{width:32px;height:32px}.compact-filter{display:flex;align-items:center;gap:8px;margin:10px 0}.compact-filter select{min-width:0;flex:1;padding:10px 8px;border:1px solid var(--line);border-radius:9px;background:var(--panel);font-size:13px}.compact-filter .btn{padding:9px 10px;font-size:13px;min-height:42px}.overview-line{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);margin:8px 0 12px}.overview-line strong{color:var(--ink)}.summary-pill{border-radius:20px;font-size:12px;background:var(--soft);color:var(--accent);padding:5px 9px;font-weight:700}.primary{background:#155ac1;color:#fff;border-color:#155ac1}.segments{background:var(--soft)}.segments button.active{color:var(--accent);box-shadow:0 1px 4px #00000010}.checkbox{accent-color:#155ac1}.update-card{padding:16px;border-radius:14px;border:1px solid var(--line);background:var(--panel);margin:12px 0}.update-card .btn{width:100%;margin-top:8px}.update-card .status{padding:10px 0;font-size:14px;color:var(--muted)}.update-card strong{font-size:16px}
@media(min-width:700px){.room-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.content{padding:24px}.hero{min-height:140px}.mini-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:360px){.top{gap:6px;padding-inline:8px}.top .brand{display:none}.top .title{font-size:17px}.update-top{font-size:12px;padding:7px 8px}.room-tile{font-size:13px;padding:8px}.room-icon{width:32px;height:32px}}
@media(max-height:450px) and (orientation:landscape){.top{min-height:48px;padding-block:4px}.hero{min-height:108px}.hero strong{font-size:18px}.nav button{min-height:40px}.nav{padding-block:3px}}
`;sh.append(design);
const simpler=document.createElement('style');simpler.textContent='.home-hero{min-height:105px;padding:14px;background:linear-gradient(115deg,#164b9e,#236cd5)}.home-hero strong{font-size:18px}.home-hero .actions{max-width:none}.home-hero .actions .btn{font-size:14px;flex:1}.room-tile{min-height:60px}.mini-grid .room-tile{min-height:51px}.home-search{margin:4px 0 12px}.content h2{margin:16px 0 8px}.nav button{min-height:50px}.update-top{border:1px solid #155ac133}.top .brand{width:38px;height:38px}@media(min-width:700px){.home-hero .actions{max-width:370px}}';sh.append(simpler);
const focusStyle=document.createElement('style');focusStyle.textContent='.nav{display:none!important}.top .brand{border:0;cursor:pointer}.top .brand:focus-visible{outline-offset:2px}.content{padding-bottom:max(24px,env(safe-area-inset-bottom))}.home-hero{min-height:105px}.execute-home{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;min-height:52px;border-radius:12px;background:var(--panel);border:1px solid var(--line);color:var(--accent);font-weight:750;text-align:left}.execute-home>.ico:first-child{color:#d97706}.execute-home>.ico:last-child{width:16px;height:16px}';sh.append(focusStyle);const playerHomeStyle=document.createElement('style');playerHomeStyle.textContent='.player-first{padding:18px;min-height:0;margin-bottom:12px;display:grid;gap:8px}.player-first p{margin:0;color:#fff;opacity:.92;font-size:13px}.player-first .btn{width:100%;min-height:48px;background:#fff;color:#164b9e;border:0;font-weight:750}.home-shortcuts{margin:0 0 12px}.home-search{margin-top:16px}#home-main>.fold{margin-top:8px}';sh.append(playerHomeStyle);
const top=sh.querySelector('.top'),content=sh.querySelector('.content'),wrap=sh.querySelector('.wrap'),nav=sh.querySelector('.nav');
let workRoom='all',workStatus='all',current={},viewer=false,last='#casa',generation=0;
const route=(...a)=>'#'+a.filter(Boolean).map(encodeURIComponent).join('/');
const parse=()=>{try{return location.hash.slice(1).split('/').filter(Boolean).map(decodeURIComponent)}catch{return []}};
const mainHouseRoute='#casa';
let playerActive=false,playerRoom='all';
let lastViewer=mainHouseRoute,navTrail=[];
function currentModelRoute(){return playerActive?route('player',playerRoom,walkWorkMode?'work':'normal'):route('viewer',uiRoom,uiView,typeof casaFloor!=='undefined'&&casaFloor==='upper'?'floor-upper':typeof casaFloor!=='undefined'&&casaFloor==='both'?'floor-both':uiRoom==='all'&&uiView==='3d'&&(!viewerContext||viewerContext==='none'||/^floor-/.test(viewerContext))?'floor-lower':(/^floor-/.test(viewerContext||'')?'none':viewerContext||'none'),activeProject==='custom'?'base':activeProject)}
function go(h){
 if(h==='#casa')navTrail=[];
 if(h.startsWith('#marcenaria/')&&location.hash.startsWith('#marcenaria/')){history.replaceState(null,'',h);renderRoute().catch(viewerError);return}
 if(location.hash===h){renderRoute().catch(viewerError);return}
 if(viewer&&!updatingViewer&&!execState)lastViewer=currentModelRoute();
 if(location.hash&&navTrail[navTrail.length-1]!==location.hash){navTrail.push(location.hash);if(navTrail.length>35)navTrail.shift()}
 location.hash=h;
}
function returnToModel(){navTrail=[];if(location.hash===mainHouseRoute)renderRoute().catch(viewerError);else location.hash=mainHouseRoute}
function navBack(){const here=location.hash;if(here===mainHouseRoute)return;while(navTrail.length){const prev=navTrail.pop();if(prev&&prev!==here){location.hash=prev;return}}returnToModel()}
const btn=(n,a,i='',cl='btn')=>'<button type="button" class="'+cl+'" data-go="'+esc(a)+'">'+(i?ico(i):'')+esc(n)+'</button>';
const link=(n,d,a,i='cube')=>'<button type="button" class="linkrow" data-go="'+esc(a)+'">'+ico(i)+'<span class="grow"><strong>'+esc(n)+'</strong><span class="small">'+esc(d)+'</span></span>'+ico('next')+'</button>';
const crumb=(n,a)=>btn(n,a,'back','crumb');
const facts=a=>'<dl class="facts">'+a.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
function map(){const rr=rooms.map(([r,n])=>({r,n,...roomBoundsFor(r)}));const x=Math.min(...rr.map(a=>a.x))-.25,z=Math.min(...rr.map(a=>a.z))-.25,w=Math.max(...rr.map(a=>a.x+a.w))-x+.25,h=Math.max(...rr.map(a=>a.z+a.d))-z+.25;return '<div class="map"><svg viewBox="'+[x,z,w,h].join(' ')+'" aria-label="Mapa de acesso aos ambientes">'+rr.map(a=>'<g role="button" tabindex="0" aria-label="'+esc(a.n)+'" data-go="'+route('viewer',a.r,'2d','none','base')+'"><rect x="'+a.x+'" y="'+a.z+'" width="'+a.w+'" height="'+a.d+'" rx=".06"/>'+(a.r==='kitchen'?'<rect class="inside" x="'+(p.IX-p.IW/2)+'" y="'+(p.IY-p.IH/2)+'" width="'+p.IW+'" height="'+p.IH+'"/>':'')+'<text x="'+(a.x+a.w/2)+'" y="'+(a.z+a.d/2+(a.r==='kitchen'?1:0))+'" text-anchor="middle" dominant-baseline="middle" font-size="'+Math.min(.26,a.w/Math.max(6,a.n.length)*1.25)+'">'+esc(a.n)+'</text></g>').join('')+'</svg><span class="small">Mapa de acesso baseado no modelo · não é planta executiva</span></div>'}
const projects=[['construction','Construção','Estrutura, dimensões, aberturas e circulação',[['Alvenaria e estrutura','2d','structure'],['Medidas e cotas','2d','dims'],['Paredes e elevações','wall','dims'],['Teto e forro','ceiling','base'],['Circulação e ergonomia','2d','circulation'],['Portas e gavetas','2d','openings']]],['systems','Instalações','Elétrica, hidráulica, iluminação, gás e redes',[['Elétrica e tomadas','2d','electric'],['Hidráulica','2d','water'],['Iluminação','2d','lighting'],['Redes de instalações','networkPlan','allnet'],['Gás e exaustão','2d','gas']]],['finishes','Acabamentos','Pisos, revestimentos, texturas e paginação',[['Pisos e paginação','2d','floor']]],['furniture','Mobiliário','Marcenaria, equipamentos e eletroportáteis',[['Marcenaria','3d','upper'],['Eletroportáteis','3d','appliances']]]];
const pointNames={electric:'Elétrica',lighting:'Iluminação',water:'Hidráulica'};
const pointLink=(x,r)=>link(x.id+' · '+utilityShort(x),pointNames[x.layer]+' · '+m(x.h)+(x.optional?' · opcional':''),route('casa',r,'point-'+x.id),x.layer==='electric'?'bolt':x.layer==='water'?'water':'plan');
const roomArt={kitchen:['#a34f0b','#fff0db','M4 3v7m4-7v7M4 7h4m-2 3v11M16 3v18m0-18c5 2 5 8 0 9'],living:['#2363b7','#e7efff','M3 11h18v8H3zM5 11V6h14v5M3 19v2m18-2v2M8 11v4m8-4v4'],lavabo:['#087889','#e0f4f7','M5 4h14v4H5zM4 8h16v4c0 5-3 8-8 8s-8-3-8-8zM9 20v2h6v-2'],laundry:['#6d42b8','#f0eaff','M5 3h14v18H5zM5 7h14M8 5h1m3 0h3M16 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0z'],rearSide:['#3d6689','#e5eff7','M4 3h16v18H4zM8 3v18m4-18v18m4-18v18M4 9h16M4 15h16'],exterior:['#a65a16','#fff0dc','M3 20h18M3 16h6v-4h6V8h6M3 16v4']};
const accentArt={electric:['#a05c04','#fff0d6','bolt'],water:['#087889','#e0f4f7','water'],lighting:['#7955b8','#f1eaff','bolt'],dims:['#2363b7','#e7efff','plan']};
const rotateIcon='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg>';
function roomTile(r,n){const [c,b,d]=roomArt[r];return '<button class="room-tile" data-go="'+route('viewer',r,'3d','none','base')+'"><span class="room-icon" style="--rc:'+c+';--rb:'+b+'"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></span><span class="grow">'+esc(n)+'</span></button>'}
function quickTile(n,l,r){const [c,b,i]=accentArt[l];return '<button class="room-tile" data-go="'+route('viewer',r,'2d','none',l)+'"><span class="room-icon" style="--rc:'+c+';--rb:'+b+'">'+ico(i)+'</span><span class="grow">'+esc(n)+'</span></button>'}
const foldOpen={};
function fold(key,label,sub,inner,icon='plan',open=false){return '<details class="fold" data-fold="'+esc(key)+'" '+((open||foldOpen[key])?'open':'')+'><summary>'+ico(icon)+'<span class="grow">'+esc(label)+'</span>'+(sub?'<span class="count">'+esc(sub)+'</span>':'')+ico('next')+'</summary>'+inner+'</details>'}
function rememberFolds(){sh.querySelectorAll('[data-fold]').forEach(x=>{foldOpen[x.dataset.fold]=x.open})}
function graniteSchedule(){
 const wall=p.T/2,low=penLowWidth(),tank=laundrySpec()[0],cm=v=>Number((v*100).toFixed(2)).toLocaleString('pt-BR',{maximumFractionDigits:2}),dim=(a,b)=>cm(a)+' × '+cm(b)+' cm';
 return [
 ['Cozinha — bancada principal da pia',dim(p.K-p.T,.65),cm(PEN_STONE)+' cm','Trecho inicial de 60 × '+cm(PEN_RETURN_DEPTH)+' cm; restante com 65 cm de profundidade. Altura '+cm(PEN_LOW)+' cm. TriPlus 84 × 48 × 25 cm sob a pedra. Recorte somente pelo gabarito da cuba.'],
 ['Cozinha — retorno da torre quente',dim(towerReturnWidth(),.65),cm(PEN_STONE)+' cm','Altura '+cm(PEN_LOW)+' cm.'],
 ['Cozinha — bancada do café',dim(CAFE_W,PEN_RETURN_DEPTH),cm(PEN_STONE)+' cm','Altura '+cm(PEN_LOW)+' cm.'],
 ['Cozinha — saia da bancada da pia',dim(p.K-p.T,GRANITE_APRON-PEN_STONE),cm(GRANITE_TRIM)+' cm','Altura aparente final 4 cm, incluindo tampo. Retorno da torre também com saia.'],
 ['Cozinha — guarnição integrada à pia',dim(SINK_WET_LENGTH,SINK_RIM_WIDTH),cm(PEN_STONE)+' cm','Faixa de 7 cm integrada ao tampo no mesmo nível, sem ressalto nem chapa adicional; não somar à área de pedra.'],
 ['Península — saia lado dos armários',dim(p.IH-PEN_RETURN_DEPTH,GRANITE_APRON-PEN_ISLAND_STONE),cm(GRANITE_TRIM)+' cm','Altura aparente final 4 cm com o tampo de 2 cm. Sem saia do lado das banquetas.'],
 ['Cozinha — frontão da área molhada',dim(p.K-p.T,SINK_FRONTON),cm(GRANITE_TRIM)+' cm','Frontão contínuo de 20 cm na parede da pia, sem degraus; retornos com 20 cm.'],
 ['Cozinha — frontão retorno café',dim(FRIDGE_NICHE_X-wall,RETURN_FRONTON),cm(GRANITE_TRIM)+' cm','Retorno junto à parede da geladeira.'],
 ['Cozinha — frontão retorno torre',dim(towerX()-wall,RETURN_FRONTON),cm(GRANITE_TRIM)+' cm','Retorno junto à torre quente.'],
 ['Península — retorno em L',dim(Math.max(0,p.IX-p.IW/2-FRIDGE_NICHE_END),PEN_RETURN_DEPTH),cm(PEN_ISLAND_STONE)+' cm','Tampo integrado ao lado de preparo, junto à geladeira.'],
 ['Península — frontão do retorno',dim(Math.max(0,p.IX-p.IW/2-FRIDGE_NICHE_END)+low,RETURN_FRONTON),cm(GRANITE_TRIM)+' cm','20 cm de altura, conforme croqui; confirmar medida final com marmoraria.'],
 ['Península — tampo do cooktop',dim(p.IH,low),cm(PEN_ISLAND_STONE)+' cm','Altura '+cm(PEN_LOW)+' cm. Recorte somente pelo gabarito do cooktop adquirido.'],
 ['Península — tampo das banquetas',dim(p.IH,p.IW-low),cm(PEN_ISLAND_STONE)+' cm','Altura '+cm(PEN_HIGH)+' cm; balanço '+cm(PEN_BALANCE)+' cm para pernas; ponta livre fechada até o piso. Validar suporte com a marmoraria.'],
 ['Península — divisória vertical entre tampos',dim(p.IH-PEN_EDGE,PEN_HIGH-PEN_ISLAND_STONE-PEN_LOW),cm(PEN_DIVIDER_STONE)+' cm','Comprimento × altura.'],
 ['Península — ponta inferior',dim(low,PEN_LOW-PEN_ISLAND_STONE),cm(PEN_ISLAND_STONE)+' cm','Largura × altura.'],
 ['Península — ponta superior',dim(p.IW-low,PEN_HIGH-PEN_ISLAND_STONE),cm(PEN_ISLAND_STONE)+' cm','Largura × altura.'],
 ['Lavanderia — bancada do tanque',dim(tank.w,tank.d),cm(PEN_STONE)+' cm','Altura 90 cm. Tanque de embutir; confirmar gabarito.']
 ];
}
function graniteText(){
 return ['MEDIDAS PARA ORÇAMENTO — GRANITO PRETO SÃO GABRIEL',...graniteSchedule().map(([name,d,t,n])=>name+': '+d+' | espessura '+t+' | '+n),'Medidas nominais do modelo, não são medidas finais de corte. Conferir obra, juntas, bordas, rodabancas, recortes e suportes antes de fabricar.'].join('\n');
}
function granitePage(){
 return crumb('Minha Casa','#casa')+'<h1>Medidas dos granitos</h1><p>Preto São Gabriel · medidas nominais do projeto para orçamento.</p><div class="actions"><button type="button" class="btn primary" data-go="copy-granites">Copiar medidas</button><button type="button" class="btn" data-go="share-granites">'+ico('share')+' Compartilhar</button></div><div class="list">'+graniteSchedule().map(([name,d,t,n])=>'<div class="row"><div class="grow"><strong>'+esc(name)+'</strong><div style="font-size:16px;font-weight:750;color:var(--accent)">'+esc(d)+'</div><div class="small">Espessura '+esc(t)+'</div><div class="small">'+esc(n)+'</div></div></div>').join('')+'</div><p class="warn">Medidas nominais do modelo. Antes de fabricar, medir na obra e confirmar juntas, bordas, rodabancas, recortes e suportes. Não há cotas finais de soleiras neste levantamento.</p>';
}
async function shareGranites(){
 const t=graniteText();if(typeof navigator.share==='function'){try{await navigator.share({title:'Medidas dos granitos',text:t});return}catch(e){if(e?.name==='AbortError')return}}
 try{await copy(t);notify('Medidas copiadas!')}catch(e){window.prompt('Copie as medidas:',t)}
}

/* Electrical distribution study, independent of the existing 2D/3D viewer. */

/* v333 — projeto de iluminação com compra por cor e vistas por ambiente. */
function lightingProjectPage(){
 const m=lightingProjectModel(),fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1});
 const cards=m.materials.map(v=>'<div class="row"><span style="width:15px;height:15px;flex:none;border-radius:4px;border:1px solid #a8b2bd;background:'+v.color+'"></span><div class="grow"><strong>1,5 mm² · '+esc(v.name)+'</strong><div class="small">'+esc(v.use)+' · '+fmt(m.totals[v.key])+' m estimados</div></div><strong>'+v.buy+' m</strong></div>').join('');
 const select='<label for="lightingRoomSelect">Ambiente</label><select id="lightingRoomSelect" style="width:100%;padding:10px;margin:5px 0 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink)"><option value="all">Todos os ambientes</option>'+m.rooms.map(r=>'<option value="'+r.id+'">'+esc(r.name)+'</option>').join('')+'</select>';
 const summary='<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0">'+[[m.dest.length,'Pontos de luz'],[m.commandCount,'Comandos'],[m.purchaseTotal+' m','Cabos p/ compra']].map(([n,t])=>'<div class="card" style="margin:0;padding:10px;text-align:center"><strong style="font-size:20px;display:block">'+esc(String(n))+'</strong><span class="small">'+esc(t)+'</span></div>').join('')+'</div>';
 return crumb('Minha Casa','#casa')+'<h1>Projeto de iluminação</h1><p class="small">Cozinha, lavabo e lavanderia · C10 · 220 V fase-fase · cabo SIL FlexSil 750 V de 1,5 mm² · disjuntor bipolar 10 A (a validar)</p>'+
 summary+'<h2>Lista de compra por cor</h2><div class="card">'+cards+'<div class="row"><strong class="grow">Total para orçamento (sem PE)</strong><strong>'+m.purchaseTotal+' m</strong></div><button type="button" class="btn" data-light-copy="true" style="width:100%">Copiar lista de fios</button><p class="small">Inclui 15% de reserva. O terra (PE) deve estar disponível nos pontos; orçamento e metragem do PE separados, não incluídos neste total. Cabos das fitas LED após as fontes também não incluídos.</p></div>'+
 '<h2>Plantas e comandos</h2>'+select+'<div id="lightingRoomContent">'+lightingRoomContent(m,'all')+'</div>'+
 '<details class="card" style="margin:10px 0"><summary style="font-weight:700">Informações técnicas e materiais complementares</summary><div style="margin-top:10px"><div class="row"><div class="grow"><strong>Interruptor inteligente triplo</strong><div class="small">Cozinha · 3 comandos</div></div><strong>1</strong></div><div class="row"><div class="grow"><strong>Interruptor inteligente duplo</strong><div class="small">Lavabo e lavanderia · 2 comandos cada</div></div><strong>2</strong></div><div class="row"><div class="grow"><strong>Eletroduto para iluminação</strong><div class="small">Trajetos estimados, diâmetro e ocupação a conferir</div></div><strong>'+fmt(m.conduitM)+' m</strong></div><div class="row"><div class="grow"><strong>Condutor de proteção (PE)</strong><div class="small">Disponível em todo o circuito, isolado em luminárias classe II; verificar existência e dimensionamento</div></div><strong>'+fmt(m.protectionM)+' m*</strong></div><p class="small">* Estimativa separada do pedido de compra. A fase preta e o neutro azul-claro seguem até cada caixa de interruptor. A fase vermelha segue às cargas; um retorno branco por comando. As fitas LED precisam de fonte compatível. Não interligar neutro de outro circuito ou tratar a segunda fase como neutro. O azul fica reservado e isolado até definição de módulo compatível; verificar manual, tensão de alimentação e saída 220 V, proteções, capacidade dos condutores e eletrodutos. Se o comando for bipolar, recalcular os dois retornos.</p><p class="warn">Estudo preliminar, não executivo. Três ramais estimados desde a distribuição C10, com subidas e descidas; não presumir passagem através de estruturas. Validar medidas, interferências e queda de tensão em obra. Sala, escadas e demais áreas fora deste cálculo.</p></div></details>';
}
function lightingRoomContent(m,id){
 const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1});
 const rooms=id==='all'?m.rooms:m.rooms.filter(r=>r.id===id);
 let html='';
 if(id==='all'){
  const ptext=m.rooms.map(r=>'<div class="row"><div class="grow"><strong>'+esc(r.name)+'</strong><div class="small">'+r.dest.length+' pontos · '+r.groups.length+' comandos · alimentação desde quadro: '+fmt(r.wire.black)+' m por fase de comando/neutro</div></div></div>').join('');
  html+='<div class="card" style="margin-top:0"><strong>Trajetos de alimentação</strong>'+lightingOverviewPlan(m)+ptext+'<p class="small">Ramais de iluminação pelo teto. Sala aparece apenas como passagem, sem pontos contabilizados.</p></div>';
 }
 for(const r of rooms){
  const groupRows=r.groups.map(g=>'<div class="row"><span style="width:12px;height:12px;background:'+g.color+';border-radius:50%;flex:none"></span><div class="grow"><strong>'+esc(g.name)+'</strong><div class="small">'+g.dest.length+' ponto(s)</div></div><strong>'+fmt(g.returnM)+' m</strong></div>').join('');
  const wireRows=m.materials.map(v=>'<div style="background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px"><div style="display:flex;align-items:center;gap:5px"><span style="width:10px;height:10px;background:'+v.color+';border:1px solid #aab3bc;border-radius:2px"></span><span class="small">'+esc(v.name)+'</span></div><strong style="font-size:16px;display:block;margin-top:3px">'+fmt(r.wire[v.key])+' m</strong></div>').join('');
  const heights=[r.sw,...r.dest].map(o=>'<div class="row"><div class="grow"><strong>'+esc(o.name)+'</strong><div class="small">'+esc(o.id)+'</div></div><strong>'+Math.round(o.h*100)+' cm</strong></div>').join('');
  html+='<div class="card" style="margin:10px 0"><h2 style="margin:0 0 8px">'+esc(r.name)+'</h2><p class="small" style="margin:0 0 8px">'+r.dest.length+' pontos · interruptor de '+r.groups.length+' teclas · '+Math.round(r.sw.h*100)+' cm do piso</p>'+lightingRoomPlan(r)+'<div class="small" style="margin:9px 0 2px">Comandos independentes · metragem do retorno branco</div>'+groupRows+'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0">'+wireRows+'</div><details><summary style="font-weight:600">Pontos e alturas</summary>'+heights+'</details></div>';
 }
 return html;
}
function lightingOverviewPlan(m){
 const q=lavaboSpec(),r=rearSpec(),W=330,H=420,scale=24,ox=78,oz=12;
 const sx=x=>ox+x*scale,sz=z=>oz+z*scale;
 const room=(x,z,w,h,fill,title)=>'<rect x="'+sx(x)+'" y="'+sz(z)+'" width="'+w*scale+'" height="'+h*scale+'" fill="'+fill+'" stroke="#aab5bf" rx="2"/><text x="'+sx(x+w/2)+'" y="'+(sz(z)+13)+'" text-anchor="middle" font-size="10" font-weight="bold" fill="#334155">'+esc(title)+'</text>';
 let svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Trajetos de iluminação desde o quadro até os três ambientes" style="width:100%;max-height:420px;display:block;background:#f8fafc;border:1px solid #dce4eb;border-radius:8px">';
 svg+=room(0,0,p.W,p.K,'#f3f0e9','Cozinha')+room(p.W-p.S,p.K,p.S,p.L,'#edf0f2','Sala · passagem')+room(q.bx,q.z,p.BW,p.BH,'#e0edea','Lavabo')+room(r.lx,r.z,r.lw,r.ld,'#e0edea','Lavanderia');
 const colors=['#b46927','#277d75','#355fa3'];
 m.rooms.forEach((room,i)=>{
   const path=room.feedPath.map(([x,z])=>sx(x)+','+sz(z)).join(' ');
   // Slight line offsets keep coincident routes visually distinct without altering calculations.
   svg+='<polyline points="'+path+'" transform="translate('+((i-1)*2)+',0)" fill="none" stroke="'+colors[i]+'" stroke-width="2.6" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+sx(room.sw.x)+'" cy="'+sz(room.sw.z)+'" r="5" fill="'+colors[i]+'" stroke="white" stroke-width="1"/><text x="'+(sx(room.sw.x)+(i===1?-8:8))+'" y="'+(sz(room.sw.z)-8)+'" fill="#334155" text-anchor="'+(i===1?'end':'start')+'" font-weight="bold" font-size="10">'+esc(room.sw.id)+'</text>';
 });
 svg+='<rect x="'+(sx(m.qd.x)-6)+'" y="'+(sz(m.qd.z)-8)+'" width="12" height="16" rx="2" fill="#263746"/><text x="'+(sx(m.qd.x)+13)+'" y="'+(sz(m.qd.z)+3)+'" fill="#263746" font-size="11" font-weight="bold">QD</text></svg>';
 return svg;
}
function lightingRoomPlan(r){
 const bath=lavaboSpec(),rear=rearSpec();
 const b=r.id==='kitchen'?{x:0,z:0,w:p.W,h:p.K}:r.id==='lavabo'?{x:bath.bx,z:bath.z,w:p.BW,h:p.BH}:{x:rear.lx,z:rear.z,w:rear.lw,h:rear.ld};
 const W=340,H=r.id==='kitchen'?258:218,margin=24,scale=Math.min((W-2*margin)/b.w,(H-2*margin)/b.h),ox=(W-scale*b.w)/2-b.x*scale,oz=(H-scale*b.h)/2-b.z*scale;
 const X=x=>ox+x*scale,Z=z=>oz+z*scale;
 const rect=(x,z,w,h,fill)=>'<rect x="'+X(x)+'" y="'+Z(z)+'" width="'+w*scale+'" height="'+h*scale+'" fill="'+fill+'" stroke="#b6bcc3" stroke-width="1" rx="2"/>';
 let out='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Planta de iluminação de '+esc(r.name)+'" style="display:block;width:100%;height:auto;background:#f8fafc;border:1px solid #dce4eb;border-radius:8px">';
 out+=rect(b.x,b.z,b.w,b.h,'#f4f1eb');
 if(r.id==='kitchen'){
  out+=rect(p.T/2,p.T/2,.60,p.K-p.T,'#e0e2e5')+rect(p.IX-p.IW/2,p.IY-p.IH/2,p.IW,p.IH,'#e0e2e5');
 }
 if(r.id==='laundry'){for(const v of laundrySpec())out+=rect(v.x,v.z,v.w,v.d,'#e0e2e5')}
 for(const g of r.groups){
  for(const path of g.paths){out+='<polyline points="'+path.map(([x,z])=>X(x)+','+Z(z)).join(' ')+'" fill="none" stroke="'+g.color+'" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round" stroke-linecap="round"/>'}
  for(const point of g.dest){
   const x=X(point.x),y=Z(point.z),led=point.id.startsWith('LED')||point.id==='LE';
   out+=(led?'<rect x="'+(x-5)+'" y="'+(y-5)+'" width="10" height="10" rx="2"':'<circle cx="'+x+'" cy="'+y+'" r="6"')+' fill="'+g.color+'" stroke="white" stroke-width="1.4"><title>'+esc(point.name)+'</title>'+(led?'</rect>':'</circle>');
  }
 }
 out+='<rect x="'+(X(r.sw.x)-7)+'" y="'+(Z(r.sw.z)-6)+'" width="14" height="12" fill="#263746" stroke="white" rx="2"/><text x="'+X(r.sw.x)+'" y="'+(Z(r.sw.z)>H-39?Z(r.sw.z)+17:Z(r.sw.z)-11)+'" font-size="11" fill="#253447" font-weight="bold" text-anchor="middle">'+esc(r.sw.id)+' · '+r.groups.length+' teclas</text>';
 out+='<text x="'+(W/2)+'" y="13" text-anchor="middle" fill="#475569" font-size="10">'+num(b.w)+' × '+num(b.h)+' m</text></svg>';
 return out;
}
sh.addEventListener('change',e=>{
 if(e.target.id!=='lightingRoomSelect')return;
 const host=sh.querySelector('#lightingRoomContent');if(host)host.innerHTML=lightingRoomContent(lightingProjectModel(),e.target.value);
});
sh.addEventListener('click',async e=>{
 if(!e.target.closest('[data-light-copy]'))return;
 const m=lightingProjectModel();
 const t='SIL FlexSil 750 V — 1,5 mm² · iluminação 220 V (cozinha, lavabo, lavanderia)\n'+m.materials.map(v=>v.name+' — '+v.buy+' m — '+v.use).join('\n')+'\nTotal: '+m.purchaseTotal+' m (PE e cabos das fitas após fontes separados). Estudo preliminar; eletricista deve conferir as medidas e a compatibilidade dos interruptores inteligentes.';
 try{await copy(t);notify('Lista de fios copiada!')}catch(err){window.prompt('Copie a lista:',t)}
});

function electricalPage(lightingOnly=false){
 if(lightingOnly&&typeof lightingProjectModel==='function')return lightingProjectPage();
 const {cs:fullCircuits,qx,qz,hqd}=kitchenCircuitModel();
 const cs=fullCircuits.filter(c=>lightingOnly?c.ceiling:!c.ceiling);
 const left=p.IX-p.IW/2,top=p.IY-p.IH/2;
 const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1});
 const rect=(x,z,w,h,fill,stroke='#a5a8aa')=>'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".016"/>';
 const label=(x,z,t,size=.12)=>'<text x="'+x+'" y="'+z+'" fill="#344054" font-size="'+size+'" text-anchor="middle">'+esc(t)+'</text>';
 const qd=rect(qx-.13,qz-.16,.25,.52,'#243447','#fff')+'<text x="'+(qx-.02)+'" y="'+(qz+.11)+'" font-size=".13" text-anchor="middle" fill="#fff">QD</text>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.32 -.40 '+(p.W+.68)+' '+(p.K+.73)+'" role="img" aria-label="Planta dos circuitos elétricos da cozinha" style="display:block;width:100%;height:auto;background:#fafafa;border:1px solid #cbd5e1;border-radius:10px;max-height:68vh;touch-action:pan-y">';
 svg+=rect(0,0,p.W,p.K,'#f4f3ef','#303030')+rect(p.T/2,p.T/2,.60,p.K-p.T,'#dededb')+rect(FRIDGE_X,p.T/2+FRIDGE.back,FRIDGE.w,FRIDGE.d,'#cbd5df')+label(FRIDGE_X+FRIDGE.w/2,p.T/2+FRIDGE.back+FRIDGE.d/2,'Geladeira')+rect(towerX(),p.K-p.T/2-.65,.65,.65,'#c5c8cc')+label(towerX()+.325,p.K-.36,'Torre',.105)+rect(left,top,p.IW,p.IH,'#d3d6da','#515a63')+label(left+p.IW*.78,top+p.IH/2,'',.13);
 svg+='<text x="'+(left+p.IW*.83)+'" y="'+(top+p.IH/2)+'" transform="rotate(-90 '+(left+p.IW*.83)+' '+(top+p.IH/2)+')" fill="#64748b" font-size=".14" text-anchor="middle">Península</text>';
 for(const t of stairParts())svg+='<polygon points="'+t.poly.map(v=>stWorld(...v).join(',')).join(' ')+'" fill="#e5dfd6" stroke="#b9b1a6" stroke-width=".012"/>';
 svg+=rect(p.C1X-.12,p.C1Y-.12,.24,.24,'#9198a0')+rect(p.C2X-.10,p.C2Y-.10,.20,.20,'#9198a0');
 svg+=rect(cookX()-.24,p.IY-.29,.48,.58,'#42484e','#222');
 for(const c of cs){svg+='<g data-electric-circuit="'+c.id+'">';
 for(const path of c.paths){const coords=path.map(v=>v.join(',')).join(' ');svg+='<polyline points="'+coords+'" fill="none" stroke="#fff" stroke-width=".085" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+coords+'" fill="none" stroke="'+c.c+'" stroke-width=".040" '+(c.ceiling?'stroke-dasharray=".12 .07"':'')+' stroke-linecap="round" stroke-linejoin="round"/>'}
 for(const v of c.dest){svg+='<circle cx="'+v.x+'" cy="'+v.z+'" r=".055" fill="'+c.c+'" stroke="#fff" stroke-width=".016"><title>'+esc(c.name+' · '+v.id)+'</title></circle>'}
 svg+='</g>'}
 svg+=qd+label(p.W/2,-.16,num(p.W)+' m')+'<text x="'+(p.W+.19)+'" y="'+p.K/2+'" transform="rotate(-90 '+(p.W+.19)+' '+p.K/2+')" font-size=".12" fill="#344054" text-anchor="middle">'+num(p.K)+' m</text></svg>';
 const sums={},ducts={};for(const c of cs){sums[c.b]=(sums[c.b]||0)+c.wireM;ducts[c.dn]=(ducts[c.dn]||0)+c.conduitM}
 const all=cs,total=cs.reduce((n,c)=>n+c.conduitM,0);
 const row=(n,v,detail='')=>'<div class="row"><div class="grow"><strong>'+esc(n)+'</strong>'+(detail?'<div class="small">'+esc(detail)+'</div>':'')+'</div><strong style="white-space:nowrap">'+esc(v)+'</strong></div>';
 const rows=cs.map(c=>'<div data-electric-row="'+c.id+'" style="display:grid;grid-template-columns:12px minmax(0,1fr) auto;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid var(--line)"><span style="width:12px;height:12px;border-radius:3px;background:'+c.c+'"></span><span><strong>'+esc(c.id+' · '+c.name)+'</strong><br><small>'+esc(c.region+' · '+c.ids.join(' + '))+'</small><br><small>'+num(c.b)+' mm² · disj. '+esc(c.breaker)+' · DN '+c.dn+'</small></span><span style="white-space:nowrap;text-align:right"><strong>'+fmt(c.wireM)+' m</strong><br><small>'+fmt(c.conduitM)+' m conduíte</small></span></div>').join('');
 const breakerCounts={};for(const c of all)breakerCounts[c.breaker]=(breakerCounts[c.breaker]||0)+1;
 const roll=(n,size)=>Math.ceil(n/size);
 const wirePurchase=(b,v)=>{const bitola=Number(b),m=v/3;const size=bitola===6?15:bitola===10?10:bitola===1.5?50:100;return bitola===6&&m>size?'3 trechos contínuos sob medida':3*roll(m,size)+' × '+size+' m'};
 const wireRows=Object.entries(sums).sort((a,b)=>Number(a[0])-Number(b[0])).map(([b,v])=>row('SIL '+num(b)+' mm²',fmt(v)+' m','Por condutor: '+fmt(v/3)+' m · estimativa com 15%')).join('');
 const conduitRows=Object.entries(ducts).sort((a,b)=>Number(a[0])-Number(b[0])).map(([dn,v])=>row('DN '+dn+' mm',fmt(v)+' m','Rolos de referência: '+roll(v,Number(dn)===32?25:50)+' × '+(Number(dn)===32?25:50)+' m (somente circuitos desenhados)')).join('');
 const rollRows=Object.entries(sums).sort((a,b)=>Number(a[0])-Number(b[0])).map(([b,v])=>row(num(b)+' mm²',wirePurchase(b,v),'Referência: três condutores; '+fmt(v/3)+' m por condutor')).join('');
 const plannedIds=new Set(cs.flatMap(c=>c.ids));
 const electricalPoints=utilityModel().filter(o=>o.room==='kitchen'&&o.layer===(lightingOnly?'lighting':'electric'));
 const pointRows=electricalPoints.map(o=>{const anchor=workPointAnchor(o),ref=anchor&&anchor.axis!=='y'?workPointReference(anchor):null,assigned=cs.filter(c=>c.ids.includes(o.id));return row(o.name,Math.round(o.h*100)+' cm',[o.id,assigned.length?assigned.map(c=>c.id).join(' + '):'fora dos circuitos / a validar',anchor?.surface,ref?Math.round(ref.dist*100)+' cm do '+ref.label:''].filter(Boolean).join(' · '))}).join('');
 const unassigned=electricalPoints.filter(o=>!plannedIds.has(o.id));
 const warnings=unassigned.length?'<p class="warn">Pontos existentes fora do cálculo: '+esc(unassigned.map(o=>o.name).join('; '))+'. Não presumir alimentação incluída.</p>':'';
 const details=(name,body)=>'<details class="card" style="margin:10px 0"><summary style="cursor:pointer;font-weight:700;padding:4px 0">'+esc(name)+'</summary><div style="margin-top:12px">'+body+'</div></details>';
 const wireTotal=cs.reduce((n,c)=>n+c.wireM,0);
 const materials=Object.entries(sums).sort((a,b)=>Number(a[0])-Number(b[0])).map(([b,v])=>row('Fio SIL '+num(b)+' mm²',wirePurchase(b,v),fmt(v)+' m estimados · '+fmt(v/3)+' m por condutor')).join('')+
 Object.entries(ducts).sort((a,b)=>Number(a[0])-Number(b[0])).map(([dn,v])=>{const size=Number(dn)===32?25:50;return row('Conduíte DN '+dn+' mm',roll(v,size)+' × '+size+' m',fmt(v)+' m estimados no percurso')}).join('')+
 Object.entries(breakerCounts).map(([a,n])=>row('Disjuntor '+a,n+' un.')).join('')+
 (lightingOnly?row('Luminárias, interruptores e fontes','A definir'):row('Tomadas de uso geral',kitchenStations().reduce((n,s)=>n+s.count,0)+' módulos'))+
 (lightingOnly?'':row('Tomada lava-louças','1 un.','C04 · 4 mm² · conforme plugue')+row('Tomada triturador','1 un.','C11 · 4 mm² · conforme plugue')+row('Caixa de ligação direta','1 un.','C09 · 6 mm² · conector conforme manual'))+row('Demais caixas e acessórios','A definir')+'<p class="small">Rolos fechados de referência, três condutores por circuito e 15% de reserva. Disjuntores e diâmetros preliminares. Confirmar quantidades, disponibilidade dos rolos, ocupação e cargas com o eletricista.</p>';
 const compact=cs.map(c=>'<div data-electric-row="'+c.id+'" style="display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><span style="width:10px;height:10px;border-radius:3px;background:'+c.c+'"></span><strong>'+esc(c.name)+'</strong><span style="text-align:right">'+num(c.b)+' mm²<br><small>'+esc(c.breaker)+' · DN '+c.dn+'</small></span></div>').join('');
 const technical=details('Pontos e alturas',pointRows+warnings)+details('Metragem por circuito',rows)+details('Informações técnicas','<p>Estudo preliminar, não projeto executivo. QD junto ao final da escada, posição estimada. Cruzamentos não são emendas. Confirmar capacidade dos cabos, esquema de alimentação, proteções, ocupação, agrupamento, quedas de tensão e interferências. Não cortar vigas ou pilares.</p><p>'+(lightingOnly?'Saídas LED da cozinha a 145 cm. Retornos, fontes, comandos e escada a dimensionar.':'Pia: C04, C09 e C11 independentes, saídas a 50 cm do piso, respectivamente 212, 267 e 242 cm do canto da torre quente. E24 é ligação direta, não tomada. Conduítes pelo chão e subida em eixos distintos; conferir posição da caixa do aquecedor conforme manual. Geladeira + café e bancada + filtro sujeitos às cargas simultâneas e aos manuais. Equipamentos destinados a corrente superior a 10 A exigem circuito independente.')+'</p>');
 return crumb('Minha Casa','#casa')+'<h1>'+(lightingOnly?'Projeto de iluminação':'Projeto elétrico')+'</h1><p class="small">Cozinha · 220 V · '+cs.length+' circuito(s) · '+fmt(wireTotal)+' m de cabos · '+fmt(total)+' m de conduítes</p><label for="electricalCircuitSelect">Circuito</label><select id="electricalCircuitSelect" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink)"><option value="all">Todos os circuitos</option>'+cs.map(c=>'<option value="'+c.id+'">'+esc(c.id+' · '+c.name)+'</option>').join('')+'</select>'+svg+'<div id="electricalSelected" class="card" hidden></div><h2>Circuitos</h2><div class="card">'+compact+'</div>'+details('Lista de compra',materials)+technical+(lightingOnly?'':details('Proteções gerais do quadro',row('Disjuntor geral','A dimensionar')+row('DR 30 mA','A dimensionar')+row('DPS','A dimensionar')+row('Quadro DIN','48 módulos sugeridos')+'<p class="small">Quadro compartilhado; proteções gerais dimensionadas para a instalação completa. Bipolares se alimentação fase-fase.</p>'))+'<p class="small">Quantidades e proteções preliminares. Validar antes da compra e execução.</p>';
}
sh.addEventListener('click',e=>{
 const btn=e.target.closest('[data-electrical-jump]');
 if(!btn)return;
 const dest=sh.querySelector('#electric-section-'+btn.dataset.electricalJump);
 if(dest)dest.scrollIntoView({block:'start',behavior:'smooth'});
});
sh.addEventListener('change',e=>{
 if(e.target.id!=='electricalCircuitSelect')return;
 const id=e.target.value;
 for(const g of sh.querySelectorAll('[data-electric-circuit]'))g.style.opacity=id==='all'||g.dataset.electricCircuit===id?'1':'.08';
 for(const row of sh.querySelectorAll('[data-electric-row]'))row.style.display=id==='all'||row.dataset.electricRow===id?'grid':'none';
 const box=sh.querySelector('#electricalSelected'),c=kitchenCircuitModel().cs.find(c=>c.id===id);
 if(box){box.hidden=!c;box.innerHTML=c?'<strong style="color:'+c.c+'">'+esc(c.id+' · '+c.name)+'</strong><p>'+num(c.b)+' mm² · disjuntor '+esc(c.breaker)+' · DN '+c.dn+' mm</p>'+c.dest.map(o=>'<div class="small">'+esc(o.name)+' · '+Math.round(o.h*100)+' cm'+(o.id==='E24'?' · ligação direta':'')+'</div>').join(''):'';}
});

const millViews={
 sink:['Pia',[2.49,2.28,.54,1.31,2.26],'Acesso direto ao filtro e à hidráulica',[
 ['Filtro · '+Number(((1.06-p.T/2-PEN_RETURN_DEPTH)*100).toFixed(1)).toLocaleString('pt-BR')+' cm','Porta única e fundo livre para alcançar o registro e a tomada.'],
 ['Coleta dupla · 50 cm','Dois baldes lado a lado saem juntos. A posição permite descartar resíduos sem abrir o gabinete da cuba.'],
 ['Gabinete da cuba · 100 cm','Duas portas sem montante central. O triturador, o aquecedor e o sifão ficam acessíveis.'],
 ['Lava-louças · 64 cm','Electrolux LL14X no piso, com 4 cm atrás e a frente alinhada à borda do granito de 65 cm. Com 86 cm livres sob a saia, sobram 1,5 cm acima e 2,1 cm de cada lado.'],
 ['Aéreos','Nicho de 100 × 30 cm sobre a cuba. Guarde pratos e copos nos módulos fechados próximos à máquina.']]],
 fridge:['Café',[1.67,2.49,1.56,1.26,.43],'Uma bancada livre para preparar o café',[
 ['Café · 46 × 65 cm','Xícaras no nicho aberto. A porta inferior dá acesso ao canto e à prateleira em L.'],
 ['Geladeira · 110 cm','A largura reservada foi mantida. Confira a ventilação do modelo escolhido.'],
 ['Apoio · 54 × 65 cm','Gaveta rasa para temperos acima de duas fundas para potes e mantimentos. A largura inclui os arremates laterais.']]],
 island:['Ilha',[1.14,1.98,2.9,.65,1.96],'Utensílios perto do cooktop',[
 ['Recuos a partir da borda do granito','Portas, gavetas e arremates sobre os blocos a 2 cm, bloco acabado a 4 cm e corpo do armário a 5 cm.'],
 ['Canto · 90 cm','Duas prateleiras para travessas e peças de uso ocasional. O retorno limita a largura da porta.'],
 ['Cocção · 98 cm','Duas gavetas baixas, painel de manutenção e grelha de ventilação. Confira os afastamentos no manual do cooktop.'],
 ['Preparo · 90 cm','Divisórias de talheres na gaveta superior, louças no meio e panelas embaixo.']]],
 tower:['Torre',[1.53,1.88,1.19,1.29,3.89],'Formas e acessórios junto ao forno',[
 ['Torre · 65 cm','Dois gavetões abaixo do forno. Mantive a posição dos eletros e os armários superiores até o teto.'],
 ['Canto da pia','Acesso por duas faces para alcançar as prateleiras internas.'],
 ['Antes da fabricação','Conferir ventilação e medidas de instalação do forno e do micro-ondas com os manuais.']]]
};
let millChoice=0;
const picker=document.createElement('select');
picker.setAttribute('aria-label','Cores dos armários');
picker.style.cssText='position:absolute;top:calc(66px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:94%;padding:10px;border-radius:12px;background:#18222eee;color:white;border:1px solid #ffffff66;font:600 14px system-ui;z-index:10000;pointer-events:auto';
picker.hidden=true;
millSets.forEach(([n,u,l],i)=>picker.add(new Option(n+' · '+u+' / '+l,i)));
el('viewport').append(picker);
for(const ev of ['pointerdown','touchstart','click'])picker.addEventListener(ev,e=>e.stopPropagation());
picker.onchange=()=>setMillColors(millChoice=Number(picker.value));
function millTabs(){
 return '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 12px">'+millSets.map(([n,u,l,a,b],i)=>`<button type="button" data-mill="${i}" aria-pressed="${i===millChoice}" style="display:flex;align-items:center;gap:8px;text-align:left;padding:7px 8px;border-radius:12px;border:2px solid ${i===millChoice?'#185fae':'#e2e5e9'};background:${i===millChoice?'#eef6ff':'white'};color:#182738;font:500 13px/1.3 system-ui;min-height:54px"><span style="flex:none;width:28px;height:36px;border-radius:7px;border:1px solid #0002;background:linear-gradient(${a} 48%,#282828 48% 53%,${b} 53%)"></span><span><b>${i?u:n}</b><br>${i?l:'Areia e madeira'}</span></button>`).join('')+'</div>';
}
sh.addEventListener('click',e=>{
 const b=e.target.closest('[data-mill]');if(!b)return;
 millChoice=Number(b.dataset.mill);setMillColors(millChoice);
 wrap.innerHTML=millPage(current.r||'sink');
 wrap.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
});
function millPage(id){
 const [upper,lower,niche,tower]=millColors;
 const [title,,heading,rows]=millViews[id],wall=getWalls('kitchen').find(w=>w.id===id);
 const bounds={sink:[.52,3.89,2.78],fridge:[.40,2.80,2.78],island:[0,p.IH,1.2],tower:[wall.width-towerX()-.69,wall.width-.42,2.78]}[id];
 const [left,right,high]=bounds;
 const rect=(x,y,w,h,fill,stroke='none')=>'<rect x="'+x+'" y="'+(high-y-h)+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".006"/>';
 let svg='<svg role="img" aria-label="Vista frontal · '+title+'" viewBox="'+[left,0,right-left,high+.06].join(' ')+'" style="display:block;width:100%;max-height:36vh;border-radius:12px;background:#f6f2e9;margin:14px auto"><defs><linearGradient id="oak"><stop stop-color="#a88f6e"/><stop offset=".45" stop-color="#baa07c"/><stop offset="1" stop-color="#b59a77"/></linearGradient></defs>';
 svg+=rect(left,0,right-left,.10,'#71665a');
 if(id==='tower')svg+=rect(left+.04,.1,.65,2.6,tower)+rect(left+.69,.1,right-left-.69,.76,lower);
 if(id==='fridge')svg+=rect(left,.1,FRIDGE_NICHE_X-left,.76,lower)+rect(FRIDGE_NICHE_X+1.1,.1,.54,.76,lower);
 if(id==='sink')svg+=rect(left,.1,right-left,.76,lower);
 for(const a of wall.objects){
  if(!a.color||a.w<=0||a.h<=0||a.kind==='structure'||/electric|water|socket|point/.test(a.kind))continue;
  const panel=a.kind==='cab'&&a.h>.05;
  let paint=a.fixedFront?niche:a.color===CAB_SAND?upper:a.color===CAB_WOOD?(id==='tower'&&a.u<left+.68?tower:lower):a.color;
  if(paint===DINING_WOOD)paint='url(#oak)';
  svg+=rect(a.u,a.y,a.w,a.h,paint,panel?'#8f806f':'none');
 }
 if(id==='sink'){
  svg+=rect(p.K-2.085,.9,.045,.32,'#888d8c')+rect(p.K-2.085,1.2,.14,.024,'#888d8c')+rect(p.K-1.97,1.16,.025,.05,'#888d8c');
  svg+=rect(p.K-2.56,1.47,1,.018,'#b9ad99')+rect(p.K-2.56,1.75,1,.02,'#b9ad99');
  for(let i=0;i<3;i++)svg+=rect(p.K-1.87,1.5+i*.03,.18,.024,'#ede4d8');
  svg+=rect(p.K-2.42,1.49,.115,.16,'#696d5a')+rect(p.K-2.25,1.49,.1,.12,'#f2eaca');
 }
 if(id==='fridge')for(let i=0;i<3;i++)svg+=rect(.55+.115*i,1.49,.085,.08,'#f6ecdd');
 svg+='</svg>';
 return '<h1>Marcenaria da cozinha</h1>'+btn('Patamar e vãos','#obra/patamar','plan')+'<div style="display:flex;gap:5px;flex-wrap:wrap">'+Object.keys(millViews).map(k=>btn(millViews[k][0],'#marcenaria/'+k,'',k===id?'btn primary':'btn')).join('')+'</div>'+svg+'<strong>Prévia de cores</strong><p style="margin:3px 0;font-size:13px">Superiores em cima, inferiores embaixo.</p>'+millTabs()+'<div style="text-align:center;margin-bottom:14px">'+btn('Explorar em 3D','#armarios/'+id,'cube','btn primary')+'</div><h2>'+heading+'</h2><div class="card">'+rows.map(([name,note])=>'<strong>'+name+'</strong><p>'+note+'</p>').join('')+'</div><p>Cores aproximadas. A prévia não altera o projeto salvo.</p><p>Medidas de projeto. Confira os vãos acabados e as ferragens antes do corte.</p>';
}
function piaPage(view){
 const {disposer:d,bowl:b,heater:h,cabinet:k}=sinkServiceDimensions(),wp=kitchenWallPointSpec();
 const n=x=>(x*100).toLocaleString('pt-BR',{maximumFractionDigits:1}),cm=x=>n(x)+' cm',out=d.top-d.exit,es=wp.ES1.h,base=d.top-d.h;
 const plan=view==='planta',points=view==='pontos',ink='#193646',teal='#006c64',blue='#1460a0',copper='#99400b';
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>',
 line=(x,y,X,Y,c=ink,w=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>',
 txt=(x,y,t,c=ink,a='middle')=>'<text x="'+x+'" y="'+y+'" font-weight="600" font-size="12" fill="'+c+'" text-anchor="'+a+'">'+t+'</text>',
 dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
 y=a=>330-300*a,x=z=>30+300*(k.z+k.w-z);
 let s='',caption='';
 if(plan){
 s=rect(30,40,300,195,ink,3)+rect(30,40,300,6,"#455a64")+rect(x(b.z+b.w),65.5,300*b.w,300*b.d,'#9eb4be',5)+rect(58.5,70,243,135,'#deebee',4)+dot(180,137.5,17.1,'#718993')+dot(180,137.5,12,ink)+dot(180,55.75,8,'#e4ebef')+line(180,55.75,180,115,'#90a6af',9)+dot(288,55.75,5,'#ffbc74')+line(288,48,288,25,copper)+txt(288,19,'Botão Ø33 mm',copper)+txt(125,19,'Parede · 100 cm')+txt(180,190,'84 × 48 cm')+txt(180,227,'Frente · 8,5 cm','#fff')+txt(180,256,'8 cm de cada lado da cuba');
 caption='Vista de cima do módulo de 100 × 65 cm. Faixas de 8,5 cm na frente e atrás, antes do frontão de 2 cm. Restam 6,5 cm atrás. Botão simulado 36 cm à direita da torneira. Ralo central e contorno externo ilustrativos para locação. Não usar como gabarito.';
 }else if(points){
 s=rect(30,60,300,270,'#dde7ed')+rect(30,60,300,6,ink)+rect(30,300,300,30,'#c3d2dc')+txt(180,36,'Parede atrás da cuba · vista de frente')+txt(92,320,'Sóculo · 10 cm');
 for(const [id,color,dy] of [['E24',copper,-15],['E25',copper,-15],['E4',copper,-15],['AF2',blue,25],['AF1',blue,25],['ES1',teal,25]]){
 const a=wp[id],u=x(a.z),v=y(a.h);
 s+=line(u,id[0]==='A'?66:330,u,v,color,2)+dot(u,v,id==='ES1'?7.5:5,color)+rect(u-15,v+dy-12,30,16,'#fff',4)+txt(u,v+dy,id,color);
 }
 caption='Laranja indica elétrica, azul indica água fria e verde indica esgoto. Posições medidas pelo centro do ponto, a partir da lateral esquerda do módulo e do piso acabado.';
 }else{
 const label=(a,t,c=ink)=>line(189,y(a),216,y(a),c)+txt(222,y(a)+4,t,c,'start');
 s=rect(12,48,9,282,'#b9cbd5')+rect(21,y(PEN_LOW),195,6,ink)+rect(46.5,y(PEN_LOW-PEN_STONE),144,75,'#b8ced8',4)+rect(50,60,137,77,'#edf5f8')+txt(118,102,'TriPlus · 25 cm')+rect(21,y(k.plinth),165,30,'#d3dfe6')+line(12,330,340,330)+rect(105,y(d.top),27,18,'#718793')+rect(118.5-150*d.w,y(d.top)+18,300*d.w,300*d.h-25,ink,9)+rect(104,y(base)-7,29,7,ink)+txt(118,y(d.top)+79,'40,2','#fff')+txt(118,y(d.top)+94,'cm','#fff')+line(21,y(es),75,y(es),teal,3)+dot(21,y(es),7.5,teal)+dot(118.5,y(out),6,'#ffbc74')+line(124,y(out),214,y(out),copper,2)+label(PEN_LOW,'Tampo  '+cm(PEN_LOW))+label(d.top,'Fundo  '+cm(d.top))+label(out,'Saída  '+cm(out),copper)+label(es,'ES1  '+cm(es),teal)+label(base,'Base  '+cm(base))+txt(108,319,'Sóculo · 10 cm')+txt(285,322,'Piso · 0 cm')+txt(116,36,'65 cm de bancada');
 caption='Corte pelo ralo. O ponto laranja indica a saída lateral projetada. A diferença entre eixos não corresponde ao espaço livre para o sifão.';
 }
 const row=(title,desc)=>'<div style="padding:10px 0;border-top:1px solid #8ba2ae55"><strong>'+title+'</strong><div style="font-size:14px;line-height:1.45;margin-top:3px">'+desc+'</div></div>';
 let data='';
 if(points){
 data='<h2>Centros dos pontos em cm</h2><table style="width:100%;text-align:right;font-size:14px;line-height:2"><thead><tr><th style="text-align:left">Ponto</th><th>Da esquerda</th><th>Altura</th></tr></thead><tbody>'+Object.entries({AF2:'Máquina',E4:'Máquina',ES1:'Esgoto',E25:'Triturador',AF1:'Aquecedor',E24:'Aquecedor'}).map(([id,t])=>'<tr><td style="text-align:left">'+id+' · '+t+'</td><td>'+n(k.z+k.w-wp[id].z)+'</td><td>'+n(wp[id].h)+'</td></tr>').join('')+'</tbody></table><h2>Água e esgoto</h2>'+row('AF1 e AF2 · tubos de 25 mm no modelo','Aquecedor com entrada de ½″ e flexíveis quente e frio até o misturador. Registro de ¾″ para a LL14X.')+row('ES1 · DN 50 compartilhado','Sifão liso após o triturador. Descarga da máquina no bocal do triturador, com laço alto simulado. Sem triturador, usar a entrada própria do sifão. Conferir conexões, alturas e comprimentos com as peças.')+'<h2>Circuitos de 220 V</h2><p>Estimativa do quadro ao ponto, com 15% de margem. Cada circuito considera duas fases e terra. Validar proteção e bitolas com o eletricista.</p>';
 for(const c of kitchenCircuitModel().cs.filter(c=>['C04','C09','C11'].includes(c.id))){
 const m=a=>a.toFixed(1).replace('.',',')+' m';
 data+=row(c.id+' · '+c.ids[0]+' · '+c.name,(c.id==='C09'?'Ligação direta':'Tomada 2P+T')+' · 3 × '+c.b+' mm²<br>'+m(c.wireM/3)+' por condutor · '+m(c.wireM)+' de fio<br>Eletroduto DN '+c.dn+' · '+m(c.conduitM));
 }
 data+=btn('Todos os circuitos','#casa/eletrica');
 }else{
 data=(plan?'':row(cm(out-es)+' entre os eixos','Manter ES1 a 40 cm para o teste. Conferir flange, cotovelo, sifão e caimento com a cuba montada antes de mexer na parede.'))+
 row('Parede da pia · conferir na obra','O modelo tem '+cm(p.K-p.T)+' entre faces e '+cm(p.K)+' entre eixos. A referência informada foi 425 cm. Confirmar o vão acabado antes da fabricação.')+
 row('Ecosul TriPlus · 84 × 48 × 25 cm','Cuba única sob o São Gabriel de 2 cm. Saia de 4 cm. Confirmar recorte, trilhos, posição da válvula de 4½″ e espaço para a fixação.')+
 row('Tramontina Prime 94522/003 · simulação','220 V · 0,75 HP · Ø21,9 × 40,2 cm. Com saída, 28,1 cm. Eixo 16,6 cm abaixo da flange. Base a '+cm(base-k.plinth)+' acima do sóculo, antes de descontar o fundo do armário.')+
 row('Docol Spice Pro Inox · referência','90080576016 · envelope aproximado de 42,9 cm de altura e 25,2 cm de comprimento. Conferir recuo da alavanca, curso da ducha e furação. O botão pneumático do triturador usa uma mangueira de ar e furo de Ø33 mm.')+
 row('Lorenzetti Versátil · modelo do projeto','220 V · 5.500 W · 12,2 × 18,6 × 10 cm. Posição e conexões a conferir na montagem.')+
 row('Electrolux LL14X · 220 V','59,8 × 84,5 × 61 cm. Aberta, ocupa 121 cm mais o recuo traseiro de 4 cm.')+btn('Ver abertura da LL14X','#lava-loucas');
 }
 return '<section style="max-width:620px;margin:auto">'+crumb('Casa','#casa')+'<h1>Pia e instalações</h1><p>São Gabriel · medidas em centímetros</p><div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px">'+[['Corte',''],['Planta','planta'],['Pontos','pontos'],['Jogar','3d']].map(([t,a])=>btn(t,'#pia'+(a?'/'+a:''),'',(view||'')===a?'btn primary':'btn')).join('')+'</div><svg role="img" aria-label="'+caption+'" viewBox="0 0 360 '+(plan?270:350)+'" style="display:block;background:#f5f9fb;border-radius:16px;width:100%;max-height:450px">'+s+'</svg><p>'+caption+'</p>'+data+'</section>';
}

function homeMenu(){return '<h1>Menu principal</h1><p>Escolha o que deseja acessar.</p><div class="hero home-hero player-first"><strong>Explore sua casa</strong><p>Interaja com os móveis, acenda as luzes e visualize a obra.</p>'+btn('Entrar no modo jogador',route('player','all','normal'),'cube','btn primary')+'</div><div class="list home-main-list">'+link('Pia e instalações','TriPlus · corte, pontos e ligações','#pia','plan')+link('Marcenaria da cozinha','Pia, café, ilha e torre quente','#marcenaria/sink','plan')+link('Visualização 3D','Casa completa: térreo e primeiro andar',route('viewer','all','3d','floor-both','base'),'cube')+link('Planta 2D e vistas técnicas','Plantas, paredes, teto e camadas',route('viewer','all','2d','none','base'),'plan')+link('1º andar','Planta do pavimento superior',route('viewer','all','2d','floor-upper','base'),'plan')+link('Obra','Alvenaria, instalações e execução','#obra','work')+link('Projeto elétrico','Tomadas, equipamentos e materiais',route('casa','eletrica'),'plan')+link('Projeto de iluminação','Cozinha, lavabo, lavanderia e lista de fios',route('casa','iluminacao'),'plan')+link('Medidas dos granitos','Tampos, recortes e peças verticais para a marmoraria',route('casa','granitos'),'plan')+link('Mapa de ambientes','Localizar cômodos',route('casa','map'),'plan')+link('Ajustes','Iluminação, navegação e aplicativo','#settings','settings')+'</div>'}
function mapPage(){return crumb('Casa','#casa')+'<h1>Mapa da casa</h1>'+map()}
function island(){const w=p.IH*65,h=p.IW*65;return '<svg class="diagram" viewBox="0 0 '+(w+75)+' '+(h+75)+'" aria-label="Contorno geral do tampo"><rect x="25" y="30" width="'+w+'" height="'+h+'" rx="3" fill="#303638"/><path d="M25 19H'+(25+w)+'" stroke="currentColor"/><text x="'+(25+w/2)+'" y="14" text-anchor="middle" fill="currentColor" font-size="12">'+m(p.IH)+'</text><text x="'+(25+w+5)+'" y="'+(30+h/2)+'" fill="currentColor" font-size="10">'+m(p.IW)+'</text><text x="'+(25+w/2)+'" y="'+(30+h/2)+'" fill="white" text-anchor="middle" font-size="13">Tampo</text><text x="'+(25+w/2)+'" y="'+(50+h)+'" text-anchor="middle" fill="currentColor" font-size="10">Contorno geral · não indica apoios</text></svg>'}
function pointRows(pts){return Object.entries(pointNames).map(([k,n])=>{const a=pts.filter(x=>x.layer===k);return a.length?'<h2>'+n+' · '+a.length+'</h2><div class="list">'+a.map(x=>pointLink(x,netRoom(x))).join('')+'</div>':''}).join('')||'<div class="empty">Nenhum ponto encontrado.</div>'}
function allPoints(r='all'){const pts=utilityModel().filter(x=>r==='all'||netRoom(x)===r);return crumb('Instalações',route('viewer',r,'2d','none','allnet'))+'<h1>Pontos de instalação</h1><p>'+esc(names[r]||'Casa completa')+' · medidas do modelo</p><label class="search">'+ico('search')+'<input id="point-search" placeholder="Buscar código, tomada, água, luz..." aria-label="Buscar ponto"></label><div id="point-list">'+pointRows(pts)+'</div>'}
function pointPage(x,r){const gr=networkModel().groups.filter(g=>g.ids.includes(x.id));return crumb('Pontos de instalação',route('casa','points',r))+'<h1>'+esc(utilityShort(x))+'</h1><p>'+esc(names[r])+' · '+esc(pointNames[x.layer])+'</p><span class="tag">'+esc(x.id)+(x.optional?' · opcional':'')+'</span><div class="card">'+facts([['Código',x.id],['Altura do piso acabado',m(x.h)],['Tipo',utilityType(x)],['Grupo',utilityGroup(x)],['Posição no modelo (x / z)',m(x.x)+' / '+m(x.z)]])+'</div><div class="actions">'+btn('Localizar na planta',route('viewer',r,'2d','point-'+x.id,x.layer),'plan','btn primary')+btn('Ver em 3D',route('viewer',r,'3d','point-'+x.id,x.layer),'cube')+btn('Elevação',route('viewer',r,'wall','point-'+x.id,x.layer),'plan')+btn('Rede esquemática',route('viewer',r,'networkPlan','point-'+x.id,x.layer),'plan')+'</div>'+(gr.length?'<h2>Percursos relacionados</h2>'+gr.map(g=>'<div class="card"><strong>'+esc(g.name)+'</strong><p>'+esc(g.note||'Percurso esquemático, conferir na obra.')+'</p></div>').join(''):'')+'<div class="warn">Posições e percursos de referência. Conferir medidas e condições reais antes de executar.</div>'}
const roomOpts=v=>[['all','Todos os ambientes'],...rooms.map(x=>x.slice(0,2))].map(([id,n])=>'<option value="'+id+'" '+(v===id?'selected':'')+'>'+esc(n)+'</option>').join('');
const statOpts=v=>[['all','Todos'],['pending','Pendentes'],['done','Marcados']].map(([id,n])=>'<option value="'+id+'" '+(v===id?'selected':'')+'>'+n+'</option>').join('');
function plinthPage(){
 const origin=p.T/2, left=p.IX-p.IW/2, start=p.IY-p.IH/2;
 const [back,...walls]=islandWallPlan(left,start,p.IH), bases=kitchenPlinthPlan(), layout=kitchenCabinetLayout();
 const cm=v=>Number((v*100).toFixed(1)).toLocaleString('pt-BR');
 const section=(title,ref,rows)=>{
  const end=Math.max(...rows.map(a=>a[2])),scale=316/end;
  const bar=rows.map(([name,a,b,depth,kind],i)=>{
   const x=12+a*scale,w=(b-a)*scale,fill=kind==='wall'?'#485567':kind==='gap'?'#fee3ad':i%2?'#117369':'#135a84';
   return '<rect x="'+x+'" y="11" width="'+w+'" height="34" fill="'+fill+'" stroke="white"/>'+(w>32?'<text x="'+(x+w/2)+'" y="32" text-anchor="middle" font-weight="600" font-size="12" fill="'+(kind==='gap'?'#734009':'white')+'">'+cm(b-a)+'</text>':'');
  }).join('');
  return '<h2>'+title+'</h2><div class="card"><p>'+ref+'</p><svg viewBox="0 0 340 68" style="width:100%;display:block" aria-hidden="true">'+bar+'<g fill="currentColor" font-size="12"><text x="12" y="61">0</text><text x="328" y="61" text-anchor="end">'+cm(end)+' cm</text></g></svg>'+
   rows.map(([name,a,b,d,kind])=>'<div style="border-top:1px solid var(--line);padding:9px 0"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px"><strong>'+name+'</strong><b style="font-variant-numeric:tabular-nums">'+cm(b-a)+(d?' × '+cm(d):'')+' cm</b></div><small>De '+cm(a)+' a '+cm(b)+' cm'+(kind==='gap'?' · piso livre, sem patamar':'')+'</small></div>').join('')+'</div>';
 };
 const island=[];
 walls.forEach((wall,i)=>{
  island.push(['Parede '+wall.id,wall.z-start,wall.z+wall.d-start,null,'wall']);
  const base=bases.find(a=>a.id==='Ilha vão '+(i+1));
  if(base)island.push(['Vão '+(i+1),base.z-start,base.z+base.d-start,base.w]);
 });
 const along=(id,name,vertical=false)=>{
  const a=bases.find(t=>t.id===id);
  if(!a)return [];
  const x=(vertical?a.z:a.x)-origin;
  return [[name,x,x+(vertical?a.d:a.w),vertical?a.w:a.d]];
 };
 const first=along('Pia antes da lava-louças','Até a lava-louças',true),last=along('Pia após a lava-louças','Após a lava-louças',true);
 const corner=['Canto da pia',0,first[0][3],null,'wall'];
 return '<h1>Patamar e vãos</h1><div class="card"><strong>Altura de '+cm(KITCHEN_PLINTH)+' cm sobre o piso acabado</strong><p>Na pia, no café e no apoio da geladeira, o armário com portas mede '+cm(SINK_BASE_DEPTH)+' cm e o patamar fica '+cm(SINK_BASE_RECESS)+' cm atrás da frente. O granito de 65 cm avança 2 cm sobre as portas. As medidas indicam comprimento × profundidade do patamar.</p><small>Use o mesmo zero em cada trecho. As faixas amarelas ficam livres para os eletros.</small></div>'+
 section('Ilha · três vãos','Comece na face externa de '+walls[0].id+', do lado da geladeira, e siga até '+walls.at(-1).id+'. As faixas cinza são as paredes.',island)+
 '<p>A alvenaria mede '+cm(back.d)+' cm. O granito avança '+cm(p.IH-back.d)+' cm após '+walls.at(-1).id+'. A base começa a '+cm(PEN_EDGE+KITCHEN_PLINTH_RECESS)+' cm da borda do granito e termina na parede '+back.id+'. Profundidade livre desde a frente da alvenaria de '+cm(back.x-walls[0].x)+' cm. Altura até a parte inferior da saia de '+cm(KITCHEN_BASE_HEIGHT)+' cm sobre a base.</p>'+
 section('Parede da pia','Meça do canto interno do café em direção à torre quente.',[...first,['Lava-louças',first[0][2],last[0][1],null,'gap'],...last])+
 section('Café e geladeira','Meça da parede da pia em direção à ilha. O canto cinza já faz parte da base da pia.',[corner,...along('Café','Café'),['Geladeira',FRIDGE_NICHE_X-origin,FRIDGE_NICHE_END-origin,null,'gap'],...along('Apoio geladeira','Apoio')])+
 section('Torre quente','Meça da parede da pia em direção ao pilar. Conte o canto da pia uma única vez.',[corner,...along('Retorno torre','Retorno'),...along('Torre quente','Torre quente')])+
 section('Módulos sob a pia','Larguras de projeto desde o canto do café. A base é contínua entre os módulos vizinhos.',[['Canto',0,layout.west[0].z-origin,null,'wall'],...layout.west.map(a=>[a.name,a.z-origin,a.z+a.d-origin,null]),['Lava-louças',first[0][2],last[0][1],null,'gap']].sort((a,b)=>a[1]-b[1]))+
 '<p>Confira as medidas acabadas no local antes de executar a base e cortar os armários.</p>'+btn('Voltar à obra','#obra');
}
function work(){return '<h1>Obra</h1>'+link('Patamar e vãos','Ilha, pia, café e torre quente','#obra/patamar','plan')+'<div class="card"><strong>Electrolux LL14X · Inox</strong><p>14 serviços · 220 V · 59,8 × 84,5 × 61 cm</p>'+btn('Ver lava-louças em 3D','#lava-loucas','cube','btn primary')+'</div><div class="card"><strong>Geladeira da cozinha</strong><p>Compare os modelos no nicho atual, sem mover a marcenaria.</p><label for="obraFridgeModel">Modelo</label><select id="obraFridgeModel" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--panel)">'+fridgeOptions()+'</select><p id="obraFridgeInfo">'+esc(fridgeInfo())+'</p>'+btn('Ver na cozinha',route('player','kitchen','normal'),'cube','btn primary')+'</div><div class="simple-link list">'+link('Projeto elétrico','Tomadas, equipamentos e materiais',route('casa','eletrica'),'plan')+link('Projeto de iluminação','Luminárias, LED, interruptores e materiais',route('casa','iluminacao'),'plan')+link('Modo obra no jogador','Visualizar alvenaria e instalações',route('player','all','work'),'cube')+link('Conferir e marcar pontos de instalação','Checklist técnico por ambiente',route('casa','execute'),'work')+'</div>'}
function control(id,label){const e=el(id);if(!e)return '';return '<div class="control"><div class="headerline"><label for="proxy-'+id+'">'+esc(label)+'</label><strong id="value-'+id+'">'+esc(e.value)+(id.startsWith('casaDimmer_')?'%':'×')+'</strong></div><input id="proxy-'+id+'" data-proxy="'+id+'" type="range" min="'+e.min+'" max="'+e.max+'" step="'+e.step+'" value="'+e.value+'"></div>'}
function lights(r){const labels=[['master','Intensidade geral'],['ambient','Claridade ambiente'],['kitchen','Cozinha'],['living','Sala'],['lavabo','Lavabo'],['laundry','Lavanderia'],['rearSide','Área lateral'],['exterior','Área externa'],['pendants','Pendentes da península e perfil linear do jantar'],['cabinetLed','Fita LED dos armários'],['mirrorLed','Fita LED do espelho'],['stair','Fita LED da escada interna'],['exteriorStair','Fita LED da escada externa'],['upperLights','Iluminação do primeiro andar']];return crumb('Configurações','#settings')+'<h1>Iluminação 3D</h1><p>Controle real do modelo. A luz quente permanece igual.</p><div class="card">'+labels.map(([k,n])=>control('casaDimmer_'+k,n)).join('')+btn('Restaurar iluminação normal','reset-light')+'</div><div class="actions">'+btn('Visualizar em 3D',route('viewer',names[r]?r:'all','3d'),'cube','btn primary')+btn('Ver projeto de luz',route('viewer',names[r]?r:'all','2d','none','lighting'),'plan')+'</div>'}
function references(){const notes=Array.from(document.querySelectorAll('#appSettingsPanel details')).filter(d=>['Dimensões dos equipamentos e nichos','Notas e orientações'].includes(d.querySelector('summary')?.textContent.trim()));return crumb('Configurações','#settings')+'<h1>Referências técnicas</h1><p>Orientações preservadas do projeto original. Conferir as medidas antes de executar.</p>'+notes.map(d=>'<h2>'+esc(d.querySelector('summary').textContent)+'</h2><div class="card">'+Array.from(d.querySelectorAll('p')).map(p=>'<p style="color:var(--ink)">'+esc(p.textContent)+'</p>').join('')+'</div>').join('')}
let checkingUpdate=false,autoCheckUpdate=false;
function updatePage(){return crumb('Casa','#casa')+'<h1>Atualizar aplicativo</h1><div class="update-card"><strong>Versão instalada: '+esc(documentVersion())+'</strong><div id="update-status" class="status" role="status" aria-live="polite">'+esc(el('casaUpdateStatus').textContent||'Consulte se há uma versão nova.')+'</div><div id="update-actions">'+updateActions()+'</div></div>'}
function updateActions(){return checkingUpdate?'<button type="button" class="btn primary" disabled aria-busy="true">Verificando e atualizando…</button>':btn('Verificar atualização','check-update','','btn primary')}
async function runUpdate(){
 if(checkingUpdate)return;checkingUpdate=true;
 const nativeStatus=el('casaUpdateStatus');
 const refresh=()=>{const s=sh.querySelector('#update-status'),a=sh.querySelector('#update-actions');if(s)s.textContent=nativeStatus.textContent||'Verificando…';if(a)a.innerHTML=updateActions()};
 const observer=new MutationObserver(refresh);observer.observe(nativeStatus,{childList:true,characterData:true,subtree:true});
 refresh();let navigating=false;
 try{navigating=await el('checkCasaUpdate').onclick()===true}catch(e){console.error(e)}
 finally{observer.disconnect();checkingUpdate=navigating;refresh()}
}
function settings(section,r){if(section==='update')return updatePage();if(section==='references')return references();if(section==='lights')return lights(r);if(section==='camera')return crumb('Configurações','#settings')+'<h1>Navegação 3D</h1><div class="card">'+control('nav3dSpeed','Velocidade de movimentação')+'<p>Controle de 0,5× a 5×.</p></div><h2>Direção do olhar</h2><div class="list"><label class="row"><input type="checkbox" class="checkbox" data-look="x" '+(lookDirection.x?'checked':'')+'> Inverter horizontal</label><label class="row"><input type="checkbox" class="checkbox" data-look="y" '+(lookDirection.y?'checked':'')+'> Inverter vertical</label></div>'+btn('Abrir visualizador',route('viewer','all','3d'),'cube','btn primary');
return crumb('Casa','#casa')+'<h1>Configurações</h1><h2>Projeto</h2><div class="list">'+link('Intensidade da iluminação','Todos os ambientes e grupos de luz',route('settings','lights'),'bolt')+link('Navegação 3D','Velocidade e direção do olhar',route('settings','camera'),'settings')+link('Referências técnicas','Medidas, equipamentos, nichos e orientações',route('settings','references'),'plan')+'</div><h2>Aplicativo</h2><div class="list">'+link('Alternar tema','Claro ou escuro','theme','settings')+link('Atualizar aplicativo',documentVersion(),route('settings','update'),'settings')+link('Instalar aplicativo','Adicionar à tela inicial','install-app','house')+'</div><h2>Experimental</h2><div class="list">'+link('Modo Jogador Simplificado (Beta)','Navegação por toque','open-lab-touch','cube')+'</div><div id="update-status" class="small"></div><div class="card"><strong>Minha Casa · '+esc(documentVersion())+'</strong><p>Marcações dos pontos de instalação salvas localmente neste aparelho. Projeto arquitetônico preservado.</p></div>'}
function overlay(on){host.style.display=on?'block':'none';for(const x of document.body.children){if(x!==host&&['HEADER','MAIN','NAV','DIV'].includes(x.tagName))x.inert=on}document.body.classList.toggle('casa122-viewer',!on);syncHomeViewport();if(on){host.toggleAttribute('dark',document.documentElement.dataset.theme==='dark');viewer=false}}
const backStyle=document.createElement('style');backStyle.textContent='.top .navback,.top .navclose{display:grid!important;place-items:center;min-width:42px;min-height:42px;font-size:22px;border:1px solid var(--line);border-radius:10px}.top .navclose{font-size:24px}';sh.append(backStyle);const shareStyle=document.createElement('style');shareStyle.textContent='.top .share-top{flex:none;color:var(--accent)}.top .share-top .ico{width:21px;height:21px}.top .grow{min-width:0}.top .title{overflow-wrap:normal}@media(max-width:360px){.top .share-top{min-width:36px}}';sh.append(shareStyle);

/* v244: bind the home to the actual visible viewport, not the viewer's layout. */
const homeResponsive=document.createElement('style');homeResponsive.textContent=`
:host{inset:auto!important;left:var(--home-left,0px)!important;top:var(--home-top,0px)!important;width:var(--home-width,100%)!important;height:var(--home-height,100dvh)!important;max-width:none;max-height:none;overflow:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%}
:host .app{display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden}
:host .top{min-width:0;max-width:100%;flex:0 0 auto;padding-top:max(8px,env(safe-area-inset-top));padding-left:max(8px,env(safe-area-inset-left));padding-right:max(8px,env(safe-area-inset-right))}
:host .top .grow{min-width:0;overflow-wrap:anywhere}
:host .top .navback,:host .top .navclose{flex:none;padding:0}
:host .card,:host .list,:host .row,:host .linkrow,:host .actions,:host .actions .btn,:host .grid,:host .tile,:host .screen-grid,:host .facts dd{min-width:0;max-width:100%;overflow-wrap:anywhere}
:host .actions .btn,:host .segments button{white-space:normal;min-width:0;overflow-wrap:anywhere}
:host .facts dd{max-width:60%}
:host input,:host select{max-width:100%}
:host([home]) .top{display:grid;grid-template-columns:minmax(0,1fr) max-content 44px 44px;align-items:center;gap:6px;flex:0 0 auto;min-height:0;width:100%;padding:8px max(8px,env(safe-area-inset-right)) 8px max(8px,env(safe-area-inset-left));padding-top:max(8px,env(safe-area-inset-top))}
:host([home]) .top .title{font-size:clamp(14px,4vw,18px);line-height:1.2;overflow-wrap:anywhere}
:host([home]) .top .iconbtn{width:44px;min-width:0;height:44px;padding:0}
:host([home]) .update-top{min-height:44px;padding:5px 8px;gap:4px;font-size:12px}
:host .content{flex:1 1 0;min-width:0;min-height:0;width:100%;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;padding:12px max(12px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));-webkit-overflow-scrolling:touch}
:host .wrap{width:100%;max-width:900px;min-width:0;margin:0 auto}
:host([home]) .home-main-list,:host([home]) .home-hero{min-width:0;max-width:100%}
:host([home]) .home-main-list .linkrow{min-width:0;min-height:52px;padding:8px 10px}
:host([home]) .home-main-list .small{display:block;overflow-wrap:anywhere}
:host([home]) .player-first .btn{white-space:normal;min-width:0}
@media(max-width:320px){:host([home]) .top{grid-template-columns:minmax(0,1fr) max-content 40px 40px;gap:4px}:host([home]) .top .iconbtn{width:40px;height:40px}:host([home]) .update-top{padding-inline:4px}:host([home]) .update-top .ico{width:14px}}
@media(orientation:landscape) and (max-height:500px) and (min-width:600px){:host([home]) .top{padding-block:4px}:host([home]) .wrap{display:grid;grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr);gap:0 12px;align-items:start}:host([home]) .wrap>h1,:host([home]) .wrap>p{grid-column:1/-1}:host([home]) .home-hero{grid-column:1;margin:0;padding:14px}:host([home]) .home-main-list{grid-column:2}}
`;sh.append(homeResponsive);
function syncHomeViewport(){
 
 const v=window.visualViewport,normal=v&&Math.abs(v.scale-1)<.02&&v.width>0&&v.height>0;
 const root=document.documentElement;
 const values={width:normal?v.width:root.clientWidth,height:normal?v.height:window.innerHeight,left:normal?v.offsetLeft:0,top:normal?v.offsetTop:0};
 for(const [key,value] of Object.entries(values))if(Number.isFinite(value)){const px=Math.floor(value)+'px';host.style.setProperty('--home-'+key,px);root.style.setProperty('--casa-screen-'+key,px)}
  if(typeof size3==='function'&&host.style.display==='none')requestAnimationFrame(size3);
}
window.addEventListener('resize',syncHomeViewport);
window.addEventListener('orientationchange',()=>requestAnimationFrame(syncHomeViewport));
window.addEventListener('pageshow',syncHomeViewport);
window.visualViewport?.addEventListener('resize',syncHomeViewport);
window.visualViewport?.addEventListener('scroll',syncHomeViewport);
 document.addEventListener('fullscreenchange',syncHomeViewport);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncHomeViewport()});
 syncHomeViewport();


const vc=document.createElement('style');vc.textContent='body.casa122-viewer .appHeader{background:var(--app-surface,#fff);color:var(--app-text,#263746);gap:8px}body.casa122-viewer .appBrand h1{font-size:15px}body.casa122-viewer .appBrand small{font-size:11px}body.casa122-viewer #appNav{gap:4px}body.casa122-viewer #appNav button{font-size:11px}body.casa122-viewer #appNav button[data-bottom=view] .appNavIcon{background:transparent}body.casa122-viewer #appNav button[data-bottom=settings]{display:none!important}body.casa122-viewer #appNav .casa-new-nav{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;flex:1;border:0;background:var(--app-surface,#fff);color:var(--app-text,#263746)}body.casa122-viewer #appNav .casa-new-nav svg{width:20px!important;height:20px!important;min-height:0!important;background:none!important}body.casa122-viewer #appNav .casa-new-nav span{font-size:11px}body.casa122-viewer .appHeader .uiRoomField{margin-left:auto}';document.head.append(vc);
const logo=document.querySelector('.appLogo'),oldLogo=logo?.innerHTML;
if(logo){logo.setAttribute('role','button');logo.tabIndex=0;logo.title='Voltar ao menu principal';logo.setAttribute('aria-label','Voltar ao menu principal');logo.style.cursor='pointer';logo.innerHTML='<svg class="appIcon" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';logo.addEventListener('click',()=>{go(mainHouseRoute)});logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(mainHouseRoute)}})}
const menuStyle=document.createElement('style');menuStyle.textContent='html body.casa122-viewer #appNav,html body.casa122-viewer #appNav:not([hidden]){display:none!important;visibility:hidden!important;padding:0!important;min-height:0!important;height:0!important;border:0!important}body.casa122-viewer{padding-bottom:env(safe-area-inset-bottom)} body.casa122-viewer #appNav [data-bottom]{display:none!important}body.casa122-viewer #appNav .casa-new-nav{flex:1;min-width:0;max-width:200px;padding:6px 4px;border-radius:10px;font-weight:650}body.casa122-viewer #appNav .casa-new-nav[aria-current=page]{background:var(--app-raised,#e3ebef);color:var(--app-accent,#263d4a)}body.casa122-viewer #unifiedViewBar #casaLightQuick,body.casa122-viewer #unifiedViewBar #casaExport{display:none!important}#casaViewerMenu{position:fixed;inset:0;background:#0005;z-index:2147482000;display:grid;align-items:end;justify-items:center}#casaViewerMenu[hidden]{display:none!important}#casaViewerMenu .menuPanel{background:var(--app-surface,#fff);color:var(--app-text,#263746);width:min(100%,480px);max-height:85dvh;overflow:auto;padding:16px 18px calc(18px + env(safe-area-inset-bottom));border-radius:16px 16px 0 0;box-shadow:0 -4px 25px #0002}#casaViewerMenu .menuHead{display:flex;justify-content:space-between;align-items:center;font-size:17px;font-weight:700;margin-bottom:8px}#casaViewerMenu .menuGroup{font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;opacity:.65;padding:12px 0 4px}#casaViewerMenu .menuPanel button{width:100%;text-align:left;min-height:44px;border:0;border-bottom:1px solid var(--app-border,#e0e6eb);border-radius:0;background:none;color:inherit;padding:10px 0;font-size:14px}#casaViewerMenu .menuHead button{width:44px;text-align:center;border:0;font-size:20px}body.casa122-viewer .appHeader .appBrand small{display:none}body.casa122-viewer #appVersion{display:inline-block}';document.head.append(menuStyle);
const toolsMenu=document.createElement('div');toolsMenu.id='casaViewerMenu';toolsMenu.hidden=true;toolsMenu.innerHTML='<div class="menuPanel" role="dialog" aria-modal="true" aria-label="Ferramentas do desenho"><div class="menuHead">Ferramentas<button data-tool="close" aria-label="Fechar">×</button></div><button data-tool="home">Menu principal</button><button data-tool="period" id="casaPeriodTool">Dia / Noite · alternar</button><button data-tool="work">Obra</button><details class="casa-tool-fold"><summary>Visualização e camadas</summary><button data-tool="layers">Camadas e filtros</button><button data-tool="legend">Legenda e medidas</button><button data-tool="points">Pontos de instalação</button><button data-tool="view-options">Paredes, portas e câmera</button></details><details class="casa-tool-fold"><summary>Ajustes do projeto</summary><button data-tool="lights">Intensidade da luz 3D</button><button data-tool="light">Estudo de iluminação</button></details><button data-tool="png">Baixar PNG</button><button data-tool="map">Mapa de ambientes</button><button data-tool="settings">Configurações e atualização</button></div>';document.body.append(toolsMenu);
const updateViewer=document.createElement('button');updateViewer.type='button';updateViewer.className='casa-update-visible';updateViewer.textContent='Atualizar';updateViewer.setAttribute('aria-label','Atualizar aplicativo');updateViewer.onclick=()=>{autoCheckUpdate=true;go('#settings/update')};updateViewer.hidden=true;document.querySelector('.appHeader').append(updateViewer);
const viewerDesign=document.createElement('style');viewerDesign.textContent='body.casa122-viewer .casa-update-visible{background:#e7efff;color:#155ac1;border:0;border-radius:8px;font-size:11px;font-weight:750;padding:8px 7px;flex:none}html[data-theme=dark] body.casa122-viewer .casa-update-visible{background:#294569;color:#c4dbff}body.casa122-viewer .appHeader .appLogo{background:#155ac1}body.casa122-viewer #appNav .casa-new-nav[aria-current=page]{color:#155ac1;background:#e7efff}html[data-theme=dark] body.casa122-viewer #appNav .casa-new-nav[aria-current=page]{color:#9cc4ff;background:#263e60}body.casa122-viewer .appHeader .appBrand{min-width:0}body.casa122-viewer .appHeader .appBrand h1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.casa122-viewer .appHeader .uiRoomField{min-width:76px;max-width:30%}body.casa122-viewer .appHeader .uiRoomField span{display:none}';document.head.append(viewerDesign);
const projectChoices=[['base','Completo'],['dims','Medidas'],['electric','Elétrica'],['water','Hidráulica'],['lighting','Iluminação'],['structure','Estrutura'],['finishes','Acabamentos'],['floor','Pisos'],['circulation','Circulação'],['openings','Portas e gavetas'],['upper','Marcenaria'],['appliances','Eletroportáteis'],['gas','Gás e exaustão'],['allnet','Redes de instalações'],['custom','Personalizado']];
let activeProject='base',viewerContext='none',updatingViewer=false;
const projectBar=document.createElement('div');projectBar.id='casaProjectBar';
projectBar.innerHTML='<label for="casaProjectSelect">Projeto</label><select id="casaProjectSelect" aria-label="Projeto em exibição">'+projectChoices.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')+'</select><button type="button" id="casaViewerTools">Ferramentas</button>';
el('unifiedViewBar').append(projectBar);
const projectSelect=projectBar.querySelector('#casaProjectSelect');const execEntry=document.createElement('button');execEntry.type='button';execEntry.textContent='Executar';execEntry.id='casaExecEntry';execEntry.onclick=()=>go(route('exec',uiRoom==='all'?'kitchen':uiRoom,obj(viewerContext)?.id||'room'));projectBar.append(execEntry);execEntry.hidden=true;
const moreStyle=document.createElement('style');moreStyle.textContent='body.casa122-viewer #unifiedViewBar{display:flex;flex-direction:column;align-items:stretch;gap:5px;padding:6px 9px}body.casa122-viewer #unifiedViewBar .unifiedSegments{width:100%;max-width:none;flex:none}body.casa122-viewer #unifiedViewBar .unifiedSegments button{min-height:34px;font-weight:650}#casaProjectBar{display:flex;align-items:center;gap:6px;min-width:0}#casaProjectBar label{font-size:11px;font-weight:650;color:var(--app-muted,#657687);margin:0}#casaProjectSelect{flex:1;min-width:0;height:36px;font-size:13px;font-weight:650;border-color:#397dad80;border-radius:8px;color:var(--app-text,#174a9e);background:var(--app-surface,#edf4ff);padding:4px 7px}#casaProjectBar button{min-height:36px;padding:5px 9px;font-size:12px;font-weight:650;border-radius:8px;background:var(--app-raised,#f1f5fa);border:1px solid var(--app-border,#d5e0ee);color:var(--app-text,#263746);white-space:nowrap}#casaProjectBar #casaViewerTools{color:var(--app-accent,#155ac1)}body.casa122-viewer .appHeader .uiRoomField{min-width:90px;max-width:38%;flex:1}body.casa122-viewer .appHeader .appBrand{flex:1;min-width:0}body.casa122-viewer .appHeader{gap:7px;padding:8px 10px}body.casa122-viewer .appHeader .appLogo{height:34px;width:34px;border-radius:9px}body.casa122-viewer .appHeader .appLogo svg{width:21px;height:21px}#casaViewerMenu .casa-tool-fold{margin:0;border-bottom:1px solid var(--app-border,#e0e6eb)}#casaViewerMenu .casa-tool-fold summary{padding:13px 0;cursor:pointer;font-size:14px}#casaViewerMenu .casa-tool-fold button{padding-left:12px;font-size:13px}body.casa122-viewer #appSheet:not([hidden]){max-height:44dvh;overflow:auto}@media(max-height:450px) and (orientation:landscape){body.casa122-viewer #unifiedViewBar{flex-direction:row;align-items:center}body.casa122-viewer #unifiedViewBar .unifiedSegments{width:auto;flex:1;min-width:180px}#casaProjectBar{flex:1}#casaProjectBar button,#casaProjectSelect{min-height:28px;height:28px;font-size:11px}body.casa122-viewer #unifiedViewBar .unifiedSegments button{min-height:28px}}';document.head.append(moreStyle);const declutter=document.createElement('style');declutter.textContent='body.casa122-viewer .casa-update-visible[hidden],#casaExecEntry[hidden]{display:none!important}body.casa122-viewer #casaProjectBar label{display:none}';document.head.append(declutter);
function syncProjectDisplay(){if(!viewer||updatingViewer)return;projectSelect.value=activeProject;const brand=document.querySelector('.appBrand');if(brand){brand.querySelector('h1').textContent=uiRoom==='all'&&typeof casaFloor!=='undefined'?(casaFloor==='both'?'Casa completa · 2 andares':casaFloor==='upper'?'1º andar':'Térreo'):(names[uiRoom]||'Casa completa');brand.querySelector('small').textContent=projectChoices.find(x=>x[0]===activeProject)?.[1]||''}}
function rememberViewer(){if(!viewer||updatingViewer||execState)return;try{lastViewer=currentModelRoute();history.replaceState(null,'',lastViewer)}catch{}}
window.addEventListener('casaFloorChanged',()=>{if(!playerActive){syncProjectDisplay();rememberViewer()}});
function chooseLayer(l){activeProject=projectChoices.some(x=>x[0]===l)?l:'base';setLayers('base');if(l==='allnet'){for(const k of ['electric','water','lighting','dims'])el(k).checked=true;uiRoutes=true}else if(l==='structure'){for(const [k] of layerDefs)el(k).checked=k==='structure'||k==='dims'}else if(layerDefs.some(x=>x[0]===l)){el(l).checked=true;if(['electric','water','lighting'].includes(l))el('dims').checked=true}utilityFocus='all';uiSelected='';refreshUnified(true)}
projectSelect.onchange=async()=>{const l=projectSelect.value;if(l==='custom'){activeProject='custom';setBottom('layers');return}viewerContext='none';updatingViewer=true;try{if(l==='allnet'&&uiView!=='networkPlan')await selectUnifiedView('networkPlan');else if(l!=='allnet'&&uiView==='networkPlan')await selectUnifiedView('2d');chooseLayer(l)}finally{updatingViewer=false;syncProjectDisplay();rememberViewer()}};
// Player is a separate screen with only native walking controls.
el('walkExit').onclick=()=>location.hash.startsWith('#armarios/')?navBack():returnToModel();
el('walkExit').title='Sair do jogador e voltar ao menu';
el('walkExit').setAttribute('aria-label','Voltar ao menu principal');
el('walkPanel').querySelector('strong').textContent='Ajustes do jogador';

for(const id of ['walkHidePad','walkFullQuick']){const b=el(id),original=b.onclick;b.onclick=async()=>{await original?.();closePlayerMenu()}}
for(const b of [...document.querySelectorAll('[data-camera="walk"]'),el('insideWalk')]){b.hidden=true;b.onclick=null;}
const separateStyle=document.createElement('style');
separateStyle.textContent=`
body.casa-player #unifiedViewBar,body.casa-player #appNav,body.casa-player #appSheet,body.casa-player .appHeader{display:none!important}
@media screen{
 body.casa122-viewer{width:var(--casa-screen-width,100%);height:var(--casa-screen-height,100dvh);max-width:100%;min-width:0;box-sizing:border-box;-webkit-text-size-adjust:100%;text-size-adjust:100%}
 body.casa122-viewer #appMain,body.casa122-viewer #appWorkspace,body.casa122-viewer #viewport,body.casa122-viewer #elevationViewport{min-width:0;max-width:100%}
 body.casa122-viewer #viewport.fullFallback,body.casa122-viewer #elevationViewport.elevFull,#casaViewerMenu,#casaExecDialog,#casaPlayerLoading{inset:auto!important;left:var(--casa-screen-left,0px)!important;top:var(--casa-screen-top,0px)!important;width:var(--casa-screen-width,100%)!important;height:var(--casa-screen-height,100dvh)!important;max-width:none!important;max-height:none!important}
 #casaViewerMenu .menuPanel{max-height:85%;min-width:0;overflow-wrap:anywhere}
 body.casa122-viewer .appHeader{min-width:0;max-width:100%;padding-top:max(8px,env(safe-area-inset-top))}
 body.casa122-viewer #unifiedViewBar .unifiedSegments button{white-space:normal;overflow-wrap:anywhere;min-width:0}
 @media(max-width:380px){body.casa122-viewer .appHeader{gap:4px;padding-inline:6px}body.casa122-viewer .appHeader .uiRoomField{min-width:64px}body.casa122-viewer .appHeader .uiRoomField select{width:100%;min-width:0}body.casa122-viewer .appHeader #appVersion{font-size:10px}}
 @media(max-height:450px) and (orientation:landscape){body.casa122-viewer #unifiedViewBar .unifiedSegments{min-width:0}}
}
body:not(.casa-player) #walkOverlay{display:none!important}
body.casa-player #floatingControls,body.casa-player #viewDrawer,body.casa-player .viewtop,body.casa-player #fullUnifiedHost,body.casa-player #elevationViewport{display:none!important}
[data-camera="walk"][hidden],#insideWalk[hidden]{display:none!important}
/* Do not expose the shared renderer while preparing the first-person camera. Opacity preserves its measurable layout. */
body.casa-player-transition #appMain{opacity:0!important;pointer-events:none!important}
#casaPlayerLoading{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:var(--app-bg,#eef1f4);color:var(--app-text,#263746);font:600 15px system-ui;text-align:center;pointer-events:auto}
#casaPlayerLoading[hidden]{display:none!important}
`;document.head.append(separateStyle);
const playerLoading=document.createElement('div');playerLoading.id='casaPlayerLoading';playerLoading.hidden=true;playerLoading.setAttribute('role','status');playerLoading.setAttribute('aria-live','polite');document.body.append(playerLoading);
function beginPlayerTransition(message='Abrindo modo jogador…'){playerLoading.textContent=message;playerLoading.hidden=false;document.body.classList.add('casa-player-transition')}
function finishPlayerTransition(){document.body.classList.remove('casa-player-transition');playerLoading.hidden=true}

const oldPlayerRoom=el('walkViewpoint').onchange;
el('walkViewpoint').onchange=e=>{oldPlayerRoom?.(e);if(playerActive){playerRoom=e.target.value==='island'?'kitchen':e.target.value;rememberViewer()}};
const oldPlayerWork=el('walkWorkToggle').onclick;
el('walkWorkToggle').onclick=async()=>{await oldPlayerWork?.();if(playerActive)rememberViewer()};
projectBar.querySelector('#casaViewerTools').onclick=()=>{toolsMenu.hidden=!toolsMenu.hidden;toolsMenu.querySelector('#casaPeriodTool').textContent='Dia / Noite · '+(casaDayPeriod==='day'?'atual: dia':'atual: noite');};
for(const k of ['unifiedRoom','quickRoom','elevRoom','drawerRoom']){const e=el(k),prior=e.onchange;e.onchange=event=>{if(execState){go(route('exec',event.target.value,'room'));return}viewerContext='none';prior?.(event);syncProjectDisplay();rememberViewer()}}
for(const b of document.querySelectorAll('[data-ui-view]')){const prior=b.onclick;b.onclick=async event=>{if(playerActive)return;await prior?.(event);if(!viewer)return;syncProjectDisplay();rememberViewer()}}
for(const [k] of layerDefs){for(const id of [k,'inside_'+k]){const e=el(id),prior=e.onchange;e.onchange=event=>{prior?.(event);activeProject='custom';syncProjectDisplay()}}}
toolsMenu.addEventListener('click',e=>{if(e.target===toolsMenu){toolsMenu.hidden=true;return}const k=e.target.closest('[data-tool]')?.dataset.tool;if(!k)return;toolsMenu.hidden=true;if(k==='close')return;if(k==='work'){go('#obra');return}if(k==='map'){go(route('casa','map'));return}if(k==='period'){setCasaDayPeriod(casaDayPeriod==='day'?'night':'day');return}if(k==='home'){returnToModel();return}if(k==='points'){go(route('casa','points',uiRoom));return}if(k==='layers'||k==='legend'){setBottom(k);return}if(k==='view-options'){if(uiView==='2d'||uiView==='3d')openViewDrawer(true);else setBottom('layers');return}if(k==='network'){go(route('viewer',uiRoom,'networkPlan','none','allnet'));return}if(k==='light'){el('casaLightQuick').click();return}if(k==='lights'){go(route('settings',k,uiRoom));return}if(k==='png'){if(isUnifiedElevation())el('casaExportElev').click();else if(fullActive())el('casaExportFull').click();else el('casaExport').click();return}if(k==='settings')go('#settings')});
async function showViewer(r,v,id,l){const serial=++generation;const floor=id==='floor-upper'?'upper':v==='3d'&&r==='all'&&(id==='floor-both'||((!id||id==='none')&&(!l||l==='base')))?'both':'lower';if(typeof resetCasaFloor==='function')resetCasaFloor(floor);if(playerActive||!playerLoading.hidden)beginPlayerTransition('Abrindo visualização…');playerActive=false;document.body.classList.remove('casa-player');overlay(false);viewer=true;updatingViewer=true;viewerContext=id||'none';activeProject=projectChoices.some(x=>x[0]===l)?l:'base';if(fullActive())await toggleFullscreen();closeElevFull();if(serial!==generation)return;setBottom('view');if(v==='settings'){updatingViewer=false;go('#settings');return;}const mode=['2d','3d','wall','ceiling','networkPlan'].includes(v)?v:'3d';if(cameraMode==='walk')setCameraMode('orbit');await selectUnifiedView(mode);if(serial!==generation||!viewer)return;selectUnifiedRoom(names[r]?r:'all');setLayers('base');if(l==='allnet'){for(const k of ['electric','lighting','water','dims'])el(k).checked=true;uiRoutes=true;}if(l==='structure'){for(const [key] of layerDefs)el(key).checked=key==='structure'||key==='dims'}else if(l&&l!=='base'&&layerDefs.some(a=>a[0]===l)){el(l).checked=true;if(['electric','water','lighting'].includes(l))el('dims').checked=true}const o=obj(id),point=id?.startsWith('point-')?utilityModel().find(x=>x.id===id.slice(6)):null;if(point){utilityFocus=utilityGroup(point);uiSelected=netKind(point)+':'+utilityNumber(point);if(mode==='wall'){const w=elevWalls().find(w=>w.ids.includes(point.id));if(w)elevWall=w.id}if(mode==='networkPlan')uiRoutes=true}if(o&&o.g&&['electric','water','lighting'].includes(l))utilityFocus=o.g;if(o?.id==='island'&&mode==='wall'){const w=elevWalls().find(x=>x.id.toLowerCase().includes('island'));if(w)elevWall=w.id}refreshUnified(true);if(point&&mode==='2d'){const a=.9;applyViewBox2([point.x-a,point.z-a,a*2,a*2])}if(o?.id==='island'&&mode==='2d'){const a=.48;applyViewBox2([p.IX-p.IW/2-a,p.IY-p.IH/2-a,p.IW+2*a,p.IH+2*a])}if(mode==='3d'){await draw3();if(serial!==generation||!viewer)return;if(!renderer||!camera)throw Error('O visualizador 3D não foi inicializado');requestAnimationFrame(size3)}if(mode==='3d'&&!execState){setCameraMode('orbit');fit3();nav3dDirty=true}const brand=document.querySelector('.appBrand');if(brand){brand.querySelector('h1').textContent=names[r]||'Casa completa';brand.querySelector('small').textContent=point?utilityShort(point):o?o.n:'Visualizador do projeto'}updatingViewer=false;syncProjectDisplay();if(!execState)lastViewer=currentModelRoute();finishPlayerTransition()}
async function showPlayer(room,work,dish=false){
 const serial=++generation;if(typeof resetCasaFloor==='function')resetCasaFloor('both');beginPlayerTransition();playerActive=true;playerRoom=room;viewer=true;updatingViewer=true;viewerContext='none';document.body.classList.add('casa-player');overlay(false);
 if(fullActive())await toggleFullscreen();closeElevFull();if(serial!==generation)return;
 if(cameraMode==='walk')setCameraMode('orbit');
 setBottom('view');await selectUnifiedView('3d');if(serial!==generation)return;
 selectUnifiedRoom('all');setLayers('base');activeProject='base';restoreNavigation();await startWalk();if(serial!==generation||!viewer)return;
 if(cameraMode!=='walk'||!renderer||!camera)throw Error('O jogador não foi inicializado');
 if(room!=='all'&&names[room]){walkSpawn(room);el('walkViewpoint').value=room}else{el('walkViewpoint').value='living'}
 if(typeof dish==='string'){
  picker.value=millChoice;picker.hidden=false;const [x,z,X,Y,Z]=millViews[dish][1];
  camera.position.set(x,walkEye,z);controls.target.set(X,Y,Z);camera.lookAt(controls.target);
  walkMessage('Toque nas portas e gavetas para abrir');
 }else if(dish){
  sinkLayers.dishwasher=true;applySinkVisibility();
  camera.position.set(p.T/2+1.97,walkEye,2.95);
  controls.target.set(p.T/2+LL.back+LL.depth,.49,2.88);
  camera.lookAt(controls.target);const info=document.createElement('div');info.id='llMeasure';
  info.style.cssText='position:absolute;z-index:800;top:calc(62px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:94%;text-align:center;font:13px/1.45 system-ui;color:white;background:#142331eb;border-radius:14px;box-shadow:0 4px 12px #0002;padding:8px 13px';
  info.innerHTML='<strong>Electrolux LL14X · 14 serviços</strong><br>59,8 × 84,5 × 61 cm (L × A × P)<br><small style="color:#fff;opacity:1;font-size:12px"></small><br><button type="button" style="border:0;border-radius:8px;padding:7px 12px;background:#fff;color:#17293c;margin:5px 3px 0;font-weight:bold">Abrir porta</button><button type="button" style="border:0;border-radius:8px;padding:7px;background:#334a60;color:white">Recolher medidas</button>';
  const [door,fold]=info.querySelectorAll('button');
  const sync=()=>{const a=walkActions.find(o=>o.dishDoor);const opened=a?.to>0;const gap=p.IX-p.IW/2-p.T/2-LL.back-LL.open;info.querySelector('small').textContent=opened?'Porta aberta · 121 cm de profundidade'+(LL.z>=p.IY-p.IH/2&&LL.z+LL.width<=p.IY+p.IH/2&&gap>0?' · '+Math.round(100*gap)+' cm até a ilha':''):'Folgas de 2,1 cm por lado e 1,5 cm acima';door.textContent=opened?'Fechar porta':'Abrir porta'};
  door.onclick=()=>{const a=walkActions.find(o=>o.dishDoor);if(a)walkToggleAction(a);sync()};
  fold.onclick=()=>{const small=info.classList.toggle('compactLL');for(const n of info.children)if(n!==fold)n.hidden=small;info.childNodes[2].textContent=small?'':'59,8 × 84,5 × 61 cm (L × A × P)';fold.textContent=small?'Medidas LL14X':'Recolher medidas'};
  for(const ev of ['pointerdown','touchstart','click'])info.addEventListener(ev,e=>e.stopPropagation());
  el('viewport').append(info);info.addEventListener('llchange',sync);sync();
 }
 if(work&&!walkWorkMode)await toggleWalkWork();
 if(serial!==generation)return;
 // Force a real first-person frame at the correct viewport size before revealing it.
 await new Promise(resolve=>requestAnimationFrame(resolve));
 if(serial!==generation||!viewer||!playerActive)return;
 if(cameraMode!=='walk')throw Error('A câmera do jogador não está ativa');
 size3();walkUpdateCeiling();cutWalls();casaUpdateNightBounce();casaLightBudget();renderer.render(scene,camera);nav3dDirty=false;
 updatingViewer=false;lastViewer=currentModelRoute();finishPlayerTransition();
}
function normalizeRoute(a){
 if(['marcenaria','armarios'].includes(a[0]))return route(a[0],Object.hasOwn(millViews,a[1])?a[1]:'sink');
 if(a[0]==='pia')return ['planta','pontos','3d','obra','moveis'].includes(a[1])?'#pia/'+a[1]:'#pia';
 if(a[0]==='lava-loucas')return '#lava-loucas';
 if(a[0]==='lab')return labUnlocked&&a[1]==='touch'?labRoute:mainHouseRoute;
 const validPoint=a[0]==='casa'&&a[2]?.startsWith('point-')&&utilityModel().some(x=>x.id===a[2].slice(6));
 if(a[0]==='player')return route('player',names[a[1]]?a[1]:'all',a[2]==='work'?'work':'normal');
 if(a[0]==='viewer'&&a[2]==='walk')return mainHouseRoute;
 if(a[0]==='viewer')return route('viewer',names[a[1]]?a[1]:'all',['3d','2d','wall','ceiling','networkPlan'].includes(a[2])?a[2]:'3d',a[3]||'none',projectChoices.some(x=>x[0]===a[4])?a[4]:'base');
 if(a[0]==='exec')return route('exec',names[a[1]]?a[1]:'kitchen',a[2]||'room');
 if(a[0]==='obra')return a[1]==='patamar'?'#obra/patamar':'#obra';
 if(a[0]==='settings')return ['update','references','lights','camera'].includes(a[1])?route('settings',a[1],a[2]):'#settings';
 if(a[0]==='casa'&&(['map','points','execute','granitos','eletrica'].includes(a[1])||validPoint))return route(...a);
 if(a[0]==='casa'&&a[1]==='projects')return route('viewer',names[a[2]]?a[2]:'all','2d','none','base');
 if(a[0]==='casa'&&names[a[1]])return route('viewer',a[1],'3d','none','base');
 return mainHouseRoute;
}
function viewerError(e){
 console.error(e);updatingViewer=false;viewer=false;playerActive=false;document.body.classList.remove('casa-player');if(cameraMode==='walk')setCameraMode('orbit');if(fullActive())toggleFullscreen().catch(console.error);overlay(true);finishPlayerTransition();
 top.innerHTML='<div class="grow"><div class="title">Minha Casa</div><div class="sub">'+esc(documentVersion())+'</div></div>';
 wrap.innerHTML='<h1>Não foi possível abrir a vista</h1><p>O projeto foi preservado. Tente abrir outra vista.</p><div class="actions">'+btn('Planta 2D',route('viewer','all','2d','none','base'))+btn('3D externo',route('viewer','all','3d','none','base'))+btn('Ajustes','#settings')+'</div>';
}
async function renderRoute(){
 if(location.hash!==labRoute&&(labActive||labUnlocked))labExit();
 rememberFolds();toolsMenu.hidden=true;
 const target=normalizeRoute(parse());if(location.hash!==target)history.replaceState(null,'',target);const a=parse();
 picker.hidden=true;document.getElementById('llMeasure')?.remove();
 if(!['marcenaria','armarios'].includes(a[0])&&millChoice){millChoice=0;setMillColors(0)}
 if(a[0]==='exec'){startExecution(a[1],a[2]).catch(e=>{stopExecution();viewerError(e)});return}
 if(execState)stopExecution();
 if(a[0]==='pia'&&['obra','moveis','3d'].includes(a[1])){showPlayer('kitchen',a[1]==='obra').catch(viewerError);return}
 if(a[0]==='lava-loucas'){showPlayer('kitchen',false,true).catch(viewerError);return}
 if(a[0]==='player'){showPlayer(a[1],a[2]==='work').catch(viewerError);return}
 const serial=++generation;
 if(playerActive||!playerLoading.hidden)beginPlayerTransition('Voltando ao menu…');
 if(viewer&&!updatingViewer)lastViewer=currentModelRoute();
 // Native full screen is exited before showing any auxiliary screen.
 if(fullActive())try{await toggleFullscreen()}catch(e){console.error(e)}
 if(serial!==generation)return;
 closeElevFull();if(cameraMode==='walk')setCameraMode('orbit');if(typeof resetCasaFloor==='function')resetCasaFloor();playerActive=false;document.body.classList.remove('casa-player');overlay(true);updatingViewer=false;
 const tab=a[0];last=target;current={tab,r:a[1],id:a[2]};host.toggleAttribute('home',target===mainHouseRoute);syncHomeViewport();requestAnimationFrame(syncHomeViewport);
 top.innerHTML='<button type="button" class="navback" data-go="nav-back" aria-label="Voltar" title="Voltar">←</button><div class="grow"><div class="title">'+({obra:'Obra',settings:'Ajustes',casa:'Minha Casa'}[tab]||'Minha Casa')+'</div><div class="sub">'+esc(documentVersion())+'</div></div><button type="button" class="navclose" data-go="return-model" aria-label="Voltar à casa" title="Voltar à casa">×</button>';
 const point=a[2]?.startsWith('point-')?utilityModel().find(x=>x.id===a[2].slice(6)):null;
 const html=tab==='pia'?piaPage(a[1]):tab==='marcenaria'?millPage(a[1]):tab==='casa'?(!a[1]?homeMenu():a[1]==='execute'?executionHome():a[1]==='map'?mapPage():a[1]==='granitos'?granitePage():a[1]==='eletrica'?electricalPage():a[1]==='iluminacao'?electricalPage(true):point?pointPage(point,netRoom(point)):allPoints(a[2]||'all')):tab==='obra'?(a[1]==='patamar'?plinthPage():work()):settings(a[1],a[2]);
 if(target===mainHouseRoute)top.innerHTML='<div class="grow"><div class="title">Minha Casa</div><div class="sub">'+esc(documentVersion())+'</div></div><button class="update-top" data-go="open-update" aria-label="Atualizar aplicativo">'+rotateIcon+'Atualizar</button><button type="button" class="iconbtn share-top" data-go="share-app" aria-label="Compartilhar link do aplicativo" title="Compartilhar link">'+ico('share')+'</button><button class="iconbtn" data-go="#settings" aria-label="Configurações" title="Configurações">'+ico('settings')+'</button>';wrap.innerHTML=html+(storageError?'<p class="warn">'+esc(storageError)+'</p>':'');nav.innerHTML='';nav.hidden=true;content.scrollTop=0;finishPlayerTransition();
 if(tab==='settings'&&a[1]==='update'&&autoCheckUpdate){autoCheckUpdate=false;runUpdate()}
}
function copy(t){if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(t);const a=document.createElement('textarea');a.value=t;sh.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok?Promise.resolve():Promise.reject(Error('copy'))}
function notify(t){let n=sh.querySelector('#toast');if(n)n.remove();n=document.createElement('div');n.id='toast';n.setAttribute('role','status');n.style.cssText='position:absolute;bottom:76px;left:12px;right:12px;max-width:520px;margin:auto;padding:12px;border-radius:12px;background:var(--ink);color:var(--bg);text-align:center';n.textContent=t;sh.append(n);setTimeout(()=>n.remove(),2200)}
async function shareCasaApp(){
 const url='https://sbarboza0811.github.io/minha-casa/';
 if(typeof navigator.share==='function'){
  try{await navigator.share({title:'Minha Casa',url});return}catch(e){if(e?.name==='AbortError')return}
 }
 try{await copy(url);notify('Link copiado!');return}catch(e){window.prompt('Copie o link do aplicativo:',url)}
}
function action(a){if(a==='open-lab-touch'){labUnlocked=true;go(labRoute);return}if(a==='copy-granites'){copy(graniteText()).then(()=>notify('Medidas copiadas!')).catch(()=>window.prompt('Copie as medidas:',graniteText()));return}if(a==='share-granites'){shareGranites();return}if(a==='share-app'){shareCasaApp();return}if(a==='nav-back'){navBack();return}if(a==='return-model'){returnToModel();return}if(a.startsWith('#')){go(a);return}if(a==='reset-light'){el('casaLightSliders').querySelector('button')?.click();renderRoute();return}if(a==='open-update'){autoCheckUpdate=true;go('#settings/update');return}if(a==='check-update'){runUpdate();return}if(a==='apply-update'){el('applyCasaUpdate').click();return}if(a==='install-app'){el('installCasa').click();notify(el('installHelp').textContent||'Use o menu do navegador para instalar, se disponível.');return}if(a==='theme'){applyAppTheme(document.documentElement.dataset.theme!=='dark');host.toggleAttribute('dark',document.documentElement.dataset.theme==='dark');return}}
sh.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();action(b.dataset.go)}});sh.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-go]')){e.preventDefault();action(e.target.dataset.go)}});
sh.addEventListener('input',e=>{const t=e.target;if(t.dataset.proxy&&t.type==='range'){const original=el(t.dataset.proxy);original.value=t.value;original.dispatchEvent(new Event('input',{bubbles:true}));const value=sh.querySelector('#value-'+t.dataset.proxy);if(value)value.textContent=t.value+(t.dataset.proxy.startsWith('casaDimmer_')?'%':'×');return}if(t.id==='point-search'){const r=current.id||'all',q=norm(t.value);sh.querySelector('#point-list').innerHTML=pointRows(utilityModel().filter(x=>(r==='all'||netRoom(x)===r)&&norm([x.id,x.name,utilityGroup(x),pointNames[x.layer]].join(' ')).includes(q)));}});
sh.addEventListener('change',e=>{const t=e.target;if(t.id==='obraFridgeModel'){setFridgeModel(t.value);sh.getElementById('obraFridgeInfo').textContent=fridgeInfo();return}if(t.dataset.look){lookDirection[t.dataset.look]=t.checked;save('minhaCasa.lookDirection',lookDirection);return}if(t.dataset.proxy){const original=el(t.dataset.proxy);original.value=t.value;original.dispatchEvent(new Event('change',{bubbles:true}));return}});

/* Execution workspace: uses the original 3D renderer and original utility coordinates. */
let execState=null,execSeq=0,execPointsDone=load('minhaCasa.execution.points'),execPointVisibility=load('minhaCasa.execution.hidden'),execSelected='',execDialog=false;
const execTypes=[['structure','Alvenaria e estrutura'],['finishes','Acabamentos e revestimentos'],['furn','Móveis e equipamentos'],['upper','Armários superiores'],['electric','Elétrica'],['water','Água e esgoto'],['lighting','Iluminação'],['dims','Medidas'],['floor','Paginação'],['gas','Gás / exaustão'],['openings','Portas e gavetas'],['circulation','Circulação'],['appliances','Eletroportáteis']];
const execRoom=r=>names[r]&&r!=='all'?r:'kitchen';
function executionHome(){return crumb('Casa','#casa')+'<h1>Executar projeto</h1><p>Escolha onde vai trabalhar.</p><div class="list">'+rooms.map(([r,n])=>link(n,'Abrir por dentro em 3D',route('exec',r,'room'),'cube')).join('')+'</div><h2>Elemento em destaque</h2><div class="list">'+link('Península da cozinha','Alvenaria, pedra e instalações',route('exec','kitchen','island'),'work')+'</div>'}
const exBar=document.createElement('div');exBar.id='casaExecBar';exBar.hidden=true;el('unifiedViewBar').append(exBar);
const exDialog=document.createElement('div');exDialog.id='casaExecDialog';exDialog.hidden=true;document.body.append(exDialog);
const exStyle=document.createElement('style');exStyle.textContent=
'body.casa-execution #casaProjectBar,body.casa-execution #unifiedViewBar .unifiedSegments{display:none!important}body.casa-execution #unifiedViewBar{padding:7px 9px;display:block}#casaExecBar[hidden],#casaExecDialog[hidden]{display:none!important}#casaExecBar{display:flex;flex-direction:column;gap:6px;width:100%;font:13px system-ui}#casaExecBar .exrow{display:flex;align-items:center;gap:6px;min-width:0}#casaExecBar select{flex:1;min-width:0;font-size:13px;font-weight:650;height:38px;border-radius:9px;background:var(--app-surface,#fff);color:var(--app-text,#20354e);border:1px solid var(--app-border,#dce3e9)}#casaExecBar button{min-height:36px;border-radius:8px;font-size:12px;font-weight:700;padding:6px 9px;background:var(--app-surface,#fff);border:1px solid var(--app-border,#dce3e9);color:var(--app-text,#263746);white-space:nowrap}#casaExecBar .exprimary{background:#155ac1;color:white;border-color:#155ac1}#casaExecBar .exchips{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;padding:1px 0}#casaExecBar .exchips button{flex:none;font-size:12px;min-height:31px;padding:5px 9px;border-radius:18px}#casaExecBar .exchips button[aria-pressed=true]{background:#e7efff;color:#155ac1;border-color:#85adf2}html[data-theme=dark] #casaExecBar .exchips button[aria-pressed=true]{background:#294569;color:#c4dbff;border-color:#648dc2}#casaExecBar .exstatus{font-size:11px;color:var(--app-muted,#657687);line-height:1.3}#casaExecDialog{position:fixed;inset:0;background:#0006;z-index:2147482200;display:flex;align-items:flex-end;justify-content:center}#casaExecDialog .expanel{width:min(100%,560px);max-height:76dvh;overflow:auto;background:var(--app-surface,#fff);color:var(--app-text,#263746);padding:14px 16px calc(16px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;box-shadow:0 -4px 24px #0003;font:14px/1.35 system-ui}#casaExecDialog .exhead{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:17px;font-weight:750;position:sticky;top:0;background:var(--app-surface,#fff);padding:4px 0;z-index:1}#casaExecDialog button{min-height:38px;font-size:13px;border-radius:8px;background:var(--app-surface,#fff);color:inherit;border:1px solid var(--app-border,#dce3e9)}#casaExecDialog .expoint{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;border-bottom:1px solid var(--app-border,#dce3e9);padding:10px 0}#casaExecDialog .expoint button:first-child{text-align:left;border:0;padding:4px 0;min-width:0}#casaExecDialog .expoint b{display:block;font-size:13px}#casaExecDialog .expoint small{font-size:11px;color:var(--app-muted,#657687)}#casaExecDialog label{font-size:12px;display:flex;align-items:center;gap:5px;margin:0}#casaExecDialog input[type=checkbox]{width:20px;height:20px;accent-color:#155ac1}#casaExecDialog .exfilters{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}#casaExecDialog .exfilters button[aria-pressed=true]{background:#155ac1;color:white}#casaExecDialog .exnote{font-size:12px;color:var(--app-muted,#657687);margin:8px 0}#casaExecDialog .exselect{border:1px solid #5e92e5;border-radius:11px;padding:10px;margin:8px 0}#casaExecDialog .exselect b{display:block}#casaExecDialog .exselect p{margin:4px 0}#casaExecDialog .exlayers{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 0}#casaExecDialog .exlayers label{min-height:40px}body.casa-execution #appSheet{display:none!important}body.casa-execution #viewOptions{display:none!important}@media(max-height:450px) and (orientation:landscape){#casaExecBar{flex-direction:row;align-items:center}#casaExecBar .exrow{flex:1}#casaExecBar .exchips{max-width:48%}#casaExecBar .exstatus{display:none}#casaExecDialog .expanel{max-height:90dvh}}';
document.head.append(exStyle);
function getWalls(r){const old=elevRoom;try{elevRoom=r;return elevWalls()}finally{elevRoom=old}}
function wallFor(r,id){return getWalls(r).find(w=>w.id===id)}
function scopeBounds(r,id){
 const b=roomBoundsFor(r),left=p.IX-p.IW/2,top=p.IY-p.IH/2,q=lavaboSpec(),a=rearSpec(),x=exteriorSpec(),l=livingLayout();
 const box=(x,z,w,d)=>({x,z,w,d});
 if(id.startsWith('wall-')){const w=wallFor(r,id.slice(5)),s=w&&wallNetworkStrip(w);if(s)return box(s[0],s[2],s[1]-s[0],s[3]-s[2]);const f={rearGate:box(a.x,a.z,a.w,.35),rearWest:box(a.x,a.z,.35,a.d),rearEast:box(a.x+a.w-.35,a.z,.35,a.d),rearAccess:box(a.x,a.z+a.d-.35,a.w,.35),extStair:box(x.inner,x.z,x.stepW+.2,x.end-x.z),extLiving:box(x.right-.35,x.z,.35,x.end-x.z),extBath:box(x.inner,x.z,x.right-x.inner,.35),extLaundry:box(x.inner,x.end-.35,x.right-x.inner,.35)};return f[id.slice(5)]||null}
 if(id==='island'||id==='seats'||id==='cooktop'||id==='hood')return box(left-.05,top-.05,p.IW+.52,p.IH+.1);
 if(r==='kitchen'){const k={sink:box(0,0,.78,p.K),coffee:box(0,0,FRIDGE_NICHE_END,.78),fridge:box(FRIDGE_NICHE_X-.02,0,1.14,FRIDGE.back+FRIDGE.d+.10),dishwasher:box(0,2.55,.75,.68),tower:box(.83,p.K-.86,.82,.86),filter:box(0,1.12,.65,.55),cabinet:box(0,0,.8,p.K),innerstairs:box(p.W-2.8,0,2.8,p.K),clock:box(p.IX-.45,0,.9,.22)};return k[id]||null}
 if(r==='living'){const k={dining:box(l.table.x-.7,l.table.z-.7,l.table.w+1.4,l.table.d+1.4),sofa:box(l.sofa.x-.2,l.sofa.z-.2,l.sofa.w+1.3,l.sofa.d+.4),tv:box(l.tv.x-.1,l.tv.z-.1,l.tv.w+.2,l.tv.d+.2),openings:box(l.R-.25,p.K,.55,p.L)};return k[id]||null}
 if(r==='lavabo'){const k={wc:box(q.wc.x-.37,q.wc.z-.4,.74,.84),basin:box(q.sink.x-.45,q.sink.z-.25,.9,.65),bathwindow:box(q.bx,q.z+p.BH-.3,p.BW,.45)};return k[id]||null}
 if(r==='laundry'){const ls=laundrySpec(),o=ls.find(o=>o.kind===(id==='laundrysink'?'sink':id==='washer'?'washer':id==='storage'?'storage':''));if(o)return box(o.x-.04,o.z-.04,id==='storage'?ls.filter(t=>['storage','pantry'].includes(t.kind)).reduce((n,t)=>n+t.w,0)+.08:o.w+.08,o.d+.08);if(id==='laundrydrain'){const d=laundryDrain();return box(d.x-.25,d.z-.25,.5,.5)}}
 if(r==='rearSide'&&id==='gate')return box(a.x,a.z,a.w,.4);
 if(r==='exterior'){const k={outerstairs:box(x.inner,x.z,x.stepW+.2,x.run),outersink:box(x.inner,x.z,x.sinkW+.12,x.sinkD+.12),drain:box(x.drainX-.15,x.drainZ-.15,x.drainW+.30,x.drainD+.30),outercover:box(x.inner,x.z,x.right-x.inner,x.cover)};return k[id]||null}
 return null
}
function execScopePoints(){if(!execState)return [];const {r,id,bounds}=execState;let a=utilityModel().filter(x=>netRoom(x)===r);if(id==='room')return a;if(id.startsWith('wall-')){const w=wallFor(r,id.slice(5));return a.filter(x=>w?.ids.includes(x.id))}if(id==='island')return a.filter(x=>['E6','E10','E16','E21','E22','P1','P2','E7'].includes(x.id));const o=obj(id),linked=o?points(o):[];if(linked.length)return linked;if(bounds)return a.filter(x=>x.x>=bounds.x-.08&&x.x<=bounds.x+bounds.w+.08&&x.z>=bounds.z-.08&&x.z<=bounds.z+bounds.d+.08);return a}
function exVisible(x){return !!execState?.layers[x.layer]&&!(x.layer==='water'&&((x.network==='AF'&&!execState.layers.AF)||(x.network==='ES'&&!execState.layers.ES)))&&!execPointVisibility[x.id]&&(!execState.pendingOnly||!execPointsDone[x.id])}
function exScopeName(){if(!execState)return '';return execState.id==='room'?names[execState.r]:execState.id.startsWith('wall-')?(wallFor(execState.r,execState.id.slice(5))?.name||'Parede'):obj(execState.id)?.n||names[execState.r]}
function execOptionMarkup(){const r=execState.r;return '<option value="room">Ambiente completo</option><optgroup label="Elementos">'+defs.filter(o=>o.r===r).map(o=>'<option value="'+esc(o.id)+'">'+esc(o.n)+'</option>').join('')+'</optgroup><optgroup label="Paredes e vistas">'+getWalls(r).map(w=>'<option value="wall-'+esc(w.id)+'">'+esc(w.name)+'</option>').join('')+'</optgroup>'}
function execBarRender(){if(!execState)return;const all=execScopePoints(),done=all.filter(x=>execPointsDone[x.id]).length,selected=all.find(x=>x.id===execSelected);exBar.innerHTML='<div class="exrow"><select id="exec-scope" aria-label="Elemento ou parede">'+execOptionMarkup()+'</select><button class="exprimary" data-ex="points">Pontos '+done+'/'+all.length+'</button><button data-ex="layers">Camadas</button><button data-ex="exit">Voltar</button></div><div class="exchips">'+[['structure','Alvenaria'],['finishes','Acabamentos'],['furn','Móveis'],['electric','Elétrica'],['AF','Água'],['ES','Esgoto'],['lighting','Luz'],['dims','Medidas'],['routes','Trajetos']].map(([k,n])=>'<button data-layer="'+k+'" aria-pressed="'+!!execState.layers[k]+'">'+n+'</button>').join('')+'<button data-ex="camera">'+(execState.inside?'Vista externa':'Por dentro')+'</button></div><div class="exstatus">'+esc(execState.id==='island'?'Península · cotas conforme camada visível · confirmar apoios e trajetos em obra':execState.id!=='room'?(execState.bounds?'Recorte espacial do modelo':'Camada do ambiente · sem geometria isolada'):'Gire com o dedo • toque num ponto • marque como executado')+'</div>'+(selected?'<div class="exrow ex-current"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b>'+esc(selected.id)+'</b> · '+esc(utilityShort(selected))+' · '+esc(utilityHeight(selected))+'</span><button data-ex="mark-current" aria-pressed="'+!!execPointsDone[selected.id]+'">'+(execPointsDone[selected.id]?'✓ Feito':'Marcar feito')+'</button><button data-ex="next">Próximo ›</button><button data-ex="clear-current" aria-label="Limpar seleção">×</button></div>':'');exBar.querySelector('#exec-scope').value=execState.id}
function exColor(o){return o.layer==='electric'?'#d97706':o.layer==='lighting'?'#8055d2':o.network==='AF'?'#147cb4':'#8a5941'}
function exPointTag(o){
 const selected=o.id===execSelected,done=!!execPointsDone[o.id],color=done?'#18844b':exColor(o);
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(4,12,248,104);g.strokeStyle='#fff';g.lineWidth=selected?12:5;g.strokeRect(5,13,246,102);g.font='bold 49px system-ui';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText((done?'✓ ':'')+o.id,128,64,230);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:!selected,depthWrite:false}));const b=roomBoundsFor(execState.r),cx=b.x+b.w/2,cz=b.z+b.d/2,dx=cx-o.x,dz=cz-o.z,d=Math.hypot(dx,dz)||1;sp.position.set(o.x+dx/d*.10,o.h+.105,o.z+dz/d*.10);sp.scale.set(selected?.40:.29,selected?.20:.145,1);sp.renderOrder=45;sp.userData.execPoint=o.id;world.add(sp);
 const dot=new THREE.Mesh(new THREE.SphereGeometry(selected?.055:.035,12,8),new THREE.MeshBasicMaterial({color,depthTest:!selected,depthWrite:false}));dot.position.set(o.x,o.h,o.z);dot.userData.execPoint=o.id;dot.renderOrder=44;world.add(dot);
}
const nativeBuild=build3,nativeUtilities=utilities3,nativeClip=applyRoomClipping3,nativeRoutes=activeRouteGroups,nativeCut=cutWalls;
cutWalls=function(){if(execState?.id==='island')return;return nativeCut()};
utilities3=function(...a){if(!execState)return nativeUtilities(...a)};
activeRouteGroups=function(){const a=nativeRoutes();if(!execState)return a;const ids=new Set(execScopePoints().map(x=>x.id));return a.filter(g=>g.ids.some(id=>ids.has(id)))};
function islandExecution(){
 // An independent, schematic construction study, not a structural design.
 for(const o of world.children)o.visible=false;wallObjects=[];wallMeshes=[];casaClockMesh=null;
 const l=p.IX-p.IW/2,t=p.IY-p.IH/2,L=p.IH,W=p.IW,st=execState.layers;
 function bx(x,z,w,d,y,h,c){if(w<=0||d<=0||h<=0)return;const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.85}));o.position.set(x+w/2,y+h/2,z+d/2);world.add(o);return o}
 if(st.structure){bx(l-.15,t-p.T,W+.30,p.T,0,2.7,'#e7e3dc');islandMasonry3(bx,l,t,L);}
 if(st.finishes){islandCuiaba(bx,l,t,L);bx(cookX()-.26,p.IY-.375,.52,.75,PEN_LOW,.025,'#171c24')}
 if(st.furn){islandCabinets3(bx,l,t,L);for(let i=0;i<SEAT_COUNT;i++){const x=p.IX+W/2-.18,z=seatZ(i);const o=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.06,24),new THREE.MeshStandardMaterial({color:'#292c30'}));o.position.set(x,PEN_SEAT-.03,z);world.add(o);for(const dx of [-.14,.14])for(const dz of [-.14,.14])bx(x+dx-.018,z+dz-.018,.036,.036,0,PEN_SEAT-.06,'#5d6469')}}
 if(st.dims){const tag=(x,y,z,text,color)=>{const c=document.createElement('canvas');c.width=384;c.height=100;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,384,100);g.fillStyle=color;g.font='bold 38px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,192,50,370);const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));m.position.set(x,y,z);m.scale.set(.64,.17,1);world.add(m)};const line=(pts,color)=>{const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(a=>new THREE.Vector3(...a))),new THREE.LineBasicMaterial({color,depthTest:false}));world.add(o)};islandDimensions3(line,tag,l,t,L,W,st.structure,st.finishes);}
 if(st.routes&&st.electric){
 // Only a conceptual path from the side wall; no conduit diameter/circuit or drilling recommendation.
 const ids=['E6','E10','E16','E21','E22'],pts=utilityModel().filter(x=>ids.includes(x.id));const line=arr=>{const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(arr.map(a=>new THREE.Vector3(...a))),new THREE.LineDashedMaterial({color:'#e2a023',dashSize:.09,gapSize:.035,depthTest:false}));o.computeLineDistances();world.add(o)};
 const x=l+W-.40-.07,z=t;line([[x,.06,z],[x,.06,Math.max(...pts.map(o=>o.z))]]);for(const o of pts){line([[x,.06,o.z],[o.x,.06,o.z],[o.x,o.h,o.z]])}
 }
}
build3=function(){nativeBuild();if(!execState)return;if(execState.id==='island')islandExecution();for(const o of execScopePoints().filter(exVisible))exPointTag(o)};
applyRoomClipping3=function(){nativeClip();if(!execState||!renderer||!THREE)return;if(execState.id==='island'){renderer.clippingPlanes=[];return}const b=execState.bounds;if(b){const pad=.10;renderer.clippingPlanes=[new THREE.Plane(new THREE.Vector3(1,0,0),-(b.x-pad)),new THREE.Plane(new THREE.Vector3(-1,0,0),b.x+b.w+pad),new THREE.Plane(new THREE.Vector3(0,0,1),-(b.z-pad)),new THREE.Plane(new THREE.Vector3(0,0,-1),b.z+b.d+pad)]}};
function exApplyLayers(){if(!execState)return;const st=execState.layers;for(const [k] of layerDefs)el(k).checked=!!st[k];el('water').checked=!!st.water&&(!!st.AF||!!st.ES);uiAF=!!st.AF;uiES=!!st.ES;uiRoutes=!!st.routes;utilityFocus='all';uiSelected='';utilityNames=true;sceneKey=uiRoom+'|execution-invalid';refreshUnified(false)}
function exCamera(){if(!execState||!camera||!controls)return;const b=execState.bounds||roomBoundsFor(execState.r);if(execState.inside){const x=execState.r==='kitchen'?Math.max(.95,(p.IX-p.IW/2+.66)/2):b.x+b.w/2,z=execState.r==='kitchen'?p.K*.48:b.z+b.d/2;wallDisplay='full';camera.fov=65;camera.updateProjectionMatrix();setCameraMode('look');camera.position.set(x,1.60,z);controls.target.set(x-1,1.60,z);camera.lookAt(controls.target)}else{wallDisplay=execState.id==='island'?'hidden':'full';camera.fov=43;camera.updateProjectionMatrix();setCameraMode('orbit');const c=new THREE.Vector3(b.x+b.w/2,.85,b.z+b.d/2),d=Math.max(b.w,b.d,1.5)/(2*Math.tan(camera.fov*Math.PI/360))*Math.max(1,1/camera.aspect)*1.35;controls.target.copy(c);camera.position.copy(c).add(new THREE.Vector3(.65,.75,1).normalize().multiplyScalar(d));controls.update()}cutWalls();nav3dDirty=true}
function bindExecutionPick(){const dom=renderer?.domElement;if(!dom||dom.dataset.execBound)return;dom.dataset.execBound='1';let start=null;dom.addEventListener('pointerdown',e=>{if(execState)start={x:e.clientX,y:e.clientY,id:e.pointerId}});dom.addEventListener('pointerup',e=>{if(!execState||!start||start.id!==e.pointerId)return;const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y);start=null;if(moved>9)return;const rect=dom.getBoundingClientRect();const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects(world.children.filter(x=>x.visible&&x.userData.execPoint),false)[0];if(hit)selectExecPoint(hit.object.userData.execPoint,false)});}
function stopExecution(){execSeq++;execState=null;execSelected='';exBar.hidden=true;exDialog.hidden=true;document.body.classList.remove('casa-execution');sceneKey='';wallDisplay='back';if(camera){camera.fov=40;camera.updateProjectionMatrix();setCameraMode('orbit')}}
async function startExecution(r,id){
 const token=++execSeq;r=execRoom(r);if(id!=='room'&&!obj(id)&&!(id.startsWith('wall-')&&wallFor(r,id.slice(5))))id='room';
 const old=execState,keep=old&&old.r===r;const bounds=id==='room'?null:scopeBounds(r,id);
 const layers=keep?{...old.layers}:{structure:true,finishes:true,furn:true,upper:true,electric:true,water:true,AF:true,ES:true,lighting:false,dims:false,routes:false,floor:false,gas:false,openings:false,circulation:false,appliances:false};
 if(id==='island'&&old?.id!=='island'){layers.structure=true;layers.finishes=true;layers.furn=true;layers.electric=true;layers.lighting=false;layers.water=false;layers.AF=false;layers.ES=false}
 if(id==='room'&&old?.id==='island'){layers.water=true;layers.AF=true;layers.ES=true;layers.furn=true;layers.upper=true;layers.finishes=true}
 execState={r,id,bounds,layers,inside:id==='room',pendingOnly:false,filter:'all'};execSelected='';exDialog.hidden=true;
 document.body.classList.add('casa-execution');exBar.hidden=false;execBarRender();
 await showViewer(r,'3d','none','base');if(!execState||token!==execSeq)return;exApplyLayers();await draw3();if(!execState||token!==execSeq)return;
 if(!camera||!renderer){exBar.querySelector('.exstatus').textContent='3D indisponível neste navegador.';return}
 exCamera();bindExecutionPick();execBarRender()
}
function execLayer(k,value){if(!execState)return;execState.layers[k]=value;if(k==='AF'||k==='ES')execState.layers.water=!!execState.layers.AF||!!execState.layers.ES;if(k==='water'){execState.layers.AF=value;execState.layers.ES=value}exApplyLayers();execBarRender()}
function selectExecPoint(id,aim=true){const o=execScopePoints().find(x=>x.id===id);if(!o)return;execSelected=id;execPointVisibility[id]=false;save('minhaCasa.execution.hidden',execPointVisibility);execState.layers[o.layer]=true;if(o.layer==='water')execState.layers[o.network==='AF'?'AF':'ES']=true;execState.pendingOnly=false;exApplyLayers();if(aim&&camera&&controls){if(execState.inside){setCameraMode('look');controls.target.set(o.x,o.h,o.z);camera.lookAt(controls.target)}else{setCameraMode('orbit');controls.target.set(o.x,o.h,o.z);controls.update()}nav3dDirty=true}execBarRender();if(!aim)openExecDialog('point')}
function markExecPoint(id,v){execPointsDone[id]=v;save('minhaCasa.execution.points',execPointsDone);exApplyLayers();execBarRender()}
function openExecDialog(kind){
 if(!execState)return;execDialog=kind;exDialog.hidden=false;renderExecDialog()
}
function renderExecDialog(){if(!execState||exDialog.hidden)return;const all=execScopePoints(),sel=all.find(x=>x.id===execSelected),kind=execDialog,st=execState;
 const head='<div class="exhead"><span>'+esc(kind==='layers'?'Camadas':kind==='point'?'Ponto de instalação':'Pontos de instalação')+'</span><button data-exdialog="close" aria-label="Fechar">Fechar</button></div>';
 let body='';
 if(kind==='layers'){body='<div class="exlayers">'+[...execTypes,['routes','Trajetos esquemáticos'],['AF','Água fria'],['ES','Esgoto']].map(([k,n])=>'<label><input type="checkbox" data-exlayer="'+k+'" '+(st.layers[k]?'checked':'')+'>'+esc(n)+'</label>').join('')+'</div><p class="exnote">Marque somente as camadas necessárias. Os trajetos e apoios são referências a conferir.</p>'}
 else{const filtered=all.filter(x=>st.filter==='all'||(st.filter==='AF'||st.filter==='ES'?x.layer==='water'&&x.network===st.filter:x.layer===st.filter));if(kind==='point'&&sel){body='<div class="exselect"><b>'+esc(sel.id+' · '+utilityShort(sel))+'</b><p>Altura do piso acabado: '+esc(utilityHeight(sel))+'</p><p>'+esc(utilityType(sel))+(sel.optional?' · opcional':'')+'</p><label><input type="checkbox" data-exdone="'+esc(sel.id)+'" '+(execPointsDone[sel.id]?'checked':'')+'> Executado</label><div class="exfilters"><button data-exaim="'+esc(sel.id)+'">Olhar para o ponto</button><button data-exdialog="points">Todos os pontos</button></div></div>'}
 else{body='<p class="exnote">'+all.filter(x=>execPointsDone[x.id]).length+' de '+all.length+' pontos marcados · '+esc(exScopeName())+'</p><div class="exfilters">'+[['all','Todos'],['electric','Elétrica'],['AF','Água'],['ES','Esgoto'],['lighting','Luz']].map(([k,n])=>'<button data-exfilter="'+k+'" aria-pressed="'+(st.filter===k)+'">'+n+'</button>').join('')+'</div><label><input type="checkbox" data-expending '+(st.pendingOnly?'checked':'')+'> Ocultar executados no 3D</label><div class="exnote">Toque no nome para olhar para o ponto. Mostrar e Executado são independentes.</div>'+filtered.map(x=>'<div class="expoint"><button data-exaim="'+esc(x.id)+'"><b style="color:'+exColor(x)+'">'+esc(x.id)+'</b>'+esc(utilityShort(x))+'<small> · '+esc(utilityHeight(x))+'</small></button><label><input type="checkbox" data-exvisible="'+esc(x.id)+'" '+(!execPointVisibility[x.id]?'checked':'')+'> Ver</label><label><input type="checkbox" data-exdone="'+esc(x.id)+'" '+(execPointsDone[x.id]?'checked':'')+'> Feito</label></div>').join('')+(filtered.length?'':'<p class="exnote">Não há pontos cadastrados neste recorte.</p>')}
 body+='<p class="exnote">Pontos e alturas são de referência; confirmar em obra. Marcações salvas neste aparelho.</p>'}
 exDialog.innerHTML='<div class="expanel" role="dialog" aria-modal="true" aria-label="Execução">'+head+body+'</div>'
}
exBar.addEventListener('click',e=>{if(!execState)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.layer){const k=b.dataset.layer;execLayer(k,!execState.layers[k]);return}const a=b.dataset.ex;if(a==='exit'){navBack();return}if(a==='camera'){execState.inside=!execState.inside;exCamera();execBarRender();return}if(a==='mark-current'){if(execSelected)markExecPoint(execSelected,!execPointsDone[execSelected]);return}if(a==='clear-current'){execSelected='';exApplyLayers();execBarRender();return}if(a==='next'){const pts=execScopePoints().filter(x=>!execPointsDone[x.id]&&exVisible(x)),idx=pts.findIndex(x=>x.id===execSelected),next=pts[(idx+1)%pts.length];if(next)selectExecPoint(next.id,true);return}if(a==='points'||a==='layers')openExecDialog(a)});
exBar.addEventListener('change',e=>{if(e.target.id==='exec-scope'&&execState)go(route('exec',execState.r,e.target.value))});
exDialog.addEventListener('click',e=>{if(e.target===exDialog){exDialog.hidden=true;return}const b=e.target.closest('button');if(!b)return;if(b.dataset.exdialog==='close'){exDialog.hidden=true;return}if(b.dataset.exdialog==='points'){openExecDialog('points');return}if(b.dataset.exfilter){execState.filter=b.dataset.exfilter;renderExecDialog();return}if(b.dataset.exaim){const id=b.dataset.exaim;selectExecPoint(id,true);exDialog.hidden=true}});
exDialog.addEventListener('change',e=>{const t=e.target;if(!execState)return;if(t.dataset.exlayer){execLayer(t.dataset.exlayer,t.checked);renderExecDialog()}else if(t.dataset.exdone){markExecPoint(t.dataset.exdone,t.checked)}else if(t.dataset.exvisible){execPointVisibility[t.dataset.exvisible]=!t.checked;save('minhaCasa.execution.hidden',execPointVisibility);exApplyLayers()}else if(t.hasAttribute('data-expending')){execState.pendingOnly=t.checked;exApplyLayers()}});

/* v270: hidden experimental navigation; no changes to normal player controls. */
let labUnlocked=false,labActive=false,labTarget=null,labFrame=0,labPanel=null,labPress=null,labWorkBusy=false,labOriginalFilters=null;
const labRoute='#lab/touch';
function labStop(){labTarget=null;if(labFrame)cancelAnimationFrame(labFrame);labFrame=0}
function labExit(){labStop();labActive=false;labUnlocked=false;document.body.classList.remove('casa-lab-touch');if(labPanel)labPanel.hidden=true;labPress=null;if(labOriginalFilters){[walkWorkElectric,walkWorkWater,walkWorkSizes,walkWorkDims,walkGraniteMeasures]=labOriginalFilters;labOriginalFilters=null;syncWalkWork()}}
function labSay(s){if(labPanel)labPanel.querySelector('[data-lab-hint]').textContent=s}
function labVisible(o){for(let n=o;n;n=n.parent)if(!n.visible)return false;return true}
function labWalkAt(clientX,clientY){
 if(!labActive||labWorkBusy||!renderer||!world||!camera||cameraMode!=='walk')return;
 const rect=renderer.domElement.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);ray.far=12;
 world.updateMatrixWorld(true);
 if(walkWorkMode){for(const h of ray.intersectObjects(world.children,true)){const o=h.object;if(!o.isMesh||!labVisible(o)||o.userData.workCota||o.userData.ledWash||o.material?.depthTest===false||o.material?.transparent&&o.material.opacity<.2)continue;if(renderer.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<-1e-5))continue;if(o.userData.workPoint){const p=o.userData.workPoint;labSay(workPointName(p).join(' · ')+' · '+workCm(p.h)+' do chão');return}break}}
 if(ray.ray.direction.y>=-.015){labSay('Toque no chão para andar');return}
 const zones=walkFloorZones();let q=null;
 // Skip furniture, doors and other objects when picking a ground target.
 for(const h of ray.intersectObjects(world.children,true)){
  const o=h.object;if(!o.isMesh||!labVisible(o)||o.userData.workCota||o.userData.ledWash||o.material?.depthTest===false||o.material?.transparent&&o.material.opacity<.2)continue;
  if(renderer.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<-1e-5))continue;
  const v=h.point,height=walkSurface(v.x,v.z),normal=h.face?.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(o.matrixWorld));
  if(normal&&normal.y>.7&&Math.abs(v.y-height)<.15&&Math.abs(height-walkFloorY)<2.9&&walkInFloor(v.x,v.z,zones)){q=v;break}
 }
 // An object can hide the floor: project the tap onto the current floor.
 if(!q){const t=Math.min(12,(walkFloorY-ray.ray.origin.y)/ray.ray.direction.y);if(t<=0)return;q=ray.ray.at(t,new THREE.Vector3())}
 if(Math.hypot(q.x-camera.position.x,q.z-camera.position.z)<.08){labSay('Toque mais adiante para andar');return}
  labStop();labTarget={x:q.x,z:q.z};labSay('Caminhando…');let last=0;
  const move=now=>{
   labFrame=0;if(!labActive||location.hash!==labRoute||!labTarget||cameraMode!=='walk'){labStop();return}
   const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
   const dx=labTarget.x-camera.position.x,dz=labTarget.z-camera.position.z,d=Math.hypot(dx,dz);
   if(d<.075){labStop();labSay('Toque no chão · arraste para olhar');return}
   const x=camera.position.x,z=camera.position.z,step=Math.min(d,1.05*dt);walkMove(dx/d*step,dz/d*step);
   if(Math.hypot(camera.position.x-x,camera.position.z-z)<.0005){labStop();labSay('Parede ou limite do piso · toque em outro ponto');return}
   labFrame=requestAnimationFrame(move);
  };labFrame=requestAnimationFrame(move);
}
function labSyncWork(){
 if(!labPanel)return;
 const toggle=labPanel.querySelector('[data-lab-work]');
 toggle.textContent=walkWorkMode?'Móveis':'Obra';toggle.setAttribute('aria-pressed',String(walkWorkMode));toggle.disabled=labWorkBusy;
 labPanel.querySelector('[data-lab-filters]').hidden=!walkWorkMode;
 const values={electric:walkWorkElectric,water:walkWorkWater,sizes:walkWorkSizes,dims:walkWorkDims,granite:walkGraniteMeasures};
 for(const b of labPanel.querySelectorAll('[data-lab-filter]')){b.setAttribute('aria-pressed',String(values[b.dataset.labFilter]));b.disabled=labWorkBusy}
}
async function labChangeWork(kind){
 if(!labActive||labWorkBusy||walkWorkBusy||cameraMode!=='walk')return;
 labStop();labWorkBusy=true;labSyncWork();
 try{
  if(kind==='toggle'){
   const pos=camera.position.clone(),target=controls.target.clone(),floor=walkFloorY,upper=casaUpperSpawn;
   await toggleWalkWork();
   if(labActive&&location.hash===labRoute&&cameraMode==='walk'){
    camera.position.copy(pos);controls.target.copy(target);walkFloorY=floor;casaUpperSpawn=upper;camera.lookAt(controls.target);nav3dDirty=true;
   }
  }else if(walkWorkMode){
   if(kind==='electric'||kind==='water')await changeWorkNetwork(kind);
   else if(kind==='sizes')el('walkWorkSizes').click();
   else if(kind==='dims')el('walkWorkDims').click();
   else if(kind==='granite')toggleWalkGranite();
  }
  if(labActive)labSay(walkWorkMode?'Toque no chão para andar ou em um ponto técnico':'Toque no chão · arraste para olhar');
 }catch(e){console.error(e);if(labActive)labSay('Não foi possível atualizar a obra. Tente novamente.')}
 finally{labWorkBusy=false;labSyncWork()}
}
function labBuild(){
 if(labPanel)return;
 const style=document.createElement('style');style.textContent=`
 body.casa-lab-touch #walkOverlay{display:none!important}
 #casaLabTouch[hidden]{display:none!important}
 body.casa-lab-touch #casaLabTouch{position:absolute;inset:0;z-index:500;pointer-events:none;font:600 14px system-ui;color:#fff}
 #casaLabTouch .labTop{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;gap:12px}
 #casaLabTouch .labTop span,#casaLabTouch .labHint{background:#18232ddd;border-radius:9px;padding:9px 12px}
 #casaLabTouch button,#casaLabTouch select{pointer-events:auto;min-height:48px;border:1px solid #aab6c4;border-radius:10px;background:#fff;color:#172735;font:650 15px system-ui;padding:10px 14px}
 #casaLabTouch .labBottom{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:12px;right:12px;display:flex;flex-direction:column;gap:8px;align-items:center}
 #casaLabTouch .labBottom select{width:min(100%,340px)}
 #casaLabTouch .labHint{font-size:13px;text-align:center;font-weight:500}
 #casaLabTouch .labTop{flex-wrap:wrap;gap:6px}#casaLabTouch .labTop span{font-size:12px;padding:8px}#casaLabTouch .labActions{display:flex;gap:6px;margin-left:auto}#casaLabTouch .labActions button{min-height:42px;padding:8px 12px}
 #casaLabTouch .labFilters{pointer-events:none;position:absolute;top:calc(max(12px,env(safe-area-inset-top)) + 56px);left:12px;right:12px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center}#casaLabTouch .labFilters[hidden]{display:none!important}#casaLabTouch .labFilters button{font-size:13px;min-height:40px;padding:7px 10px}#casaLabTouch button[aria-pressed=true]{background:#163d68;color:white;border-color:#90b6e2}#casaLabTouch button:disabled{opacity:.65}
 `;document.head.append(style);
 labPanel=document.createElement('div');labPanel.id='casaLabTouch';labPanel.hidden=true;
 labPanel.innerHTML='<div class="labTop"><span>Modo simplificado · Beta</span><div class="labActions"><button type="button" data-lab-work aria-pressed="false">Obra</button><button type="button" data-lab-exit>Voltar</button></div></div><div class="labFilters" data-lab-filters hidden role="group" aria-label="Filtros de obra"><button type="button" data-lab-filter="electric">Elétrica</button><button type="button" data-lab-filter="water">Canos</button><button type="button" data-lab-filter="sizes">Tamanhos</button><button type="button" data-lab-filter="dims">Distâncias</button><button type="button" data-lab-filter="granite">Granitos</button></div><div class="labBottom"><span class="labHint" data-lab-hint role="status">Toque no chão · arraste para olhar</span><select aria-label="Ir para ambiente" data-lab-room><option value="">Ir para um cômodo</option><option value="living">Sala</option><option value="kitchen">Cozinha</option><option value="lavabo">Lavabo</option><option value="laundry">Lavanderia</option><option value="rearSide">Área lateral</option><option value="exterior">Área externa</option><option value="upper">1º andar</option></select></div>';
 viewport.append(labPanel);
 labPanel.querySelector('[data-lab-exit]').onclick=()=>{if(!labWorkBusy)go('#settings')};
 labPanel.querySelector('[data-lab-work]').onclick=()=>labChangeWork('toggle');
 for(const b of labPanel.querySelectorAll('[data-lab-filter]'))b.onclick=()=>labChangeWork(b.dataset.labFilter);
 labPanel.querySelector('[data-lab-room]').onchange=e=>{const v=e.target.value;if(!labActive||!v)return;labStop();if(v==='upper')upperSpawn();else walkSpawn(v);e.target.value='';labSay('Toque no chão · arraste para olhar')};
 const onCanvas=e=>e.target===renderer?.domElement;
 cv.addEventListener('pointerdown',e=>{if(!labActive||!onCanvas(e)||!e.isPrimary||e.button!==0)return;labStop();labPress={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}},true);
 cv.addEventListener('pointermove',e=>{if(labPress?.id===e.pointerId&&Math.hypot(e.clientX-labPress.x,e.clientY-labPress.y)>9)labPress.drag=true},true);
 cv.addEventListener('pointerup',e=>{if(!labActive||labPress?.id!==e.pointerId)return;const press=labPress;labPress=null;if(!press.drag&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=9){lookPointer=null;e.stopImmediatePropagation();labWalkAt(e.clientX,e.clientY)}},true);
 cv.addEventListener('pointercancel',()=>{labPress=null},true);
 window.addEventListener('blur',()=>{if(labActive)labStop()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&labActive)labStop()});
}
async function showLabTouch(){
 await showPlayer('all',false);
 if(location.hash!==labRoute||!playerActive||cameraMode!=='walk')return;
 labBuild();labOriginalFilters=[walkWorkElectric,walkWorkWater,walkWorkSizes,walkWorkDims,walkGraniteMeasures];labActive=true;document.body.classList.add('casa-lab-touch');labPanel.hidden=false;labSyncWork();labSay('Toque no chão · arraste para olhar');
}
history.replaceState(null,'',(/^#player\/kitchen\/(normal|work)$/.test(location.hash)||/^#pia(\/|$)/.test(location.hash)||location.hash==='#obra/patamar'||location.hash==='#lava-loucas'||/^#(marcenaria|armarios)(\/|$)/.test(location.hash))?location.hash:mainHouseRoute);window.addEventListener('hashchange',()=>renderRoute().catch(viewerError));window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!viewer&&host.style.display==='block'){e.preventDefault();returnToModel()}});renderRoute().catch(viewerError);
})();