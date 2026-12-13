/* Paper House: Supabase-backed storefront. Configure supabase-config.js first. */
(function(){
'use strict';
const cfg=window.PAPER_HOUSE_CONFIG||{};
const statusEl=()=>document.getElementById('backendStatus');
let client=null,user=null,isAdmin=false,products=[],categories=[],cart=JSON.parse(localStorage.getItem('ph_cart')||'[]');
let currentDetailProduct=null,recoveredImageUrl='';
let whatsappSettings={enabled:false,number:''};
let settings={name:'Paper House',logo:''};
let printingServices=[
 {id:'cover',title:'খাতার মলাট প্রিন্টিং',description:'আপনার পছন্দের ডিজাইন, নাম ও প্রতিষ্ঠানের লোগো দিয়ে তৈরি করুন আকর্ষণীয় খাতার মলাট।',image:'assets/printing-cover.svg',enabled:true,sort_order:1,options:[{"id":"school","title":"সাধারণ স্কুল খাতার মলাট","description":"স্কুলের সাধারণ বিষয়ভিত্তিক খাতার জন্য।","image":"assets/cover-sample-school.svg","price":0,"enabled":true},{"id":"institution","title":"প্রতিষ্ঠানের নাম ও লোগোযুক্ত মলাট","description":"স্কুল, কলেজ বা প্রতিষ্ঠানের নাম ও লোগোসহ।","image":"assets/cover-sample-institution.svg","price":0,"enabled":true},{"id":"designed","title":"ডিজাইন করা মলাট","description":"রঙিন আকর্ষণীয় গ্রাফিক্স ও সৃজনশীল নকশা।","image":"assets/cover-sample-designed.svg","price":0,"enabled":true},{"id":"office","title":"অফিস ও হিসাবের খাতার মলাট","description":"অফিস, হিসাব, লেজার ও রেকর্ড খাতার জন্য।","image":"assets/cover-sample-office.svg","price":0,"enabled":true},{"id":"special","title":"ব্যবহারভিত্তিক বিশেষ খাতার মলাট","description":"নির্দিষ্ট কাজ বা বিষয়ের জন্য বিশেষ মলাট।","image":"assets/cover-sample-special.svg","price":0,"enabled":true},{"id":"custom","title":"সম্পূর্ণ কাস্টম মলাট","description":"নিজস্ব লেখা, রং, লোগো ও পছন্দের ডিজাইন।","image":"assets/cover-sample-custom.svg","price":0,"enabled":true}]},
 {id:'exam',title:'পরীক্ষার খাতা প্রিন্টিং',description:'পরীক্ষার খাতার ধরন, পৃষ্ঠা ও প্রিন্টের নমুনা বেছে নিন।',image:'assets/printing-exam.svg',enabled:true,sort_order:2,options:[{"id":"general","title":"সাধারণ পরীক্ষার খাতা","description":"স্কুল, কলেজ ও সাধারণ পরীক্ষার জন্য প্রস্তুত উত্তরপত্র।","image":"assets/exam-general.jpg","price":0,"enabled":true},{"id":"custom","title":"কাস্টম ডিজাইনের পরীক্ষার খাতা","description":"প্রতিষ্ঠানের নাম, লোগো ও নিজস্ব ডিজাইনসহ পরীক্ষার খাতা।","image":"assets/exam-custom.jpg","price":0,"enabled":true},{"id":"pages","title":"পৃষ্ঠা অনুযায়ী পরীক্ষার খাতা","description":"৮, ১২, ১৬, ২০, ২৪ বা ৩২ পৃষ্ঠার খাতা।","image":"assets/exam-pages.jpg","price":0,"enabled":true},{"id":"format","title":"খাতার ভেতরের পৃষ্ঠা অনুযায়ী","description":"এক দাগ, দুই দাগ, মার্জিনসহ অথবা বিশেষ ফরম্যাট।","image":"assets/exam-format.jpg","price":0,"enabled":true},{"id":"bulk","title":"অর্ডারের পরিমাণ অনুযায়ী","description":"১০০, ২০০, ৫০০, ১০০০ বা তার বেশি খাতার অর্ডার।","image":"assets/exam-bulk.svg","price":0,"enabled":true}]},
 {id:'poster',title:'পোস্টার প্রিন্টিং',description:'বিভিন্ন ধরনের পোস্টার প্রিন্টিংয়ের নমুনা বেছে নিন।',image:'assets/printing-poster.svg',enabled:true,sort_order:3,options:[{id:'advertising',title:'বিজ্ঞাপন পোস্টার',description:'দোকান, পণ্য, অফার ও প্রচারণার জন্য।',image:'assets/poster-samples-grid.webp',sample:0,enabled:true},{id:'education',title:'শিক্ষাপ্রতিষ্ঠান পোস্টার',description:'ভর্তি বিজ্ঞপ্তি, স্কুল-কলেজ ও কোচিংয়ের জন্য।',image:'assets/poster-samples-grid.webp',sample:1,enabled:true},{id:'event',title:'অনুষ্ঠান পোস্টার',description:'সাংস্কৃতিক অনুষ্ঠান, মেলা ও বিভিন্ন আয়োজনের জন্য।',image:'assets/poster-samples-grid.webp',sample:2,enabled:true},{id:'awareness',title:'সচেতনতামূলক পোস্টার',description:'পরিবেশ, স্বাস্থ্য ও সামাজিক সচেতনতার জন্য।',image:'assets/poster-samples-grid.webp',sample:3,enabled:true},{id:'social',title:'রাজনৈতিক/সামাজিক পোস্টার',description:'রাজনৈতিক ও সামাজিক প্রচারণার জন্য।',image:'assets/poster-samples-grid.webp',sample:4,enabled:true},{id:'custom',title:'কাস্টম পোস্টার',description:'নিজস্ব ডিজাইন ও পছন্দ অনুযায়ী পোস্টার।',image:'assets/poster-samples-grid.webp',sample:5,enabled:true}]},
 {id:'other',title:'অন্যান্য প্রিন্টিং',description:'বিভিন্ন প্রয়োজনীয় কাগজ ও ডকুমেন্টের সাদা-কালো অথবা রঙিন প্রিন্টিং।',image:'assets/printing-bw.svg',enabled:true,sort_order:4,options:[{id:"visiting-card",title:"ভিজিটিং কার্ড প্রিন্টিং",description:"ব্যক্তিগত ও ব্যবসায়িক পরিচিতি কার্ড।",image:'assets/other-printing-visiting-card.svg',price:0,enabled:true},{id:"flyer",title:"লিফলেট ও প্রচারপত্র",description:"দোকান, প্রতিষ্ঠান ও বিজ্ঞাপনের প্রচারপত্র।",image:'assets/other-printing-flyer.svg',price:0,enabled:true},{id:"brochure",title:"ব্রোশিওর প্রিন্টিং",description:"প্রতিষ্ঠান, পণ্য ও সেবার পরিচিতিমূলক বুকলেট।",image:'assets/other-printing-brochure.svg',price:0,enabled:true},{id:"certificate",title:"সার্টিফিকেট প্রিন্টিং",description:"স্কুল, কোচিং ও বিভিন্ন অনুষ্ঠানের সনদপত্র।",image:'assets/other-printing-certificate.svg',price:0,enabled:true},{id:"invitation",title:"দাওয়াত ও শুভেচ্ছা কার্ড",description:"বিয়ে, জন্মদিন ও বিভিন্ন অনুষ্ঠানের কার্ড।",image:'assets/other-printing-invitation.svg',price:0,enabled:true},{id:"letterhead",title:"লেটারহেড ও খাম প্রিন্টিং",description:"অফিস ও প্রতিষ্ঠানের নিজস্ব নাম-লোগোসহ।",image:'assets/other-printing-letterhead.svg',price:0,enabled:true},{id:"receipt",title:"ক্যাশ মেমো ও রসিদ বই",description:"দোকান, ব্যবসা ও প্রতিষ্ঠানের হিসাবের জন্য।",image:'assets/other-printing-receipt.svg',price:0,enabled:true},{id:"id-card",title:"আইডি কার্ড প্রিন্টিং",description:"স্কুল, কলেজ, অফিস ও প্রতিষ্ঠানের পরিচয়পত্র।",image:'assets/other-printing-id-card.svg',price:0,enabled:true},{id:"sticker",title:"স্টিকার ও লেবেল প্রিন্টিং",description:"পণ্যের নাম, লোগো ও প্যাকেজিংয়ের জন্য।",image:'assets/other-printing-sticker.svg',price:0,enabled:true},{id:"calendar",title:"ক্যালেন্ডার প্রিন্টিং",description:"দেয়াল ও টেবিল ক্যালেন্ডার।",image:'assets/other-printing-calendar.svg',price:0,enabled:true},{id:"forms",title:"ফরম ও আবেদনপত্র প্রিন্টিং",description:"স্কুল, অফিস ও বিভিন্ন প্রতিষ্ঠানের প্রয়োজনীয় ফরম।",image:'assets/other-printing-forms.svg',price:0,enabled:true},{id:"menu",title:"মেনু কার্ড প্রিন্টিং",description:"রেস্টুরেন্ট, ক্যাফে ও খাবারের দোকানের জন্য।",image:'assets/other-printing-menu.svg',price:0,enabled:true},{id:"custom-print",title:"সম্পূর্ণ কাস্টম প্রিন্টিং",description:"তালিকায় নেই এমন প্রিন্টিংয়ের প্রয়োজন লিখে অর্ডার দিন.",image:'assets/other-printing-custom-print.svg',price:0,enabled:true}]}
];
let selectedPrintingService=null;
let categoryServiceOrder=['cutting','printing'];
const $=id=>document.getElementById(id);
const isPageCountCategory=name=>/খাতা|নোটবুক|notebook|কাগজ|paper/i.test(String(name||''));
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
 $('customerNavOpen')?.classList.add('hidden');
 $('customerOpen')?.classList.add('hidden');
 $('logoutBtn')?.classList.toggle('hidden',!loggedIn);
 if($('myOrdersNav'))$('myOrdersNav').classList.remove('hidden');
}
$('myOrdersNav').onclick=showCustomerOrders;
function setupSavedCustomerAccount(){
 let saved=null;try{saved=JSON.parse(localStorage.getItem('ph_customer_account')||'null')}catch(e){}
 if(saved&&(saved.email||saved.phone)){
  const identifier=saved.email||saved.phone;
  $('customerLoginIdentifier').value=identifier;
  $('customerLoginIdentifier').required=false;
  $('customerIdentifierField').classList.add('hidden');
  $('savedCustomerAccount').textContent='সংরক্ষিত অ্যাকাউন্ট: '+identifier;
  $('savedCustomerAccount').classList.remove('hidden');
 }
}
$('showSignup').onclick=e=>{e.preventDefault();$('customerForgotPanel').classList.add('hidden');$('customerSignupPanel').classList.remove('hidden');customerMessage('নতুন অ্যাকাউন্ট তৈরির জন্য নিচের তথ্য পূরণ করুন।')};
 $('showForgotPassword').onclick=e=>{e.preventDefault();$('customerSignupPanel').classList.add('hidden');$('customerForgotPanel').classList.remove('hidden');customerMessage('নাম, আগের মোবাইল নম্বর ও নতুন পাসওয়ার্ড লিখুন।')};
setupSavedCustomerAccount();
function normalizePhone(v){let p=String(v||'').replace(/[\s()-]/g,'');if(/^01[3-9]\d{8}$/.test(p))p='+88'+p;else if(/^8801[3-9]\d{8}$/.test(p))p='+'+p;return p}
function customerMessage(s){$('customerAuthMessage').textContent=s}
 $('customerForgotForm').onsubmit=e=>{e.preventDefault();const name=$('customerForgotName').value.trim(),phone=normalizePhone($('customerForgotPhone').value),password=$('customerForgotNewPassword').value;if(name.length<2)return customerMessage('আপনার পূর্ণ নাম লিখুন');if(!/^\+8801[3-9]\d{8}$/.test(phone))return customerMessage('সঠিক বাংলাদেশি মোবাইল নম্বর দিন');if(password.length<6)return customerMessage('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');customerMessage('মোবাইল OTP যাচাই এখনো চালু হয়নি। নিরাপদভাবে পাসওয়ার্ড পরিবর্তনের জন্য আগে OTP যাচাই চালু করতে হবে।')};
$('customerLoginForm').onsubmit=async e=>{e.preventDefault();if(!client)return customerMessage('ডেটাবেস সংযোগ নেই');const identifier=$('customerLoginIdentifier').value.trim(),password=$('customerLoginPassword').value;let result;if(identifier.includes('@')){result=await client.auth.signInWithPassword({email:identifier.toLowerCase(),password})}else{const phone=normalizePhone(identifier);if(!/^\+8801[3-9]\d{8}$/.test(phone))return customerMessage('সঠিক ইমেইল অথবা বাংলাদেশি মোবাইল নম্বর দিন');try{const response=await fetch(cfg.url+'/functions/v1/customer-login',{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.anonKey,'Authorization':'Bearer '+cfg.anonKey},body:JSON.stringify({phone,password})});const payload=await response.json();if(!response.ok||!payload.access_token)return customerMessage('লগইন হয়নি। নম্বর ও পাসওয়ার্ড মিলিয়ে দেখুন।');result=await client.auth.setSession({access_token:payload.access_token,refresh_token:payload.refresh_token})}catch(err){return customerMessage('মোবাইল লগইন সার্ভার এখনো চালু হয়নি। সেটআপ সম্পন্ন করতে হবে।')}}if(result.error)return customerMessage('লগইন হয়নি। ইমেইল/নম্বর ও পাসওয়ার্ড মিলিয়ে দেখুন।');hideModal('customerModal');user=result.data?.user|| (await client.auth.getUser()).data.user;updateCustomerUI();await refreshCustomerOrders();msg('কাস্টমার হিসেবে লগইন সফল হয়েছে')};
$('customerSignupForm').onsubmit=async e=>{e.preventDefault();if(!client)return customerMessage('ডেটাবেস সংযোগ নেই');const phone=normalizePhone($('customerSignupPhone').value),email=$('customerSignupEmail').value.trim().toLowerCase(),name=$('customerSignupName').value.trim(),password=$('customerSignupPassword').value;if(!/^\+8801[3-9]\d{8}$/.test(phone))return customerMessage('সঠিক বাংলাদেশি মোবাইল নম্বর দিন');if(name.length<2)return customerMessage('অ্যাকাউন্ট খোলার জন্য আপনার পূর্ণ নাম লিখুন');if(password.length<6)return customerMessage('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');const {data,error}=await client.auth.signUp({email,password,options:{data:{phone,full_name:name,account_type:'customer'}}});if(error)return customerMessage(error.message.includes('already registered')?'এই ইমেইল দিয়ে আগে অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।':error.message);localStorage.setItem('ph_customer_account',JSON.stringify({email,phone}));if(data.session){user=data.session.user;updateCustomerUI();await refreshCustomerOrders();hideModal('customerModal');} $('customerLoginIdentifier').value=email;$('customerLoginIdentifier').required=false;$('customerIdentifierField').classList.add('hidden');$('savedCustomerAccount').textContent='সংরক্ষিত অ্যাকাউন্ট: '+email;$('savedCustomerAccount').classList.remove('hidden');$('customerSignupPanel').classList.add('hidden');$('customerLoginPassword').value='';customerMessage(data.session?'অ্যাকাউন্ট তৈরি হয়েছে এবং আপনি লগইন হয়েছেন। পরেরবার এই ব্রাউজারে স্বয়ংক্রিয়ভাবে লগইন থাকবে।':'অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল যাচাই সম্পন্ন করে প্রথমবার লগইন করুন; এরপর এই ব্রাউজারে লগইন সংরক্ষিত থাকবে।')};
$('cartOpen').onclick=()=>{drawCart();showModal('cartModal')};
function renderMultiProductPicker(){
 const q=String($('multiProductSearch').value||'').trim().toLocaleLowerCase();
 const list=products.filter(p=>String(p.name||'').toLocaleLowerCase().includes(q));
 $('multiProductList').innerHTML=list.map(p=>'<div class="orderrow" style="display:flex;align-items:center;gap:10px"><input type="checkbox" class="multi-product-check" value="'+esc2(String(p.id))+'" style="width:20px;height:20px"><div style="flex:1;min-width:0"><b>'+esc2(p.name)+'</b><div class="sub">'+money(p.retailPrice??p.price??0)+'</div></div><input class="multi-product-qty" data-qty-for="'+esc2(String(p.id))+'" type="number" min="1" step="1" value="1" style="width:76px" aria-label="পরিমাণ"></div>').join('')||'<p class="sub">কোনো পণ্য পাওয়া যায়নি।</p>';
}
$('openMultiSelect').onclick=()=>{ $('multiProductSearch').value='';renderMultiProductPicker();showModal('multiSelectModal')};
$('multiProductSearch').addEventListener('input',renderMultiProductPicker);
$('addSelectedProducts').onclick=()=>{
 const selected=Array.from(document.querySelectorAll('.multi-product-check:checked'));
 if(!selected.length)return msg('অন্তত একটি পণ্য নির্বাচন করুন');
 for(const check of selected){
  const id=check.value,qtyInput=document.querySelector('[data-qty-for="'+CSS.escape(id)+'"]'),qty=Number(qtyInput?.value);
  if(!Number.isSafeInteger(qty)||qty<1)return msg('প্রতিটি পণ্যের সঠিক পরিমাণ দিন');
 }
 for(const check of selected){
  const id=check.value,qty=Number(document.querySelector('[data-qty-for="'+CSS.escape(id)+'"]').value);
  window.PH.addToCart(id,'retail',qty);
 }
 hideModal('multiSelectModal');drawCart();showModal('cartModal');msg(selected.length+'টি পণ্য অর্ডারে যোগ হয়েছে');
};
$('logoutBtn').onclick=async()=>{if(client)await client.auth.signOut();user=null;isAdmin=false;$('admin').classList.remove('logged-in');updateCustomerUI();msg('লগআউট হয়েছে')};
function setStatus(s){if(statusEl())statusEl().textContent=s}
async function init(){
 if(!cfg.url||!cfg.anonKey||cfg.url.includes('YOUR_')||!window.supabase){setStatus('ডেটাবেস সংযোগ নেই — ডেমো পণ্য দেখানো হচ্ছে।');$('admin').classList.remove('logged-in');render();return}
 client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 try{const {data,error}=await client.from('site_settings').select('*').eq('id',1).maybeSingle();if(!error&&data){settings={name:data.site_name||'Paper House',logo:data.logo_url||''};categoryServiceOrder=Array.isArray(data.category_service_order)?data.category_service_order.filter(x=>typeof x==='string'):['cutting','printing'];if(Array.isArray(data.printing_services)&&data.printing_services.length){const defaults=printingServices.slice();const saved=data.printing_services.map(x=>{const def=defaults.find(d=>d.id===x.id);if(!def)return x;if(x.id==='cover'){const prior=Array.isArray(x.options)?x.options:[];return {...def,...x,description:def.description,options:def.options.map(o=>{const savedOption=prior.find(p=>p.id===o.id)||{};return {...o,...savedOption,image:savedOption.image||o.image}})}}return (x.id==='exam'||x.id==='poster')?{...def,...x,options:Array.isArray(x.options)&&x.options.length?x.options.map(o=>({...o,image:({'assets/exam-general.svg':'assets/exam-general.jpg','assets/exam-custom.svg':'assets/exam-custom.jpg','assets/exam-pages.svg':'assets/exam-pages.jpg','assets/exam-format.svg':'assets/exam-format.jpg'}[o.image]||o.image)})):(def.options||[])}:x.id==='other'?{...def,...x,options:def.options.map(o=>{const p=(Array.isArray(x.options)?x.options:[]).find(v=>String(v.id)===String(o.id))||{};return {...o,...p,image:p.image||o.image}})}:x});printingServices=[...saved,...defaults.filter(d=>!saved.some(x=>String(x.id)===String(d.id)))];}whatsappSettings={enabled:!!data.whatsapp_enabled,number:data.whatsapp_number||''};}
 await loadPublicData();const {data:s}=await client.auth.getSession();if(s.session){user=s.session.user;await checkAdmin()}setStatus('অনলাইন স্টোর সংযুক্ত ✓');client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;if(!user){isAdmin=false;$('admin').classList.remove('logged-in')}updateCustomerUI();if(user)setTimeout(refreshCustomerOrders,0);setTimeout(checkAdmin,0)});
 }catch(e){setStatus('সংযোগ সমস্যা: '+e.message)}
}
async function loadPublicData(){
 const [pr,cr]=await Promise.all([client.from('products').select('*').order('created_at',{ascending:false}),client.from('categories').select('*').order('sort_order')]);
 if(pr.error){
  setStatus('পণ্য লোডে ডেটাবেস সমস্যা: '+pr.error.message);
  try{const cached=JSON.parse(localStorage.getItem('ph_products')||'null');if(Array.isArray(cached)&&cached.length)products=cached}catch(e){}
 }else if(pr.data?.length){
  products=pr.data.map(p=>({id:p.id,name:p.name,category:p.category_name,price:Number(p.retail_price??p.price??0),retailPrice:Number(p.retail_price??p.price??0),wholesalePrice:Number(p.wholesale_price??0),retailEnabled:p.retail_enabled??true,wholesaleEnabled:p.wholesale_enabled??false,emoji:p.emoji||'📦',description:p.description||'',image:p.image_url||'',stock:Number(p.stock_quantity??0),pageCount:Number(p.page_count??0)||null}));
 }else{
  try{const cached=JSON.parse(localStorage.getItem('ph_products')||'null');if(Array.isArray(cached)&&cached.length){products=cached;setStatus('ডেটাবেসে পণ্য পাওয়া যায়নি; এই ডিভাইসে সংরক্ষিত পণ্য দেখানো হচ্ছে।')}}catch(e){}
 }
 if(cr.error){setStatus('ক্যাটাগরি লোডে সমস্যা: '+cr.error.message);try{const cached=JSON.parse(localStorage.getItem('ph_categories')||'null');if(Array.isArray(cached)&&cached.length)categories=cached}catch(e){}}
 else if(cr.data?.length)categories=cr.data.map((c,i)=>({id:c.id,name:c.name,emoji:c.emoji||'📦',unit:c.stock_unit||'পিস',sort_order:Number(c.sort_order??i+1)}));
 else {
  const defaults=[{name:'কাগজ ও বোর্ড',emoji:'📄',unit:'রিম'},{name:'খাতা ও নোটবুক',emoji:'📒',unit:'পিস'},{name:'কলম ও পেন্সিল',emoji:'🖊️',unit:'পিস'},{name:'আর্ট ও ক্রাফট',emoji:'🎨',unit:'পিস'},{name:'স্কুল সামগ্রী',emoji:'🎒',unit:'পিস'},{name:'অফিস স্টেশনারি',emoji:'📎',unit:'পিস'},{name:'ফাইল ও ফোল্ডার',emoji:'🗂️',unit:'পিস'},{name:'অন্যান্য',emoji:'✨',unit:'পিস'}];
  const names=[...new Set(products.map(p=>String(p.category||'').trim()).filter(Boolean))];
  names.forEach(name=>{if(!defaults.some(c=>c.name===name))defaults.push({name,emoji:'📦',unit:name.includes('কাগজ')?'রিম':'পিস'})});
  categories=defaults.map((c,i)=>({id:'derived-'+i,...c}));
 }
 render();$('siteName').value=settings.name;$('logoPreview').src=settings.logo||'';
}
async function checkAdmin(){
 if(!client||!user)return;
 const {data,error}=await client.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 isAdmin=!!data&&!error;$('admin').classList.toggle('logged-in',isAdmin);updateCustomerUI();
 
 if(isAdmin){setStatus('অ্যাডমিন হিসেবে লগইন: '+user.email);renderAdminServiceOrder();await loadAdminData();loadPrintingAdminForm();loadWhatsAppSettingsForm();addOrdersTab();addStockTab();addCuttingOrdersTab();addRecoveredImagesTab();addCustomerManagementTab()}
}
async function loadAdminData(){const {data,error}=await client.from('products').select('*').order('created_at',{ascending:false});if(error){setStatus('অ্যাডমিন পণ্য লোডে সমস্যা: '+error.message);try{const cached=JSON.parse(localStorage.getItem('ph_products')||'null');if(Array.isArray(cached)&&cached.length)products=cached}catch(e){}}else if(data?.length)products=data.map(p=>({id:p.id,name:p.name,category:p.category_name,price:Number(p.retail_price??p.price??0),retailPrice:Number(p.retail_price??p.price??0),wholesalePrice:Number(p.wholesale_price??0),retailEnabled:p.retail_enabled??true,wholesaleEnabled:p.wholesale_enabled??false,emoji:p.emoji||'📦',description:p.description||'',image:p.image_url||'',stock:Number(p.stock_quantity??0)}));const {data:c,error:ce}=await client.from('categories').select('*').order('sort_order');if(ce){setStatus('ক্যাটাগরি লোডে সমস্যা: '+ce.message)}else if(c?.length){categories=c.map((x,i)=>({id:x.id,name:x.name,emoji:x.emoji||'📦',unit:x.stock_unit||'পিস',sort_order:Number(x.sort_order??i+1)}))}else {const defaults=[{name:'কাগজ ও বোর্ড',emoji:'📄',stock_unit:'রিম',sort_order:1},{name:'খাতা ও নোটবুক',emoji:'📒',stock_unit:'পিস',sort_order:2},{name:'কলম ও পেন্সিল',emoji:'🖊️',stock_unit:'পিস',sort_order:3},{name:'আর্ট ও ক্রাফট',emoji:'🎨',stock_unit:'পিস',sort_order:4},{name:'স্কুল সামগ্রী',emoji:'🎒',stock_unit:'পিস',sort_order:5},{name:'অফিস স্টেশনারি',emoji:'📎',stock_unit:'পিস',sort_order:6},{name:'ফাইল ও ফোল্ডার',emoji:'🗂️',stock_unit:'পিস',sort_order:7},{name:'অন্যান্য',emoji:'✨',stock_unit:'পিস',sort_order:8}];const usedNames=[...new Set(products.map(p=>String(p.category||'').trim()).filter(Boolean))];usedNames.forEach(name=>{if(!defaults.some(c=>c.name===name))defaults.push({name,emoji:'📦',stock_unit:name.includes('কাগজ')?'রিম':'পিস',sort_order:defaults.length+1})});if(isAdmin){const {data:created,error:createError}=await client.from('categories').insert(defaults).select();if(!createError&&created?.length)categories=created.map((x,i)=>({id:x.id,name:x.name,emoji:x.emoji||'📦',unit:x.stock_unit||'পিস',sort_order:Number(x.sort_order??i+1)}));else{categories=defaults.map((x,i)=>({id:'pending-'+i,name:x.name,emoji:x.emoji,unit:x.stock_unit}));if(createError)setStatus('ক্যাটাগরি তৈরি হয়নি: '+createError.message)}}else categories=defaults.map((x,i)=>({id:'derived-'+i,name:x.name,emoji:x.emoji,unit:x.stock_unit}))}render()}
async function seedNotebookProducts(){
 const category=categories.find(c=>String(c.name||'').trim()==='খাতা ও নোটবুক');
 if(!category)return;
 const specs=[
  {type:'বাংলা',size:'ছোট',pages:'৪০–৬০',price:100},
  {type:'বাংলা',size:'বড়',pages:'৮০–২০০',price:150},
  {type:'অংক/গণিত',size:'ছোট',pages:'৪০–৬০',price:100},
  {type:'অংক/গণিত',size:'বড়',pages:'৮০–২০০',price:150},
  {type:'ইংরেজি',size:'ছোট',pages:'৪০–৬০',price:100},
  {type:'ইংরেজি',size:'বড়',pages:'৮০–২০০',price:150}
 ];
 const existing=new Set(products.filter(p=>String(p.category||'').trim()==='খাতা ও নোটবুক').map(p=>String(p.name||'').trim()));
 const rows=specs.filter(x=>!existing.has(x.type+' খাতা ('+x.size+')')).map(x=>({
  name:x.type+' খাতা ('+x.size+')',category_name:'খাতা ও নোটবুক',
  stock_quantity:100,price:x.price,retail_price:x.price,wholesale_price:0,
  retail_enabled:true,wholesale_enabled:false,emoji:'📒',
  description:'পৃষ্ঠা: '+x.pages+' পৃষ্ঠা। '+x.size+' আকারের '+x.type+' লেখার খাতা।',
  image_url:'',active:true
 }));
 if(!rows.length)return;
 const {data,error}=await client.from('products').insert(rows).select('*');
 if(error){setStatus('খাতার পণ্য তৈরি হয়নি: '+error.message);return}
 (data||[]).forEach(p=>products.unshift({id:p.id,name:p.name,category:p.category_name,price:Number(p.retail_price??p.price??0),retailPrice:Number(p.retail_price??p.price??0),wholesalePrice:Number(p.wholesale_price??0),retailEnabled:p.retail_enabled??true,wholesaleEnabled:p.wholesale_enabled??false,emoji:p.emoji||'📒',description:p.description||'',image:p.image_url||'',stock:Number(p.stock_quantity??0)}));
}
async function uploadImage(file,folder){
 if(!file)return null;if(!file.type.startsWith('image/'))throw Error('শুধু ছবি আপলোড করা যাবে');if(file.size>5*1024*1024)throw Error('ছবির সাইজ ৫ MB-এর কম হতে হবে');
 const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase()||'jpg',path=folder+'/'+crypto.randomUUID()+'.'+ext;
 const {error}=await client.storage.from('product-images').upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;
 const {data}=client.storage.from('product-images').getPublicUrl(path);return data.publicUrl;
}
function unitFor(category){const c=categories.find(x=>x.name===category);return String(category||'').includes('কাগজ')?'রিম':(c?.unit||'পিস')}
function refreshProductSearchSuggestions(){
 const input=$('search'),box=$('productSearchSuggestions');if(!input||!box)return;
 const query=String(input.value||'').trim().toLocaleLowerCase();
 const matches=products.filter(p=>{const name=String(p.name||'').trim();return name&&(!query||name.toLocaleLowerCase().includes(query))});
 const unique=new Map();matches.forEach(p=>{const key=String(p.id??p.name);if(!unique.has(key))unique.set(key,p)});
 const list=Array.from(unique.values());
 box.innerHTML=list.map(p=>'<button type="button" data-search-product="'+esc2(String(p.id))+'"><span>'+esc2(p.name)+'</span><small>'+esc2(p.category||'')+'</small></button>').join('')||'<div style="padding:10px 12px;color:#777">কোনো পণ্য পাওয়া যায়নি</div>';
 box.classList.remove('hidden');
}
const productSearch=$('search'),productSuggestions=$('productSearchSuggestions');
if(productSearch&&productSuggestions&&!productSearch.dataset.autocompleteReady){
 productSearch.dataset.autocompleteReady='1';
 productSearch.addEventListener('focus',refreshProductSearchSuggestions);
 productSearch.addEventListener('input',refreshProductSearchSuggestions);
 productSuggestions.addEventListener('mousedown',event=>{if(event.target.closest('button'))event.preventDefault()});
 productSuggestions.addEventListener('click',event=>{
  const option=event.target.closest('[data-search-product]');if(!option)return;
  const chosen=products.find(p=>String(p.id)===option.getAttribute('data-search-product'));if(!chosen)return;
  productSearch.value=chosen.name;productSuggestions.classList.add('hidden');renderProducts();
  $('products').scrollIntoView({behavior:'smooth',block:'start'});
 });
 document.addEventListener('click',event=>{if(!event.target.closest('.product-search-wrap'))productSuggestions.classList.add('hidden')});
 productSearch.addEventListener('keydown',event=>{if(event.key==='Escape')productSuggestions.classList.add('hidden')});
}
function renderProducts(){
 const q=String($('search').value||'').toLocaleLowerCase(),cat=String($('filter').value||'').trim();
 const arr=products.filter(p=>(String(p.name||'')+' '+String(p.description||'')).toLocaleLowerCase().includes(q)&&(!cat||String(p.category||'').trim()===cat));
 $('productGrid').innerHTML=arr.map(p=>'<article class="product" role="button" tabindex="0" data-product-id="'+esc2(String(p.id))+'"><div class="photo">'+(p.image?'<img src="'+esc2(p.image)+'" alt="'+esc2(p.name)+'" loading="lazy">':esc2(p.emoji||'📦'))+'</div>'+'<div class="pbody"><span class="tag">'+esc2(p.category||'অন্যান্য')+'</span><h3>'+esc2(p.name)+'</h3><div class="productfoot"><span class="price">'+money(p.retailPrice??p.price??0)+'</span></div></div></article>').join('')||'<div class="empty">এই মুহূর্তে কোনো পণ্য পাওয়া যায়নি।</div>';
 $('productGrid').querySelectorAll('[data-product-id]').forEach(card=>{
  const open=()=>window.PH.showDetail(card.getAttribute('data-product-id'));
  card.addEventListener('click',open);
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 });
 if(productSuggestions&&!productSuggestions.classList.contains('hidden'))refreshProductSearchSuggestions();
}
function render(){
 $('brandName').textContent=settings.name;$('footerName').textContent=settings.name;document.title=settings.name+' — রঙিন স্টেশনারি শপ';
 const logo=$('brandLogo'),icon=$('brandIcon');if(settings.logo){logo.src=settings.logo;logo.classList.remove('hidden');icon.classList.add('hidden')}else{logo.classList.add('hidden');icon.classList.remove('hidden')}
 renderPrintingServices();
 $('categoryGrid').innerHTML=getAdminCategoryItems().map(item=>item.type==='category'?'<div class="cat" role="button" tabindex="0" data-category="'+esc2(String(item.title||''))+'"><span>'+esc2(item.icon||'📦')+'</span>'+esc2(item.title||'')+'</div>':item.key==='service:cutting'?'<a class="home-benefit category-cutting-card" href="#paperCutting"><span class="benefit-icon">✂️</span><span><b>কাস্টম পেপার কাটিং</b><small>নিজের মাপে কাটিংয়ের অনুরোধ</small></span><span class="benefit-arrow">↗</span></a>':'<a class="home-benefit printing-category-card" href="#printingServices"><span class="benefit-icon">🖨️</span><span><b>আমাদের প্রিন্টিং সার্ভিস</b><small>সব ধরনের প্রিন্টিং অপশন</small></span><span class="benefit-arrow">↗</span></a>').join('');
 $('categoryGrid').querySelectorAll('[data-category]').forEach(card=>{
  const choose=()=>window.chooseCategory(card.getAttribute('data-category'));
  card.addEventListener('click',choose);
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 });
 const f=$('filter'),old=String(f.value||'');
 f.innerHTML='<option value="">সব ক্যাটাগরি</option>'+categories.map(c=>'<option value="'+esc2(String(c.name||''))+'">'+esc2(c.name||'')+'</option>').join('');
 f.value=categories.some(c=>String(c.name||'')===old)?old:'';
 renderProducts();
 $('pCategory').innerHTML=categories.map(c=>'<option value="'+esc2(String(c.name||''))+'">'+esc2(c.name||'')+'</option>').join('');
 $('pCategory').onchange=()=>{$('pPageCountField').hidden=!isPageCountCategory($('pCategory').value);if($('pPageCountField').hidden)$('pPageCount').value='';};$('pPageCountField').hidden=!isPageCountCategory($('pCategory').value);
 if(isAdmin){$('adminProducts').innerHTML=products.map(p=>'<article class="admin-product-card" role="button" tabindex="0" aria-label="'+esc2(p.name)+' সম্পাদনা" onclick="window.PH.edit(\''+esc2(String(p.id))+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();window.PH.edit(\''+esc2(String(p.id))+'\')}">'+(p.image?'<img src="'+esc2(p.image)+'" alt="'+esc2(p.name)+'" loading="lazy">':'<div class="admin-product-emoji">'+esc2(p.emoji||'📦')+'</div>')+'<div class="admin-product-name">'+esc2(p.name)+'</div><div class="admin-product-meta">'+esc2(p.category)+'</div><div class="admin-product-price">'+money(p.price)+'</div><div class="admin-product-meta">স্টক: '+Number(p.stock||0).toLocaleString('bn-BD')+' '+esc2(unitFor(p.category))+'</div><div class="admin-product-actions"><button type="button" class="secondary" onclick="event.stopPropagation();window.PH.edit(\''+esc2(String(p.id))+'\')">এডিট</button><button type="button" class="danger" onclick="event.stopPropagation();window.PH.del(\''+esc2(String(p.id))+'\')">মুছুন</button></div></article>').join('')||'<div class="empty">কোনো পণ্য নেই</div>';
 $('adminCategories').innerHTML=getAdminCategoryItems().map((item,i,all)=>'<div class="admin-category-row" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;margin:8px 0;border:1px solid #e8e2f2;border-radius:12px;background:#fff"><span style="flex:1;min-width:130px">'+item.icon+' '+esc2(item.title)+(item.type==='category'?' — '+esc2(item.unit||'পিস'):'')+'</span><button type="button" class="secondary" '+(i===0?'disabled':'')+' aria-label="উপরে নিন" data-key="'+item.key+'" onclick="window.PH.moveUnifiedAdminOption(this.dataset.key,-1)">↑ আগে</button><button type="button" class="secondary" '+(i===all.length-1?'disabled':'')+' aria-label="নিচে নিন" data-key="'+item.key+'" onclick="window.PH.moveUnifiedAdminOption(this.dataset.key,1)">↓ পরে</button>'+(item.type==='category'?'<button type="button" class="danger" data-id="'+String(item.id||'')+'" onclick="window.PH.delCat(this.dataset.id)">মুছুন</button>':item.key==='service:cutting'?'<button type="button" class="secondary" data-panel="cuttingAdmin" onclick="window.showTab(this.dataset.panel)">কাটিং অর্ডার</button>':'<button type="button" class="secondary" data-panel="printingAdmin" onclick="window.showTab(this.dataset.panel)">সার্ভিস সম্পাদনা</button>')+'</div>').join('');}
 $('year').textContent=new Date().getFullYear();drawCart();
}
window.chooseCategory=function(category){
 // Switching to a product category closes any previously opened service section.
 if(location.hash==='#printingServices'||location.hash==='#paperCutting'){
  history.replaceState(null,'',location.pathname+location.search);
 }
 const name=String(category||'').trim(),filter=$('filter');
 filter.value=Array.from(filter.options).some(o=>o.value===name)?name:'';
 renderProducts();
 $('products').scrollIntoView({behavior:'smooth',block:'start'});
};
window.renderProducts=renderProducts;
let selectedProductImage=null,selectedLogo=null;
function resetProductForm(){
 const form=$('productForm');if(!form)return;
 form.reset();
 $('editId').value='';
 $('pPreview').removeAttribute('src');
 $('pPageCount').value='';$('pPageCountField').hidden=!isPageCountCategory($('pCategory').value);
 selectedProductImage=null;recoveredImageUrl='';
 $('productFormTitle').textContent='নতুন পণ্য যোগ করুন';
 if($('pCategory').options.length)$('pCategory').selectedIndex=0;
}
window.resetProductForm=resetProductForm;
$('pImage').onchange=e=>{selectedProductImage=e.target.files[0]||null;if(selectedProductImage)$('pPreview').src=URL.createObjectURL(selectedProductImage)};
let productSaveInProgress=false;
$('productForm').onsubmit=async e=>{e.preventDefault();if(productSaveInProgress)return;if(!isAdmin)return msg('প্রথমে অ্যাডমিন লগইন করুন');productSaveInProgress=true;const submitButton=$('productForm').querySelector('button[type="submit"]');if(submitButton){submitButton.disabled=true;submitButton.textContent='সংরক্ষণ হচ্ছে...'}try{
 const id=$('editId').value,old=products.find(p=>String(p.id)===id),name=$('pName').value.trim(),category=$('pCategory').value;if(!name)throw Error('পণ্যের নাম লিখুন');
 if(!id){const {data:matches,error:duplicateError}=await client.from('products').select('id').ilike('name',name).eq('category_name',category).limit(1);if(duplicateError)throw duplicateError;if(matches?.length)throw Error('এই ক্যাটাগরিতে একই নামের পণ্য আগে থেকেই আছে। তালিকা থেকে পণ্যটি এডিট করুন।')}
 let image=old?.image||recoveredImageUrl||'';if(selectedProductImage){image=await uploadImage(selectedProductImage,'products');recoveredImageUrl=''}
 const retailPrice=Number($('pRetailPrice').value||0);if(retailPrice<=0)throw Error('খুচরা মূল্য লিখুন');const pageCount=isPageCountCategory(category)?(Number($('pPageCount').value)||null):null;if(pageCount!==null&&(!Number.isSafeInteger(pageCount)||pageCount<1))throw Error('সঠিক পৃষ্ঠা সংখ্যা লিখুন');const payload={name,category_name:category,page_count:pageCount,stock_quantity:Number($('pStock').value||0),price:retailPrice,retail_price:retailPrice,wholesale_price:0,retail_enabled:true,wholesale_enabled:false,emoji:$('pEmoji').value||'📦',description:$('pDescription').value,image_url:image,active:true};
 const result=id?await client.from('products').update(payload).eq('id',id):await client.from('products').insert(payload);if(result.error)throw result.error;
 selectedProductImage=null;recoveredImageUrl='';resetProductForm();await loadAdminData();msg('পণ্য অনলাইনে সংরক্ষিত হয়েছে');
 }catch(err){msg('সংরক্ষণ হয়নি: '+err.message)}finally{productSaveInProgress=false;if(submitButton){submitButton.disabled=false;submitButton.textContent='💾 সংরক্ষণ করুন'}}};

window.PH={
  moveAdminServiceOrder,
 async moveCategory(id,direction){return moveUnifiedAdminOption('category:'+String(id),direction)},
 async moveUnifiedAdminOption(key,direction){return moveUnifiedAdminOption(key,direction)},
 recoveredImages:[],
 useRecoveredImage(index){const url=this.recoveredImages[index];if(!url)return msg('ছবিটি পাওয়া যায়নি');recoveredImageUrl=url;selectedProductImage=null;$('pImage').value='';$('pPreview').src=url;$('editId').value='';$('pName').value='';$('pStock').value='';$('pRetailPrice').value='';$('pPageCount').value='';$('pDescription').value='';$('productFormTitle').textContent='পুরোনো ছবি দিয়ে নতুন পণ্য যোগ করুন';window.showTab('productsAdmin',document.querySelector('.tab'));$('productForm').scrollIntoView({behavior:'smooth'});msg('ছবি নির্বাচন হয়েছে। এখন পণ্যের তথ্য পূরণ করুন।')},
 showDetail(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;currentDetailProduct=p;$('detailTitle').textContent=p.name;$('detailStock').textContent='';$('detailStock').hidden=true;$('detailQuantity').value='1';const needsPages=isPageCountCategory(p.category),fixedPages=Number(p.pageCount||0);$('detailPageCountField').hidden=!needsPages;$('detailPageCount').readOnly=fixedPages>0;$('detailPageCount').value=fixedPages>0?String(fixedPages):'';$('detailPageCountField').querySelector('label').textContent=fixedPages>0?'প্রতি খাতায় নির্ধারিত পৃষ্ঠা সংখ্যা':'প্রতি খাতায় কত পৃষ্ঠা চান?';$('detailPageCount').placeholder=fixedPages>0?'অ্যাডমিন নির্ধারিত':'যেমন: ৮০';$('detailImage').src=p.image||'';$('detailImage').alt=p.name;$('detailDescription').textContent=p.description||'পণ্যের বিবরণ দেওয়া হয়নি।';const retailPrice=Number(p.retailPrice??p.price??0),options=[];if(retailPrice>0)options.push('<div class="price-option"><label>খুচরা মূল্য</label><strong>'+money(retailPrice)+'</strong></div>');const phone=String(whatsappSettings.number||'').replace(/[^0-9]/g,'').replace(/^0/,'880');const inquiry='আসসালামু আলাইকুম, Paper House থেকে '+p.name+' পণ্যটি পাইকারি দামে নিতে চাই। অনুগ্রহ করে পাইকারি মূল্য ও বিস্তারিত জানাবেন।';const wa=phone?'<a class="primary wholesale-whatsapp-link" href="https://wa.me/'+phone+'?text='+encodeURIComponent(inquiry)+'" target="_blank" rel="noopener">পাইকারি মূল্য — WhatsApp</a>':'<button class="secondary wholesale-whatsapp-link" type="button" id="wholesaleWhatsAppMissing">পাইকারি মূল্য — WhatsApp</button>';$('detailPrices').innerHTML=options.join('')+'<div class="price-option wholesale-price-option"><label>পাইকারি মূল্য</label>'+wa+'</div>';$('detailAddToCart').disabled=retailPrice<=0||Number(p.stock||0)<=0;if($('wholesaleWhatsAppMissing'))$('wholesaleWhatsAppMissing').onclick=()=>msg('অ্যাডমিন প্যানেলের WhatsApp সেটিংসে আগে নম্বর সংরক্ষণ করুন।');updateDetailPurchaseTotal();showModal('productDetailModal')},
 addToCart(id,priceType,quantity=1,pageCount=null){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const qty=Number(quantity);if(!Number.isSafeInteger(qty)||qty<1)return msg('সঠিক পরিমাণ নির্বাচন করুন');const type=priceType||'retail',price=type==='wholesale'?Number(p.wholesalePrice||0):Number(p.retailPrice??p.price??0);const effectivePageCount=pageCount||p.pageCount||null;const item=cart.find(x=>String(x.id)===String(id)&&x.price_type===type);if(item){item.qty+=qty;if(effectivePageCount)item.page_count=effectivePageCount;}else cart.push({id:p.id,qty,price_type:type,unit_price:price,page_count:effectivePageCount});saveCart();msg('পণ্য যোগ হয়েছে')},
 edit(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;$('editId').value=p.id;$('pName').value=p.name;$('pCategory').value=p.category;$('pStock').value=p.stock??0;$('pRetailPrice').value=p.retailPrice??p.price??'';$('pPageCount').value=p.pageCount??'';$('pPageCountField').hidden=!isPageCountCategory(p.category);$('pEmoji').value=p.emoji;$('pDescription').value=p.description;$('pPreview').src=p.image||'';$('productFormTitle').textContent='পণ্য সম্পাদনা করুন';window.showTab('productsAdmin',document.querySelector('.tab'));$('productForm').scrollIntoView({behavior:'smooth'})},
 async del(id){if(!isAdmin)return msg('অ্যাডমিন অনুমতি প্রয়োজন');if(!confirm('পণ্যটি মুছবেন?'))return;try{const {error}=await client.from('products').delete().eq('id',id);if(error)throw error;const {data:stillThere,error:verifyError}=await client.from('products').select('id').eq('id',id).maybeSingle();if(verifyError)throw verifyError;if(stillThere)return msg('পণ্যটি মোছা যায়নি। Supabase SQL Editor-এ products DELETE RLS Policy চালু করতে হবে।');products=products.filter(p=>String(p.id)!==String(id));render();await loadAdminData();msg('পণ্য সফলভাবে মুছে ফেলা হয়েছে')}catch(err){msg('পণ্য মোছা যায়নি: '+err.message)}},
 async delCat(id){
  if(!id)return msg('ক্যাটাগরি আইডি পাওয়া যায়নি');
  const category=categories.find(c=>String(c.id)===String(id));if(!category)return msg('ক্যাটাগরি পাওয়া যায়নি');
  const {count,error:countError}=await client.from('products').select('id',{count:'exact',head:true}).eq('category_name',category.name);
  if(countError)return msg('পণ্য যাচাই করা যায়নি: '+countError.message);
  if(count>0)return msg('এই ক্যাটাগরিতে '+count+'টি পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে দিন।');
  if(!confirm('“'+category.name+'” ক্যাটাগরিটি মুছবেন?'))return;
  const {error}=await client.from('categories').delete().eq('id',id);
  if(error)return msg('ক্যাটাগরি মোছা যায়নি: '+error.message);
  await loadAdminData();msg('ক্যাটাগরি মুছে ফেলা হয়েছে');
 },
};
// Product edit/delete buttons use direct handlers for reliable desktop clicks.

function saveCart(){localStorage.setItem('ph_cart',JSON.stringify(cart));drawCart()}
function drawCart(){if(!$('cartCount'))return;const totalCartQty=cart.reduce((s,x)=>s+x.qty,0);$('cartCount').textContent=totalCartQty;$('cartOpen').classList.toggle('has-items',totalCartQty>0);const lines=cart.map(x=>{const p=products.find(y=>String(y.id)===String(x.id));return p?{...p,qty:x.qty,unit_price:Number(x.unit_price??p.retailPrice??p.price),price_type:x.price_type||'retail'}:null}).filter(Boolean);$('cartItems').innerHTML=lines.map(p=>'<article class="cart-product"><img class="cart-product-image" src="'+esc2(p.image||'')+'" alt="'+esc2(p.name)+'" onerror="this.style.visibility=\'hidden\'"><div><div class="cart-product-name">'+esc2(p.name)+'</div><div class="cart-product-price">'+money(p.unit_price)+' / '+esc2(unitFor(p.category))+'</div><div class="cart-product-line">'+(p.price_type==='wholesale'?'পাইকারি':'খুচরা')+' · মোট '+money(p.unit_price*p.qty)+(p.page_count?'<div class="cart-product-line">প্রতি খাতায় পৃষ্ঠা: '+p.page_count+'</div>':'')+'</div><div class="cart-qty"><button type="button" aria-label="পরিমাণ কমান" onclick="window.PH.updateCartQty(\''+String(p.id)+'\',-1)">−</button><span>'+p.qty+'</span><button type="button" aria-label="পরিমাণ বাড়ান" onclick="window.PH.updateCartQty(\''+String(p.id)+'\',1)">+</button></div></div><button type="button" class="cart-remove" onclick="window.PH.removeCart(\''+String(p.id)+'\')">✕ বাদ দিন</button></article>').join('')||'<div class="empty">আপনার অর্ডার এখনো খালি। পণ্য যোগ করে শুরু করুন।</div>';const total=lines.reduce((s,p)=>s+p.unit_price*p.qty,0);$('cartTotal').innerHTML='<div class="cart-total-bar"><span>🛒 সর্বমোট মূল্য</span><strong>'+money(total)+'</strong></div>'}
window.PH.updateCartQty=(id,delta)=>{const item=cart.find(x=>String(x.id)===String(id));if(!item)return;item.qty=Math.max(1,Number(item.qty||1)+Number(delta||0));saveCart();};
window.PH.removeCart=id=>{cart=cart.filter(x=>String(x.id)!==String(id));saveCart();drawCart()};
$('checkoutForm').onsubmit=async e=>{e.preventDefault();if(!client)return msg('অনলাইন অর্ডারের জন্য স্টোর সংযোগ প্রয়োজন');if(!cart.length)return msg('কার্ট খালি');const buyerName=$('buyerName').value.trim(),buyerPhone=$('buyerPhone').value.trim(),buyerAddress=$('buyerAddress').value.trim();if(buyerName.length<2)return msg('আপনার পূর্ণ নাম লিখুন');if(normalizePhone(buyerPhone).length<10)return msg('সঠিক মোবাইল নম্বর লিখুন');if(buyerAddress.length<8)return msg('সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন');const submit=e.target.querySelector('button[type="submit"],button:not([type])');if(submit){submit.disabled=true;submit.textContent='অর্ডার জমা হচ্ছে…'}try{const {data:orderId,error}=await client.rpc('place_paper_house_order',{p_customer_name:buyerName,p_phone:buyerPhone,p_address:buyerAddress,p_note:$('buyerNote').value.trim(),p_items:cart.map(x=>({product_id:x.id,quantity:x.qty,price:Number(x.unit_price||0),price_type:x.price_type||'retail',page_count:x.page_count||null}))});if(error)throw error;cart=[];saveCart();e.target.reset();hideModal('cartModal');msg('অর্ডার সফলভাবে গ্রহণ করা হয়েছে! অর্ডার নম্বর: #'+orderId);$('myOrdersNav').classList.remove('hidden')}catch(err){msg('অর্ডার পাঠানো যায়নি: '+(err.message||'আবার চেষ্টা করুন'))}finally{if(submit){submit.disabled=false;submit.textContent='অর্ডার নিশ্চিত করুন'}}}
$('categoryForm').onsubmit=async e=>{
 e.preventDefault();
 if(!client||!isAdmin)return msg('প্রথমে অ্যাডমিন হিসেবে লগইন করুন');
 const categoryName=$('cName').value.trim();
 if(!categoryName)return msg('ক্যাটাগরির নাম লিখুন');
 if(categories.some(c=>String(c.name).trim().toLocaleLowerCase()===categoryName.toLocaleLowerCase()))return msg('এই ক্যাটাগরি আগে থেকেই আছে');
 const unit=categoryName.includes('কাগজ')?'রিম':$('cUnit').value;
 const submit=e.target.querySelector('button[type="submit"]')||e.target.querySelector('button');
 if(submit){submit.disabled=true;submit.textContent='সংরক্ষণ হচ্ছে…'}
 try{
  const {data,error}=await client.from('categories').insert({name:categoryName,emoji:$('cEmoji').value.trim()||'📦',stock_unit:unit,sort_order:categories.length+1}).select().single();
  if(error)throw error;
  e.target.reset();$('cEmoji').value='🎨';$('cUnit').value='পিস';
  await loadAdminData();window.showTab('categoriesAdmin',document.querySelector('[data-admin-tab="categoriesAdmin"]'));
  msg('নতুন ক্যাটাগরি সফলভাবে যোগ হয়েছে');
 }catch(err){msg('ক্যাটাগরি যোগ হয়নি: '+(err.message||err))}
 finally{if(submit){submit.disabled=false;submit.textContent='ক্যাটাগরি যোগ করুন'}}
};
$('siteLogo').onchange=e=>{selectedLogo=e.target.files[0]||null;if(selectedLogo)$('logoPreview').src=URL.createObjectURL(selectedLogo)};
$('settingsForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return;try{let logo=settings.logo;if(selectedLogo)logo=await uploadImage(selectedLogo,'branding');const name=$('siteName').value.trim()||'Paper House';const {error}=await client.from('site_settings').upsert({id:1,site_name:name,logo_url:logo});if(error)throw error;settings={name,logo};render();msg('সেটিংস অনলাইনে সংরক্ষিত হয়েছে')}catch(err){msg(err.message)}};

function renderPrintingServices(){
 const grid=$('printingServicesGrid');if(!grid)return;
 const visible=printingServices.filter(x=>x.enabled!==false).slice().sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0));
 grid.innerHTML=visible.map(x=>'<article class="printing-card"><img src="'+esc2(x.image||'')+'" alt="'+esc2(x.title||'প্রিন্টিং নমুনা')+'" loading="lazy"><div class="printing-card-body"><h3>'+esc2(x.title||'প্রিন্টিং সার্ভিস')+'</h3><p>'+esc2(x.description||'')+'</p><div class="printing-tags"><span>সাদা-কালো</span><span>রঙিন</span></div><button type="button" class="printing-select" data-printing-id="'+esc2(x.id)+'">এই সার্ভিসটি বেছে নিন →</button></div></article>').join('');
 grid.querySelectorAll('[data-printing-id]').forEach(btn=>btn.addEventListener('click',()=>openPrintingDetail(btn.dataset.printingId)));
}
function openPrintingDetail(id){
 selectedPrintingService=printingServices.find(x=>String(x.id)===String(id));if(!selectedPrintingService)return;
 $('printingDetailTitle').textContent=selectedPrintingService.title||'প্রিন্টিং সার্ভিস';
 $('printingDetailDescription').textContent=selectedPrintingService.id==='cover'?'':(selectedPrintingService.description||'আপনার প্রয়োজন অনুযায়ী প্রিন্টিংয়ের তথ্য দিন।');
 let optionBox=$('printingCoverOptionBox');if(!optionBox){optionBox=document.createElement('div');optionBox.id='printingCoverOptionBox';const form=$('printingRequestForm');form.insertBefore(optionBox,form.firstChild)}const coverOptions=(selectedPrintingService.id==='cover'&&Array.isArray(selectedPrintingService.options)?selectedPrintingService.options.filter(o=>o.enabled!==false):[]);const posterOptions=(selectedPrintingService.id==='poster'&&Array.isArray(selectedPrintingService.options)?selectedPrintingService.options.filter(o=>o.enabled!==false):[]);const examOptions=(selectedPrintingService.id==='exam'&&Array.isArray(selectedPrintingService.options)?selectedPrintingService.options.filter(o=>o.enabled!==false):[]);const otherOptions=(selectedPrintingService.id==='other'&&Array.isArray(selectedPrintingService.options)?selectedPrintingService.options.filter(o=>o.enabled!==false):[]);optionBox.innerHTML=coverOptions.length?'<div class="field full"><b>খাতার মলাটের নমুনা বেছে নিন</b></div><div class="cover-print-options">'+coverOptions.map((o,i)=>'<label class="cover-print-option"><input type="radio" name="coverPrintOption" value="'+esc2(o.id)+'" '+(i===0?'required':'')+'><img src="'+esc2(o.image||'')+'" alt="'+esc2(o.title)+'" loading="lazy"><span><b>'+esc2(o.title)+'</b><small>'+esc2(o.description||'')+'</small></span></label>').join('')+'</div><div class="field full cover-size-field"><label for="coverSize">খাতার সাইজ নির্বাচন করুন</label><select id="coverSize" required><option value="A4 — 8.3 × 11.7 ইঞ্চি">A4 — 8.3 × 11.7 ইঞ্চি</option><option value="A5 — 5.8 × 8.3 ইঞ্চি">A5 — 5.8 × 8.3 ইঞ্চি</option><option value="B5 — 6.9 × 9.8 ইঞ্চি">B5 — 6.9 × 9.8 ইঞ্চি</option><option value="Demi — 7 × 9 ইঞ্চি">Demi — 7 × 9 ইঞ্চি</option><option value="Crown — 7.5 × 10 ইঞ্চি">Crown — 7.5 × 10 ইঞ্চি</option><option value="6 × 8 ইঞ্চি">6 × 8 ইঞ্চি</option><option value="7 × 9 ইঞ্চি">7 × 9 ইঞ্চি</option><option value="custom">নিজের মাপ দিন</option></select></div><div class="cover-custom-size" id="coverCustomSize" hidden><div class="field"><label for="coverWidth">প্রস্থ (ইঞ্চি)</label><input id="coverWidth" type="number" min="1" step="0.1" placeholder="যেমন ৬"></div><div class="field"><label for="coverHeight">দৈর্ঘ্য (ইঞ্চি)</label><input id="coverHeight" type="number" min="1" step="0.1" placeholder="যেমন ৮"></div></div>':otherOptions.length?'<div class="field full"><b>প্রিন্টিংয়ের ধরন বেছে নিন</b></div><div class="other-print-options">'+otherOptions.map((o,i)=>'<label class="other-print-option"><input type="radio" name="otherPrintOption" value="'+esc2(o.id)+'" '+(i===0?'required':'')+'><img src="'+esc2(o.image||'')+'" alt="'+esc2(o.title)+'" loading="lazy"><span><b>'+esc2(o.title)+'</b><small>'+esc2(o.description||'')+'</small>'+(Number(o.price)>0?'<strong>'+money(o.price)+'</strong>':'')+'</span></label>').join('')+'</div>':examOptions.length?'<div class="field full"><b>পরীক্ষার খাতার ধরন বেছে নিন</b></div><div class="exam-print-options">'+examOptions.map((o,i)=>'<label class="exam-print-option"><input type="radio" name="examPrintOption" value="'+esc2(o.id)+'" '+(i===0?'required':'')+'><img src="'+esc2(o.image||'')+'" alt="'+esc2(o.title)+'" loading="lazy"><span><b>'+esc2(o.title)+'</b><small>'+esc2(o.description||'')+'</small>'+(Number(o.price)>0?'<strong>'+money(o.price)+'</strong>':'')+'</span></label>').join('')+'</div>':posterOptions.length?'<div class="field full"><b>পোস্টারের ধরন বেছে নিন</b></div><div class="poster-print-options">'+posterOptions.map((o,i)=>'<label class="poster-print-option"><input type="radio" name="posterPrintOption" value="'+esc2(o.id)+'" '+(i===0?'required':'')+'><span class="poster-sample-crop" style="background-image:url(\''+esc2(o.image||'')+'\');background-position:'+(["0% 0%","50% 0%","100% 0%","0% 100%","50% 100%","100% 100%"][Number(o.sample)||0])+'"></span><span><b>'+esc2(o.title)+'</b><small>'+esc2(o.description||'')+'</small></span></label>').join('')+'</div><div class="field full poster-size-field"><label for="posterSize">পোস্টারের সাইজ নির্বাচন করুন</label><select id="posterSize" required><option value="A4 — 8.3 × 11.7 ইঞ্চি">A4 — 8.3 × 11.7 ইঞ্চি</option><option value="A3 — 11.7 × 16.5 ইঞ্চি">A3 — 11.7 × 16.5 ইঞ্চি</option><option value="A2 — 16.5 × 23.4 ইঞ্চি">A2 — 16.5 × 23.4 ইঞ্চি</option><option value="A1 — 23.4 × 33.1 ইঞ্চি">A1 — 23.4 × 33.1 ইঞ্চি</option><option value="A0 — 33.1 × 46.8 ইঞ্চি">A0 — 33.1 × 46.8 ইঞ্চি</option><option value="12 × 18 ইঞ্চি">12 × 18 ইঞ্চি</option><option value="18 × 24 ইঞ্চি">18 × 24 ইঞ্চি</option><option value="24 × 36 ইঞ্চি">24 × 36 ইঞ্চি</option><option value="custom">কাস্টমাইজ — নিজের সাইজ দিন</option></select></div><div class="poster-custom-size" id="posterCustomSize" hidden><div class="field"><label for="posterWidth">প্রস্থ (ইঞ্চি)</label><input id="posterWidth" type="number" min="1" step="0.1" inputmode="decimal" placeholder="যেমন ১২"></div><div class="field"><label for="posterHeight">দৈর্ঘ্য (ইঞ্চি)</label><input id="posterHeight" type="number" min="1" step="0.1" inputmode="decimal" placeholder="যেমন ১৮"></div></div>':'';
 $('printingQuantity').value='100';$('printingNote').value='';const coverService=selectedPrintingService.id==='cover';for(const fieldId of ['printingColorField','printingQuantityField','printingNoteField']){const field=$(fieldId);if(field){const hide=coverService&&(fieldId==='printingColorField'||fieldId==='printingNoteField');field.hidden=hide;field.style.setProperty('display',hide?'none':'','important');}}const pageField=$('printingPageCountField');if(pageField){const showPageCount=selectedPrintingService.id==='exam'||coverService;pageField.hidden=!showPageCount;pageField.style.setProperty('display',showPageCount?'':'none','important');$('printingPageCount').value='';$('printingPageCount').required=showPageCount;}const posterSize=$('posterSize');if(posterSize){posterSize.value='A4 — 8.3 × 11.7 ইঞ্চি';const custom=$('posterCustomSize');custom.hidden=true;$('posterWidth').required=false;$('posterHeight').required=false;posterSize.addEventListener('change',()=>{custom.hidden=posterSize.value!=='custom';$('posterWidth').required=posterSize.value==='custom';$('posterHeight').required=posterSize.value==='custom';});}
 const coverSize=$('coverSize');if(coverSize){coverSize.value='A5 — 5.8 × 8.3 ইঞ্চি';const custom=$('coverCustomSize');custom.hidden=true;$('coverWidth').required=false;$('coverHeight').required=false;coverSize.addEventListener('change',()=>{custom.hidden=coverSize.value!=='custom';$('coverWidth').required=coverSize.value==='custom';$('coverHeight').required=coverSize.value==='custom';});}const modal=$('printingDetailModal');if(modal)modal.classList.add('open');
}
$('printingRequestForm').onsubmit=e=>{
 e.preventDefault();if(!selectedPrintingService)return;
 const isCover=selectedPrintingService.id==='cover';const color=isCover?'':(document.querySelector('input[name="printingColor"]:checked')?.value||'সাদা-কালো');
 const qty=Math.max(1,Math.floor(Number($('printingQuantity').value)||1));
 const note=isCover?'':$('printingNote').value.trim();const pageCount=(selectedPrintingService.id==='exam'||isCover)?Number($('printingPageCount').value):null;const coverOptionId=document.querySelector('input[name="coverPrintOption"]:checked')?.value||'';const coverOption=isCover?(selectedPrintingService.options||[]).find(o=>String(o.id)===coverOptionId):null;let coverSizeText='';if(isCover){if(!coverOption)return msg('খাতার মলাটের একটি নমুনা নির্বাচন করুন');if(!Number.isSafeInteger(pageCount)||pageCount<1)return msg('প্রতি খাতায় পৃষ্ঠা সংখ্যা লিখুন');const size=$('coverSize').value;if(size==='custom'){const w=Number($('coverWidth').value),h=Number($('coverHeight').value);if(!(w>0&&h>0))return msg('কাস্টম সাইজের প্রস্থ ও দৈর্ঘ্য লিখুন');coverSizeText=w+' × '+h+' ইঞ্চি (নিজস্ব মাপ)';}else coverSizeText=size;}const posterOptionId=document.querySelector('input[name="posterPrintOption"]:checked')?.value||'';const posterOption=selectedPrintingService.id==='poster'?(selectedPrintingService.options||[]).find(o=>String(o.id)===posterOptionId):null;let posterSizeText='';if(selectedPrintingService.id==='poster'){if(!posterOption)return msg('পোস্টারের ধরন নির্বাচন করুন');const size=$('posterSize').value;if(size==='custom'){const w=Number($('posterWidth').value),h=Number($('posterHeight').value);if(!(w>0&&h>0))return msg('কাস্টম সাইজের প্রস্থ ও দৈর্ঘ্য লিখুন');posterSizeText=w+' × '+h+' ইঞ্চি (কাস্টম)';}else posterSizeText=size;}if(selectedPrintingService.id==='exam'&&(!Number.isSafeInteger(pageCount)||pageCount<1))return msg('প্রতি খাতায় কত পৃষ্ঠা হবে তা সঠিকভাবে লিখুন');
 const otherOptionId=document.querySelector('input[name="otherPrintOption"]:checked')?.value||'';const otherOption=selectedPrintingService.id==='other'?(selectedPrintingService.options||[]).find(o=>String(o.id)===otherOptionId):null;if(selectedPrintingService.id==='other'&&!otherOption)return msg('অন্যান্য প্রিন্টিংয়ের একটি ধরন নির্বাচন করুন');const examOptionId=document.querySelector('input[name="examPrintOption"]:checked')?.value||'';const examOption=(selectedPrintingService.id==='exam'?(selectedPrintingService.options||[]).find(o=>String(o.id)===examOptionId):null);if(selectedPrintingService.id==='exam'&&!examOption)return msg('পরীক্ষার খাতার একটি ধরন নির্বাচন করুন');
 if(!whatsappSettings.enabled||!whatsappSettings.number)return msg('প্রিন্টিংয়ের অনুরোধ পাঠাতে অ্যাডমিনের WhatsApp সেটিংস চালু থাকা প্রয়োজন।');
 const phone=String(whatsappSettings.number).replace(/[^0-9]/g,'');
 const text='Paper House প্রিন্টিংয়ের অনুরোধ%0Aসার্ভিস: '+encodeURIComponent(selectedPrintingService.title)+(coverOption?'%0Aমলাটের ধরন: '+encodeURIComponent(coverOption.title)+'%0Aনমুনার বিবরণ: '+encodeURIComponent(coverOption.description||'')+'%0Aখাতার সাইজ: '+encodeURIComponent(coverSizeText)+'%0Aপ্রতি খাতায় পৃষ্ঠা: '+encodeURIComponent(pageCount)+'%0Aপরিমাণ: '+encodeURIComponent(qty):'')+(otherOption?'%0Aপ্রিন্টিংয়ের ধরন: '+encodeURIComponent(otherOption.title)+'%0Aবিবরণ: '+encodeURIComponent(otherOption.description||'')+(Number(otherOption.price)>0?'%0Aপ্রতি কপির মূল্য: '+encodeURIComponent(Number(otherOption.price)):''):'')+(examOption?'%0Aপরীক্ষার খাতার ধরন: '+encodeURIComponent(examOption.title)+'%0Aনমুনার বিবরণ: '+encodeURIComponent(examOption.description||'')+'%0Aপ্রতি খাতায় পৃষ্ঠা: '+encodeURIComponent(pageCount)+(Number(examOption.price)>0?'%0Aপ্রতি কপির মূল্য: '+encodeURIComponent(Number(examOption.price)):''):'')+(posterOption?'%0Aপোস্টারের ধরন: '+encodeURIComponent(posterOption.title)+'%0Aপোস্টারের সাইজ: '+encodeURIComponent(posterSizeText):'')+(isCover?'':'%0Aপ্রিন্ট: '+encodeURIComponent(color)+'%0Aপরিমাণ: '+encodeURIComponent(qty)+'%0Aবিবরণ: '+encodeURIComponent(note||'নেই'));
 window.open('https://wa.me/'+phone+'?text='+text,'_blank','noopener');
 $('printingDetailModal').classList.remove('open');
};

