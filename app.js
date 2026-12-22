const KEY='ticsave_demo_v1';
const demoEvents=[
{id:'ev1',name:'Festival Musik Senja',category:'Musik',location:'Lapangan Saburai, Bandar Lampung',date:'2026-12-20',time:'16:00',description:'Nikmati penampilan musisi lokal, suasana senja, dan pengalaman musik bersama teman-teman.',ticketTypes:[{id:'ev1-reg',name:'Reguler',price:75000,quota:200,benefits:'Akses area reguler dan menikmati seluruh penampilan.'},{id:'ev1-vip',name:'VIP',price:150000,quota:50,benefits:'Area VIP dekat panggung, jalur masuk khusus, dan merchandise.'}],image:'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=80',organizer:'Penyelenggara ticsave.id'},
{id:'ev2',name:'Seminar Teknologi Masa Depan',category:'Seminar',location:'Aula Kampus, Bandar Lampung',date:'2026-12-23',time:'09:00',description:'Diskusi seputar perkembangan teknologi, kecerdasan buatan, dan peluang karier digital.',ticketTypes:[{id:'ev2-peserta',name:'Peserta',price:35000,quota:150,benefits:'Akses seminar dan sertifikat digital.'}],image:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',organizer:'Penyelenggara ticsave.id'},
{id:'ev3',name:'Workshop Desain Kreatif',category:'Workshop',location:'Creative Space, Pringsewu',date:'2026-12-27',time:'10:00',description:'Belajar dasar menyusun desain visual yang menarik dan komunikatif bersama praktisi kreatif.',ticketTypes:[{id:'ev3-workshop',name:'Tiket Workshop',price:50000,quota:40,benefits:'Materi workshop, praktik langsung, dan e-sertifikat.'}],image:'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=80',organizer:'Penyelenggara ticsave.id'}
];
function getData(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY));
    if(!saved)return {events:demoEvents,orders:[],user:null,organizers:[],withdrawals:[]};
    saved.events=saved.events||demoEvents;saved.orders=saved.orders||[];saved.organizers=saved.organizers||[];saved.withdrawals=saved.withdrawals||[];
    saved.events.forEach(e=>{
      if(!Array.isArray(e.ticketTypes)){
        e.ticketTypes=[{id:e.id+'-legacy',name:e.ticketName||'Reguler',price:Number(e.price)||0,quota:Number(e.quota)||100,benefits:'Benefit belum diisi pada data acara lama.'}];
      }
    });
    return saved;
  }catch(e){return {events:demoEvents,orders:[],user:null,organizers:[],withdrawals:[]};}
}
function saveData(d){localStorage.setItem(KEY,JSON.stringify(d))}
function money(n){return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0)}
function dateFmt(d){if(!d)return '-';return new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
function go(path){location.href=path}
function totalQuota(e){return (e.ticketTypes||[]).reduce((s,t)=>s+Number(t.quota||0),0)}
function soldForType(orders,eventId,typeId){return orders.filter(o=>o.eventId===eventId&&o.ticketTypeId===typeId&&o.status==='Berhasil').reduce((s,o)=>s+Number(o.qty||0),0)}
function minPrice(e){const p=(e.ticketTypes||[]).map(t=>Number(t.price)||0);return p.length?Math.min(...p):0}
function eventCard(e){const closed=e.status==='closed';return `<article class="event-card"><div class="event-cover" style="${e.image?`background-image:linear-gradient(#17194344,#17194344),url('${e.image}')`:''}">${e.image?'':e.category}</div><div class="event-content"><span class="category">${e.category}</span><h3>${e.name}</h3><div class="event-meta">📅 ${dateFmt(e.date)} · ${e.time}<br>📍 ${e.location}<br>🎟️ ${(e.ticketTypes||[]).length} kategori tiket<br>${closed?'<strong class="event-closed-label">Penjualan ditutup</strong>':'<span class="event-open-label">Penjualan dibuka</span>'}</div><div class="event-foot"><span class="price">Mulai ${money(minPrice(e))}</span><a class="small-btn" href="event-detail.html?id=${e.id}">Lihat Detail</a></div></div></article>`}
function initHome(){
 const d=getData(),grid=document.getElementById('eventGrid');if(!grid)return;
 function render(){const q=(document.getElementById('searchEvent').value||'').toLowerCase(),c=document.getElementById('categoryFilter').value;const list=d.events.filter(e=>(e.name+' '+e.location).toLowerCase().includes(q)&&(!c||e.category===c));grid.innerHTML=list.length?list.map(eventCard).join(''):'<div class="empty-state">Tidak ada acara yang cocok dengan pencarianmu.</div>'}
 render();document.getElementById('searchButton').onclick=render;document.getElementById('categoryFilter').onchange=render;document.getElementById('searchEvent').oninput=render;
}
function initLogin(){
 const f=document.getElementById('loginForm');if(!f)return;
 f.onsubmit=e=>{e.preventDefault();const email=document.getElementById('loginEmail').value.trim().toLowerCase(),pass=document.getElementById('loginPassword').value;
 if(pass.length<4)return alert('Kata sandi minimal 4 karakter.');
 const d=getData(),account=d.organizers.find(a=>a.email===email);
 if(!account)return alert('Akun penyelenggara belum terdaftar. Silakan daftar terlebih dahulu.');
 if(account.password!==pass)return alert('Kata sandi tidak sesuai.');
 // Accounts created in earlier demo versions are treated as already paid for backward compatibility.
 if(account.registrationPaid===undefined)account.registrationPaid=true;
 if(!account.registrationPaid)return alert('Akun belum aktif. Selesaikan pembayaran pendaftaran Rp300.000 terlebih dahulu.');
 d.user={name:account.name,email:account.email,org:account.org,phone:account.phone};saveData(d);go('dashboard.html');};
}
function initRegister(){
 const f=document.getElementById('registerForm');if(!f)return;
 f.onsubmit=e=>{e.preventDefault();const d=getData(),email=document.getElementById('regEmail').value.trim().toLowerCase();
 if(d.organizers.some(a=>a.email===email))return alert('Email sudah terdaftar. Silakan masuk.');
 const account={id:'org'+Date.now(),name:document.getElementById('regName').value.trim(),email,org:document.getElementById('regOrg').value.trim(),phone:document.getElementById('regPhone').value.trim(),password:document.getElementById('regPassword').value,registrationPaid:false,registrationFee:300000,paymentExpiresAt:Date.now()+300000};
 d.pendingOrganizer=account;saveData(d);go('organizer-payment.html');};
}
function initOrganizerPayment(){
 const b=document.getElementById('confirmOrganizerPayment');if(!b)return;
 const d=getData(),account=d.pendingOrganizer;
 if(!account){document.querySelector('.payment-card').innerHTML='<h1>Tidak ada pendaftaran tertunda</h1><a class="btn btn-primary" href="register.html">Kembali ke pendaftaran</a>';return;}
 const timerEl=document.getElementById('organizerCountdown');
 const statusEl=document.getElementById('organizerPaymentStatus');
 const expiry=Number(account.paymentExpiresAt)|| (Date.now()+300000);
 if(!account.paymentExpiresAt){account.paymentExpiresAt=expiry;saveData(d);}
 function updateTimer(){
  const remaining=Math.max(0,expiry-Date.now()),seconds=Math.ceil(remaining/1000);
  if(timerEl)timerEl.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  if(seconds<=0){
   if(timer)clearInterval(timer);
   b.disabled=true;b.textContent='Waktu pembayaran habis';
   if(statusEl)statusEl.textContent='Batas waktu 5 menit telah berakhir. Pendaftaran belum aktif. Silakan ulangi proses pendaftaran.';
  }
 }
 let timer=null;updateTimer();
 timer=setInterval(updateTimer,250);
 b.onclick=()=>{
  if(Date.now()>expiry){updateTimer();return alert('Waktu pembayaran sudah habis. Akun belum diaktifkan. Silakan ulangi pendaftaran.');}
  const fresh=getData(),pending=fresh.pendingOrganizer;if(!pending)return;
  if(Date.now()>Number(pending.paymentExpiresAt||0)){updateTimer();return;}
  pending.registrationPaid=true;pending.registrationPaidAt=Date.now();fresh.organizers.push(pending);
  fresh.user={name:pending.name,email:pending.email,org:pending.org,phone:pending.phone};
  delete fresh.pendingOrganizer;saveData(fresh);clearInterval(timer);
  alert('Pembayaran pendaftaran berhasil disimulasikan. Akun penyelenggara aktif.');
  go('dashboard.html');
 };
}
function requireUser(){const d=getData();if(!d.user){alert('Halaman ini khusus penyelenggara. Silakan masuk terlebih dahulu.');go('login.html');return null;}return d;}
function initDashboard(){
 if(!document.getElementById('statEvents'))return;const d=requireUser();if(!d)return;
 const own=d.events.filter(e=>e.owner===d.user.email),orders=d.orders.filter(o=>own.some(e=>e.id===o.eventId)&&o.status==='Berhasil');
 const welcome=document.getElementById('welcomeUser');if(welcome)welcome.textContent=d.user.name;document.getElementById('statEvents').textContent=own.length;
 document.getElementById('statTickets').textContent=orders.reduce((s,o)=>s+Number(o.qty||0),0);document.getElementById('statRevenue').textContent=money(orders.reduce((s,o)=>s+Number(o.organizerNet??(o.total-Math.round(o.total*0.10))),0));
 const box=document.getElementById('dashboardEvents');
 box.innerHTML=own.length?own.slice(-4).reverse().map(e=>{const sold=orders.filter(o=>o.eventId===e.id).reduce((s,o)=>s+o.qty,0);return `<div class="event-row"><div><h3>${e.name}</h3><p>${dateFmt(e.date)} · ${e.location} · ${sold}/${totalQuota(e)} tiket terjual</p></div><div class="row-actions"><a class="small-btn" href="sales.html#${e.id}">Lihat Penjualan</a><a class="small-btn" href="event-detail.html?id=${e.id}">Lihat Acara</a></div></div>`}).join(''):'<div class="empty-state">Kamu belum memiliki acara. Klik “Buat Acara” untuk memulai.</div>';
 const logout=document.getElementById('logoutButton');if(logout)logout.onclick=()=>{d.user=null;saveData(d);go('index.html');};
}
function initCreate(){
 const f=document.getElementById('createEventForm');if(!f)return;const d=requireUser();if(!d)return;
 const wrap=document.getElementById('ticketTypes'),add=document.getElementById('addTicketType'),imageInput=document.getElementById('eventImageFile');
 const previewWrap=document.getElementById('posterPreviewWrap'),preview=document.getElementById('posterPreview');
 imageInput.onchange=()=>{const file=imageInput.files[0];if(!file){previewWrap.hidden=true;return;}
 if(!file.type.startsWith('image/')){alert('Pilih file gambar yang valid.');imageInput.value='';previewWrap.hidden=true;return;}
 if(file.size>2*1024*1024){alert('Ukuran poster maksimal 2 MB.');imageInput.value='';previewWrap.hidden=true;return;}
 const reader=new FileReader();reader.onload=()=>{preview.src=reader.result;previewWrap.hidden=false;};reader.readAsDataURL(file);};
 function renumber(){[...wrap.querySelectorAll('[data-ticket-card]')].forEach((card,i)=>{card.querySelector('.ticket-type-heading strong').textContent='Kategori tiket '+(i+1);card.querySelector('.remove-ticket').disabled=wrap.querySelectorAll('[data-ticket-card]').length===1;});}
 add.onclick=()=>{const card=document.createElement('div');card.className='ticket-type-card';card.setAttribute('data-ticket-card','');card.innerHTML=`<div class="ticket-type-heading"><strong></strong><button type="button" class="small-btn remove-ticket">Hapus</button></div><div class="form-grid"><div><label>Nama kategori tiket</label><input data-ticket-name required placeholder="Contoh: VIP / VVIP / Festival"></div><div><label>Harga tiket (Rp)</label><input data-ticket-price type="number" min="0" required placeholder="150000"></div><div><label>Kuota tiket</label><input data-ticket-quota type="number" min="1" required placeholder="50"></div><div class="span-2"><label>Benefit / fasilitas tiket</label><textarea data-ticket-benefits rows="3" required placeholder="Jelaskan fasilitas, posisi kursi, akses khusus, merchandise, dan sebagainya."></textarea></div></div>`;wrap.appendChild(card);renumber();};
 wrap.addEventListener('click',e=>{if(e.target.classList.contains('remove-ticket')){e.target.closest('[data-ticket-card]').remove();renumber();}});
 renumber();
 f.onsubmit=e=>{
  e.preventDefault();const cards=[...wrap.querySelectorAll('[data-ticket-card]')],file=imageInput.files[0];
  const tickets=cards.map((c,i)=>({id:'ticket'+Date.now()+'-'+i,name:c.querySelector('[data-ticket-name]').value.trim(),price:Number(c.querySelector('[data-ticket-price]').value),quota:Number(c.querySelector('[data-ticket-quota]').value),benefits:c.querySelector('[data-ticket-benefits]').value.trim()}));
  if(!file)return alert('Unggah poster acara terlebih dahulu.');
  if(file.size>2*1024*1024)return alert('Ukuran poster maksimal 2 MB.');
  if(!tickets.length||tickets.some(t=>!t.name||!t.benefits||t.price<0||t.quota<1))return alert('Lengkapi nama, harga, kuota, dan benefit pada semua kategori tiket.');
  const reader=new FileReader();
  reader.onload=()=>{const fresh=getData(),ev={id:'ev'+Date.now(),name:document.getElementById('eventName').value,category:document.getElementById('eventCategory').value,location:document.getElementById('eventLocation').value,date:document.getElementById('eventDate').value,time:document.getElementById('eventTime').value,description:document.getElementById('eventDescription').value,image:reader.result,imageName:file.name,ticketTypes:tickets,organizer:fresh.user.org,owner:fresh.user.email,status:'open'};
   fresh.events.push(ev);saveData(fresh);alert('Acara berhasil diterbitkan! Poster berhasil diunggah dan kategori tiket tersimpan.');go('my-events.html');};
  reader.onerror=()=>alert('Poster gagal dibaca. Silakan pilih gambar lain.');
  reader.readAsDataURL(file);
 };
}
function initMyEvents(){
 const list=document.getElementById('myEventsList');if(!list)return;const d=requireUser();if(!d)return;
 function render(){
  const fresh=getData(),own=fresh.events.filter(e=>e.owner===fresh.user.email);
  list.innerHTML=own.length?own.map(e=>{
   const sales=fresh.orders.filter(o=>o.eventId===e.id&&o.status==='Berhasil').reduce((sum,o)=>sum+Number(o.qty||0),0);
   const closed=e.status==='closed';
   return `<div class="event-row"><div><h3>${e.name} ${closed?'<span class="event-closed-label">Penjualan ditutup</span>':'<span class="event-open-label">Penjualan dibuka</span>'}</h3><p>${dateFmt(e.date)} · ${e.location} · ${sales}/${totalQuota(e)} tiket terjual · ${(e.ticketTypes||[]).length} kategori</p></div><div class="row-actions"><a class="small-btn" href="event-detail.html?id=${e.id}">Halaman Acara</a><a class="small-btn" href="sales.html#${e.id}">Penjualan</a><a class="small-btn" href="scan-ticket.html">Validasi</a><button type="button" class="small-btn ${closed?'btn-reopen':'btn-close-event'}" data-event-action="${closed?'open':'close'}" data-event-id="${e.id}">${closed?'Buka Penjualan':'Tutup Penjualan'}</button><button type="button" class="small-btn btn-delete-event" data-event-action="delete" data-event-id="${e.id}">Hapus Acara</button></div></div>`;
  }).join(''):'<div class="empty-state">Belum ada acara yang dibuat.</div>';
 }
 render();
 list.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-event-action]');if(!btn)return;
  const id=btn.dataset.eventId,action=btn.dataset.eventAction,fresh=getData();
  const event=fresh.events.find(e=>e.id===id&&e.owner===fresh.user?.email);if(!event)return;
  if(action==='close'){
   if(!confirm(`Tutup penjualan tiket untuk acara "${event.name}"? Peserta tidak dapat membuat pembelian baru.`))return;
   event.status='closed';saveData(fresh);render();alert('Penjualan acara berhasil ditutup. Pembelian baru tidak dapat dilakukan.');
  }else if(action==='open'){
   if(!confirm(`Buka kembali penjualan tiket untuk acara "${event.name}"?`))return;
   event.status='open';saveData(fresh);render();alert('Penjualan tiket dibuka kembali.');
  }else if(action==='delete'){
   if(!confirm(`Hapus acara "${event.name}"? Data acara dan seluruh pesanan tiketnya akan dihapus dari prototipe ini. Tindakan ini tidak dapat dibatalkan.`))return;
   fresh.events=fresh.events.filter(e=>e.id!==id);
   fresh.orders=fresh.orders.filter(o=>o.eventId!==id);
   if(fresh.pendingOrder&&fresh.pendingOrder.eventId===id)delete fresh.pendingOrder;
   if(fresh.lastTicket&&fresh.lastTicket.eventId===id)delete fresh.lastTicket;
   saveData(fresh);render();alert('Acara dan data pesanan terkait berhasil dihapus.');
  }
 });
}
function initSales(){
 const root=document.getElementById('salesReport');if(!root)return;const d=requireUser();if(!d)return;const own=d.events.filter(e=>e.owner===d.user.email);
 const allOrders=d.orders.filter(o=>own.some(e=>e.id===o.eventId)&&o.status==='Berhasil');
 const grossAll=allOrders.reduce((sum,o)=>sum+Number(o.total||0),0),feeAll=allOrders.reduce((sum,o)=>sum+Number(o.platformFee??Math.round(o.total*0.10)),0),netAll=grossAll-feeAll;
 const summary=`<div class="stats-grid commission-stats"><div class="stat-card"><small>Total nilai tiket</small><strong>${money(grossAll)}</strong><span>Nilai transaksi berhasil</span></div><div class="stat-card"><small>Komisi ticsave.id (10%)</small><strong>${money(feeAll)}</strong><span>Bagian platform</span></div><div class="stat-card"><small>Pendapatan penyelenggara</small><strong>${money(netAll)}</strong><span>Setelah potongan 10%</span></div></div><div class="notice"><strong>Skema pembagian:</strong> dari setiap tiket terjual, 10% menjadi komisi platform ticsave.id dan 90% menjadi bagian penyelenggara. Contoh: tiket Rp100.000 → komisi Rp10.000 → penyelenggara menerima Rp90.000. Ini simulasi biaya layanan/komisi platform, bukan perhitungan pajak pemerintah.</div>`;
 root.innerHTML=summary+(own.length?own.map(e=>{const eventOrders=d.orders.filter(o=>o.eventId===e.id&&o.status==='Berhasil');const total=eventOrders.reduce((sum,o)=>sum+Number(o.qty||0),0),gross=eventOrders.reduce((sum,o)=>sum+Number(o.total||0),0),fee=eventOrders.reduce((sum,o)=>sum+Number(o.platformFee??Math.round(o.total*0.10)),0),net=gross-fee;
 return `<section class="panel sales-event" id="${e.id}"><div class="panel-head"><div><h2>${e.name}</h2><p class="muted">${dateFmt(e.date)} · ${e.location}</p></div><strong>${money(net)} bersih</strong></div><p><strong>${total}</strong> tiket terjual · Nilai tiket ${money(gross)} · Komisi platform ${money(fee)}</p><div class="sales-table-wrap"><table class="sales-table"><thead><tr><th>Kategori tiket</th><th>Harga</th><th>Terjual</th><th>Nilai penjualan</th><th>Komisi 10%</th><th>Penyelenggara 90%</th><th>Kuota</th><th>Sisa</th></tr></thead><tbody>${(e.ticketTypes||[]).map(t=>{const sold=soldForType(eventOrders,e.id,t.id),typeGross=t.price*sold,typeFee=Math.round(t.price*0.10)*sold;return `<tr><td><strong>${t.name}</strong><br><small>${t.benefits}</small></td><td>${money(t.price)}</td><td>${sold}</td><td>${money(typeGross)}</td><td>${money(typeFee)}</td><td><strong>${money(typeGross-typeFee)}</strong></td><td>${t.quota}</td><td>${Math.max(0,t.quota-sold)}</td></tr>`}).join('')}</tbody></table></div></section>`}).join(''):'<div class="panel empty-state">Belum ada acara. Buat acara terlebih dahulu untuk melihat laporan penjualan.</div>');
 if(location.hash){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target)target.scrollIntoView();}
}
function initDetail(){
 const root=document.getElementById('eventDetail');if(!root)return;const id=new URLSearchParams(location.search).get('id'),d=getData(),e=d.events.find(x=>x.id===id);if(!e){root.innerHTML='<div class="empty-state">Acara tidak ditemukan.</div>';return;}
 const isClosed=e.status==='closed';const tickets=(e.ticketTypes||[]).map(t=>`<div class="ticket-option"><div><strong>${t.name}</strong><p>${t.benefits}</p><small>Sisa kuota: ${Math.max(0,t.quota-soldForType(d.orders,e.id,t.id))}</small></div><strong class="price">${money(t.price)}</strong></div>`).join('');
 root.innerHTML=`<div class="detail-hero" style="${e.image?`background-image:linear-gradient(#17194355,#17194355),url('${e.image}')`:''}">${e.image?'':e.category}</div><div class="detail-columns"><section class="detail-info"><span class="eyebrow">${e.category.toUpperCase()}</span><h1>${e.name}</h1><p>📅 ${dateFmt(e.date)} · ${e.time}<br>📍 ${e.location}<br>Diselenggarakan oleh ${e.organizer||'ticsave.id'}</p><h2>Tentang acara</h2><p>${e.description}</p><h2>Pilihan kategori tiket</h2>${tickets}</section><aside class="panel order-summary"><h2>Pesan tiket</h2><p class="muted">Pilih kategori tiket pada langkah pemesanan. Tidak perlu membuat akun peserta.</p>${isClosed?'<div class="notice"><strong>Penjualan tiket ditutup.</strong><br>Pemesanan untuk acara ini sudah tidak tersedia.</div>':`<a class="btn btn-primary full" href="checkout.html?id=${e.id}">Beli Tiket</a>`}</aside></div>`;
}
function initCheckout(){
 const f=document.getElementById('checkoutForm');if(!f)return;const id=new URLSearchParams(location.search).get('id'),d=getData(),e=d.events.find(x=>x.id===id);if(!e){f.innerHTML='Acara tidak ditemukan.';return;}if(e.status==='closed'){f.innerHTML='<div class="notice"><strong>Penjualan tiket ditutup.</strong><p>Maaf, acara ini tidak menerima pembelian tiket baru.</p><a class="btn btn-outline" href="index.html">Kembali ke Beranda</a></div>';return;}
 const choices=document.getElementById('ticketChoices'),qty=document.getElementById('ticketQuantity'),summaryBox=document.getElementById('orderSummary');
 choices.innerHTML='<label>Pilih kategori tiket</label><select id="ticketTypeSelect" required>'+e.ticketTypes.map(t=>`<option value="${t.id}">${t.name} — ${money(t.price)} (kuota ${Math.max(0,t.quota-soldForType(d.orders,e.id,t.id))})</option>`).join('')+'</select><div id="selectedBenefits" class="demo-hint"></div>';
 const select=document.getElementById('ticketTypeSelect');
 function selected(){return e.ticketTypes.find(t=>t.id===select.value)||e.ticketTypes[0];}
 function summary(){const t=selected(),n=Math.max(1,Number(qty.value)||1),sold=soldForType(d.orders,e.id,t.id),left=t.quota-sold;qty.max=Math.max(0,left);document.getElementById('selectedBenefits').innerHTML=`<strong>Benefit ${t.name}:</strong><br>${t.benefits}`;summaryBox.innerHTML=`<h2>Ringkasan pesanan</h2><strong>${e.name}</strong><div class="summary-line"><span>${t.name} × ${n}</span><strong>${money(t.price*n)}</strong></div><div class="summary-line"><span>Total</span><strong>${money(t.price*n)}</strong></div><p class="muted">Peserta tidak perlu login atau membuat akun. Komisi platform 10% dipotong dari bagian penyelenggara, bukan biaya tambahan untuk pembeli.</p>`;}
 select.onchange=summary;qty.oninput=summary;summary();
 f.onsubmit=ev=>{ev.preventDefault();const t=selected(),n=Number(qty.value),left=t.quota-soldForType(d.orders,e.id,t.id);if(n<1||n>left)return alert('Jumlah tiket melebihi sisa kuota kategori ini.');const order={id:'ord'+Date.now(),eventId:e.id,eventName:e.name,ticketTypeId:t.id,ticketName:t.name,unitPrice:t.price,qty:n,total:t.price*n,platformFee:Math.round(t.price*0.10)*n,organizerNet:(t.price*n)-(Math.round(t.price*0.10)*n),buyer:{name:document.getElementById('buyerName').value,email:document.getElementById('buyerEmail').value,phone:document.getElementById('buyerPhone').value,address:document.getElementById('buyerAddress').value,age:document.getElementById('buyerAge').value},status:'Menunggu Pembayaran',paymentExpiresAt:Date.now()+300000,code:'TIC-'+Math.random().toString(36).slice(2,8).toUpperCase(),created:Date.now()};
 d.pendingOrder=order;saveData(d);go('payment.html');};
}
function initPayment(){
 const b=document.getElementById('confirmPayment');if(!b)return;const d=getData(),o=d.pendingOrder;
 if(!o){document.querySelector('.payment-card').innerHTML='<h1>Tidak ada pesanan aktif</h1><a class="btn btn-primary" href="index.html">Kembali ke Beranda</a>';return;}
 document.getElementById('paymentTotal').textContent=money(o.total);
 const expiry=Number(o.paymentExpiresAt)||Date.now()+300000;
 if(!o.paymentExpiresAt){o.paymentExpiresAt=expiry;saveData(d);}
 const timerEl=document.getElementById('countdown');
 function updateTimer(){
  const remaining=Math.max(0,expiry-Date.now()),seconds=Math.ceil(remaining/1000);
  if(timerEl)timerEl.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  if(seconds<=0){if(timer)clearInterval(timer);b.disabled=true;b.textContent='Waktu pembayaran habis';}
 }
 let timer=null;updateTimer();timer=setInterval(updateTimer,250);
 b.onclick=()=>{
  if(Date.now()>expiry){updateTimer();return alert('Waktu pembayaran telah habis. Pesanan tidak dapat dikonfirmasi. Silakan ulangi pembelian.');}
  clearInterval(timer);const fresh=getData(),order=fresh.pendingOrder;if(!order)return;
  if(Date.now()>Number(order.paymentExpiresAt||0)){updateTimer();return;}
  const eventNow=fresh.events.find(e=>e.id===order.eventId);
  if(!eventNow||eventNow.status==='closed'){alert('Penjualan acara sudah ditutup. Pembayaran tidak dapat dikonfirmasi.');delete fresh.pendingOrder;saveData(fresh);go('index.html');return;}
  order.status='Berhasil';order.paidAt=Date.now();fresh.orders.push(order);fresh.lastTicket=order;delete fresh.pendingOrder;saveData(fresh);go('ticket.html?id='+order.id);
 };
}
function initTicket(){
 const root=document.getElementById('ticketPage');if(!root)return;const d=getData(),id=new URLSearchParams(location.search).get('id'),o=d.orders.find(x=>x.id===id)||d.lastTicket;if(!o){root.innerHTML='<div class="empty-state">Tiket belum tersedia. Selesaikan pemesanan terlebih dahulu.</div>';return;}
 root.innerHTML=`<div class="ticket-card"><div class="ticket-head"><span>TIKET DIGITAL · TICSAVE.ID</span><h1>${o.eventName}</h1><span class="ticket-status">PEMBAYARAN BERHASIL</span></div><div class="ticket-body"><div><p><strong>Nama pemesan</strong><br>${o.buyer.name}</p><p><strong>Kategori tiket</strong><br>${o.ticketName||'Tiket'}</p><p><strong>Email</strong><br>${o.buyer.email}</p><p><strong>Jumlah tiket</strong><br>${o.qty} tiket</p><p><strong>Total pembayaran</strong><br>${money(o.total)}</p><p><strong>Kode tiket</strong><br>${o.code}</p><p class="muted">Tunjukkan halaman ini kepada petugas saat memasuki acara.</p></div><div class="ticket-code"><div class="qr-pattern">▦ ▪ ▦<br>▪ ▦ ▪<br>▦ ▪ ▦</div><strong>${o.code}</strong><small>ILUSTRASI KODE QR</small></div></div></div><p class="muted">Tiket ini merupakan simulasi. Pengiriman email dan QR asli belum diaktifkan.</p><button class="btn btn-primary" onclick="window.print()">Cetak Tiket</button><a class="btn btn-outline" href="index.html">Kembali ke Beranda</a>`;
}
function initScan(){
 const b=document.getElementById('validateTicket');if(!b)return;const d=requireUser();if(!d)return;b.onclick=()=>{const code=document.getElementById('scanCode').value.trim().toUpperCase(),o=d.orders.find(x=>x.code===code),out=document.getElementById('validationResult');if(!o){out.innerHTML='<div class="result-bad">✕ Tiket tidak ditemukan. Periksa kembali kode tiket.</div>';return;}if(o.used){out.innerHTML=`<div class="result-bad">⚠ Tiket sudah pernah digunakan oleh ${o.buyer.name}.</div>`;return;}o.used=true;saveData(d);out.innerHTML=`<div class="result-good">✓ Tiket valid!<br><strong>${o.eventName}</strong><br>Kategori: ${o.ticketName||'-'}<br>Nama: ${o.buyer.name}<br>Jumlah tiket: ${o.qty}<br>Status: Berhasil divalidasi.</div>`;};
}


function organizerFinancials(d,email){
 const ownEvents=d.events.filter(e=>e.owner===email);
 const orders=d.orders.filter(o=>ownEvents.some(e=>e.id===o.eventId)&&o.status==='Berhasil');
 const earned=orders.reduce((sum,o)=>sum+Number(o.organizerNet??(Number(o.total||0)-Number(o.platformFee??Math.round(Number(o.total||0)*0.10)))),0);
 const records=(d.withdrawals||[]).filter(w=>w.owner===email);
 const reserved=records.filter(w=>['Menunggu','Diproses','Berhasil'].includes(w.status)).reduce((sum,w)=>sum+Number(w.amount||0),0);
 const pending=records.filter(w=>['Menunggu','Diproses'].includes(w.status)).reduce((sum,w)=>sum+Number(w.amount||0),0);
 const paid=records.filter(w=>w.status==='Berhasil').reduce((sum,w)=>sum+Number(w.amount||0),0);
 return {earned,available:Math.max(0,earned-reserved),pending,paid,records,orders};
}
function initWithdrawals(){
 const root=document.getElementById('withdrawalPage');if(!root)return;
 const d=requireUser();if(!d)return;
 const email=d.user.email,form=document.getElementById('withdrawalForm');
 const financial=organizerFinancials(d,email);
 const last=(d.withdrawals||[]).filter(w=>w.owner===email).slice(-1)[0];
 root.querySelector('#balanceEarned').textContent=money(financial.earned);
 root.querySelector('#balanceAvailable').textContent=money(financial.available);
 root.querySelector('#balancePending').textContent=money(financial.pending);
 root.querySelector('#balancePaid').textContent=money(financial.paid);
 if(last){
  document.getElementById('bankName').value=last.bankName||'';
  document.getElementById('accountHolder').value=last.accountHolder||d.user.name||'';
  document.getElementById('accountNumber').value=last.accountNumber||'';
 }
 const history=document.getElementById('withdrawalHistory');
 const statusClass=s=>s==='Berhasil'?'status-success':s==='Ditolak'?'status-rejected':s==='Diproses'?'status-processing':'status-pending';
 history.innerHTML=financial.records.length?`<div class="sales-table-wrap"><table class="sales-table withdrawal-table"><thead><tr><th>Tanggal pengajuan</th><th>Rekening tujuan</th><th>Jumlah</th><th>Status</th><th>Catatan admin</th></tr></thead><tbody>${financial.records.slice().reverse().map(w=>`<tr><td>${new Date(w.createdAt).toLocaleString('id-ID')}</td><td><strong>${w.bankName}</strong><br>${w.accountHolder}<br><small>${w.accountNumber}</small></td><td><strong>${money(w.amount)}</strong></td><td><span class="withdrawal-status ${statusClass(w.status)}">${w.status}</span></td><td>${w.adminNote||'-'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state">Belum ada pengajuan penarikan dana.</div>';
 if(form){
  form.onsubmit=e=>{
   e.preventDefault();
   const fresh=getData(),f=organizerFinancials(fresh,email);
   const amount=Math.floor(Number(document.getElementById('withdrawAmount').value));
   const bankName=document.getElementById('bankName').value;
   const accountHolder=document.getElementById('accountHolder').value.trim();
   const accountNumber=document.getElementById('accountNumber').value.trim();
   if(!Number.isFinite(amount)||amount<50000)return alert('Minimal penarikan adalah Rp50.000.');
   if(amount>f.available)return alert('Saldo tersedia tidak mencukupi. Periksa kembali jumlah penarikan.');
   if(!bankName||!accountHolder||!accountNumber)return alert('Lengkapi seluruh data rekening tujuan.');
   fresh.withdrawals=fresh.withdrawals||[];
   fresh.withdrawals.push({id:'WD-'+Date.now(),owner:email,organizerName:fresh.user.name,amount,bankName,accountHolder,accountNumber,status:'Menunggu',createdAt:Date.now(),adminNote:'Menunggu pemeriksaan admin.'});
   saveData(fresh);
   alert('Pengajuan penarikan berhasil dibuat. Status saat ini: Menunggu.');
   location.reload();
  };
 }
}
function initAdminWithdrawals(){
 const root=document.getElementById('adminWithdrawalPage');if(!root)return;
 const gate=document.getElementById('adminGate'),content=document.getElementById('adminWithdrawalContent');
 const login=document.getElementById('adminGateForm');
 const ADMIN_DEMO_PIN='admin123';
 login.onsubmit=e=>{
  e.preventDefault();
  if(document.getElementById('adminPin').value!==ADMIN_DEMO_PIN)return alert('PIN demo admin tidak sesuai.');
  gate.hidden=true;content.hidden=false;renderAdminWithdrawals();
 };
 function renderAdminWithdrawals(){
  const d=getData(),list=(d.withdrawals||[]).slice().reverse(),box=document.getElementById('adminWithdrawalList');
  const pending=list.filter(w=>w.status==='Menunggu').length,processing=list.filter(w=>w.status==='Diproses').length;
  document.getElementById('adminPendingCount').textContent=pending;
  document.getElementById('adminProcessingCount').textContent=processing;
  document.getElementById('adminTotalCount').textContent=list.length;
  box.innerHTML=list.length?list.map(w=>`<article class="panel admin-withdrawal-card"><div class="admin-withdrawal-head"><div><span class="eyebrow">${w.id}</span><h2>${w.organizerName||w.owner}</h2><p class="muted">${new Date(w.createdAt).toLocaleString('id-ID')} · ${w.owner}</p></div><strong class="withdrawal-amount">${money(w.amount)}</strong></div><div class="bank-detail"><strong>${w.bankName}</strong><br>${w.accountHolder} · ${w.accountNumber}</div><p><span class="withdrawal-status ${w.status==='Berhasil'?'status-success':w.status==='Ditolak'?'status-rejected':w.status==='Diproses'?'status-processing':'status-pending'}">${w.status}</span> <span class="muted">${w.adminNote||''}</span></p><div class="admin-action-row">${w.status==='Menunggu'?`<button class="btn btn-outline" data-action="process" data-id="${w.id}">Tandai Diproses</button><button class="btn btn-danger-outline" data-action="reject" data-id="${w.id}">Tolak</button>`:''}${w.status==='Diproses'?`<button class="btn btn-primary" data-action="paid" data-id="${w.id}">Tandai Berhasil</button><button class="btn btn-danger-outline" data-action="reject" data-id="${w.id}">Tolak</button>`:''}${w.status==='Berhasil'?`<small class="muted">Selesai · ${w.processedAt?new Date(w.processedAt).toLocaleString('id-ID'):''}</small>`:''}${w.status==='Ditolak'?'<small class="muted">Saldo dikembalikan ke saldo tersedia penyelenggara.</small>':''}</div></article>`).join(''):'<div class="panel empty-state">Belum ada pengajuan penarikan dari penyelenggara.</div>';
  box.querySelectorAll('button[data-action]').forEach(btn=>btn.onclick=()=>{
   const fresh=getData(),record=(fresh.withdrawals||[]).find(x=>x.id===btn.dataset.id);if(!record)return;
   if(btn.dataset.action==='process'){record.status='Diproses';record.adminNote='Pengajuan sedang diproses admin.';}
   if(btn.dataset.action==='paid'){if(!confirm('Tandai penarikan ini berhasil? Ini hanya mengubah status simulasi, bukan mentransfer uang.'))return;record.status='Berhasil';record.processedAt=Date.now();record.adminNote='Penarikan ditandai berhasil pada simulasi. Transfer bank tidak dilakukan.';}
   if(btn.dataset.action==='reject'){const note=prompt('Alasan penolakan:','Data rekening perlu diperiksa kembali.');if(note===null)return;record.status='Ditolak';record.processedAt=Date.now();record.adminNote=note||'Pengajuan ditolak admin.';}
   saveData(fresh);renderAdminWithdrawals();
  });
 }
}

function initGlobalNavbar(){
 const header=document.querySelector('header.navbar');if(!header)return;
 const path=location.pathname,prefix='';
 const pageName=path.split('/').pop();
 const authOrPayment=['login.html','register.html','organizer-payment.html','payment.html','checkout.html'];
 const d=getData(),isOrganizerPage=['dashboard.html','my-events.html','sales.html','scan-ticket.html','create-event.html','withdrawals.html'].includes(pageName);
 if(!d.user||authOrPayment.includes(pageName))return;
 const links=[
  ['Beranda','index.html'],
  ['Dasbor','dashboard.html'],
  ['Acara Saya','my-events.html'],
  ['Penjualan Tiket','sales.html'],
  ['Validasi Tiket','scan-ticket.html'],
  ['Saldo & Tarik Dana','withdrawals.html']
 ];
 header.innerHTML=`<a class="logo" href="index.html">ticsave<span>.id</span></a>
 <nav class="organizer-nav">${links.map(([label,url])=>`<a href="${url}" ${((label==='Dasbor'&&pageName==='dashboard.html')||(label==='Acara Saya'&&pageName==='my-events.html')||(label==='Penjualan Tiket'&&pageName==='sales.html')||(label==='Validasi Tiket'&&pageName==='scan-ticket.html')||(label==='Saldo & Tarik Dana'&&pageName==='withdrawals.html'))?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
 <div class="nav-actions"><a class="btn btn-primary" href="create-event.html">＋ Buat Acara</a><span class="user-chip">${d.user.name||'Penyelenggara'}</span><button class="btn btn-outline" type="button" id="globalLogoutButton">Keluar</button></div>
 <button class="menu-toggle" aria-label="Buka menu">☰</button>`;
 const logout=document.getElementById('globalLogoutButton');
 if(logout)logout.onclick=()=>{const fresh=getData();fresh.user=null;saveData(fresh);go('index.html');};
 const menu=header.querySelector('.menu-toggle');if(menu)menu.onclick=()=>header.querySelector('nav')?.classList.toggle('show');
}
document.addEventListener('DOMContentLoaded',()=>{initGlobalNavbar();initHome();initLogin();initRegister();initOrganizerPayment();initDashboard();initCreate();initMyEvents();initSales();initDetail();initCheckout();initPayment();initTicket();initScan();initWithdrawals();initAdminWithdrawals();const menu=document.querySelector('.menu-toggle');if(menu)menu.onclick=()=>document.querySelector('.navbar nav')?.classList.toggle('show');});
