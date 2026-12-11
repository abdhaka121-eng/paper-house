/* Paper House: Supabase-backed storefront. Configure supabase-config.js first. */
(function(){
'use strict';
const cfg=window.PAPER_HOUSE_CONFIG||{};
const statusEl=()=>document.getElementById('backendStatus');
let client=null,user=null,isAdmin=false,cart=JSON.parse(localStorage.getItem('ph_cart')||'[]');
let whatsappSettings={enabled:false,number:''};
const $=id=>document.getElementById(id);
const money=n=>'৳'+Number(n||0).toLocaleString('bn-BD');
const esc2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function msg(s){if(typeof toast==='function')toast(s);else alert(s)}
function showModal(id){$(id).classList.add('open')}
function hideModal(id){$(id).classList.remove('open')}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hideModal(b.dataset.close)));
document.querySelectorAll('.modalback').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('open')}));
$('customerOpen').onclick=()=>{if(!user)showModal('customerModal')};
$('customerNavOpen').onclick=()=>{if(!user)showModal('customerModal')};
function updateCustomerUI(){
 const loggedIn=!!user;
 $('customerNavOpen').classList.toggle('hidden',loggedIn);
 $('customerOpen').classList.remove('hidden');
 $('customerOpen').disabled=loggedIn;
 $('logoutBtn').classList.toggle('hidden',!loggedIn);
 if(loggedIn){const meta=user.user_metadata||{};const displayName=meta.full_name||meta.name||user.email?.split('@')[0]||'কাস্টমার';$('customerOpen').textContent=displayName;}
}
function normalizePhone(v){let p=String(v||'').replace(/[\s()-]/g,'');if(/^01[3-9]\d{8}$/.test(p))p='+88'+p;else if(/^8801[3-9]\d{8}$/.test(p))p='+'+p;return p}
function customerMessage(s){$('customerAuthMessage').textContent=s}
$('customerLoginForm').onsubmit=async e=>{e.preventDefault();if(!client)return customerMessage('ডেটাবেস সংযোগ নেই');const identifier=$('customerLoginIdentifier').value.trim(),password=$('customerLoginPassword').value;let result;if(identifier.includes('@')){result=await client.auth.signInWithPassword({email:identifier.toLowerCase(),password})}else{const phone=normalizePhone(identifier);if(!/^\+8801[3-9]\d{8}$/.test(phone))return customerMessage('সঠিক ইমেইল অথবা বাংলাদেশি মোবাইল নম্বর দিন');try{const response=await fetch(cfg.url+'/functions/v1/customer-login',{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.anonKey,'Authorization':'Bearer '+cfg.anonKey},body:JSON.stringify({phone,password})});const payload=await response.json();if(!response.ok||!payload.access_token)return customerMessage('লগইন হয়নি। নম্বর ও পাসওয়ার্ড মিলিয়ে দেখুন।');result=await client.auth.setSession({access_token:payload.access_token,refresh_token:payload.refresh_token})}catch(err){return customerMessage('মোবাইল লগইন সার্ভার এখনো চালু হয়নি। সেটআপ সম্পন্ন করতে হবে।')}}if(result.error)return customerMessage('লগইন হয়নি। ইমেইল/নম্বর ও পাসওয়ার্ড মিলিয়ে দেখুন।');hideModal('customerModal');user=result.data?.user|| (await client.auth.getUser()).data.user;updateCustomerUI();msg('কাস্টমার হিসেবে লগইন সফল হয়েছে')};
$('customerSignupForm').onsubmit=async e=>{e.preventDefault();if(!client)return customerMessage('ডেটাবেস সংযোগ নেই');const phone=normalizePhone($('customerSignupPhone').value),email=$('customerSignupEmail').value.trim().toLowerCase(),name=$('customerSignupName').value.trim(),password=$('customerSignupPassword').value;if(!/^\+8801[3-9]\d{8}$/.test(phone))return customerMessage('সঠিক বাংলাদেশি মোবাইল নম্বর দিন');if(password.length<6)return customerMessage('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');const {data,error}=await client.auth.signUp({email,password,options:{data:{phone,full_name:name,account_type:'customer'}}});if(error)return customerMessage(error.message.includes('already registered')?'এই ইমেইল দিয়ে আগে অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।':error.message);if(data.session){user=data.session.user;hideModal('customerModal');updateCustomerUI();msg('অ্যাকাউন্ট তৈরি ও লগইন সফল হয়েছে')}else{customerMessage('অ্যাকাউন্ট তৈরি হয়েছে। লগইনের আগে Supabase Email confirmation বন্ধ করতে হবে।')}};
$('cartOpen').onclick=()=>{drawCart();showModal('cartModal')};
$('logoutBtn').onclick=async()=>{if(client)await client.auth.signOut();user=null;isAdmin=false;$('admin').classList.remove('logged-in');updateCustomerUI();msg('লগআউট হয়েছে')};
function setStatus(s){if(statusEl())statusEl().textContent=s}
async function init(){
 if(!cfg.url||!cfg.anonKey||cfg.url.includes('YOUR_')||!window.supabase){setStatus('ডেটাবেস কনফিগার করা হয়নি — README-এর নির্দেশনা অনুসরণ করুন।');$('admin').classList.remove('logged-in');return}
 client=window.supabase.createClient(cfg.url,cfg.anonKey);
 try{const {data,error}=await client.from('site_settings').select('*').eq('id',1).maybeSingle();if(!error&&data){settings={name:data.site_name||'Paper House',logo:data.logo_url||''};whatsappSettings={enabled:!!data.whatsapp_enabled,number:data.whatsapp_number||''};}
 await loadPublicData();const {data:s}=await client.auth.getSession();if(s.session){user=s.session.user;await checkAdmin()}setStatus('অনলাইন স্টোর সংযুক্ত ✓');client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;if(!user){isAdmin=false;$('admin').classList.remove('logged-in')}updateCustomerUI();setTimeout(checkAdmin,0)});
 }catch(e){setStatus('সংযোগ সমস্যা: '+e.message)}
}
async function loadPublicData(){
 const [pr,cr]=await Promise.all([client.from('products').select('*').eq('active',true).order('created_at',{ascending:false}),client.from('categories').select('*').order('sort_order')]);
 if(!pr.error)products=(pr.data||[]).map(p=>({id:p.id,name:p.name,category:p.category_name,price:Number(p.retail_price??p.price??0),retailPrice:Number(p.retail_price??p.price??0),wholesalePrice:Number(p.wholesale_price??0),retailEnabled:p.retail_enabled??true,wholesaleEnabled:p.wholesale_enabled??false,emoji:p.emoji||'📦',description:p.description||'',image:p.image_url||''}));
 if(!cr.error&&cr.data?.length)categories=cr.data.map(c=>({id:c.id,name:c.name,emoji:c.emoji||'📦'}));
 render();$('siteName').value=settings.name;$('logoPreview').src=settings.logo||'';
}
async function checkAdmin(){
 if(!client||!user)return;
 const {data,error}=await client.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 isAdmin=!!data&&!error;$('admin').classList.toggle('logged-in',isAdmin);updateCustomerUI();
 
 if(isAdmin){setStatus('অ্যাডমিন হিসেবে লগইন: '+user.email);await loadAdminData();loadWhatsAppSettingsForm();addOrdersTab()}
}
async function loadAdminData(){const {data}=await client.from('products').select('*').order('created_at',{ascending:false});if(data)products=data.map(p=>({id:p.id,name:p.name,category:p.category_name,price:Number(p.retail_price??p.price??0),retailPrice:Number(p.retail_price??p.price??0),wholesalePrice:Number(p.wholesale_price??0),retailEnabled:p.retail_enabled??true,wholesaleEnabled:p.wholesale_enabled??false,emoji:p.emoji||'📦',description:p.description||'',image:p.image_url||''}));const {data:c}=await client.from('categories').select('*').order('sort_order');if(c)categories=c.map(x=>({id:x.id,name:x.name,emoji:x.emoji||'📦'}));render()}
async function uploadImage(file,folder){
 if(!file)return null;if(!file.type.startsWith('image/'))throw Error('শুধু ছবি আপলোড করা যাবে');if(file.size>5*1024*1024)throw Error('ছবির সাইজ ৫ MB-এর কম হতে হবে');
 const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase()||'jpg',path=folder+'/'+crypto.randomUUID()+'.'+ext;
 const {error}=await client.storage.from('product-images').upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;
 const {data}=client.storage.from('product-images').getPublicUrl(path);return data.publicUrl;
}
function renderProducts(){
 const q=$('search').value.toLowerCase(),cat=$('filter').value;
 const arr=products.filter(p=>(p.name+' '+p.description).toLowerCase().includes(q)&&(!cat||p.category===cat));
 $('productGrid').innerHTML=arr.map(p=>'<article class="product" onclick="window.PH.showDetail(\''+String(p.id)+'\')"><div class="photo">'+(p.image?'<img src="'+esc2(p.image)+'" alt="'+esc2(p.name)+'" loading="lazy">':esc2(p.emoji))+'</div><div class="pbody"><span class="tag">'+esc2(p.category)+'</span><h3>'+esc2(p.name)+'</h3><div class="productfoot"><span class="sub">বিস্তারিত দেখতে ক্লিক করুন</span><span class="price">→</span></div></div></article>').join('')||'<div class="empty">এই মুহূর্তে কোনো পণ্য পাওয়া যায়নি।</div>';
}
function render(){
 $('brandName').textContent=settings.name;$('footerName').textContent=settings.name;document.title=settings.name+' — রঙিন স্টেশনারি শপ';
 const logo=$('brandLogo'),icon=$('brandIcon');if(settings.logo){logo.src=settings.logo;logo.classList.remove('hidden');icon.classList.add('hidden')}else{logo.classList.add('hidden');icon.classList.remove('hidden')}
 $('categoryGrid').innerHTML=categories.map(c=>'<div class="cat" onclick="chooseCategory(\''+esc2(c.name).replace(/'/g,"\'")+'\')"><span>'+esc2(c.emoji)+'</span>'+esc2(c.name)+'</div>').join('');
 const f=$('filter'),old=f.value;f.innerHTML='<option value="">সব ক্যাটাগরি</option>'+categories.map(c=>'<option>'+esc2(c.name)+'</option>').join('');f.value=old;renderProducts();
 $('pCategory').innerHTML=categories.map(c=>'<option>'+esc2(c.name)+'</option>').join('');
 if(isAdmin){$('adminProducts').innerHTML=products.map(p=>'<tr><td>'+(p.image?'<img class="smallimg" src="'+esc2(p.image)+'">':esc2(p.emoji))+'</td><td>'+esc2(p.name)+'</td><td>'+esc2(p.category)+'</td><td>'+money(p.price)+'</td><td><button class="secondary" onclick="window.PH.edit(\''+String(p.id)+'\')">এডিট</button> <button class="danger" onclick="window.PH.del(\''+String(p.id)+'\')">মুছুন</button></td></tr>').join('')||'<tr><td colspan="5">কোনো পণ্য নেই</td></tr>';
 $('adminCategories').innerHTML=categories.map(c=>'<p>'+esc2(c.emoji)+' '+esc2(c.name)+' <button class="danger" onclick="window.PH.delCat(\''+String(c.id||'')+'\')">মুছুন</button></p>').join('')}
 $('year').textContent=new Date().getFullYear();drawCart();
}
window.renderProducts=renderProducts;
let selectedProductImage=null,selectedLogo=null;
$('pImage').onchange=e=>{selectedProductImage=e.target.files[0]||null;if(selectedProductImage)$('pPreview').src=URL.createObjectURL(selectedProductImage)};
$('productForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return msg('প্রথমে অ্যাডমিন লগইন করুন');try{
 const id=$('editId').value,old=products.find(p=>String(p.id)===id);let image=old?.image||'';if(selectedProductImage)image=await uploadImage(selectedProductImage,'products');
 const retailEnabled=$('pRetailEnabled').checked,wholesaleEnabled=$('pWholesaleEnabled').checked,retailPrice=Number($('pRetailPrice').value||0),wholesalePrice=Number($('pWholesalePrice').value||0);if(!retailEnabled&&!wholesaleEnabled)throw Error('কমপক্ষে একটি মূল্য চালু রাখুন');if(retailEnabled&&retailPrice<=0)throw Error('খুচরা মূল্য লিখুন');if(wholesaleEnabled&&wholesalePrice<=0)throw Error('পাইকারি মূল্য লিখুন');const payload={name:$('pName').value.trim(),category_name:$('pCategory').value,price:retailEnabled?retailPrice:wholesalePrice,retail_price:retailPrice,wholesale_price:wholesalePrice,retail_enabled:retailEnabled,wholesale_enabled:wholesaleEnabled,emoji:$('pEmoji').value||'📦',description:$('pDescription').value,image_url:image,active:true};
 const result=id?await client.from('products').update(payload).eq('id',id):await client.from('products').insert(payload);if(result.error)throw result.error;
 selectedProductImage=null;resetProductForm();await loadAdminData();msg('পণ্য অনলাইনে সংরক্ষিত হয়েছে');
 }catch(err){msg('সংরক্ষণ হয়নি: '+err.message)}};