/* Cover printing sample cards and size selector */
(function(){const st=document.createElement('style');st.textContent=".cover-print-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.cover-print-option{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--line);border-radius:14px;background:#fff;cursor:pointer;min-width:0}.cover-print-option input{width:18px;height:18px}.cover-print-option img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:9px;background:#f5f1ff}.cover-print-option span{display:flex;flex-direction:column;gap:4px}.cover-print-option small{color:var(--muted);line-height:1.45}.cover-custom-size{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.cover-custom-size[hidden]{display:none!important}@media(max-width:520px){.cover-print-options{grid-template-columns:repeat(2,minmax(0,1fr))}}";document.head.appendChild(st)})();

/* Exam printing sample cards */
(function(){const st=document.createElement('style');st.textContent=".exam-print-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.exam-print-option{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--line);border-radius:14px;background:#fff;cursor:pointer}.exam-print-option input{width:18px;height:18px}.exam-print-option img{width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:9px}.exam-print-option span{display:flex;flex-direction:column;gap:4px}.exam-print-option small{color:var(--muted);line-height:1.45}.exam-admin-option{padding:12px;border:1px solid var(--line);border-radius:12px;margin:10px 0}.exam-admin-option .printing-admin-thumb{width:120px;height:80px;object-fit:cover;border-radius:8px}@media(max-width:520px){.exam-print-options{grid-template-columns:1fr}}";document.head.appendChild(st)})();

function getAdminCategoryItems(){
 const items=categories.map(c=>({key:'category:'+String(c.id),type:'category',id:c.id,title:c.name,icon:c.emoji||'📦',unit:c.unit||'পিস'}));
 items.push({key:'service:cutting',type:'service',title:'কাস্টম পেপার কাটিং',icon:'✂️'});
 items.push({key:'service:printing',type:'service',title:'আমাদের প্রিন্টিং সার্ভিস',icon:'🖨️'});
 const keys=items.map(x=>x.key),saved=Array.isArray(categoryServiceOrder)?categoryServiceOrder:[];
 const hasUnifiedOrder=saved.some(x=>String(x).startsWith('category:'));
 const ordered=hasUnifiedOrder?saved.filter(x=>keys.includes(x)):[...items.filter(x=>x.type==='category').map(x=>x.key),...['cutting','printing'].sort((a,b)=>saved.indexOf(a)-saved.indexOf(b)).map(x=>'service:'+x)];
 const complete=[...ordered,...keys.filter(x=>!ordered.includes(x))];
 categoryServiceOrder=complete;
 const byKey=new Map(items.map(x=>[x.key,x]));
 return complete.map(key=>byKey.get(key)).filter(Boolean);
}
function renderAdminServiceOrder(){/* Both service options are displayed in the unified category list. */}
async function moveUnifiedAdminOption(key,direction){
 if(!isAdmin)return msg('প্রথমে অ্যাডমিন হিসেবে লগইন করুন');
 const list=getAdminCategoryItems().map(x=>x.key),from=list.indexOf(key),to=from+Number(direction);
 if(from<0||to<0||to>=list.length)return;
 const next=list.slice();[next[from],next[to]]=[next[to],next[from]];
 const {error}=await client.from('site_settings').update({category_service_order:next}).eq('id',1);
 if(error)return msg('ক্রম সংরক্ষণ হয়নি: '+error.message);
 categoryServiceOrder=next;render();msg('ক্যাটাগরি ও সার্ভিসের ক্রম সংরক্ষণ হয়েছে');
}
async function moveAdminServiceOrder(key,direction){return moveUnifiedAdminOption('service:'+key,direction)}
function loadPrintingAdminForm(){
 const root=$('printingAdminList');if(!root)return;
 const services=printingServices.slice().sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0));
 root.classList.add('printing-admin-grid');
 root.innerHTML=services.map((x,i)=>'<section class="printing-admin-card" data-printing-admin-id="'+esc2(x.id)+'"><button class="printing-admin-summary" type="button" aria-expanded="false"><img class="printing-admin-thumb" src="'+esc2(x.image||'')+'" alt=""><span class="printing-admin-summary-title"> '+esc2(x.title||('সার্ভিস '+(i+1)))+'</span><small>সম্পাদনা করুন</small></button><div class="printing-admin-details" hidden><div class="formgrid"><div class="field"><label>সার্ভিসের নাম</label><input data-printing-field="title" value="'+esc2(x.title||'')+'" required></div><div class="field"><label>প্রদর্শনের ক্রম</label><input data-printing-field="sort_order" type="number" min="1" value="'+Number(x.sort_order||i+1)+'"></div><div class="field full"><label>বিবরণ</label><textarea data-printing-field="description" rows="2">'+esc2(x.description||'')+'</textarea></div><div class="field full"><label>ছবির URL</label><input data-printing-field="image" value="'+esc2(x.image||'')+'"></div><div class="field"><label>নতুন ছবি আপলোড</label><input data-printing-file type="file" accept="image/*"></div><div class="field"><label><input data-printing-field="enabled" type="checkbox" style="width:auto;margin-right:7px" '+(x.enabled!==false?'checked':'')+'> ওয়েবসাইটে দেখান</label></div>'+(x.id==='cover'?'<div class="field full"><b>খাতার মলাটের ধরন — অ্যাডমিন সম্পাদনা</b></div>'+((x.options||[]).map((o,j)=>'<div class="field full cover-admin-option" data-cover-option="'+esc2(o.id)+'"><label>মলাটের অপশন '+(j+1)+'</label><input data-cover-option-field="title" value="'+esc2(o.title||'')+'" placeholder="অপশনের নাম"><textarea data-cover-option-field="description" rows="2" placeholder="বিবরণ">'+esc2(o.description||'')+'</textarea><div class="field"><label>নমুনা ছবির URL</label><input data-cover-option-field="image" value="'+esc2(o.image||'')+'" placeholder="নমুনা ছবির URL"></div><div class="field"><label>নতুন নমুনা ছবি আপলোড</label><input data-cover-option-file type="file" accept="image/*"></div><img class="printing-admin-thumb" data-cover-option-preview src="'+esc2(o.image||'')+'" alt="নমুনা প্রিভিউ"><input data-cover-option-field="price" type="number" min="0" step="0.01" value="'+Number(o.price||0)+'" placeholder="প্রতি কপির মূল্য (০ = মূল্য জানাতে হবে)"><label><input data-cover-option-field="enabled" type="checkbox" style="width:auto;margin-right:7px" '+(o.enabled!==false?'checked':'')+'> কাস্টমারকে দেখান</label></div>').join('')):'')+(x.id==='other'?'<div class="field full"><b>অন্যান্য প্রিন্টিংয়ের ১৩টি অপশন — অ্যাডমিন সম্পাদনা</b><p class="muted">যে অপশনটি পরিবর্তন করবেন, সেটির বক্সে চাপ দিন।</p></div><div class="other-admin-options-grid">'+((x.options||[]).map((o,j)=>'<div class="other-admin-option" data-other-option="'+esc2(o.id)+'"><button type="button" class="other-option-toggle" aria-expanded="false"><span>অপশন '+(j+1)+'</span><img src="'+esc2(o.image||'')+'" alt="" loading="lazy"><b>'+esc2(o.title||'নাম নেই')+'</b></button><div class="other-option-edit" hidden><label>অপশনের নাম</label><input data-other-option-field="title" value="'+esc2(o.title||'')+'" placeholder="অপশনের নাম"><label>বিবরণ</label><textarea data-other-option-field="description" rows="3" placeholder="বিবরণ">'+esc2(o.description||'')+'</textarea><label>নমুনা ছবির URL</label><input data-other-option-field="image" value="'+esc2(o.image||'')+'"><label>নতুন নমুনা ছবি আপলোড</label><input data-other-option-file type="file" accept="image/*"><img class="printing-admin-thumb" data-other-option-preview src="'+esc2(o.image||'')+'" alt="নমুনা প্রিভিউ"><label>প্রতি কপির মূল্য (০ = মূল্য জানাতে হবে)</label><input data-other-option-field="price" type="number" min="0" step="0.01" value="'+Number(o.price||0)+'"><label><input data-other-option-field="enabled" type="checkbox" style="width:auto;margin-right:7px" '+(o.enabled!==false?'checked':'')+'> কাস্টমারকে দেখান</label></div></div>').join('')+'</div>'):'')+(x.id==='exam'?'<div class="field full"><b>পরীক্ষার খাতার বিভাগ ও নমুনা — অ্যাডমিন সম্পাদনা</b></div>'+((x.options||[]).map((o,j)=>'<div class="field full exam-admin-option" data-exam-option="'+esc2(o.id)+'"><label>বিভাগ '+(j+1)+'</label><input data-exam-option-field="title" value="'+esc2(o.title||'')+'" placeholder="বিভাগের নাম"><textarea data-exam-option-field="description" rows="2" placeholder="বিবরণ">'+esc2(o.description||'')+'</textarea><input data-exam-option-field="price" type="number" min="0" step="0.01" value="'+Number(o.price||0)+'" placeholder="প্রতি কপির মূল্য (০ = মূল্য জানাতে হবে)"><div class="field"><label>নমুনা ছবির URL</label><input data-exam-option-field="image" value="'+esc2(o.image||'')+'"></div><div class="field"><label>নতুন ছবি আপলোড</label><input data-exam-option-file type="file" accept="image/*"></div><img class="printing-admin-thumb" src="'+esc2(o.image||'')+'" alt="নমুনা প্রিভিউ"><label><input data-exam-option-field="enabled" type="checkbox" style="width:auto;margin-right:7px" '+(o.enabled!==false?'checked':'')+'> কাস্টমারকে দেখান</label></div>').join('')):'')+'</div></div></section>').join('');
 root.querySelectorAll('.other-option-toggle').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('[data-other-option]'),editor=card.querySelector('.other-option-edit'),opening=editor.hidden;root.querySelectorAll('.other-option-edit').forEach(el=>{el.hidden=true;el.closest('[data-other-option]')?.classList.remove('is-editing');el.closest('[data-other-option]')?.querySelector('.other-option-toggle')?.setAttribute('aria-expanded','false')});if(opening){editor.hidden=false;card.classList.add('is-editing');button.setAttribute('aria-expanded','true')}}));
 root.querySelectorAll('.printing-admin-summary').forEach(button=>button.addEventListener('click',()=>{
  const card=button.closest('[data-printing-admin-id]'),details=card.querySelector('.printing-admin-details'),opening=details.hidden;
  root.querySelectorAll('.printing-admin-details').forEach(el=>{el.hidden=true;el.closest('[data-printing-admin-id]')?.classList.remove('is-expanded');el.closest('[data-printing-admin-id]')?.querySelector('.printing-admin-summary')?.setAttribute('aria-expanded','false')});
  if(opening){details.hidden=false;card.classList.add('is-expanded');button.setAttribute('aria-expanded','true')}
 }));
 root.onchange=e=>{const other=e.target.closest('[data-other-option]');if(other){const p=other.querySelector('[data-other-option-preview]');if(e.target.matches('[data-other-option-file]')){const file=e.target.files&&e.target.files[0];if(file)p.src=URL.createObjectURL(file)}else if(e.target.matches('[data-other-option-field="image"]'))p.src=e.target.value.trim();return;}const box=e.target.closest('[data-cover-option]');if(!box)return;const preview=box.querySelector('[data-cover-option-preview]');if(!preview)return;if(e.target.matches('[data-cover-option-file]')){const file=e.target.files&&e.target.files[0];if(file)preview.src=URL.createObjectURL(file)}else if(e.target.matches('[data-cover-option-field="image"]'))preview.src=e.target.value.trim();};
}
(function(){
 const st=document.createElement('style');
 st.textContent='.other-admin-options-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;align-items:start;margin:10px 0}.other-admin-option{min-width:0;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.other-option-toggle{display:flex;width:100%;min-width:0;min-height:112px;padding:7px 4px;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:#fff;color:inherit;text-align:center;cursor:pointer}.other-option-toggle span{font-size:10px;color:var(--muted)}.other-option-toggle img{width:100%;height:55px;object-fit:contain}.other-option-toggle b{font-size:11px;line-height:1.3;overflow-wrap:anywhere}.other-option-edit{padding:12px;border-top:1px solid var(--line);background:#fff}.other-option-edit[hidden]{display:none!important}.other-admin-option.is-editing{grid-column:1/-1}.other-option-edit>label{display:block;margin:9px 0 4px;font-size:13px;font-weight:600}.other-option-edit input:not([type=checkbox]),.other-option-edit textarea{display:block;width:100%;min-width:0;max-width:100%;padding:10px;font-size:14px}.other-option-edit .printing-admin-thumb{display:block;width:150px;height:100px;object-fit:contain;margin:8px 0}@media(min-width:768px){.other-admin-options-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:11px}}.other-print-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.other-print-option{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--line);border-radius:12px;background:#fff;cursor:pointer;min-width:0}.other-print-option img{width:100%;aspect-ratio:4/3;object-fit:contain;border-radius:8px;background:#f6f3fb}.other-print-option span{display:flex;flex-direction:column;gap:4px}.other-print-option small{color:var(--muted);line-height:1.4}.printing-admin-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:start;margin:12px 0}.printing-admin-card{min-width:0;border:1px solid var(--line);border-radius:12px;background:#fff;overflow:hidden}.printing-admin-summary{width:100%;min-width:0;min-height:118px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:#fff;color:inherit;cursor:pointer;text-align:center}.printing-admin-summary .printing-admin-thumb{width:100%;height:64px;max-width:110px;object-fit:contain;border-radius:7px}.printing-admin-summary-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11px;line-height:1.3;font-weight:700;overflow-wrap:anywhere}.printing-admin-summary small{font-size:10px;color:var(--muted)}.printing-admin-details{grid-column:1/-1;padding:12px;border-top:1px solid var(--line)}.printing-admin-details[hidden]{display:none!important}.printing-admin-card.is-expanded{grid-column:1/-1}.printing-admin-details .formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.printing-admin-details .field.full,.printing-admin-details .cover-admin-option{grid-column:1/-1}.printing-admin-details input,.printing-admin-details textarea{max-width:100%;min-width:0}.printing-admin-details .printing-admin-thumb{width:120px;height:85px;object-fit:contain;border-radius:8px}.cover-admin-option{padding:10px;border:1px solid var(--line);border-radius:10px;margin:6px 0}@media(min-width:768px){.printing-admin-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.printing-admin-summary{min-height:145px;padding:10px}.printing-admin-summary .printing-admin-thumb{height:82px;max-width:145px}.printing-admin-summary-title{font-size:13px}.printing-admin-summary small{font-size:11px}}@media(max-width:390px){.printing-admin-grid{gap:5px}.printing-admin-summary{min-height:105px;padding:5px 2px}.printing-admin-summary .printing-admin-thumb{height:52px}.printing-admin-summary-title{font-size:10px}}';
 document.head.appendChild(st);
})();
$('savePrintingServices').onclick=async()=>{
 if(!isAdmin)return msg('প্রথমে অ্যাডমিন লগইন করুন');
 const btn=$('savePrintingServices');btn.disabled=true;btn.textContent='সংরক্ষণ হচ্ছে…';
 try{
  const updated=[];
  for(const card of $('printingAdminList').querySelectorAll('[data-printing-admin-id]')){
   const id=card.dataset.printingAdminId,old=printingServices.find(x=>String(x.id)===id)||{};
   const val=k=>card.querySelector('[data-printing-field="'+k+'"]');
   let image=val('image').value.trim();const file=card.querySelector('[data-printing-file]').files[0];
   if(file)image=await uploadImage(file,'printing-services');
   const next={id,title:val('title').value.trim(),description:val('description').value.trim(),image,enabled:val('enabled').checked,sort_order:Number(val('sort_order').value)||99};if(id==='cover'){next.options=[];for(const box of card.querySelectorAll('[data-cover-option]')){let optionImage=box.querySelector('[data-cover-option-field="image"]').value.trim();const optionFile=box.querySelector('[data-cover-option-file]').files[0];if(optionFile)optionImage=await uploadImage(optionFile,'printing-services');next.options.push({id:box.dataset.coverOption,title:box.querySelector('[data-cover-option-field="title"]').value.trim(),description:box.querySelector('[data-cover-option-field="description"]').value.trim(),image:optionImage,price:Number(box.querySelector('[data-cover-option-field="price"]').value)||0,enabled:box.querySelector('[data-cover-option-field="enabled"]').checked})}if(next.options.some(o=>!o.title||!o.image))throw Error('খাতার মলাটের প্রতিটি অপশনের নাম ও নমুনা ছবি দিন')}if(id==='other'){next.options=[];for(const box of card.querySelectorAll('[data-other-option]')){let image=box.querySelector('[data-other-option-field="image"]').value.trim();const file=box.querySelector('[data-other-option-file]').files[0];if(file)image=await uploadImage(file,'printing-services');next.options.push({id:box.dataset.otherOption,title:box.querySelector('[data-other-option-field="title"]').value.trim(),description:box.querySelector('[data-other-option-field="description"]').value.trim(),image,price:Number(box.querySelector('[data-other-option-field="price"]').value)||0,enabled:box.querySelector('[data-other-option-field="enabled"]').checked})}if(next.options.length!==13||next.options.some(o=>!o.title||!o.image))throw Error('অন্যান্য প্রিন্টিংয়ের ১৩টি অপশনের নাম ও নমুনা ছবি পূরণ করুন')}if(id==='exam'){next.options=[];for(const box of card.querySelectorAll('[data-exam-option]')){let image=box.querySelector('[data-exam-option-field="image"]').value.trim();const file=box.querySelector('[data-exam-option-file]').files[0];if(file)image=await uploadImage(file,'printing-services');next.options.push({id:box.dataset.examOption,title:box.querySelector('[data-exam-option-field="title"]').value.trim(),description:box.querySelector('[data-exam-option-field="description"]').value.trim(),price:Number(box.querySelector('[data-exam-option-field="price"]').value)||0,image,enabled:box.querySelector('[data-exam-option-field="enabled"]').checked})}if(next.options.some(o=>!o.title||!o.image))throw Error('পরীক্ষার খাতার প্রতিটি বিভাগের নাম ও নমুনা ছবি দিন')}updated.push(next);
  }
  if(updated.some(x=>!x.title))throw Error('প্রতিটি সার্ভিসের নাম লিখুন');
  const {error}=await client.from('site_settings').update({printing_services:updated}).eq('id',1);if(error)throw error;
  printingServices=updated;renderPrintingServices();loadPrintingAdminForm();msg('প্রিন্টিং সার্ভিসের পরিবর্তন অনলাইনে সংরক্ষিত হয়েছে');
 }catch(err){msg('সংরক্ষণ হয়নি: '+(err.message||err))}
 finally{btn.disabled=false;btn.textContent='💾 প্রিন্টিং সার্ভিস সংরক্ষণ করুন'}
}