window.PH={
 showDetail(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;currentDetailProduct=p;$('detailTitle').textContent=p.name;$('detailImage').src=p.image||'';$('detailImage').alt=p.name;$('detailDescription').textContent=p.description||'পণ্যের বিবরণ দেওয়া হয়নি।';const options=[];if(p.wholesaleEnabled&&p.wholesalePrice>0)options.push('<div class="price-option"><label><input type="radio" name="detailPriceType" value="wholesale"> পাইকারি মূল্য</label><strong>'+money(p.wholesalePrice)+'</strong></div>');if(p.retailEnabled&&p.retailPrice>0)options.push('<div class="price-option"><label><input type="radio" name="detailPriceType" value="retail" checked> খুচরা মূল্য</label><strong>'+money(p.retailPrice)+'</strong></div>');$('detailPrices').innerHTML=options.join('')||'<p>মূল্য পাওয়া যায়নি।</p>';$('detailAddToCart').disabled=!options.length;showModal('productDetailModal')},
 addToCart(id,priceType){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const type=priceType||(p.retailEnabled?'retail':'wholesale'),price=type==='wholesale'?p.wholesalePrice:p.retailPrice;const item=cart.find(x=>String(x.id)===String(id)&&x.price_type===type);if(item)item.qty++;else cart.push({id:p.id,qty:1,price_type:type,unit_price:price});saveCart();msg('কার্টে যোগ হয়েছে')},
 edit(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;$('editId').value=p.id;$('pName').value=p.name;$('pCategory').value=p.category;$('pRetailPrice').value=p.retailPrice??p.price??'';$('pWholesalePrice').value=p.wholesalePrice??'';$('pRetailEnabled').checked=p.retailEnabled!==false;$('pWholesaleEnabled').checked=!!p.wholesaleEnabled;$('pEmoji').value=p.emoji;$('pDescription').value=p.description;$('pPreview').src=p.image||'';$('productFormTitle').textContent='পণ্য সম্পাদনা করুন';showTab('productsAdmin',document.querySelector('.tab'));$('productForm').scrollIntoView({behavior:'smooth'})},
 async del(id){if(!confirm('পণ্যটি মুছবেন?'))return;const {error}=await client.from('products').delete().eq('id',id);if(error)return msg(error.message);await loadAdminData();msg('পণ্য মুছে ফেলা হয়েছে')},
 async delCat(id){if(!id)return msg('ক্যাটাগরি আইডি পাওয়া যায়নি');if(!confirm('ক্যাটাগরি মুছবেন?'))return;const {error}=await client.from('categories').delete().eq('id',id);if(error)return msg(error.message);await loadAdminData()},
};
function saveCart(){localStorage.setItem('ph_cart',JSON.stringify(cart));drawCart()}
function drawCart(){if(!$('cartCount'))return;$('cartCount').textContent=cart.reduce((s,x)=>s+x.qty,0);const lines=cart.map(x=>{const p=products.find(y=>String(y.id)===String(x.id));return p?{...p,qty:x.qty,unit_price:Number(x.unit_price??p.retailPrice??p.price),price_type:x.price_type||'retail'}:null}).filter(Boolean);$('cartItems').innerHTML=lines.map(p=>'<div class="orderrow"><b>'+esc2(p.name)+'</b> ('+(p.price_type==='wholesale'?'পাইকারি':'খুচরা')+') × '+p.qty+' — '+money(p.unit_price*p.qty)+' <button class="danger" onclick="window.PH.removeCart(\''+String(p.id)+'\')">বাদ দিন</button></div>').join('')||'<p class="sub">কার্ট খালি।</p>';$('cartTotal').textContent='মোট: '+money(lines.reduce((s,p)=>s+p.unit_price*p.qty,0))}
window.PH.removeCart=id=>{cart=cart.filter(x=>String(x.id)!==String(id));saveCart();drawCart()};
$('checkoutForm').onsubmit=async e=>{e.preventDefault();if(!client)return msg('অনলাইন অর্ডারের জন্য স্টোর সংযোগ প্রয়োজন');if(!cart.length)return msg('কার্ট খালি');const items=cart.map(x=>{const p=products.find(y=>String(y.id)===String(x.id));return p?{product_id:p.id,name:p.name,price:Number(x.unit_price??p.retailPrice??p.price),price_type:x.price_type||'retail',quantity:x.qty}:null}).filter(Boolean);const total=items.reduce((s,x)=>s+x.price*x.quantity,0);
 const {error}=await client.rpc('place_paper_house_order',{p_customer_name:$('buyerName').value.trim(),p_phone:$('buyerPhone').value.trim(),p_address:$('buyerAddress').value.trim(),p_note:$('buyerNote').value.trim(),p_items:cart.map(x=>({product_id:x.id,quantity:x.qty,price:Number(x.unit_price||0),price_type:x.price_type||'retail'}))});if(error)return msg('অর্ডার পাঠানো যায়নি: '+error.message);cart=[];saveCart();e.target.reset();hideModal('cartModal');msg('অর্ডার সফলভাবে গ্রহণ করা হয়েছে! আমরা যোগাযোগ করব।')};