function loadWhatsAppSettingsForm(){if(!$('whatsappForm'))return;$('whatsappEnabled').checked=!!whatsappSettings.enabled;$('whatsappNumber').value=whatsappSettings.number||''}
$('whatsappForm').onsubmit=async e=>{e.preventDefault();if(!isAdmin)return msg('প্রথমে অ্যাডমিন লগইন করুন');const number=$('whatsappNumber').value.trim();if(number&&!/^\+?[0-9\s()-]{8,20}$/.test(number))return msg('সঠিক WhatsApp নম্বর লিখুন');const enabled=$('whatsappEnabled').checked;const {error}=await client.from('site_settings').update({whatsapp_enabled:enabled,whatsapp_number:number}).eq('id',1);if(error)return msg('সংরক্ষণ হয়নি: '+error.message);whatsappSettings={enabled,number};msg('WhatsApp সেটিংস সংরক্ষণ হয়েছে')};
function addStockTab(){if($('stockAdmin'))return;const tabs=document.querySelector('.tabs'),b=document.createElement('button');b.className='tab';b.textContent='স্টক ম্যানেজ';b.onclick=()=>{window.showTab('stockAdmin',b);loadStock()};tabs.appendChild(b);const panel=document.createElement('div');panel.className='panel';panel.id='stockAdmin';panel.innerHTML='<h3>📦 স্টক ম্যানেজমেন্ট</h3><p class="sub">স্টক যোগ করতে ধনাত্মক সংখ্যা, কমাতে ঋণাত্মক সংখ্যা দিন। ডেলিভারি সম্পন্ন হলে অর্ডারের পরিমাণ স্বয়ংক্রিয়ভাবে কমবে।</p><div id="stockList">লোড হচ্ছে…</div>';document.querySelector('.admin').appendChild(panel)}
async function loadStock(){const {data,error}=await client.from('products').select('id,name,category_name,stock_quantity').order('name');if(error){$('stockList').textContent=error.message;return}$('stockList').innerHTML='<div class="tablewrap"><table><thead><tr><th>পণ্য</th><th>বর্তমান স্টক</th><th>একক</th><th>পরিবর্তন (+/-)</th><th></th></tr></thead><tbody>'+(data||[]).map(p=>'<tr><td>'+esc2(p.name)+'</td><td>'+Number(p.stock_quantity||0).toLocaleString('bn-BD')+'</td><td>'+esc2(unitFor(p.category_name))+'</td><td><input id="stockDelta_'+p.id+'" type="number" step="0.01" placeholder="+ যোগ / - কম" style="max-width:130px"></td><td><button class="secondary" onclick="window.PH.adjustStock(\''+p.id+'\')">আপডেট</button></td></tr>').join('')+'</tbody></table></div>'}
window.PH.updateCuttingStatus=async id=>{const status=$('cutst_'+id).value;const {error}=await client.from('paper_cut_requests').update({status}).eq('id',id);if(error)return msg('স্ট্যাটাস আপডেট হয়নি: '+error.message);msg('কাটিং অর্ডারের স্ট্যাটাস আপডেট হয়েছে');await loadCuttingOrders()};
window.PH.adjustStock=async id=>{const delta=Number($('stockDelta_'+id).value);if(!Number.isFinite(delta)||delta===0)return msg('স্টক পরিবর্তনের পরিমাণ লিখুন');const {error}=await client.rpc('adjust_paper_house_stock',{p_product_id:id,p_delta:delta});if(error)return msg('স্টক আপডেট হয়নি: '+error.message);msg('স্টক আপডেট হয়েছে');await loadStock();await loadAdminData()};
function addCustomerManagementTab(){
 if($('customersAdmin'))return;
 const tabs=document.querySelector('.tabs'),btn=document.createElement('button');
 btn.className='tab';btn.textContent='👥 কাস্টমার ম্যানেজমেন্ট';
 btn.onclick=()=>{window.showTab('customersAdmin',btn);loadCustomerManagement()};
 tabs.appendChild(btn);
 const panel=document.createElement('div');panel.className='panel';panel.id='customersAdmin';
 panel.innerHTML='<style>.customer-stat{padding:22px;border-radius:18px;background:linear-gradient(120deg,#e8f3ff,#f2eaff);border:1px solid #dce8fb;margin:14px 0 18px}.customer-stat small{display:block;color:#536783;font-weight:750}.customer-stat strong{display:block;font-size:38px;line-height:1.25;color:#254d91}.customer-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}.customer-tools input{flex:1;min-width:180px;padding:11px 13px;border:1px solid var(--line);border-radius:11px}.customer-table{min-width:680px}.customer-table td{vertical-align:middle}.customer-loading{padding:18px;color:var(--muted)}</style><h3>👥 কাস্টমার ম্যানেজমেন্ট</h3><div class="customer-stat"><small>মোট কাস্টমার</small><strong id="customerTotalCount">—</strong></div><div class="customer-tools"><input id="customerAdminSearch" type="search" placeholder="নাম, ইমেইল বা মোবাইল দিয়ে খুঁজুন"><button class="secondary" id="customerAdminRefresh" type="button">রিফ্রেশ</button></div><div id="customerAdminList" class="customer-loading">কাস্টমার তালিকা লোড হচ্ছে…</div>';
 document.querySelector('.admin').appendChild(panel);
 const search=panel.querySelector('#customerAdminSearch');search.addEventListener('input',()=>renderCustomerManagementRows());
 panel.querySelector('#customerAdminRefresh').onclick=loadCustomerManagement;
}
let customerManagementRows=[];
function renderCustomerManagementRows(){
 const host=$('customerAdminList');if(!host)return;
 const q=String($('customerAdminSearch')?.value||'').trim().toLocaleLowerCase();
 const rows=customerManagementRows.filter(c=>[c.name,c.email,c.phone].some(v=>String(v||'').toLocaleLowerCase().includes(q)));
 if(!rows.length){host.innerHTML='<p class="customer-loading">কোনো কাস্টমার পাওয়া যায়নি।</p>';return}
 host.innerHTML='<div class="tablewrap"><table class="customer-table"><thead><tr><th>নাম</th><th>ইমেইল</th><th>মোবাইল নম্বর</th><th>মোট অর্ডার</th><th>অ্যাকাউন্ট/প্রথম অর্ডারের তারিখ</th></tr></thead><tbody>'+rows.map(c=>'<tr><td><b>'+esc2(c.name||'নাম দেওয়া নেই')+'</b></td><td>'+esc2(c.email||'—')+'</td><td>'+esc2(c.phone||'—')+'</td><td>'+Number(c.order_count||0).toLocaleString('bn-BD')+'</td><td>'+esc2(c.created_at?new Date(c.created_at).toLocaleDateString('bn-BD',{day:'2-digit',month:'short',year:'numeric'}):'—')+'</td></tr>').join('')+'</tbody></table></div><p class="sub">দেখানো হচ্ছে '+rows.length.toLocaleString('bn-BD')+' জন</p>';
}
async function loadCustomerManagement(){
 const host=$('customerAdminList');if(!host||!client)return;
 host.textContent='কাস্টমার তালিকা লোড হচ্ছে…';
 try{
  const [profilesResult,ordersResult]=await Promise.all([
   client.from('customer_profiles').select('user_id,full_name,email,phone,created_at').order('created_at',{ascending:false}).limit(5000),
   client.from('orders').select('*').order('created_at',{ascending:false}).limit(5000)
  ]);
  const profiles=profilesResult.data||[];
  const orders=ordersResult.data||[];
  if(profilesResult.error&&ordersResult.error)throw profilesResult.error;
  const byUser=new Map(),byPhone=new Map();
  const phoneKey=v=>String(v||'').replace(/\D/g,'').replace(/^880/,'0');
  profiles.forEach(c=>{
   const row={user_id:c.user_id||'',name:c.full_name||'',email:c.email||'',phone:c.phone||'',created_at:c.created_at,order_count:0};
   if(row.user_id)byUser.set(row.user_id,row);
   const key=phoneKey(row.phone);if(key&&!byPhone.has(key))byPhone.set(key,row);
  });
  orders.forEach(o=>{
   const key=phoneKey(o.phone);
   let row=o.customer_user_id?byUser.get(o.customer_user_id):null;
   if(!row&&key)row=byPhone.get(key);
   if(!row){
    row={user_id:o.customer_user_id||'',name:o.customer_name||'',email:'',phone:o.phone||'',created_at:o.created_at,order_count:0};
    if(row.user_id)byUser.set(row.user_id,row);
    else if(key)byPhone.set(key,row);
   }
   row.order_count=(row.order_count||0)+1;
   if(!row.name&&o.customer_name)row.name=o.customer_name;
   if(!row.phone&&o.phone)row.phone=o.phone;
  });
  customerManagementRows=[...new Set([...byUser.values(),...byPhone.values()])];
  customerManagementRows.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
  $('customerTotalCount').textContent=customerManagementRows.length.toLocaleString('bn-BD');
  renderCustomerManagementRows();
  if(ordersResult.error)host.insertAdjacentHTML('beforeend','<p class="sub">অর্ডার থেকে কাস্টমার যোগ করা যায়নি: '+esc2(ordersResult.error.message)+'</p>');
 }catch(err){host.textContent='কাস্টমার তালিকা লোড করা যায়নি: '+(err.message||err)}
}
function addOrdersTab(){if($('ordersAdmin'))return;const tabs=document.querySelector('.tabs'),b=document.createElement('button');b.className='tab';b.textContent='অর্ডার';b.onclick=()=>{window.showTab('ordersAdmin',b);loadOrders()};tabs.appendChild(b);const panel=document.createElement('div');panel.className='panel';panel.id='ordersAdmin';panel.innerHTML='<h3>গ্রাহকের অর্ডার</h3><div id="ordersList">লোড হচ্ছে…</div>';document.querySelector('.admin').appendChild(panel)}
const PAPER_ORDER_STAGES=[
 {name:'অর্ডার গ্রহণ',icon:'🧾',percent:10,detail:'আপনার অর্ডার আমরা পেয়েছি।'},
 {name:'অর্ডার নিশ্চিত',icon:'🛡️',percent:20,detail:'অর্ডারটি যাচাই করে নিশ্চিত করা হয়েছে।'},
 {name:'পণ্য সংগ্রহ',icon:'📦',percent:45,detail:'আপনার পণ্যগুলো একত্র করা হচ্ছে।'},
 {name:'পণ্যের মান যাচাই',icon:'🔍',percent:65,detail:'পণ্যের মান ও পরিমাণ পরীক্ষা করা হচ্ছে।'},
 {name:'প্যাকেজিং সম্পন্ন',icon:'🎁',percent:75,detail:'পণ্য নিরাপদে প্যাকেট করা হচ্ছে।'},
 {name:'কুরিয়ারে হস্তান্তর',icon:'🚚',percent:85,detail:'পণ্য কুরিয়ার সার্ভিসের কাছে দেওয়া হয়েছে।'},
 {name:'ডেলিভারি সম্পন্ন',icon:'🏠',percent:100,detail:'পণ্য আপনার কাছে পৌঁছে দেওয়া হয়েছে।'}
];
function stageForOrder(o){const n=Number(o.fulfillment_stage);if(o.status==='delivered')return 7;if(o.status==='shipped'&&n===1)return 6;if(o.status==='confirmed'&&n===1)return 2;if(Number.isInteger(n)&&n>=1&&n<=7)return n;if(o.status==='shipped')return 6;if(o.status==='confirmed')return 2;return 1}
async function loadOrders(){const {data,error}=await client.from('orders').select('*').order('created_at',{ascending:false}).limit(200);if(error){$('ordersList').textContent=error.message;return}$('ordersList').innerHTML=(data||[]).map(o=>{const stage=stageForOrder(o);return '<div class="orderrow"><b>অর্ডার #'+esc2(String(o.id))+'</b> <span class="status">'+esc2(orderStatusLabel(o.status))+'</span><p>'+esc2(o.customer_name)+' · '+esc2(o.phone)+'</p><p>'+esc2(o.address)+'</p><p>'+money(o.total)+' · '+new Date(o.created_at).toLocaleString('bn-BD')+'</p><details><summary>পণ্যের বিবরণ</summary><pre>'+esc2(JSON.stringify(o.items,null,2))+'</pre></details>'+(o.cancel_reason?'<p style="color:#b42318">বাতিলের কারণ: '+esc2(o.cancel_reason)+'</p>':'')+(o.status==='cancelled'&&/কাস্টমার|customer/i.test(String(o.cancel_reason||''))?'<button class="danger" type="button" style="margin:10px 0" onclick="window.PH.deleteCustomerCancelledOrder(\''+String(o.id)+'\')">কাস্টমারের বাতিল করা অর্ডার স্থায়ীভাবে মুছুন</button>':'')+'<label for="stage_'+esc2(String(o.id))+'">অর্ডারের কাজের ধাপ</label><select id="stage_'+esc2(String(o.id))+'" style="width:100%;margin:6px 0 10px">'+PAPER_ORDER_STAGES.map((x,i)=>'<option value="'+(i+1)+'" '+(stage===i+1?'selected':'')+'>'+(i+1)+'. '+x.icon+' '+x.name+' — '+x.percent+'%</option>').join('')+'</select><button class="secondary" type="button" onclick="window.PH.status(\''+String(o.id)+'\')">ধাপ সংরক্ষণ করুন</button><div style="margin-top:10px"><select id="reason_'+esc2(String(o.id))+'" style="max-width:100%"><option value="">বাতিলের কারণ নির্বাচন করুন</option><option value="পণ্যটি বর্তমানে স্টকে নেই।">পণ্যটি বর্তমানে স্টকে নেই।</option><option value="পণ্যটি সাময়িকভাবে পাওয়া যাচ্ছে না।">পণ্যটি সাময়িকভাবে পাওয়া যাচ্ছে না।</option></select> <button class="danger" type="button" onclick="window.PH.cancelAdminOrder(\''+String(o.id)+'\')">অর্ডার বাতিল</button></div></div>'}).join('')||'এখনো কোনো অর্ডার নেই।'}
window.PH.status=async id=>{const stage=Number($('stage_'+id).value);if(!Number.isInteger(stage)||stage<1||stage>7)return msg('সঠিক ধাপ নির্বাচন করুন');const status=stage===1?'pending':stage===7?'delivered':stage===6?'shipped':'confirmed';const patch={fulfillment_stage:stage,status,updated_at:new Date().toISOString(),cancel_reason:null};const {error}=await client.from('orders').update(patch).eq('id',id);if(error)return msg('ধাপ আপডেট হয়নি: '+error.message);msg(stage===7?'ডেলিভারি সম্পন্ন। স্টক স্বয়ংক্রিয়ভাবে কমানো হয়েছে।':'অর্ডারের ধাপ আপডেট হয়েছে');await loadAdminData();await loadOrders();await refreshCustomerOrders();if($('stockAdmin'))loadStock()};
window.PH.cancelAdminOrder=async id=>{const reason=$('reason_'+id).value;if(!reason)return msg('বাতিলের কারণ নির্বাচন করুন');const {error}=await client.from('orders').update({status:'cancelled',cancel_reason:reason,updated_at:new Date().toISOString()}).eq('id',id);if(error)return msg('অর্ডার বাতিল হয়নি: '+error.message);msg('অর্ডার বাতিল করা হয়েছে');await loadOrders();await refreshCustomerOrders()};
window.PH.deleteCustomerCancelledOrder=async id=>{if(!confirm('এই কাস্টমার-কর্তৃক বাতিল করা অর্ডারটি স্থায়ীভাবে মুছে যাবে। পরে আর ফিরিয়ে আনা যাবে না। আপনি কি নিশ্চিত?'))return;const {data,error}=await client.from('orders').delete().eq('id',id).eq('status','cancelled').ilike('cancel_reason','%কাস্টমার%').select('id');if(error)return msg('অর্ডার মুছে ফেলা যায়নি: '+error.message);if(!data?.length)return msg('শুধু কাস্টমার কর্তৃক বাতিল করা অর্ডার মুছতে পারবেন।');msg('কাস্টমার-কর্তৃক বাতিল করা অর্ডার স্থায়ীভাবে মুছে ফেলা হয়েছে');await loadOrders();await refreshCustomerOrders()};
function orderStatusLabel(s){return ({pending:'অর্ডার অপেক্ষমাণ',confirmed:'অর্ডার নিশ্চিত',shipped:'কুরিয়ারে পাঠানো হয়েছে',delivered:'ডেলিভারি সম্পন্ন',cancelled:'অর্ডার বাতিল'})[s]||s}
async function refreshCustomerOrders(){const button=$('myOrdersNav');if(button)button.classList.remove('hidden')}
function customerOrderCard(o,allowCancel=false){const elapsed=Date.now()-new Date(o.created_at).getTime(),canCancel=allowCancel&&o.status==='pending'&&elapsed<=30*60*1000,stage=stageForOrder(o),percent=PAPER_ORDER_STAGES[stage-1].percent,cancelled=o.status==='cancelled';const itemList=Array.isArray(o.items)?o.items:[];
const itemRows=itemList.map(it=>'<li>'+esc2(it.name)+' × '+Number(it.quantity||0)+' — '+money(Number(it.price||0)*Number(it.quantity||0))+'</li>').join('');
const itemSummary='<section class="ph-items-summary"><b class="ph-items-summary-title">🛍️ আপনার অর্ডার করা পণ্য</b><div class="ph-items-summary-head"><span>পণ্যের নাম</span><span>সংখ্যা</span><span>মোট দাম</span></div>'+itemList.map(it=>'<div class="ph-item-summary-row"><span class="ph-item-summary-name">'+esc2(it.name||'পণ্য')+'</span><strong>'+Number(it.quantity||0)+' টি</strong><strong>'+money(Number(it.price||0)*Number(it.quantity||0))+'</strong></div>').join('')+'</section>';const arc=282.743,offset=arc*(1-percent/100);const gauge='<div class="ph-progress-card"><div class="ph-gauge"><svg viewBox="0 0 220 132" role="img" aria-label="অর্ডারের অগ্রগতি '+percent+' শতাংশ"><path class="ph-gauge-bg" d="M20 112 A90 90 0 0 1 200 112"/><path class="ph-gauge-value" d="M20 112 A90 90 0 0 1 200 112" style="stroke-dasharray:'+arc+';stroke-dashoffset:'+offset+'"/><text x="110" y="91" text-anchor="middle" class="ph-gauge-number">'+percent+'%</text><text x="110" y="113" text-anchor="middle" class="ph-gauge-caption">কাজ সম্পন্ন</text></svg></div><div class="ph-progress-copy"><b>'+esc2(PAPER_ORDER_STAGES[stage-1].name)+'</b><span>'+esc2(PAPER_ORDER_STAGES[stage-1].detail)+'</span></div></div>';const route='<div class="ph-route"><span>🏬<small>Paper House</small></span><i>━━━━━━━━ 🚚 ━━━━━━━━</i><span>🏠<small>আপনার ঠিকানা</small></span></div>';const timeline='<div class="ph-stage-grid">'+PAPER_ORDER_STAGES.map((x,i)=>{const done=!cancelled&&i+1<stage||(!cancelled&&stage===7&&i+1===7),active=!cancelled&&i+1===stage&&stage<7;const state=done?'সম্পন্ন':active?'চলমান':'অপেক্ষমাণ';return '<div class="ph-stage '+(done?'done':active?'active':'waiting')+'"><div class="ph-stage-icon">'+(done?'✓':x.icon)+'</div><div class="ph-stage-name">'+(i+1)+'. '+x.name+'</div><div class="ph-stage-percent">'+x.percent+'%</div><span class="ph-stage-state">'+state+'</span></div>'}).join('')+'</div>';return '<article class="ph-order-card"><div class="ph-order-head"><div><b>অর্ডার #'+esc2(String(o.id))+'</b><small>'+new Date(o.created_at).toLocaleString('bn-BD')+'</small></div><span class="ph-live-status '+(cancelled?'cancelled':'')+'">'+esc2(orderStatusLabel(o.status))+'</span></div>'+itemSummary+'<div class="ph-order-summary"><span>মোট মূল্য<strong>'+money(o.total)+'</strong></span><span>অর্ডারের ধাপ<strong>'+(cancelled?'বাতিল':stage+'/৭')+'</strong></span></div>'+(cancelled?'<div class="ph-cancel-note">অর্ডারটি বাতিল করা হয়েছে। '+(o.cancel_reason?'কারণ: '+esc2(o.cancel_reason):'')+'</div>':gauge+route+timeline+'<div class="ph-delivery-note">⏱️ পণ্যটি ৭২ ঘণ্টার ভিতরে পৌঁছে দেওয়ার ব্যবস্থা করা হবে।</div>')+'<details class="ph-items"><summary>🛍️ অর্ডারের পণ্য দেখুন</summary><ul>'+itemRows+'</ul></details>'+(canCancel?'<button class="secondary" type="button" onclick="window.PH.cancelOrder(\''+String(o.id)+'\')">অর্ডার বাতিল করুন</button>':'')+((cancelled||o.status==='delivered')?'<div class="ph-history-remove" id="ph-history-remove-'+String(o.id)+'"><button class="ph-history-request" type="button" onclick="window.PH.askHideOrderHistory(\''+String(o.id)+'\')">আমার মোবাইল থেকে উক্ত অর্ডারের ইতিহাস সম্পূর্ণ মুছে ফেলা হোক।</button><div class="ph-history-confirm hidden" id="ph-history-confirm-'+String(o.id)+'"><p>আপনি কি সত্যিই আপনার অর্ডারের ইতিহাস মুছে ফেলতে চান?</p><div class="ph-history-confirm-actions"><button type="button" class="ph-history-yes" onclick="window.PH.hideOrderHistory(\''+String(o.id)+'\')">হ্যাঁ</button><button type="button" class="ph-history-no" onclick="window.PH.cancelHideOrderHistory(\''+String(o.id)+'\')">না</button></div></div></div>':'')+'</article>'}
async function showCustomerOrders(){
 const host=$('myOrdersList');
 if(!client){host.textContent='অনলাইন সংযোগ পাওয়া যাচ্ছে না।';showModal('myOrdersModal');return}
 showModal('myOrdersModal');
 const savedPhone=localStorage.getItem('ph_guest_order_phone')||'';
 async function loadOrdersForPhone(phone,results){
  results.textContent='আপনার অর্ডার খোঁজা হচ্ছে…';
  const {data,error}=await client.rpc('get_paper_house_customer_orders',{p_phone:phone});
  if(error){results.innerHTML='অর্ডার খুঁজে পাওয়া যায়নি। আবার চেষ্টা করুন। <button class="secondary" type="button" id="changeGuestOrderPhoneOnError">নম্বর পরিবর্তন</button>';console.warn('Guest order lookup failed:',error.message);$('changeGuestOrderPhoneOnError').onclick=()=>{localStorage.removeItem('ph_guest_order_phone');renderPhoneEntry()};return}
  localStorage.setItem('ph_guest_order_phone',phone);
  results.innerHTML='<div class="order-lookup-saved"><span>মোবাইল নম্বর: <b>'+esc2(phone)+'</b></span> <button class="secondary" type="button" id="changeGuestOrderPhone">নম্বর পরিবর্তন</button></div>' +
   ((data||[]).filter(o=>{const key='ph_hidden_order_history_'+String(phone).replace(/\D/g,'').slice(-10);let hidden=[];try{hidden=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}return !hidden.includes(String(o.id))}).map(o=>customerOrderCard(o,false)).join('')||
   '<div class="empty" style="padding:20px;text-align:center"><div style="font-size:34px">🛍️</div><b>আপনার কোন অর্ডার নেই.</b><p>পছন্দের পণ্য বেছে নিয়ে কেনাকাটা শুরু করুন।</p><button class="primary" type="button" onclick="document.getElementById(\'myOrdersModal\').classList.remove(\'open\');document.getElementById(\'products\')?.scrollIntoView({behavior:\'smooth\'})">পণ্য দেখুন</button></div>');
  $('changeGuestOrderPhone').onclick=()=>{localStorage.removeItem('ph_guest_order_phone');renderPhoneEntry()};
 }
 function renderPhoneEntry(){
  host.innerHTML='<form id="guestOrderLookupForm" class="order-lookup-form"><div class="field"><label for="lookupCustomerPhone">আপনার মোবাইল নম্বর</label><input id="lookupCustomerPhone" required inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX"></div><button class="primary" type="submit">আমার অর্ডার দেখুন</button><p class="sub">অর্ডার করার সময় দেওয়া মোবাইল নম্বরটি লিখুন।</p></form><div id="guestOrderResults"></div>';
  $('guestOrderLookupForm').onsubmit=async e=>{
   e.preventDefault();
   const phone=normalizePhone($('lookupCustomerPhone').value.trim());
   if(!/^\+8801[3-9]\d{8}$/.test(phone))return msg('সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন');
   const results=$('guestOrderResults');
   await loadOrdersForPhone(phone,results);
  };
 }
 if(savedPhone){
  host.innerHTML='<div id="guestOrderResults"></div>';
  await loadOrdersForPhone(savedPhone,$('guestOrderResults'));
 }else renderPhoneEntry();
}
window.PH.cancelOrder=async id=>{if(!confirm('আপনি কি এই অর্ডারটি বাতিল করতে চান?'))return;const {error}=await client.rpc('cancel_my_paper_house_order',{p_order_id:Number(id)});if(error)return msg('অর্ডার বাতিল হয়নি: '+error.message);msg('আপনার অর্ডার বাতিল করা হয়েছে');await showCustomerOrders();await refreshCustomerOrders()};
window.PH.askHideOrderHistory=id=>{const panel=$('ph-history-confirm-'+String(id));if(panel)panel.classList.remove('hidden')};
window.PH.cancelHideOrderHistory=id=>{const panel=$('ph-history-confirm-'+String(id));if(panel)panel.classList.add('hidden')};
window.PH.hideOrderHistory=async id=>{const phone=localStorage.getItem('ph_guest_order_phone')||'';if(!phone)return msg('মোবাইল নম্বর পাওয়া যায়নি।');const key='ph_hidden_order_history_'+phone.replace(/\D/g,'').slice(-10);let hidden=[];try{hidden=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}if(!Array.isArray(hidden))hidden=[];if(!hidden.includes(String(id)))hidden.push(String(id));localStorage.setItem(key,JSON.stringify(hidden));msg('এই মোবাইলের অর্ডার তালিকা থেকে ইতিহাসটি সরানো হয়েছে।');await showCustomerOrders()};
$('cutSizePreset').addEventListener('change',()=>{const sizes={A4:[21,29.7],A3:[29.7,42],A5:[14.8,21],Letter:[21.6,27.9]};const v=$('cutSizePreset').value;if(sizes[v]){$('cutWidth').value=sizes[v][0];$('cutLength').value=sizes[v][1]}});
$('cuttingForm').onsubmit=async e=>{e.preventDefault();if(!client)return msg('অনলাইন সংযোগ পাওয়া যাচ্ছে না');const width=Number($('cutWidth').value),length=Number($('cutLength').value),quantity=Number($('cutQuantity').value);if(!(width>0&&length>0&&Number.isFinite(width)&&Number.isFinite(length)))return msg('প্রস্থ ও দৈর্ঘ্য সঠিকভাবে CM-এ লিখুন');if(!Number.isSafeInteger(quantity)||quantity<1)return msg('শিটের পরিমাণ পূর্ণ সংখ্যা হতে হবে');const btn=$('cutSubmit');btn.disabled=true;btn.textContent='অনুরোধ পাঠানো হচ্ছে…';try{const payload={paper_type:$('cutPaperType').value.trim(),size_preset:$('cutSizePreset').value,width_cm:width,length_cm:length,quantity,customer_name:$('cutCustomerName').value.trim(),phone:$('cutCustomerPhone').value.trim(),address:$('cutCustomerAddress').value.trim(),note:$('cutCustomerNote').value.trim()};const {error}=await client.from('paper_cut_requests').insert(payload);if(error)throw error;const waNumber=normalizePhone(whatsappSettings.number).replace(/\D/g,'');if(whatsappSettings.enabled&&waNumber){const message=['Paper House - নতুন কাগজ কাটিং অনুরোধ','নাম: '+payload.customer_name,'মোবাইল: '+payload.phone,'ঠিকানা: '+payload.address,'কাগজ: '+payload.paper_type,'মাপ: '+payload.width_cm+' × '+payload.length_cm+' CM','পরিমাণ: '+payload.quantity+' শিট','প্রস্তুত মাপ: '+payload.size_preset,'নির্দেশনা: '+(payload.note||'নেই')].join('\n');const waUrl='https://wa.me/'+waNumber+'?text='+encodeURIComponent(message);msg('অনুরোধ সংরক্ষিত হয়েছে। WhatsApp খুলছে…');window.location.href=waUrl;}else{msg('কাটিং অনুরোধ সংরক্ষিত হয়েছে। WhatsApp চালু করতে অ্যাডমিন প্যানেলে নম্বর যোগ করে সেটিংস সংরক্ষণ করুন।')}e.target.reset();$('cutWidth').value='';$('cutLength').value='';}catch(err){msg('অনুরোধ পাঠানো যায়নি: '+(err.message||'আবার চেষ্টা করুন'))}finally{btn.disabled=false;btn.textContent='কাটিং অর্ডারের অনুরোধ পাঠান →'}};


function addRecoveredImagesTab(){
 if($('recoveredImagesAdmin'))return;
 const tabs=document.querySelector('.tabs'),b=document.createElement('button');
 b.className='tab';b.textContent='পুরোনো ছবি';b.onclick=()=>{window.showTab('recoveredImagesAdmin',b);loadRecoveredImages()};
 tabs.appendChild(b);
 const panel=document.createElement('div');panel.className='panel';panel.id='recoveredImagesAdmin';
 panel.innerHTML='<style>.recovered-image-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px}.recovered-image-card{border:1px solid #e5e1ed;border-radius:12px;padding:9px;min-width:0}.recovered-image-card img{width:100%;height:125px;object-fit:contain;background:#fff;border-radius:8px}.recovered-image-card p{font-size:12px;overflow-wrap:anywhere}.recovered-image-card button{width:100%;white-space:normal}</style><h3>🖼️ পুরোনো পণ্যের ছবি</h3><p class="sub">Storage-এ থাকা আগের ছবিগুলো এখানে দেখা যাবে। ছবি নির্বাচন করে পণ্যের নাম, ক্যাটাগরি, দাম ও স্টক পূরণ করে সংরক্ষণ করুন।</p><div id="recoveredImagesList">ছবি খোঁজা হচ্ছে…</div>';
 document.querySelector('.admin').appendChild(panel);
 loadRecoveredImages();
}
async function loadRecoveredImages(){
 const host=$('recoveredImagesList');if(!host||!client)return;
 host.textContent='পুরোনো ছবি লোড হচ্ছে…';
 try{
  const {data,error}=await client.storage.from('product-images').list('products',{limit:200,sortBy:{column:'name',order:'asc'}});
  if(error)throw error;
  const files=(data||[]).filter(x=>x.name&&!x.name.endsWith('/'));
  if(!files.length){host.textContent='products ফোল্ডারে কোনো ছবি পাওয়া যায়নি।';return}
  host.innerHTML='<div class="recovered-image-grid">'+files.map((file,i)=>{
   const path='products/'+file.name, url=client.storage.from('product-images').getPublicUrl(path).data.publicUrl;
   return '<div class="recovered-image-card"><img src="'+esc2(url)+'" alt="পুরোনো পণ্যের ছবি" loading="lazy"><p>'+esc2(file.name)+'</p><button type="button" class="secondary" onclick="window.PH.useRecoveredImage('+i+')">এই ছবি দিয়ে পণ্য যোগ করুন</button></div>';
  }).join('')+'</div>';
  window.PH.recoveredImages=files.map(file=>client.storage.from('product-images').getPublicUrl('products/'+file.name).data.publicUrl);
 }catch(err){host.textContent='ছবি লোড করা যায়নি: '+(err.message||err)}
}