$('categoryForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return;const {error}=await client.from('categories').insert({name:$('cName').value.trim(),emoji:$('cEmoji').value||'📦'});if(error)return msg(error.message);e.target.reset();await loadAdminData();msg('ক্যাটাগরি যোগ হয়েছে')};
$('siteLogo').onchange=e=>{selectedLogo=e.target.files[0]||null;if(selectedLogo)$('logoPreview').src=URL.createObjectURL(selectedLogo)};
$('settingsForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return;try{let logo=settings.logo;if(selectedLogo)logo=await uploadImage(selectedLogo,'branding');const name=$('siteName').value.trim()||'Paper House';const {error}=await client.from('site_settings').upsert({id:1,site_name:name,logo_url:logo});if(error)throw error;settings={name,logo};render();msg('সেটিংস অনলাইনে সংরক্ষিত হয়েছে')}catch(err){msg(err.message)}};
function loadWhatsAppSettingsForm(){if(!$('whatsappForm'))return;$('whatsappEnabled').checked=!!whatsappSettings.enabled;$('whatsappNumber').value=whatsappSettings.number||''}
$('whatsappForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return msg('প্রথমে অ্যাডমিন লগইন করুন');const number=$('whatsappNumber').value.trim();if(number&&!/^\+?[0-9\s()-]{8,20}$/.test(number))return msg('সঠিক WhatsApp নম্বর লিখুন');const enabled=$('whatsappEnabled').checked;const {error}=await client.from('site_settings').update({whatsapp_enabled:enabled,whatsapp_number:number}).eq('id',1);if(error)return msg('সংরক্ষণ হয়নি: '+error.message);whatsappSettings={enabled,number};msg('WhatsApp সেটিংস সংরক্ষণ হয়েছে')};
function addOrdersTab(){if($('ordersAdmin'))return;const tabs=document.querySelector('.tabs'),b=document.createElement('button');b.className='tab';b.textContent='অর্ডার';b.onclick=()=>{showTab('ordersAdmin',b);loadOrders()};tabs.appendChild(b);const panel=document.createElement('div');panel.className='panel';panel.id='ordersAdmin';panel.innerHTML='<h3>গ্রাহকের অর্ডার</h3><div id="ordersList">লোড হচ্ছে…</div>';document.querySelector('.admin').appendChild(panel)}
async function loadOrders(){const {data,error}=await client.from('orders').select('*').order('created_at',{ascending:false}).limit(100);if(error){$('ordersList').textContent=error.message;return}$('ordersList').innerHTML=(data||[]).map(o=>'<div class="orderrow"><b>অর্ডার #'+o.id+'</b> <span class="status">'+esc2(o.status)+'</span><p>'+esc2(o.customer_name)+' · '+esc2(o.phone)+'</p><p>'+esc2(o.address)+'</p><p>'+money(o.total)+'</p><details><summary>পণ্যের বিবরণ</summary><pre>'+esc2(JSON.stringify(o.items,null,2))+'</pre></details><select id="st_'+o.id+'"><option value="pending">নতুন</option><option value="confirmed">নিশ্চিত</option><option value="shipped">পাঠানো হয়েছে</option><option value="delivered">ডেলিভারি সম্পন্ন</option><option value="cancelled">বাতিল</option></select> <button class="secondary" onclick="window.PH.status(\''+o.id+'\')">স্ট্যাটাস আপডেট</button></div>').join('')||'এখনো কোনো অর্ডার নেই।'}
window.PH.status=async id=>{const status=$('st_'+id).value,{error}=await client.from('orders').update({status}).eq('id',id);if(error)return msg(error.message);msg('অর্ডার আপডেট হয়েছে');loadOrders()};
let currentDetailProduct=null;$('detailAddToCart').onclick=()=>{if(!currentDetailProduct)return;const selected=document.querySelector('input[name="detailPriceType"]:checked');if(!selected)return msg('একটি মূল্য নির্বাচন করুন');window.PH.addToCart(currentDetailProduct.id,selected.value);hideModal('productDetailModal')};
init();
})();