function addCuttingOrdersTab(){if($('cuttingAdmin'))return;const tabs=document.querySelector('.tabs'),b=document.createElement('button');b.className='tab';b.textContent='কাটিং অর্ডার';b.onclick=()=>{window.showTab('cuttingAdmin',b);loadCuttingOrders()};tabs.appendChild(b);const panel=document.createElement('div');panel.className='panel';panel.id='cuttingAdmin';panel.innerHTML='<h3>কাগজ কাটিংয়ের অনুরোধ</h3><div id="cuttingOrdersList">লোড হচ্ছে…</div>';document.querySelector('.admin').appendChild(panel)}
async function loadCuttingOrders(){const {data,error}=await client.from('paper_cut_requests').select('*').order('created_at',{ascending:false}).limit(100);if(error){$('cuttingOrdersList').textContent='লোড করা যায়নি: '+error.message;return}$('cuttingOrdersList').innerHTML=(data||[]).map(o=>'<div class="orderrow"><b>কাটিং অনুরোধ #'+o.id+'</b> <span class="status">'+esc2(o.status)+'</span><p>'+esc2(o.customer_name)+' · '+esc2(o.phone)+'</p><p>'+esc2(o.address)+'</p><p><b>কাগজ:</b> '+esc2(o.paper_type)+' · <b>মাপ:</b> '+Number(o.width_cm)+' × '+Number(o.length_cm)+' CM · <b>পরিমাণ:</b> '+Number(o.quantity).toLocaleString('bn-BD')+' শিট</p><p>'+esc2(o.note||'')+'</p><select id="cutst_'+o.id+'"><option value="pending" '+(o.status==='pending'?'selected':'')+'>নতুন</option><option value="confirmed" '+(o.status==='confirmed'?'selected':'')+'>নিশ্চিত</option><option value="in_production" '+(o.status==='in_production'?'selected':'')+'>কাটিং চলছে</option><option value="completed" '+(o.status==='completed'?'selected':'')+'>সম্পন্ন</option><option value="cancelled" '+(o.status==='cancelled'?'selected':'')+'>বাতিল</option></select> <button class="secondary" onclick="window.PH.updateCuttingStatus('+o.id+')">স্ট্যাটাস আপডেট</button></div>').join('')||'এখনো কোনো কাটিং অনুরোধ নেই।'}
function updateDetailPurchaseTotal(){if(!currentDetailProduct)return;const qty=Math.max(1,Math.floor(Number($('detailQuantity').value)||1));const price=Number(currentDetailProduct.retailPrice??currentDetailProduct.price??0);$('detailPurchaseTotal').textContent='মোট মূল্য: '+money(price*qty)}$('detailQuantity').addEventListener('input',updateDetailPurchaseTotal);$('detailAddToCart').onclick=()=>{if(!currentDetailProduct)return;const qty=Number($('detailQuantity').value);if(!Number.isSafeInteger(qty)||qty<1)return msg('সঠিক পরিমাণ নির্বাচন করুন');const pages=$('detailPageCountField').hidden?null:(currentDetailProduct.pageCount||Number($('detailPageCount').value));if(!$('detailPageCountField').hidden&&(!Number.isSafeInteger(pages)||pages<1))return msg('খাতার পৃষ্ঠা সংখ্যা লিখুন');window.PH.addToCart(currentDetailProduct.id,'retail',qty,pages);hideModal('productDetailModal')};
 let singlePurchaseProduct=null,singlePurchaseQty=1,singlePurchasePageCount=null;
 $('detailSingleBuy').onclick=()=>{if(!currentDetailProduct)return;const qty=Number($('detailQuantity').value);if(!Number.isSafeInteger(qty)||qty<1)return msg('সঠিক পরিমাণ নির্বাচন করুন');const price=Number(currentDetailProduct.retailPrice??currentDetailProduct.price??0);if(price<=0)return msg('এই পণ্যের মূল্য নির্ধারণ করা নেই');singlePurchaseProduct=currentDetailProduct;singlePurchaseQty=qty;singlePurchasePageCount=$('detailPageCountField').hidden?null:(currentDetailProduct.pageCount||Number($('detailPageCount').value));if(!$('detailPageCountField').hidden&&(!Number.isSafeInteger(singlePurchasePageCount)||singlePurchasePageCount<1))return msg('খাতার পৃষ্ঠা সংখ্যা লিখুন');$('singlePurchaseSummary').textContent=currentDetailProduct.name+' × '+qty+(singlePurchasePageCount?' · প্রতি খাতায় '+singlePurchasePageCount+' পৃষ্ঠা':'')+' — '+money(price*qty);hideModal('productDetailModal');showModal('singlePurchaseModal')};
 $('singlePurchaseForm').onsubmit=async e=>{e.preventDefault();if(!client)return msg('অনলাইন অর্ডারের জন্য স্টোর সংযোগ প্রয়োজন');if(!singlePurchaseProduct)return msg('পণ্য নির্বাচন করা হয়নি');const btn=$('singlePurchaseSubmit');btn.disabled=true;btn.textContent='অর্ডার পাঠানো হচ্ছে…';const p=singlePurchaseProduct,price=Number(p.retailPrice??p.price??0);try{const {data:orderId,error}=await client.rpc('place_paper_house_order',{p_customer_name:$('singleBuyerName').value.trim(),p_phone:$('singleBuyerPhone').value.trim(),p_address:$('singleBuyerAddress').value.trim(),p_note:$('singleBuyerNote').value.trim(),p_items:[{product_id:p.id,quantity:singlePurchaseQty,price,price_type:'retail',page_count:singlePurchasePageCount||null}]});if(error)throw error;e.target.reset();hideModal('singlePurchaseModal');singlePurchaseProduct=null;await refreshCustomerOrders();msg('অর্ডার সফলভাবে গ্রহণ করা হয়েছে! অর্ডার নম্বর: #'+orderId)}catch(err){msg('অর্ডার পাঠানো যায়নি: '+(err.message||err))}finally{btn.disabled=false;btn.textContent='অর্ডার নিশ্চিত করুন'}};


 // Reliable delegated admin navigation for desktop, mobile and dynamically-added tabs.
 window.showTab=function(id,btn){
  const root=document.getElementById('admin');
  const target=document.getElementById(id);
  if(!root||!target||!root.contains(target))return;
  const tabs=Array.from(root.querySelectorAll('.tabs .tab'));
  if(!btn)btn=tabs.find(tab=>tab.dataset.adminTab===id);
  root.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel===target));
  tabs.forEach(tab=>tab.classList.toggle('active',tab===btn));
  target.scrollIntoView({behavior:'auto',block:'start'});
 };
 const adminTabs=document.querySelector('#admin .tabs');
 if(adminTabs&&!adminTabs.dataset.navigationReady){
  adminTabs.dataset.navigationReady='1';
  adminTabs.querySelectorAll('button.tab').forEach(tab=>tab.removeAttribute('onclick'));
  adminTabs.addEventListener('click',event=>{
   const tab=event.target.closest('button.tab');
   if(!tab||!adminTabs.contains(tab))return;
   const id=tab.dataset.adminTab;
   if(!id)return;
   event.preventDefault();
   event.stopPropagation();
   window.showTab(id,tab);
  },true);
 }

init();
})();