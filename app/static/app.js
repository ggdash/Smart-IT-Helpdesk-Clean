'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eattr=esc;
const icoPaths={
  layers:'M12 2 2 7l10 5 10-5-10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  collapse:'M4 7h16 M8 12h12 M4 17h16',
  info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 11v6 M12 7h.01',
  rocket:'M4 14c1-5 5-9 14-11l3 3c-2 9-6 13-11 14l-3-3z M4 14l-2 6 6-2',
  home:'M3 10.5 12 3l9 7.5V21H3z M9 21v-8h6v8',
  grid:'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z',
  users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  ticket:'M2 9V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6z M13 5v2 M13 10v4 M13 17v2',
  book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  spark:'M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5z',
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9z M10 21h4',
  settings:'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.12 2.12-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56V21h-3v-.78A1.7 1.7 0 0 0 10.66 18.7a1.7 1.7 0 0 0-1.88.34l-.06.06L6.6 16.98l.06-.06A1.7 1.7 0 0 0 7 15.04a1.7 1.7 0 0 0-1.56-1.04H4v-3h1.44A1.7 1.7 0 0 0 7 9.96a1.7 1.7 0 0 0-.34-1.88L6.6 8.02 8.72 5.9l.06.06A1.7 1.7 0 0 0 10.66 6.3 1.7 1.7 0 0 0 11.7 4.74V4h3v.74A1.7 1.7 0 0 0 15.74 6.3a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.12 2.12-.06.06A1.7 1.7 0 0 0 19.4 9.96 1.7 1.7 0 0 0 20.96 11H22v3h-1.04A1.7 1.7 0 0 0 19.4 15z',
  logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  moon:'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z',
  sun:'M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.64 5.64l1.42 1.42 M16.94 16.94l1.42 1.42 M18.36 5.64l-1.42 1.42 M7.06 16.94l-1.42 1.42 M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  plus:'M12 5v14 M5 12h14',search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35',
  arrow:'M5 12h14 M13 6l6 6-6 6',chevron:'M9 18l6-6-6-6',x:'M18 6 6 18 M6 6l12 12',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',eye:'M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  'eye-off':'M3 3l18 18 M10.6 5.1A11 11 0 0 1 12 5c6.3 0 10 7 10 7a16 16 0 0 1-3.1 3.8 M6.5 6.5C3.5 8.4 2 12 2 12s3.7 7 10 7c1.3 0 2.5-.3 3.6-.7 M10 10a3 3 0 0 0 4 4',
  mic:'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3 M8 22h8',send:'M22 2 11 13 M22 2l-7 20-4-9-9-4z',
  wifi:'M2 8a15 15 0 0 1 20 0 M5 12a10 10 0 0 1 14 0 M8.5 16a5 5 0 0 1 7 0 M12 20h.01',
  monitor:'M3 4h18v13H3z M8 21h8 M12 17v4',printer:'M6 9V3h12v6 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v7H6z',
  cpu:'M5 5h14v14H5z M9 9h6v6H9z M9 1v4 M15 1v4 M9 19v4 M15 19v4 M1 9h4 M1 15h4 M19 9h4 M19 15h4',
  shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4',
  'shopping-bag':'M4 8h16l-1.5 13h-13z M9 10V6a3 3 0 0 1 6 0v4',folder:'M2 5h7l2 2h11v13H2z',
  check:'M20 6 9 17l-5-5',clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  alert:'M12 3 2 21h20z M12 9v4 M12 17h.01',bar:'M4 21V10h4v11 M10 21V3h4v18 M16 21v-7h4v7',
  menu:'M3 6h18 M3 12h18 M3 18h18',user:'M20 21a8 8 0 0 0-16 0 M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  edit:'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4z',trash:'M4 7h16 M10 11v7 M14 11v7 M6 7l1 14h10l1-14 M9 7V4h6v3',
  upload:'M12 16V2 M7 7l5-5 5 5 M3 16v5h18v-5',file:'M5 2h10l5 5v15H5z M14 2v6h6',
  volume:'M5 9H2v6h3l5 4V5z M14 9a5 5 0 0 1 0 6 M17 6a9 9 0 0 1 0 12',
  refresh:'M20 11a8 8 0 0 0-15-3L2 11 M2 4v7h7 M4 13a8 8 0 0 0 15 3l3-3 M22 20v-7h-7',
  paperclip:'M21.4 11.6 12 21a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.3 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5',
  dots:'M5 12h.01 M12 12h.01 M19 12h.01',chat:'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z'
};
function icon(n,cls=''){return `<svg class="${cls}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icoPaths[n]||icoPaths.folder}"/></svg>`}
const ROLE={ADMIN:'ადმინისტრატორი',AGENT:'IT სპეციალისტი',USER:'მომხმარებელი'};
const STATUS={OPEN:'ახალი',IN_PROGRESS:'მუშავდება',WAITING:'პასუხის მოლოდინში',RESOLVED:'მოგვარებული',CLOSED:'დახურული'};
const PRIORITY={LOW:'დაბალი',NORMAL:'ჩვეულებრივი',HIGH:'მაღალი',URGENT:'კრიტიკული'};
// პროფესია ინახება users.department-ში, ძველი მონაცემების/სქემის შეცვლის გარეშე.
const SECTOR_GROUPS=[
 ['ტექნოლოგიები და ციფრული სფერო', ['პროგრამირება და პროგრამული უზრუნველყოფა', 'IT მხარდაჭერა და Helpdesk', 'ქსელები და ტელეკომუნიკაცია', 'კიბერუსაფრთხოება', 'ხელოვნური ინტელექტი და მონაცემთა მეცნიერება', 'მონაცემთა ანალიზი', 'სისტემური ადმინისტრირება', 'DevOps და Cloud ინფრასტრუქტურა', 'QA და პროგრამული ტესტირება', 'ვებსაიტების და აპების დიზაინი', 'UX/UI დიზაინი', 'ციფრული პროდუქტების მართვა', 'ელექტრონიკა და რობოტიკა', 'გეიმდეველოპმენტი', 'ტექნიკური კონსულტაცია']],
 ['ბიზნესი, ფინანსები და მენეჯმენტი', ['ბუღალტერია', 'ფინანსები და საბანკო საქმე', 'აუდიტი', 'დაზღვევა', 'ინვესტიციები', 'ბიზნესის ადმინისტრირება', 'პროექტების მართვა', 'ოპერაციების მართვა', 'ადამიანური რესურსები (HR)', 'შესყიდვები და მომარაგება', 'გაყიდვები', 'საცალო ვაჭრობა', 'საბითუმო ვაჭრობა', 'მარკეტინგი', 'ციფრული მარკეტინგი', 'რეკლამა და PR', 'უძრავი ქონება', 'იურიდიული მომსახურება', 'კონსალტინგი', 'მეწარმეობა და სტარტაპები']],
 ['განათლება და მეცნიერება', ['სკოლამდელი განათლება', 'სკოლის განათლება', 'უმაღლესი განათლება', 'პროფესიული განათლება', 'რეპეტიტორობა', 'სამეცნიერო კვლევა', 'ბიბლიოთეკა და არქივი', 'საგანმანათლებლო ტექნოლოგიები']],
 ['ჯანდაცვა და კეთილდღეობა', ['მედიცინა', 'ექთნობა', 'ფარმაცია', 'სტომატოლოგია', 'ლაბორატორიული დიაგნოსტიკა', 'ფიზიოთერაპია და რეაბილიტაცია', 'ფსიქოლოგია და კონსულტირება', 'საზოგადოებრივი ჯანდაცვა', 'ვეტერინარია', 'სოციალური დახმარება', 'სპორტი და ფიტნესი', 'სილამაზის ინდუსტრია']],
 ['ინჟინერია, წარმოება და მშენებლობა', ['სამოქალაქო ინჟინერია', 'არქიტექტურა', 'სამშენებლო სამუშაოები', 'ელექტროინჟინერია', 'მექანიკური ინჟინერია', 'სამრეწველო ინჟინერია', 'ენერგეტიკა', 'განახლებადი ენერგია', 'ავტომატიზაცია და მართვის სისტემები', 'მრეწველობა და წარმოება', 'ავტომობილების სერვისი', 'ტექნიკის მონტაჟი და მომსახურება', 'უსაფრთხოების სისტემების მონტაჟი', 'დიზაინი და ინტერიერი']],
 ['ტრანსპორტი, სოფლის მეურნეობა და გარემო', ['ტრანსპორტი და ლოგისტიკა', 'კურიერული მომსახურება', 'საწყობი და დისტრიბუცია', 'ავიაცია', 'საზღვაო საქმე', 'რკინიგზა', 'სოფლის მეურნეობა', 'მეცხოველეობა', 'მევენახეობა და მეღვინეობა', 'საკვების წარმოება', 'გარემოს დაცვა', 'გეოლოგია და გეოდეზია']],
 ['სერვისი, მედია და კრეატიული საქმიანობა', ['ტურიზმი და მოგზაურობა', 'სასტუმრო და სტუმარმასპინძლობა', 'რესტორანი და კვება', 'კულინარია', 'ღონისძიებების ორგანიზება', 'ჟურნალისტიკა', 'მედია და ტელევიზია', 'ფოტოგრაფია და ვიდეოწარმოება', 'გრაფიკული დიზაინი', 'ანიმაცია და ილუსტრაცია', 'მუსიკა და აუდიოწარმოება', 'კინო და თეატრი', 'თარგმნა და ენები', 'ხელოვნება და კულტურა', 'მოდის ინდუსტრია', 'მომხმარებელთა მომსახურება', 'ქოლცენტრი']],
 ['საჯარო და სხვა მიმართულებები', ['საჯარო ადმინისტრირება', 'ადგილობრივი თვითმმართველობა', 'დიპლომატია და საერთაშორისო ურთიერთობები', 'თავდაცვა და უსაფრთხოება', 'პოლიცია და სამართალდაცვა', 'არასამთავრობო ორგანიზაციები', 'საქველმოქმედო საქმიანობა', 'რელიგიური და სათემო საქმიანობა', 'სტუდენტი / მოსწავლე', 'დროებით უმუშევარი', 'პენსიონერი']]
];
const SECTOR_OTHER='__other__';
function sectorSelect(){return `<div class="form-field"><label for="registration-sector">საქმიანობის სფერო / პროფესია <span aria-hidden="true">*</span></label><select class="input sector-select" id="registration-sector" name="sector" required><option value="" selected disabled>აირჩიეთ საქმიანობის სფერო</option>${SECTOR_GROUPS.map(([group,items])=>`<optgroup label="${eattr(group)}">${items.map(item=>`<option value="${eattr(item)}">${esc(item)}</option>`).join('')}</optgroup>`).join('')}<option value="${SECTOR_OTHER}">სხვა — ჩემი პროფესია ჩამონათვალში არ არის</option></select><span class="field-hint">აირჩიეთ ყველაზე ახლოს მდგომი მიმართულება.</span></div><div class="form-field other-profession-field" hidden><label for="registration-other-profession">მიუთითეთ თქვენი პროფესია *</label><input class="input" id="registration-other-profession" name="other_profession" type="text" maxlength="100" minlength="2" placeholder="მაგალითად: საბაჟო დეკლარანტი" autocomplete="organization-title" disabled></div>`;}
const state={user:null,csrf:null,config:null,view:'dashboard',theme:localStorage.getItem('helpdesk_theme_v3')||'dark',sidebarOpen:false,
 authMode:'login',pendingEmail:(typeof sessionStorage!=='undefined'?sessionStorage.getItem('helpdesk_pending_email'):'')||'',modal:null,stats:null,tickets:[],categories:[],articles:[],users:[],agents:[],notifications:[],logs:[],
 ticket:null,query:'',category:'',conversationId:null,conversations:[],messages:[],chatLoading:false,voiceRecording:false,
 boardQueue:[],boardAssigned:[],sideCollapsed:localStorage.getItem('helpdesk_sidebar_compact')==='1',headerPinnedCompact:localStorage.getItem('helpdesk_header_compact')==='1',searchOpen:false};
document.documentElement.classList.toggle('light',state.theme==='light');
const date=x=>x?new Date(x).toLocaleDateString('ka-GE',{year:'numeric',month:'short',day:'numeric'}):'—';
const time=x=>x?new Date(x).toLocaleString('ka-GE',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const initials=u=>(u?.first_name?.[0]||'მ')+(u?.last_name?.[0]||'');
const avatar=u=>`<span class="avatar">${u?.avatar_url?`<img src="${eattr(u.avatar_url)}" alt="პროფილის სურათი">`:esc(initials(u))}</span>`;
function toast(message,error=false){const zone=$('#toast-zone');if(!zone)return;const el=document.createElement('div');el.className='toast '+(error?'error':'success');el.innerHTML=`${icon(error?'alert':'check')}<p>${esc(message)}</p>`;zone.append(el);setTimeout(()=>el.remove(),5500)}
async function api(url,options={}){
  const o={credentials:'same-origin',...options};o.headers={...(options.headers||{})};
  if(options.body && !(options.body instanceof FormData))o.headers['Content-Type']='application/json';
  if(options.method && !['GET','HEAD'].includes(options.method.toUpperCase()) && state.csrf)o.headers['X-CSRF-Token']=state.csrf;
  let res;
  try{res=await fetch('/api'+url,o)}catch{throw Error('სერვერთან კავშირი ვერ დამყარდა. შეამოწმეთ, მუშაობს თუ არა ლოკალური სერვერი.')}
  const contentType=res.headers.get('Content-Type')||'';
  const data=contentType.includes('application/json')?await res.json():null;
  if(!res.ok){if(res.status===401 && state.user){state.user=null;state.csrf=null;showAuth();}
    const detail=data?.detail;throw Error(typeof detail==='string'?detail:Array.isArray(detail)?'შეამოწმეთ შევსებული ველები და მონაცემების სისწორე.':`მოთხოვნა ვერ შესრულდა (${res.status}).`)}
  return data;
}
function setMain(html){$('#app').innerHTML=html}
function button(text,action,other='',cls='btn secondary small'){return `<button type="button" class="${cls}" data-action="${action}" ${other}>${text}</button>`}
function statCard(label,num,ic,color='',foot=''){return `<div class="stat-card"><div class="stat-head"><span>${esc(label)}</span><span class="stat-icon ${color}">${icon(ic)}</span></div><strong>${num??'—'}</strong><div class="stat-foot">${esc(foot)}</div></div>`}
function tagStatus(s){const c={OPEN:'yellow',IN_PROGRESS:'blue',WAITING:'gray',RESOLVED:'green',CLOSED:'gray'};return `<span class="badge ${c[s]||'gray'}">${STATUS[s]||esc(s)}</span>`}
function tagPriority(s){const c={LOW:'gray',NORMAL:'blue',HIGH:'yellow',URGENT:'red'};return `<span class="badge ${c[s]||'gray'}">${PRIORITY[s]||esc(s)}</span>`}
function empty(title,desc,ic='folder',extra=''){return `<div class="empty"><div class="empty-icon">${icon(ic)}</div><h3>${esc(title)}</h3><p>${esc(desc)}</p>${extra}</div>`}
function header(label,title,desc,actions=''){return `<header class="page-head"><div><div class="mini-label">${esc(label)}</div><h1>${esc(title)}</h1><p class="muted">${esc(desc)}</p></div><div class="page-actions">${actions}</div></header>`}
function field(label,name,type='text',value='',placeholder='',attrs=''){
 const input=`<input class="input" id="f-${name}" name="${name}" type="${type}" value="${eattr(value)}" placeholder="${eattr(placeholder)}" ${type==='password'?(name==='old_password'?'autocomplete="current-password"':'autocomplete="new-password"'):''} ${attrs}>`;
 return `<div class="form-field"><label for="f-${name}">${esc(label)}</label>${type==='password'?`<div class="password-wrap">${input}<button type="button" class="password-toggle" data-action="toggle-password" aria-controls="f-${name}" aria-label="პაროლის ჩვენება" aria-pressed="false" title="პაროლის ჩვენება">${icon('eye')}</button></div>`:input}</div>`;
}
function selectField(label,name,items,value=''){return `<div class="form-field"><label for="f-${name}">${esc(label)}</label><select id="f-${name}" class="input" name="${name}">${items.map(([v,l])=>`<option value="${eattr(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`}
function textArea(label,name,value='',placeholder='',rows=5){return `<div class="form-field"><label for="f-${name}">${esc(label)}</label><textarea class="input" rows="${rows}" id="f-${name}" name="${name}" placeholder="${eattr(placeholder)}">${esc(value)}</textarea></div>`}
function brand(){return `<button type="button" class="brandmark brand-link" data-action="brand-home" title="მთავარ გვერდზე დაბრუნება" aria-label="მთავარ გვერდზე დაბრუნება"><span class="brand-icon">${icon('spark')}</span><span>Smart <span style="color:var(--accent)">IT</span> Helpdesk</span></button>`}
function authLabel(){return state.authMode==='register'?'რეგისტრაცია':state.authMode==='verify'?'ელფოსტის დადასტურება':state.authMode==='forgot'?'პაროლის აღდგენა':['reset','reset-code'].includes(state.authMode)?'ახალი პაროლი':'კეთილი იყოს თქვენი დაბრუნება'}

function showWelcome(){
 const roles=[['shield','ადმინისტრატორი','მომხმარებლები, ანგარიშები, მოთხოვნების განაწილება და საერთო სტატისტიკა.','admin'],['cpu','IT სპეციალისტი','თავისუფალი მოთხოვნების აღება, საკუთარი დავალებების მართვა და პასუხები.','agent'],['user','მომხმარებელი','პრობლემის ძებნა, ინსტრუქციების გავლა და დახმარების მოთხოვნა.','user']];
 setMain(`<div class="public-site"><header class="public-topbar"><div class="public-brand">${brand()}</div><nav aria-label="მთავარი ნავიგაცია"><a href="#how-it-works">როგორ მუშაობს</a><a href="#portal-roles">ვისთვის არის</a><a href="#capabilities">შესაძლებლობები</a></nav><div class="public-actions"><button class="btn ghost" data-auth="login">შესვლა</button><button class="btn" data-auth="register">რეგისტრაცია ${icon('arrow')}</button></div></header>
 <main><section class="public-hero"><div class="public-glow glow-one"></div><div class="public-glow glow-two"></div><div class="public-hero-copy"><span class="eyebrow-pill">${icon('spark')} ქართული IT მხარდაჭერის სივრცე</span><h1>ტექნიკური მხარდაჭერა, <span>უფრო მარტივად.</span></h1><p>ერთი სივრცე, სადაც მომხმარებელი პოულობს პრობლემის გადაწყვეტას, IT სპეციალისტი მართავს დავალებებს, ადმინისტრატორი კი აკონტროლებს მთლიან პროცესს.</p><div class="public-cta"><button class="btn large" data-auth="login">შესვლა პორტალში ${icon('arrow')}</button><button class="btn ghost large" data-auth="register">ანგარიშის შექმნა</button></div><div class="public-trust"><span>${icon('shield')} დაცული როლები</span><span>${icon('book')} ცოდნის ბაზა</span><span>${icon('ticket')} მოთხოვნების კონტროლი</span></div></div><div class="public-visual" aria-hidden="true"><div class="mock-glow"></div><div class="mock-window"><div class="mock-bar"><span class="mock-lights"><i></i><i></i><i></i></span> სამუშაო სივრცე <span>●</span></div><div class="mock-metrics"><div><small>მოთხოვნები</small><b>01</b><em>ახალი</em></div><div><small>სტატუსი</small><b>${icon('check')}</b><em>კონტროლდება</em></div><div><small>დახმარება</small><b>${icon('spark')}</b><em>AI ასისტენტი</em></div></div><div class="mock-task"><span>${icon('wifi')}</span><div><b>ქსელთან დაკავშირების პრობლემა</b><small>შექმენი მოთხოვნა და ადევნე თვალყური სტატუსს</small></div><i></i></div><div class="mock-task"><span>${icon('printer')}</span><div><b>პრინტერი არ ბეჭდავს</b><small>იპოვე შემოწმების ნაბიჯები ცოდნის ბაზაში</small></div><i></i></div><div class="mock-activity">${icon('check')} ყველა როლს საკუთარი სამუშაო სივრცე აქვს</div></div></div></section>
 <section class="public-section" id="how-it-works"><div class="public-section-head"><span class="mini-label">სამი მარტივი ნაბიჯი</span><h2>როგორ მუშაობს სისტემა?</h2><p>პრობლემის დაფიქსირებიდან საბოლოო მოგვარებამდე ყველაფერი ერთ სივრცეშია.</p></div><div class="public-steps"><article><span>01</span>${icon('search')}<h3>იპოვეთ გამოსავალი</h3><p>მოძებნეთ გავრცელებული პრობლემა და გადახედეთ ქართულ ინსტრუქციებს.</p></article><article><span>02</span>${icon('ticket')}<h3>შექმენით მოთხოვნა</h3><p>თუ ინსტრუქცია ვერ გეხმარებათ, მიმართეთ IT გუნდს და მიამაგრეთ დეტალები.</p></article><article><span>03</span>${icon('bell')}<h3>აკონტროლეთ პროცესი</h3><p>ნახეთ სტატუსი, წაიკითხეთ სპეციალისტის პასუხები და შეინარჩუნეთ ისტორია.</p></article></div></section>
 <section class="public-section" id="portal-roles"><div class="public-section-head"><span class="mini-label">სამი პორტალი</span><h2>ვისთვის არის Smart IT Helpdesk?</h2><p>ერთიანი სისტემა, მაგრამ თითოეული როლისთვის საკუთარი ხელსაწყოებით.</p></div><div class="public-roles">${roles.map(([ic,name,desc,cls])=>`<article class="public-role role-${cls}"><div class="public-role-icon">${icon(ic)}</div><h3>${name}</h3><p>${desc}</p><span>${icon('check')} შესაბამისი წვდომა</span></article>`).join('')}</div></section>
 <section class="public-section public-feature-section" id="capabilities"><div><span class="mini-label">შესაძლებლობები</span><h2>რა შეუძლია პლატფორმას?</h2><p>საიტი აერთიანებს ანგარიშებს, დახმარების ინსტრუქციებს, რეალურ მოთხოვნებსა და AI ასისტენტს. AI ფუნქციები მუშაობს API გასაღების გამართვის შემდეგ.</p><button class="btn" data-auth="login">გახსენით საკუთარი პორტალი ${icon('arrow')}</button></div><div class="public-feature-list"><div>${icon('users')} ანგარიშების დამატება და როლების მართვა</div><div>${icon('book')} ტექნიკური ინსტრუქციები ქართულად</div><div>${icon('ticket')} მოთხოვნები და სტატუსების ისტორია</div><div>${icon('spark')} AI ტექსტური და ხმოვანი დახმარების ინტეგრაცია</div><div>${icon('bell')} შიდა შეტყობინებები</div></div></section>
 <section class="public-section public-faq"><div class="public-section-head"><span class="mini-label">ხშირი კითხვები</span><h2>სანამ დაიწყებთ</h2></div><details><summary>სჭირდება თუ არა საიტს ინტერნეტი?</summary><p>ლოკალური ფუნქციები კომპიუტერზე მუშაობს. AI ასისტენტის გამოყენებას სჭირდება ინტერნეტი და API გასაღები.</p></details><details><summary>ვინ ამატებს IT სპეციალისტებს?</summary><p>ადმინისტრატორი მართავს ანგარიშებს და შესაბამის როლს ანიჭებს თანამშრომლებს.</p></details><details><summary>ვნახავ თუ არა სხვა მომხმარებლის მოთხოვნებს?</summary><p>ჩვეულებრივი მომხმარებელი ხედავს მხოლოდ საკუთარ მოთხოვნებს. ადმინისტრატორსა და სპეციალისტს განსხვავებული, სერვერზე კონტროლირებადი უფლებები აქვთ.</p></details></section></main>
 <footer class="public-footer">${brand()} <span>Smart IT Helpdesk · ლოკალური გარემო · 2026</span><button class="btn ghost small" data-auth="login">სისტემაში შესვლა</button></footer></div>`);
}
function showAuth(){
 const mode=state.authMode;const resetToken=location.hash.includes('token=')?decodeURIComponent(location.hash.split('token=')[1].split('&')[0]):'';
 let form='';
 if(mode==='login')form=`<form class="auth-form" data-form="login">
 <div class="form-field"><label>ელფოსტა</label><div class="input-row"><span class="input-icon">${icon('mail')}</span><input class="input" name="email" type="email" placeholder="example@company.ge" autocomplete="email" required></div></div>
 <div class="form-field"><label>პაროლი</label><div class="input-row password-wrap"><span class="input-icon">${icon('lock')}</span><input class="input" id="login-password" name="password" type="password" placeholder="შეიყვანეთ პაროლი" autocomplete="current-password" required><button type="button" class="password-toggle" data-action="toggle-password" aria-controls="login-password" aria-label="პაროლის ჩვენება" aria-pressed="false" title="პაროლის ჩვენება">${icon('eye')}</button></div></div>
 <div class="auth-aux"><label class="checkline"><input type="checkbox" name="remember"> დამიმახსოვრე</label><a href="#/forgot" data-auth="forgot">დაგავიწყდათ პაროლი?</a></div><button class="btn full" type="submit">სისტემაში შესვლა ${icon('arrow')}</button></form>`;
 if(mode==='register')form=`<form class="auth-form" data-form="register" novalidate><div class="field-cols">${field('სახელი','first_name','text','','სახელი','required minlength="2" maxlength="80"')}${field('გვარი','last_name','text','','გვარი','required minlength="2" maxlength="80"')}</div>${field('ელფოსტა','email','email','','example@company.ge','required maxlength="255"')}${sectorSelect()}${field('პაროლი','password','password','','12+ სიმბოლო · დიდი ასო · ციფრი · სპეციალური ნიშანი','required minlength="12" maxlength="128"')}${field('გაიმეორეთ პაროლი','confirm','password','','გაიმეორეთ პაროლი','required minlength="12" maxlength="128"')}<button type="submit" class="btn full">ანგარიშის შექმნა ${icon('arrow')}</button></form>`;
 if(mode==='verify')form=`<form class="auth-form" data-form="verify">${field('ელფოსტა','email','email',state.pendingEmail,'example@company.ge','required')}${field('დადასტურების კოდი','code','text','','6-ნიშნა კოდი','required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"')}<button class="btn full" type="submit">ელფოსტის დადასტურება ${icon('check')}</button></form><button type="button" class="btn ghost full resend-code" data-action="resend-code">ახალი კოდის გამოგზავნა</button>`;
 if(mode==='forgot')form=`<form data-form="forgot" class="auth-form">${field('რეგისტრირებული ელფოსტა','email','email','','example@company.ge','required')}<div class="mini-note">ონლაინ საიტზე აღდგენის ბმული ელფოსტაზე მოგივათ. თუ წერილი არ მოდის, გადაამოწმეთ სპამის საქაღალდეც.</div><button class="btn full" type="submit">აღდგენის ბმულის მოთხოვნა</button></form>`;
 if(mode==='reset-code')form=`<form data-form="reset-code" class="auth-form">${field('რეგისტრირებული ელფოსტა','email','email',state.pendingEmail,'example@company.ge','required')}${field('ელფოსტაზე მიღებული კოდი','code','text','','6-ნიშნა კოდი','required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"')}${field('ახალი პაროლი','new_password','password','','12+ სიმბოლო · დიდი ასო · ციფრი · სპეციალური ნიშანი','required minlength="12"')}${field('გაიმეორეთ პაროლი','confirm','password','','ახალი პაროლი','required minlength="12"')}<button class="btn full" type="submit">პაროლის შეცვლა</button></form>`;
 if(mode==='reset')form=`<form data-form="reset" class="auth-form"><input type="hidden" name="token" value="${eattr(resetToken)}">${field('ახალი პაროლი','new_password','password','','12+ სიმბოლო · დიდი ასო · ციფრი · სპეციალური ნიშანი','required minlength="12"')}${field('გაიმეორეთ პაროლი','confirm','password','','ახალი პაროლი','required minlength="12"')}<button class="btn full" type="submit">პაროლის შენახვა</button></form>`;
 const subtitle=mode==='login'?'შეიყვანეთ თქვენი მონაცემები, რათა გახსნათ სამუშაო სივრცე.':mode==='register'?'შექმენით ახალი ანგარიში ტექნიკური დახმარების მისაღებად.':mode==='verify'?'ელფოსტაზე გამოგზავნილი 6-ნიშნა კოდი შეიყვანეთ 15 წუთში.':mode==='forgot'?'გამოითხოვეთ პაროლის უსაფრთხო აღდგენის ბმული.':'შეიყვანეთ ახალი, ძლიერი პაროლი.';
 setMain(`<div class="auth-page"><section class="auth-brand">${brand()}<div class="orbit-shape"></div><div class="auth-brand-title"><div class="mini-label">IT SERVICE MANAGEMENT PLATFORM</div><h1>ტექნიკური მხარდაჭერა <span>უფრო მარტივად.</span></h1><p>ერთი სივრცე ტექნიკური პრობლემების მოსაგვარებლად, მოთხოვნების სამართავად და AI ასისტენტთან სასაუბროდ — სრულად ქართულად.</p><div class="brand-features"><span>${icon('shield')} დაცული ანგარიშები</span><span>${icon('ticket')} მოთხოვნების მართვა</span><span>${icon('spark')} AI ასისტენტი</span></div></div><div class="brand-bottom"><span><i class="online-dot"></i> ლოკალური სამუშაო სივრცე</span><span>Smart IT Helpdesk © 2026</span></div></section><section class="auth-pane"><div class="auth-content"><div class="eyebrow">${icon('shield')} დაცული შესვლა</div><h2>${authLabel()}</h2><p class="subheading">${subtitle}</p>${form}${state.config?.google_client_id && ['login','register'].includes(mode)?'<div class="auth-oauth"><div class="auth-or"><span>ან</span></div><div id="google-signin" aria-label="Google ანგარიშით შესვლა"></div></div>':''}<div class="auth-return"><button type="button" class="btn secondary full about-return" data-action="go-welcome">${icon('home')} საიტის გაცნობა ${icon('arrow')}</button></div><div class="auth-footer">${mode==='login'?'არ გაქვთ ანგარიში? <button data-auth="register">რეგისტრაცია</button>':'უკვე გაქვთ ანგარიში? <button data-auth="login">სისტემაში შესვლა</button>'}</div>${state.config&&!state.config.admin_exists?'<p class="mini-note mt20">საწყისი ადმინისტრატორის შექმნისთვის გაუშვით <b>python -m app.bootstrap_admin</b> პროექტის საქაღალდეში.</p>':''}</div></section></div>`);
 if(state.config?.google_client_id && ['login','register'].includes(mode))setTimeout(showGoogleSignIn,0);
}
let googleScriptLoading=false;
function showGoogleSignIn(){
 const host=document.querySelector('#google-signin');if(!host||!state.config?.google_client_id)return;
 if(!window.google?.accounts?.id){
   if(!googleScriptLoading){googleScriptLoading=true;const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.defer=true;
     sc.onload=()=>{googleScriptLoading=false;showGoogleSignIn()};sc.onerror=()=>{googleScriptLoading=false;toast('Google-ით შესვლის სერვისი ვერ ჩაიტვირთა.',true)};document.head.append(sc)}
   return;
 }
 window.google.accounts.id.initialize({client_id:state.config.google_client_id,callback:async data=>{
   try{await api('/auth/google',{method:'POST',body:JSON.stringify({credential:data.credential})});await refreshMe();toast('Google ანგარიშით წარმატებით შეხვედით.');await loadView(roleHome())}
   catch(error){toast(error.message,true)}
 }});
 host.innerHTML='';window.google.accounts.id.renderButton(host,{theme:state.theme==='light'?'outline':'filled_black',size:'large',text:'continue_with',shape:'pill',width:285});
}

// Each role has a distinct entry point, sidebar and accessible client routes.
const ROLE_HOME={ADMIN:'admin',AGENT:'specialist',USER:'home'};
const NAV_BY_ROLE={
 ADMIN:[['admin','grid','მართვის ცენტრი'],['users','users','მომხმარებლების მართვა'],['tickets','ticket','ყველა მოთხოვნა'],['knowledge','book','ცოდნის ბაზა'],['audit','bar','აქტივობის ჟურნალი'],['ai','spark','AI ასისტენტი'],['notifications','bell','შეტყობინებები']],
 AGENT:[['specialist','home','ჩემი სამუშაო სივრცე'],['assigned','check','ჩემი დავალებები'],['queue','clock','ახალი მოთხოვნები'],['tickets','ticket','ყველა მოთხოვნა'],['knowledge','book','ინსტრუქციები'],['ai','spark','AI ასისტენტი'],['notifications','bell','შეტყობინებები']],
 USER:[['home','home','ჩემი მთავარი გვერდი'],['knowledge','book','პრობლემების მოძებნა'],['tickets','ticket','ჩემი მოთხოვნები'],['ai','spark','AI ასისტენტი'],['notifications','bell','შეტყობინებები']]
};
const roleHome=()=>ROLE_HOME[state.user?.role]||'home';
const allowedViews=()=>new Set([...(NAV_BY_ROLE[state.user?.role]||[]).map(x=>x[0]),'profile','about']);
const roleTitle=()=>state.user?.role==='ADMIN'?'ადმინისტრატორის პანელი':state.user?.role==='AGENT'?'IT სპეციალისტის სამუშაო სივრცე':'მომხმარებლის სივრცე';
function sidebar(){
 const u=state.user,nav=NAV_BY_ROLE[u.role]||NAV_BY_ROLE.USER;
 const highlight=(v)=>v==='notifications'&&state.notifications.some(x=>!x.read)?'<span class="count">ახალი</span>':'';
 return `<aside class="sidebar ${state.sidebarOpen?'open':''}" id="sidebar">${brand()}<div class="role-identity"><span class="role-emblem">${icon(u.role==='ADMIN'?'shield':u.role==='AGENT'?'cpu':'user')}</span><div><strong>${roleTitle()}</strong><small>${u.role==='ADMIN'?'სისტემის მართვა':u.role==='AGENT'?'მომსახურების ცენტრი':'ტექნიკური დახმარება'}</small></div></div><div class="sidebar-nav-scroll"><div class="nav-title">ნავიგაცია</div>${nav.map(([v,ic,name])=>`<button class="nav-link ${state.view===v?'active':''}" data-nav="${v}" title="${esc(name)}">${icon(ic)} <span class="nav-text">${name}</span>${highlight(v)}</button>`).join('')}<div class="nav-title">ინფორმაცია</div><button class="nav-link ${state.view==='about'?'active':''}" data-nav="about" title="საიტის შესახებ">${icon('info')} <span class="nav-text">საიტის შესახებ</span></button><div class="nav-title">ანგარიში</div><button class="nav-link ${state.view==='profile'?'active':''}" data-nav="profile" title="ჩემი პროფილი">${icon('user')} <span class="nav-text">ჩემი პროფილი</span></button></div><div class="sidebar-bottom"><button type="button" class="btn ghost full sidebar-ai-shortcut" data-nav="ai">${icon('spark')} <span>AI დახმარება</span></button><button class="sidebar-collapse" data-action="sidebar-collapse" aria-label="მენიუს შეკუმშვა ან გაშლა" title="მენიუს შეკუმშვა ან გაშლა">${icon('collapse')}<span>მენიუს შეკუმშვა</span></button><div class="sidebar-help"><span class="badge-mark">${icon(u.role==='ADMIN'?'shield':u.role==='AGENT'?'ticket':'spark')}</span><b>${u.role==='ADMIN'?'სისტემის კონტროლი':u.role==='AGENT'?'ახალი სამუშაო გაქვთ?':'გჭირდებათ დახმარება?'}</b><p>${u.role==='ADMIN'?'მართეთ მომხმარებლები და სამუშაო მოთხოვნები.':u.role==='AGENT'?'გახსენით თავისუფალი მოთხოვნები და აიღეთ დავალება.':'მოძებნეთ ინსტრუქცია ან ჰკითხეთ AI ასისტენტს.'}</p><button class="btn small full" data-nav="${u.role==='ADMIN'?'users':u.role==='AGENT'?'queue':'knowledge'}">${u.role==='ADMIN'?'მომხმარებლების მართვა':u.role==='AGENT'?'ახალი მოთხოვნები':'პრობლემის მოძებნა'} ${icon('arrow')}</button></div><div class="sidebar-profile">${avatar(u)}<div style="min-width:0;flex:1"><b>${esc(u.first_name+' '+u.last_name)}</b><span>${ROLE[u.role]}</span></div><button class="btn iconbtn ghost small" title="გასვლა" data-action="logout">${icon('logout')}</button></div></div></aside>`;
}
function shell(body){
 const titles=Object.fromEntries([...NAV_BY_ROLE[state.user.role],['profile','user','ჩემი პროფილი'],['about','info','საიტის შესახებ']].map(([id,ic,title])=>[id,title]));
 const user=state.user.role==='USER';
 const unread=state.notifications.filter(n=>!n.read).length;
 const horizontal=user?`<nav class="user-horizontal" aria-label="მომხმარებლის მენიუ">${[['home','მთავარი'],['knowledge','კატალოგი'],['ai','AI ასისტენტი'],['tickets','ჩემი მოთხოვნები'],['about','საიტის შესახებ'],['profile','ჩემი პროფილი']].map(([id,title])=>`<button class="user-nav-link ${state.view===id?'active':''}" data-nav="${id}">${title}</button>`).join('')}<button class="user-nav-link user-nav-logout" data-action="logout">${icon('logout')} სისტემიდან გასვლა</button></nav>`:'';
 setMain(`<div class="shell role-${state.user.role.toLowerCase()} ${state.sideCollapsed&&!user?'side-collapsed':''} ${state.headerPinnedCompact?'header-force-compact':''} ${state.sidebarOpen?'mobile-nav-open':''}">${user?'':sidebar()}<div class="main-area"><header class="topbar" id="site-topbar"><div class="topbar-left"><button class="btn iconbtn ghost menu-toggle" aria-label="მენიუს გახსნა" data-action="menu">${icon('menu')}</button>${user?`<div class="user-brand">${brand()}</div>`:`<div class="breadcrumb"><span class="breadcrumb-prefix">${roleTitle()} / </span>${titles[state.view]||'მთავარი გვერდი'}</div>`}</div>${horizontal}<div class="topbar-actions"><span class="topbar-date">${new Date().toLocaleDateString('ka-GE',{month:'long',day:'numeric'})}</span>${user?'':`<span class="role-top-chip">${ROLE[state.user.role]}</span>`}<button title="სწრაფი ძებნა (Ctrl+K)" aria-label="სწრაფი ძებნა" class="btn iconbtn ghost" data-action="global-search">${icon('search')}</button><button title="ზედა ბარის შეკუმშვა/გაშლა" aria-label="ზედა ბარის შეკუმშვა" class="btn iconbtn ghost header-compact-toggle" data-action="header-compact">${icon('collapse')}</button><button title="თემის შეცვლა" aria-label="თემის შეცვლა" class="btn iconbtn ghost" data-action="theme">${icon(state.theme==='dark'?'sun':'moon')}</button><button title="შეტყობინებები${unread?' — ' + unread + ' ახალი':''}" class="btn iconbtn ghost notice-toggle" data-nav="notifications">${icon('bell')}${unread?`<span class="top-unread">${unread>9?'9+':unread}</span>`:''}</button><button title="პროფილი" class="btn iconbtn ghost top-profile" data-nav="profile">${avatar(state.user)}</button><button title="გასვლა" aria-label="სისტემიდან გასვლა" class="btn iconbtn ghost header-logout" data-action="logout">${icon('logout')}</button></div></header><main class="content">${body}</main></div><button class="mobile-backdrop" data-action="menu" aria-label="მენიუს დახურვა"></button></div><div id="modal-host"></div><div id="search-host"></div>`);
 if(state.modal)displayModal();
 if(state.searchOpen)displayGlobalSearch();
 syncScrollHeader();
}

async function loadView(view){
 if(!state.user)return showAuth();
 // Client-side route guard; the API additionally checks privileges server-side.
 if(!allowedViews().has(view))view=roleHome();
 state.view=view;state.sidebarOpen=false;state.modal=null;
 try{
  state.notifications=(await api('/notifications')).items;
  if(view==='notifications' && state.notifications.some(item=>!item.read)){
    await api('/notifications/read',{method:'POST'});
    state.notifications=state.notifications.map(item=>({...item,read:true}));
  }
  if(view===roleHome()){
    state.stats=await api('/stats');
    state.tickets=state.stats.latest;
    if(view==='specialist'){const [q,m]=await Promise.all([api('/tickets?scope=queue'),api('/tickets?scope=mine')]);state.boardQueue=q.items;state.boardAssigned=m.items;}
    if(view==='home'){state.categories=(await api('/categories')).items;}
  }
  if(view==='knowledge'){const [c,a]=await Promise.all([api('/categories'),api('/articles')]);state.categories=c.items;state.articles=a.items;}
  if(['tickets','assigned','queue'].includes(view)){
    const scope=view==='assigned'?'mine':view==='queue'?'queue':'';
    const [c,t]=await Promise.all([api('/categories'),api('/tickets'+(scope?'?scope='+scope:''))]);
    state.categories=c.items;state.tickets=t.items;
    if(state.user.role!=='USER')state.agents=(await api('/agents')).items;
  }
  if(view==='users')state.users=(await api('/users')).items;
  if(view==='audit')state.logs=(await api('/audit')).items;
  if(view==='ai'){state.conversations=(await api('/ai/conversations')).items;if(state.conversationId){try{const c=await api('/ai/conversations/'+state.conversationId);state.messages=c.messages}catch{state.conversationId=null;state.messages=[]}}}
  window.scrollTo({top:0,behavior:'instant'});
  render();if(view==='ai')scrollChat();
  if(location.hash!=='#/'+view && !location.hash.startsWith('#/reset'))history.replaceState(null,'','#/'+view);
 }catch(ex){toast(ex.message,true);render()}
}
function render(){
 if(!state.user)return showAuth();
 if(!allowedViews().has(state.view))state.view=roleHome();
 let page='';
 switch(state.view){
  case 'admin':page=renderAdminHome();break;
  case 'specialist':page=renderSpecialistHome();break;
  case 'home':page=renderUserHome();break;
  case 'knowledge':page=renderKnowledge();break;
  case 'tickets':case 'assigned':case 'queue':page=renderTickets();break;
  case 'users':page=renderUsers();break;
  case 'ai':page=renderAI();break;
  case 'notifications':page=renderNotifications();break;
  case 'audit':page=renderAudit();break;
  case 'profile':page=renderProfile();break;
  case 'about':page=renderAbout();break;
  default:page=empty('გვერდი მიუწვდომელია','დაბრუნდით მთავარ გვერდზე.');
 }
 shell(page);
}
function renderAbout(){
 return `${header('გაცნობა','როგორ მუშაობს Smart IT Helpdesk','გაიგეთ, ვისთვის არის შექმნილი საიტი და როგორ მიიღოთ დახმარება.',`<button class="btn" data-nav="${roleHome()}">${icon('home')} ჩემი პორტალი</button>`)}
 <div class="about-callout"><div><span class="mini-label">ჩვენი მიზანი</span><h2>ერთი სისტემა — სამი როლი, ერთი გამართული პროცესი.</h2><p>Smart IT Helpdesk აერთიანებს თანამშრომლების თვითდახმარებას, ტექნიკურ მოთხოვნებსა და სამუშაო პროცესს. თითოეული მომხმარებელი ხედავს მხოლოდ მისთვის განკუთვნილ ფუნქციებს.</p></div><div class="about-ornament">${icon('layers')}</div></div>
 <div class="public-steps about-steps"><article><span>01</span>${icon('search')}<h3>პრობლემის მოძებნა</h3><p>ცოდნის ბაზაში მოიძიეთ არსებული ინსტრუქციები და გადაამოწმეთ შესაძლო გამოსავალი.</p></article><article><span>02</span>${icon('ticket')}<h3>IT მოთხოვნის შექმნა</h3><p>შექმენით მოთხოვნა, აღწერეთ პრობლემა და საჭიროებისას დაურთეთ ფაილი.</p></article><article><span>03</span>${icon('check')}<h3>მოგვარების კონტროლი</h3><p>სპეციალისტი იღებს მოთხოვნას, პასუხობს და განაახლებს სტატუსს; მომხმარებელი ხედავს ცვლილებებს.</p></article></div>
 <div class="section-label"><h2>რა შესაძლებლობა აქვს თითოეულ როლს?</h2><p>წვდომა კონტროლდება სერვერის მხარეს</p></div>
 <div class="public-roles about-roles"><article class="public-role role-admin"><div class="public-role-icon">${icon('shield')}</div><h3>ადმინისტრატორი</h3><p>მომხმარებლების, როლების, ცოდნის ბაზისა და ყველა მოთხოვნის მართვა.</p></article><article class="public-role role-agent"><div class="public-role-icon">${icon('cpu')}</div><h3>IT სპეციალისტი</h3><p>თავისუფალი მოთხოვნების აღება, პირადი სამუშაო რიგი და დიაგნოსტიკა.</p></article><article class="public-role role-user"><div class="public-role-icon">${icon('user')}</div><h3>მომხმარებელი</h3><p>ინსტრუქციები, AI ასისტენტი, ახალი მოთხოვნა და სტატუსის ნახვა.</p></article></div>
 <section class="card about-extra"><h2>AI ასისტენტი</h2><p class="muted">AI ასისტენტი საშუალებას გაძლევთ ქართულად დასვათ შეკითხვები ტექსტით ან ხმით. რეალური AI ფუნქციონირებისთვის საჭიროა OpenAI API გასაღების გამართვა; მის გარეშე ცოდნის ბაზა და მოთხოვნების სისტემა ჩვეულებრივ მუშაობს.</p><div class="flex gap8 wrap" style="margin-top:18px"><button class="btn" data-nav="ai">${icon('spark')} AI ასისტენტი</button><button class="btn secondary" data-nav="knowledge">${icon('book')} ინსტრუქციები</button></div></section>`;
}
function workspaceIntro(kind,eyebrow,title,description,actions=''){
 return `<div class="workspace-hero hero-${kind}"><div class="workspace-hero-text"><span class="workspace-overline">${esc(eyebrow)}</span><h1>${esc(title)}</h1><p>${esc(description)}</p><div class="workspace-actions">${actions}</div></div><span class="workspace-emblem">${icon(kind==='admin'?'shield':kind==='agent'?'cpu':'spark')}</span></div>`;
}
function quickCard(ic,title,description,nav,action=false){return `<button type="button" class="quick-action-card" data-${action?'action':'nav'}="${nav}"><span class="quick-icon">${icon(ic)}</span><strong>${esc(title)}</strong><span>${esc(description)}</span><em>გადასვლა ${icon('arrow')}</em></button>`}
function latestTickets(items,nav,emptyText){return `<section class="card dashboard-section"><div class="card-head"><div><h2>ბოლო მოთხოვნები</h2><p>${esc(emptyText)}</p></div><button class="textlink" data-nav="${nav}">ყველას ნახვა ${icon('arrow')}</button></div>${items?.length?ticketTable(items,true):empty('მოთხოვნები ჯერ არ არის','ახალი მოთხოვნები აქ გამოჩნდება.','ticket')}</section>`;}
function adminStatusViz(s){
 const items=(s.statuses||[]).filter(x=>x.count>0);const max=Math.max(1,...items.map(x=>x.count));
 return `<div class="admin-stat-bars">${(s.statuses||[]).map((x,i)=>`<div class="admin-stat-row"><span>${STATUS[x.status]||x.status}</span><div class="admin-track"><i style="width:${Math.max(0,x.count/max*100)}%;--bar-index:${i}"></i></div><strong>${x.count}</strong></div>`).join('')}</div>`;
}
function renderAdminHome(){
 const s=state.stats||{}, total=s.total_users??0;
 return `<div class="dash-heading"><div><span class="mini-label">ADMIN / მართვის ცენტრი</span><h1>მართვის ცენტრი</h1><p class="muted">მომხმარებლები, IT მოთხოვნები და მნიშვნელოვანი აქტივობები ერთ სივრცეში.</p></div><div class="dashboard-date">${icon('clock')} ${new Date().toLocaleDateString('ka-GE',{day:'numeric',month:'long',year:'numeric'})}</div></div>
 <div class="grid-stats admin-metrics">${statCard('მომხმარებლები',total,'users','','სისტემაში სულ')}${statCard('IT სპეციალისტები',s.active_agents??'—','cpu','blue','აქტიური ანგარიშები')}${statCard('ღია მოთხოვნები',s.open_tickets??0,'ticket','yellow','საჭიროებს რეაგირებას')}${statCard('მოგვარებულია',s.resolved??0,'check','','დასრულებული პრობლემები')}</div>
 <div class="admin-insight-grid"><section class="card admin-graph"><div class="card-head"><div><h2>მოთხოვნების სტატუსები</h2><p>მონაცემები უშუალოდ სისტემიდან</p></div><span class="badge blue">${s.total_tickets??0} სულ</span></div>${adminStatusViz(s)}<div class="admin-graph-legend"><span><i></i> ახალი</span><span><i></i> მუშაობაში</span><span><i></i> მოგვარებული</span></div></section>
 <section class="card admin-actions-panel"><div class="card-head"><div><h2>სწრაფი მართვა</h2><p>ხშირად გამოყენებული მოქმედებები</p></div></div><button class="admin-action-link" data-nav="users">${icon('users')} მომხმარებლები <span>${icon('chevron')}</span></button><button class="admin-action-link" data-nav="tickets">${icon('ticket')} ყველა მოთხოვნა <span>${icon('chevron')}</span></button><button class="admin-action-link" data-nav="knowledge">${icon('book')} ცოდნის ბაზა <span>${icon('chevron')}</span></button><button class="admin-action-link" data-nav="audit">${icon('bar')} აქტივობის ჟურნალი <span>${icon('chevron')}</span></button><div class="admin-safe-hint">${icon('shield')} როლები დაცულია სერვერის მხარეს</div></section></div>
 ${latestTickets(s.latest||[],'tickets','უახლესი მოთხოვნები და მათი სტატუსები')}`;
}
function statusBreakdown(s){return `<div class="progress-list">${(s.statuses||[]).map(x=>`<div class="progress-item"><div class="labels"><span>${STATUS[x.status]}</span><b>${x.count}</b></div><div class="bar-track"><div class="bar-fill" style="width:${s.total_tickets?Math.round(x.count/s.total_tickets*100):0}%"></div></div></div>`).join('')}</div>`;}
function boardCard(t,claim=false){return `<article class="board-ticket" tabindex="0" data-action="view-ticket" data-id="${t.id}"><div class="board-ticket-meta"><span>${esc(t.code)}</span>${tagPriority(t.priority)}</div><h3>${esc(t.title)}</h3><p>${esc(t.category||'ზოგადი')} · ${date(t.created_at)}</p><div class="board-ticket-foot">${tagStatus(t.status)}${claim?`<button class="btn small" data-action="claim-ticket" data-id="${t.id}">აღება ${icon('arrow')}</button>`:`<button class="btn ghost small" data-action="view-ticket" data-id="${t.id}">გახსნა ${icon('chevron')}</button>`}</div></article>`}
function boardColumn(title,n,ic,items,claim=false){return `<section class="board-col"><header><span>${icon(ic)} ${esc(title)}</span><b>${n}</b></header><div class="board-stack">${items.length?items.slice(0,7).map(t=>boardCard(t,claim)).join(''):`<div class="board-empty">${icon('check')}<span>ამ ეტაპზე მოთხოვნები არ არის</span></div>`}</div></section>`}
function renderSpecialistHome(){
 const s=state.stats||{},mine=state.boardAssigned||[], queue=state.boardQueue||[];
 const active=mine.filter(t=>t.status!=='WAITING'&&!['RESOLVED','CLOSED'].includes(t.status)), waiting=mine.filter(t=>t.status==='WAITING');
 return `<div class="dash-heading agent-head"><div><span class="mini-label">IT SUPPORT / სამუშაო გარემო</span><h1>სამუშაო სივრცე</h1><p class="muted">გამარჯობა, ${esc(state.user.first_name)}. მართეთ დავალებები ერთი პანელიდან.</p></div><button class="btn" data-nav="queue">${icon('refresh')} თავისუფალი მოთხოვნები ${icon('arrow')}</button></div>
 <div class="agent-kpi"><span>ჩემი <b>${s.my_assigned??0}</b></span><span>ახალი <b>${s.unassigned_open??0}</b></span><span>პასუხის მოლოდინში <b>${s.waiting_for_user??0}</b></span><span>მუშაობაში <b>${active.length}</b></span></div>
 <div class="kanban-grid">${boardColumn('ახალი რიგი',queue.length,'ticket',queue,true)}${boardColumn('ჩემი აქტიური',active.length,'cpu',active)}${boardColumn('პასუხის მოლოდინში',waiting.length,'clock',waiting)}</div>
 <div class="agent-bottom-bar"><span>${icon('info')} აქ ნაჩვენებია მონაცემები თქვენი რეალური მოთხოვნებიდან. დამატებითი დეტალებისთვის გახსენით ჩანაწერი.</span><button class="btn secondary" data-nav="assigned">ჩემი დავალებები ${icon('arrow')}</button></div>`;
}
function categorySymbol(name,raw){const s=name.toLocaleLowerCase('ka-GE');if(s.includes('windows')||s.includes('პროგრამ'))return 'monitor';if(s.includes('ქსელ')||s.includes('ინტერნეტ'))return 'wifi';if(s.includes('პრინტერ')||s.includes('პერიფერ'))return 'printer';if(s.includes('სავაჭრო')||s.includes('pos'))return 'shopping-bag';if(s.includes('მოწყობილობ')||s.includes('კომპიუტერ'))return 'cpu';return ['folder','book','monitor','wifi','printer','cpu','shopping-bag'].includes(raw)?raw:'folder'}
function userTicketList(tickets){return `${tickets.length?`<div class="user-ticket-list">${tickets.map(t=>`<button class="user-ticket-row" data-action="view-ticket" data-id="${t.id}"><span class="user-ticket-code">${esc(t.code)}</span><span class="user-ticket-name">${esc(t.title)}</span><span class="user-ticket-date">${date(t.created_at)}</span>${tagStatus(t.status)}${icon('chevron')}</button>`).join('')}</div>`:empty('თქვენ ჯერ არ გაქვთ მოთხოვნები','პრობლემის დაფიქსირებისას ყველა ახალი მოთხოვნა აქ გამოჩნდება.','ticket',button('ახალი მოთხოვნა','create-ticket'))}`}
function renderUserHome(){
 const s=state.stats||{},cats=state.categories||[];
 return `<div class="user-welcome-grid"><div class="user-intro"><div class="mini-label">// მომხმარებლის პორტალი</div><h1>გამარჯობა, ${esc(state.user.first_name)}!</h1><p>აღწერეთ პრობლემა და ვიპოვოთ გამოსავალი ერთად.</p><form class="user-search-form" data-form="user-search">${icon('search')}<input class="input" name="q" aria-label="პრობლემის ძებნა" placeholder="მაგ.: ინტერნეტი არ მუშაობს" required><button class="btn" type="submit">ძებნა ${icon('arrow')}</button></form><div class="user-primary-actions"><button class="btn" data-nav="ai">${icon('spark')} AI ასისტენტი</button><button class="btn secondary" data-nav="ai">${icon('mic')} ხმოვანი ჩატი</button><button class="btn secondary" data-action="create-ticket">${icon('plus')} ახალი მოთხოვნა</button></div><div class="user-small-stats"><span>${icon('ticket')} <strong>${s.total_tickets??0}</strong> მოთხოვნა</span><span>${icon('clock')} <strong>${s.in_progress??0}</strong> მუშავდება</span><span>${icon('check')} <strong>${s.resolved??0}</strong> მოგვარებულია</span></div></div>
 <section class="user-ai-preview"><div class="user-ai-status"><span class="pulse-dot"></span> AI ასისტენტი <span class="user-ai-indicator">${state.config?.ai_enabled?'დაკავშირებულია':'საჭიროა API გასაღები'}</span></div><div class="user-example-chat"><span class="user-example-question">ინტერნეტი არ მუშაობს.</span><span class="user-example-answer">გამარჯობა! ვცადოთ პირველი ნაბიჯი: შეამოწმეთ Wi-Fi კავშირი. გსურთ ინსტრუქციის ნახვა?</span></div><div class="user-ai-foot"><button class="user-mic" data-nav="ai" title="AI ასისტენტის გახსნა">${icon('mic')}</button><span class="wave-bars"><i></i><i></i><i></i><i></i><i></i></span><button class="btn ghost small" data-nav="ai">ჩატის გახსნა ${icon('arrow')}</button></div><div class="ai-preview-disclaimer">საუბრის ნიმუში · რეალური პასუხისთვის საჭიროა AI კავშირი</div></section></div>
 <div class="section-label user-section-label"><div><h2>პრობლემების კატეგორიები</h2><p>აირჩიეთ მიმართულება და გადადით ინსტრუქციებზე.</p></div><button class="textlink" data-nav="knowledge">ყველას ნახვა ${icon('arrow')}</button></div>
 <div class="user-category-grid">${cats.map(c=>`<button class="user-category" data-action="category-shortcut" data-id="${eattr(c.id)}"><span class="user-category-icon">${icon(categorySymbol(c.name,c.icon))}</span><strong>${esc(c.name)}</strong><span>${Number(c.count)||0} ინსტრუქცია</span><em>${icon('arrow')}</em></button>`).join('')||'<p class="muted">კატეგორიები იტვირთება...</p>'}</div>
 <section class="card user-latest"><div class="card-head"><div><h2>ჩემი მოთხოვნები</h2><p>თქვენი მიმართვების მიმდინარე სტატუსები</p></div><button class="textlink" data-nav="tickets">ყველას ნახვა ${icon('arrow')}</button></div>${userTicketList(s.latest||[])}</section>`;
}
function ticketTable(items,compact=false){return `<div class="table-wrap"><table class="data-table"><thead><tr><th>მოთხოვნა</th><th>სტატუსი</th><th>პრიორიტეტი</th>${compact?'':'<th>ავტორი</th>'}<th>თარიღი</th><th></th></tr></thead><tbody>${items.map(t=>`<tr><td><span class="row-title">${esc(t.title)}</span><span class="row-sub">${esc(t.code)} · ${esc(t.category)}</span></td><td>${tagStatus(t.status)}</td><td>${tagPriority(t.priority)}</td>${compact?'':`<td>${esc(t.owner_name)}</td>`}<td class="muted">${date(t.created_at)}</td><td><button class="btn ghost small" data-action="view-ticket" data-id="${t.id}">${icon('chevron')}</button></td></tr>`).join('')}</tbody></table></div>`}
function renderKnowledge(){return `${header('გიდები და ინსტრუქციები','ცოდნის ბაზა','ტექნიკური პრობლემების გადაჭრის პრაქტიკული ნაბიჯები ქართულად.',state.user.role==='ADMIN'?`<button class="btn ghost" data-action="create-category">${icon('plus')} კატეგორია</button><button class="btn" data-action="create-article">${icon('plus')} ახალი ინსტრუქცია</button>`:'')}
 <div class="flex between center wrap gap12"><div class="searchbar">${icon('search')}<input id="knowledge-search" class="input" placeholder="მოძებნეთ პრობლემა ან შეცდომა..." value="${eattr(state.query)}"></div><span class="muted small">${state.articles.length} ინსტრუქცია</span></div>
 <div class="filters"><button class="filter ${state.category===''?'active':''}" data-category="">ყველა</button>${state.categories.map(c=>`<button class="filter ${state.category===c.id?'active':''}" data-category="${eattr(c.id)}">${esc(c.name)} · ${c.count}</button>`).join('')}</div><div id="article-results">${articleGrid()}</div>`}
function articleGrid(){const q=state.query.trim().toLocaleLowerCase('ka-GE');const items=state.articles.filter(a=>(!state.category||a.category_id===state.category)&&(!q||(a.title+' '+a.summary+' '+a.category).toLocaleLowerCase('ka-GE').includes(q)));
 return items.length?`<div class="article-list">${items.map(a=>`<article class="article-card"><span class="category-pill">${esc(a.category)}</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><div class="article-bottom"><span class="small muted">${a.steps?.length||0} ნაბიჯი</span><div class="flex gap8">${state.user.role==='ADMIN'?`<button title="რედაქტირება" class="btn ghost small" data-action="edit-article" data-id="${a.id}">${icon('edit')}</button>`:''}<button class="btn secondary small" data-action="view-article" data-id="${a.id}">წაკითხვა ${icon('chevron')}</button></div></div></article>`).join('')}</div>`:empty('ინსტრუქცია ვერ მოიძებნა','სცადეთ სხვა საძიებო სიტყვა ან კატეგორია.','search')}
function renderTickets(){
 const role=state.user.role,view=state.view;
 const title=view==='assigned'?'ჩემი დავალებები':view==='queue'?'თავისუფალი მოთხოვნები':role==='USER'?'ჩემი მოთხოვნები':'ყველა ტექნიკური მოთხოვნა';
 const description=view==='assigned'?'თქვენზე მინიჭებული საქმეები და მათი სტატუსები.':view==='queue'?'ახალი მოთხოვნები, რომელთაც ჯერ სპეციალისტი არ ჰყავთ დანიშნული.':role==='USER'?'ნახეთ თქვენ მიერ გაგზავნილი მოთხოვნების მიმდინარეობა.':'დააკვირდით ორგანიზაციის ყველა მოთხოვნას.';
 const actions=role==='USER'?`<button class="btn" data-action="create-ticket">${icon('plus')} ახალი მოთხოვნა</button>`:role==='ADMIN'?`<button class="btn secondary" data-nav="users">${icon('users')} მომხმარებლები</button>`:`<button class="btn secondary" data-nav="${view==='queue'?'assigned':'queue'}">${icon('arrow')} ${view==='queue'?'ჩემი დავალებები':'თავისუფალი მოთხოვნები'}</button>`;
 return `${header(role==='AGENT'?'IT სპეციალისტის სივრცე':role==='ADMIN'?'ადმინისტრატორის სივრცე':'მომხმარებლის სივრცე',title,description,actions)}
 <div class="card"><div class="card-head"><div><h2>${esc(title)}</h2><p>${view==='queue'?'აირჩიეთ მოთხოვნა და დააჭირეთ „მოთხოვნის აღებას“.':'მონაცემები ინახება სისტემის მონაცემთა ბაზაში.'}</p></div><span class="badge blue">${state.tickets.length} მოთხოვნა</span></div>${state.tickets.length?ticketTable(state.tickets):empty('მოთხოვნები არ არის',view==='assigned'?'ამჟამად თქვენზე მოთხოვნა არ არის მინიჭებული.':view==='queue'?'თავისუფალი მოთხოვნები ამ ეტაპზე არ არის.':'მოთხოვნები ჯერ არ შექმნილა.','ticket',role==='USER'?button('მოთხოვნის შექმნა','create-ticket'):'')}</div>`;
}
function renderUsers(){return `${header('სისტემის მართვა','მომხმარებლები','დაამატეთ თანამშრომლები, შეცვალეთ როლები ან მართეთ წვდომა.',`<button class="btn" data-action="create-user">${icon('plus')} მომხმარებლის დამატება</button>`)}<div class="grid-stats">${statCard('სულ მომხმარებელი',state.users.length,'users')}${statCard('აქტიური',state.users.filter(u=>u.is_active).length,'check')}${statCard('IT სპეციალისტები',state.users.filter(u=>u.role==='AGENT').length,'shield','blue')}${statCard('ადმინისტრატორები',state.users.filter(u=>u.role==='ADMIN').length,'user','','როლები შემოწმებულია სერვერზე')}</div><section class="card"><div class="card-head"><div><h2>მომხმარებელთა ბაზა</h2><p>პაროლები უსაფრთხოდ ინახება და არ ჩანს</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>მომხმარებელი</th><th>სფერო / განყოფილება</th><th>როლი</th><th>სტატუსი</th><th>შექმნილია</th><th>მოქმედება</th></tr></thead><tbody>${state.users.map(u=>`<tr><td><div class="flex center gap12">${avatar(u)}<div><span class="row-title">${esc(u.first_name+' '+u.last_name)}</span><span class="row-sub">${esc(u.email)}</span></div></div></td><td>${esc(u.department)}</td><td><span class="badge ${u.role==='ADMIN'?'green':u.role==='AGENT'?'blue':'gray'}">${ROLE[u.role]}</span></td><td><span class="badge ${u.is_active?'green':'red'}">${u.is_active?'აქტიური':'დაბლოკილი'}</span></td><td>${date(u.created_at)}</td><td><button class="btn ghost small" data-action="edit-user" data-id="${u.id}">${icon('edit')} შეცვლა</button></td></tr>`).join('')}</tbody></table></div></section>`}
function renderNotifications(){return `${header('პერსონალური შეტყობინებები','შეტყობინებები','გახსნისთანავე ავტომატურად ინიშნება წაკითხულად.')}<div class="card">${state.notifications.length?state.notifications.map(n=>`<div class="notification ${n.read?'':'unread'}"><span class="notif-dot"></span><div><p>${esc(n.text)}</p><time>${time(n.created_at)}</time></div></div>`).join(''):empty('შეტყობინებები არ არის','ახალი შეტყობინებები აქ გამოჩნდება.','bell')}</div>`}
function renderAudit(){return `${header('ადმინისტრირება','აქტივობის ისტორია','სისტემის მნიშვნელოვანი ცვლილებების ჟურნალი.')}<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>მოქმედება</th><th>შემსრულებელი</th><th>დეტალი</th><th>თარიღი</th></tr></thead><tbody>${state.logs.map(a=>`<tr><td><b>${esc(a.action)}</b></td><td>${esc(a.actor)}</td><td>${esc(a.detail)}</td><td class="muted">${time(a.created_at)}</td></tr>`).join('')}</tbody></table></div>${!state.logs.length?empty('ჩანაწერები არ არის','სისტემის მოქმედებები აქ გამოჩნდება.','clock'):''}</div>`}
function renderProfile(){const u=state.user;return `${header('პირადი პარამეტრები','ჩემი პროფილი','შეცვალეთ პირადი ინფორმაცია და პაროლი.')}<div class="profile-grid"><section class="card profile-card"><div class="profile-head">${avatar(u)}<div><h2>${esc(u.first_name+' '+u.last_name)}</h2><p class="muted small">${esc(u.email)} · ${ROLE[u.role]}</p></div></div><form class="form-stack" data-form="avatar" style="margin-bottom:25px"><div class="form-field"><label>პროფილის სურათი</label><input type="file" class="input" name="file" accept="image/png,image/jpeg" required><span class="small muted">PNG ან JPG, მაქსიმუმ 2 მბ</span></div><button class="btn secondary" type="submit">${icon('upload')} სურათის ატვირთვა</button></form><form class="form-stack" data-form="profile">${field('სახელი','first_name','text',u.first_name,'','required')}${field('გვარი','last_name','text',u.last_name,'','required')}${field('სფერო / პროფესია','department','text',u.department,'')}${field('ელფოსტა','readonly_email','email',u.email,'','disabled')}<button class="btn" type="submit">${icon('check')} ცვლილებების შენახვა</button></form></section><section class="card profile-card"><div class="mb20"><h2>ანგარიშის უსაფრთხოება</h2><p class="muted small">რეკომენდებულია ძლიერი, უნიკალური პაროლის გამოყენება.</p></div><form class="form-stack" data-form="password">${field('მიმდინარე პაროლი','old_password','password','','','required')}${field('ახალი პაროლი','new_password','password','','12+ სიმბოლო · დიდი ასო · ციფრი · სპეციალური ნიშანი','required minlength="12"')}${field('გაიმეორეთ ახალი პაროლი','confirm','password','','','required minlength="12"')}<button class="btn secondary" type="submit">${icon('shield')} პაროლის შეცვლა</button></form><hr class="sep"><div class="note-box">შესვლის სესიები დაცულია. თუ ანგარიში აღარ არის საჭირო, ადმინისტრატორს შეუძლია მისი დეაქტივაცია.</div></section></div>`}
function renderAI(){const available=state.config?.ai_enabled;return `${header('ინტელექტუალური დახმარება','AI ასისტენტი','აღწერეთ ტექნიკური პრობლემა ან ისარგებლეთ ხმოვანი საუბრით.',`<span class="badge ${available?'green':'yellow'}">${available?'AI დაკავშირებულია':'საჭიროა API გასაღები'}</span>`)}${available?'':`<div class="ai-off">${icon('alert')} AI სერვისი ჯერ არ არის ჩართული. პროექტის <b>.env</b> ფაილში შეავსეთ <b>OPENAI_API_KEY</b>, შემდეგ გადატვირთეთ სერვერი. საიტის დანარჩენი ფუნქციები ჩვეულებრივ მუშაობს.</div>`}<div class="chat-shell"><aside class="chat-history"><button class="btn full secondary" data-action="new-conversation">${icon('plus')} ახალი საუბარი</button><div class="history-title">საუბრის ისტორია</div>${state.conversations.map(c=>`<button class="history-item ${state.conversationId===c.id?'active':''}" data-action="select-conversation" data-id="${c.id}">${icon('chat')}<span>${esc(c.title)}</span></button>`).join('')||'<p class="muted small" style="padding:5px 9px">საუბრები ჯერ არ არის.</p>'}</aside><div class="chat-main"><div class="chat-top"><span class="ai-avatar">${icon('spark')}</span><div><h3>Smart IT AI</h3><p><i class="online-dot"></i>${available?'AI ასისტენტი მზადაა':'AI სერვისი გამორთულია'}</p></div></div><div class="chat-messages" id="chat-messages">${state.messages.length?state.messages.map(m=>messageHtml(m)).join(''):chatWelcome()}</div><form data-form="ai" class="chat-compose"><div class="compose-row"><button type="button" title="ხმოვანი ჩაწერა" class="btn iconbtn secondary ${state.voiceRecording?'voice-active':''}" data-action="record" ${available?'':'disabled'}>${icon('mic')}</button><textarea aria-label="შეტყობინება" name="message" id="chat-input" class="input" placeholder="აღწერეთ თქვენი პრობლემა..." rows="1" ${available?'':'disabled'} required></textarea><button type="submit" title="გაგზავნა" class="btn iconbtn" ${available&&!state.chatLoading?'':'disabled'}>${state.chatLoading?'<span class="loader" style="width:18px;height:18px"></span>':icon('send')}</button></div><div class="compose-hint"><span>${state.voiceRecording?'ჩაწერა მიმდინარეობს — კვლავ დააჭირეთ მიკროფონს შესაჩერებლად.':'მიკროფონი იყენებს ბრაუზერის ნებართვას; ხმა იგზავნება AI სერვისთან.'}</span><span>ქართულად</span></div></form></div></div>`}
function chatWelcome(){return `<div class="chat-empty"><span class="ai-avatar">${icon('spark')}</span><h2>რით შემიძლია დაგეხმაროთ?</h2><p>დასვით ნებისმიერი ტექნიკური შეკითხვა. ასისტენტი შეგთავაზებთ უსაფრთხო დიაგნოსტიკის ნაბიჯებს.</p><div class="suggestions">${['Wi-Fi დაკავშირებულია, მაგრამ ინტერნეტი არ მუშაობს','პრინტერი არ ბეჭდავს','Windows ნელა მუშაობს'].map(t=>`<button class="suggestion" data-action="suggest" data-text="${eattr(t)}">${esc(t)}</button>`).join('')}</div></div>`}
function messageHtml(m){const user=m.role==='user';return `<div class="msg ${user?'user':''}">${user?`${avatar(state.user)}`:`<span class="ai-avatar">${icon('spark')}</span>`}<div><div class="bubble">${esc(m.body)}</div>${!user?`<div class="msg-tools"><button data-action="speak" data-text="${eattr(m.body)}">${icon('volume')} პასუხის გახმოვანება</button></div>`:''}</div></div>`}
function scrollChat(){const el=$('#chat-messages');if(el)el.scrollTop=el.scrollHeight}
function openModal(title,body,wide=false){state.modal={title,body,wide};displayModal()}
function closeModal(){state.modal=null;const el=$('#modal-host');if(el)el.innerHTML=''}
function displayModal(){const el=$('#modal-host');if(!el||!state.modal)return;const m=state.modal;el.innerHTML=`<div class="modal-backdrop" role="presentation"><section role="dialog" aria-modal="true" aria-label="${eattr(m.title)}" class="modal ${m.wide?'wide':''}"><div class="modal-head"><h2>${esc(m.title)}</h2><button class="btn iconbtn ghost" data-action="close-modal" aria-label="დახურვა">${icon('x')}</button></div><div class="modal-body">${m.body}</div></section></div>`}
function openUserForm(u=null){const edit=Boolean(u);openModal(edit?'მომხმარებლის რედაქტირება':'ახალი მომხმარებლის დამატება',`<form data-form="${edit?'user-edit':'user-create'}" class="form-stack"><input type="hidden" name="id" value="${eattr(u?.id||'')}"><div class="modal-grid">${field('სახელი','first_name','text',u?.first_name||'','','required')}${field('გვარი','last_name','text',u?.last_name||'','','required')}</div>${edit?`<div class="note-box">ელფოსტა: <b>${esc(u.email)}</b></div>`:field('ელფოსტა','email','email','','example@company.ge','required')}${field('განყოფილება','department','text',u?.department||'ზოგადი','')}${selectField('როლი','role',Object.entries(ROLE).map(([a,b])=>[a,b]),u?.role||'USER')}${edit?selectField('სტატუსი','is_active',[['true','აქტიური'],['false','დაბლოკილი']],String(u.is_active)):field('საწყისი პაროლი','password','password','','12+ სიმბოლო · დიდი ასო · ციფრი · სპეციალური ნიშანი','required minlength="12"')}<div class="note-box">${edit?'როლისა და ანგარიშის სტატუსის შეცვლა დაუყოვნებლივ აისახება სერვერზე.':'პაროლი შეინახება მხოლოდ დაცული ჰეშის სახით. გაუზიარეთ საწყისი პაროლი მომხმარებელს უსაფრთხო არხით.'}</div><div class="flex gap8 between"><button type="button" class="btn ghost" data-action="close-modal">გაუქმება</button><button type="submit" class="btn">${icon('check')} ${edit?'ცვლილებების შენახვა':'მომხმარებლის დამატება'}</button></div></form>`)}
function openCategoryForm(){openModal('ახალი კატეგორია',`<form data-form="category" class="form-stack">${field('კატეგორიის დასახელება','name','text','','მაგალითად: მობილური მოწყობილობები','required')}${textArea('აღწერა','description','','რას მოიცავს კატეგორია?',2)}<div class="flex between"><button type="button" class="btn ghost" data-action="close-modal">გაუქმება</button><button type="submit" class="btn">კატეგორიის დამატება</button></div></form>`)}
function openArticleForm(a=null){let cats=state.categories;openModal(a?'ინსტრუქციის რედაქტირება':'ახალი ინსტრუქცია',`<form class="form-stack" data-form="${a?'article-edit':'article-create'}"><input type="hidden" name="id" value="${eattr(a?.id||'')}">${field('პრობლემის დასახელება','title','text',a?.title||'','','required')}${selectField('კატეგორია','category_id',cats.map(c=>[c.id,c.name]),a?.category_id)}${textArea('მოკლე აღწერა','summary',a?.summary||'','რას ნიშნავს პრობლემა?',3)}${textArea('შესაძლო მიზეზები (თითო ხაზზე ერთი)','causes',(a?.causes||[]).join('\n'),'მიზეზი 1\nმიზეზი 2',3)}${textArea('გადაჭრის ნაბიჯები (თითო ხაზზე ერთი)','steps',(a?.steps||[]).join('\n'),'ნაბიჯი 1\nნაბიჯი 2',5)}${textArea('როგორ შევამოწმოთ შედეგი','verify',a?.verify||'','',2)}${textArea('როდის მივმართოთ IT-ს','escalate',a?.escalate||'','',2)}<div class="flex between gap8"><div>${a?`<button class="btn danger" data-action="delete-article" data-id="${a.id}" type="button">${icon('trash')} წაშლა</button>`:''}</div><div class="flex gap8"><button type="button" class="btn ghost" data-action="close-modal">გაუქმება</button><button type="submit" class="btn">${icon('check')} შენახვა</button></div></div></form>`,true)}
function openArticle(a){openModal(a.title,`<div><span class="category-pill">${esc(a.category)}</span><p class="muted" style="font-size:13px;line-height:1.9;margin-top:14px">${esc(a.summary)}</p><section class="article-section"><h3>შესაძლო მიზეზები</h3><ul>${a.causes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section><section class="article-section"><h3>ნაბიჯ-ნაბიჯ ინსტრუქცია</h3><ol class="article-steps">${a.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section><div class="note-box mb16"><b>შედეგის შემოწმება</b><p>${esc(a.verify)}</p></div><div class="note-box mb16"><b>როდის მივმართოთ IT მხარდაჭერას</b><p>${esc(a.escalate)}</p></div><div class="flex gap8 between wrap"><button class="btn ghost" data-action="close-modal">დახურვა</button><button class="btn" data-action="from-article-ticket" data-id="${a.id}">${icon('ticket')} IT მოთხოვნის შექმნა</button></div></div>`,true)}
async function openTicketForm(article){if(!state.categories?.length)state.categories=(await api('/categories')).items;
 openModal('ახალი ტექნიკური მოთხოვნა',`<form class="form-stack" data-form="ticket-create">${field('სათაური','title','text',article?.title||'','რა პრობლემაა?','required minlength="5"')}${selectField('კატეგორია','category_id',[['','სხვა'],...state.categories.map(c=>[c.id,c.name])],article?.category_id||'')}${textArea('პრობლემის აღწერა','description',article?`${article.summary}\n\n`:'','აღწერეთ, რა არ მუშაობს და როდის დაიწყო პრობლემა...',5)}${selectField('პრიორიტეტი','priority',Object.entries(PRIORITY).map(([a,b])=>[a,b]),'NORMAL')}<div class="note-box">მოთხოვნის შექმნის შემდეგ შეძლებთ მასზე სქრინშოთის ან სხვა ფაილის მიმაგრებას.</div><div class="flex gap8 between"><button class="btn ghost" type="button" data-action="close-modal">გაუქმება</button><button class="btn" type="submit">${icon('ticket')} მოთხოვნის შექმნა</button></div></form>`)}
async function openTicketDetail(id){if(state.user.role!=='USER'&&!state.agents.length)state.agents=(await api('/agents')).items;const d=await api('/tickets/'+id);state.ticket=d;
 const t=d.ticket,canManage=state.user.role!=='USER';
 const isAdmin=state.user.role==='ADMIN',isMyJob=state.user.role==='AGENT'&&t.assigned_to===state.user.id;
 const canUpdate=isAdmin||isMyJob;
 const right=canUpdate?`<form data-form="ticket-update" class="form-stack"><input type="hidden" name="id" value="${t.id}">${selectField('სტატუსი','status',Object.entries(STATUS).map(([v,l])=>[v,l]),t.status)}${selectField('პრიორიტეტი','priority',Object.entries(PRIORITY).map(([v,l])=>[v,l]),t.priority)}${isAdmin?selectField('სპეციალისტი','assigned_to',[['','არ არის დანიშნული'],...state.agents.map(u=>[u.id,u.first_name+' '+u.last_name])],t.assigned_to||''):`<input type="hidden" name="assigned_to" value="${eattr(state.user.id)}"><div class="note-box">დანიშნული სპეციალისტი: <b>თქვენ</b></div>`}<button class="btn" type="submit">ცვლილებების შენახვა</button></form>`:`<div class="note-box"><b>მოთხოვნის სტატუსი</b><p>${tagStatus(t.status)}</p><br><b>დანიშნული სპეციალისტი</b><p>${esc(t.assignee_name||'ჯერ არ არის დანიშნული')}</p>${state.user.role==='AGENT'&&t.assigned_to&&t.assigned_to!==state.user.id?'<p class="small muted mt20">ეს მოთხოვნა სხვა სპეციალისტს ეკუთვნის. მისი შეცვლა მხოლოდ პასუხისმგებელ სპეციალისტს ან ადმინისტრატორს შეუძლია.</p>':''}</div>`;
 openModal(`მოთხოვნა ${t.code}`,`<div class="ticket-detail-grid"><div><h3>${esc(t.title)}</h3><p class="muted small mb16">${esc(t.category)} · ${date(t.created_at)} · ${esc(t.owner_name)}</p><div class="note-box">${esc(t.description).replace(/\n/g,'<br>')}</div><div class="article-section"><h3>მიმოწერა</h3><div class="thread">${d.messages.length?d.messages.map(m=>`<div class="thread-item"><div class="thread-head"><b>${esc(m.author)} ${m.my_message?'(თქვენ)':''}</b><span class="muted">${time(m.created_at)}</span></div><div class="thread-body">${esc(m.body)}</div></div>`).join(''):'<p class="muted small">მიმოწერა ჯერ არ დაწყებულა.</p>'}</div>${t.status==='CLOSED'||(state.user.role==='AGENT'&&!isMyJob)?'<p class="muted small">'+(t.status==='CLOSED'?'მოთხოვნა დახურულია.':'პასუხის დასაწერად ჯერ აიღეთ მოთხოვნა.')+'</p>':`<form data-form="ticket-message" class="form-stack"><input type="hidden" name="id" value="${t.id}">${textArea('ახალი შეტყობინება','body','','დაწერეთ პასუხი...',3)}<button class="btn" type="submit">${icon('send')} პასუხის გაგზავნა</button></form>`}</div></div><aside><div class="card card-pad mb16"><h3 class="mb16">მოთხოვნის მართვა</h3>${right}${canManage&&!t.assigned_to&&t.status!=='CLOSED'?`<button class="btn secondary full mt20" data-action="claim-ticket" data-id="${t.id}">${icon('check')} მოთხოვნის აღება</button>`:''}</div><div class="card card-pad"><h3 class="mb12">მიმაგრებული ფაილები</h3><div class="attachments">${d.attachments.map(a=>`<a href="/api/attachments/${a.id}" target="_blank" rel="noopener">${icon('file')} ${esc(a.name)}</a>`).join('')||'<p class="small muted">ფაილები ჯერ არ არის.</p>'}</div>${t.status==='CLOSED'?'':`<form data-form="attachment" class="form-stack mt20"><input type="hidden" name="id" value="${t.id}"><input name="file" type="file" class="input" accept=".png,.jpg,.jpeg,.pdf,.txt" required><p class="tiny muted">PNG, JPG, PDF, TXT — მაქსიმუმ 4 მბ</p><button class="btn ghost small" type="submit">${icon('upload')} ფაილის დამატება</button></form>`}</div></aside></div>`,true)}
function getForm(form){return Object.fromEntries(new FormData(form).entries())}
async function refreshMe(){const me=await api('/auth/me');state.user=me.user;state.csrf=me.csrf;return me}
function clearFieldError(el){
 if(!el)return;
 el.classList.remove('field-invalid');el.removeAttribute('aria-invalid');
 el.closest('.form-field')?.querySelector('.field-validation')?.remove();
}
function showFieldError(el,message){
 if(!el)return;
 clearFieldError(el);el.classList.add('field-invalid');el.setAttribute('aria-invalid','true');
 const host=el.closest('.form-field');if(!host)return;
 const node=document.createElement('div');node.className='field-validation';node.setAttribute('role','alert');node.innerHTML=icon('alert')+`<span>${esc(message)}</span>`;
 host.appendChild(node);
}
function registrationError(el,form){
 const value=el.value.trim();
 if(el.required&&!value)return 'ეს ველი სავალდებულოა — გთხოვთ, შეავსოთ.';
 if(el.validity.typeMismatch)return 'ელფოსტის მისამართი შეიყვანეთ სწორი ფორმატით, მაგალითად: user@gmail.com.';
 if(el.validity.tooShort || (el.minLength>0 && el.value.length<el.minLength))return `შეიყვანეთ მინიმუმ ${el.minLength} სიმბოლო.`;
 if(el.validity.tooLong || (el.maxLength>0 && el.value.length>el.maxLength))return `დაშვებულია მაქსიმუმ ${el.maxLength} სიმბოლო.`;
 if(el.name==='password'){
  if(!/\p{Lu}/u.test(el.value))return 'პაროლს სჭირდება მინიმუმ ერთი დიდი ასო.';
  if(!/\p{Nd}/u.test(el.value))return 'პაროლს სჭირდება მინიმუმ ერთი ციფრი.';
  if(!/[\p{P}\p{S}]/u.test(el.value))return 'პაროლს სჭირდება სპეციალური სიმბოლო, მაგალითად ! ან @.';
 }
 if(el.name==='confirm'&&el.value!==form.elements.password.value)return 'შეყვანილი პაროლები ერთმანეთს არ ემთხვევა.';
 if(!el.checkValidity())return 'გთხოვთ, შეამოწმოთ ამ ველის მნიშვნელობა.';
 return '';
}
function validateRegistration(form){
 form.querySelector('.form-validation-summary')?.remove();
 let invalid=null;let count=0;
 form.querySelectorAll('input:not(:disabled),select:not(:disabled)').forEach(el=>{
  clearFieldError(el);
  const message=registrationError(el,form);
  if(message){showFieldError(el,message);if(!invalid)invalid=el;count++;}
 });
 if(invalid){
  const alert=document.createElement('div');alert.className='form-validation-summary';alert.setAttribute('role','alert');
  alert.innerHTML=icon('alert')+`<div><strong>შეამოწმეთ მონაცემები</strong><span>${count} ველს სჭირდება შესწორება. თითოეული ველის ქვემოთ იხილავთ განმარტებას.</span></div>`;
  form.prepend(alert);invalid.focus({preventScroll:true});invalid.scrollIntoView({behavior:'smooth',block:'center'});
  return false;
 }
 return true;
}
function updateOtherProfession(form){
 const select=form?.querySelector('[name="sector"]');const group=form?.querySelector('.other-profession-field');const input=form?.querySelector('[name="other_profession"]');
 if(!select||!group||!input)return;
 const other=select.value===SECTOR_OTHER;group.hidden=!other;input.disabled=!other;input.required=other;
 if(!other){input.value='';clearFieldError(input)}
}
async function onForm(form){const kind=form.dataset.form;
 if(kind==='register'&&!validateRegistration(form))return;
 const v=getForm(form);const submit=form.querySelector('button[type=submit]');if(submit)submit.disabled=true;
 try{switch(kind){
 case 'user-search':{state.query=(v.q||'').trim();state.category='';await loadView('knowledge');break;}
 case 'login':{await api('/auth/login',{method:'POST',body:JSON.stringify({email:v.email,password:v.password,remember:!!v.remember})});await refreshMe();toast('კეთილი იყოს თქვენი დაბრუნება!');await loadView(roleHome());break;}
 case 'register':{if(v.password!==v.confirm)throw Error('პაროლები ერთმანეთს არ ემთხვევა.');const d=await api('/auth/register',{method:'POST',body:JSON.stringify({first_name:v.first_name,last_name:v.last_name,email:v.email,password:v.password,department:v.sector===SECTOR_OTHER?v.other_profession.trim():v.sector})});
   if(d.verification_required){state.pendingEmail=v.email;sessionStorage.setItem('helpdesk_pending_email',v.email);state.authMode='verify';history.replaceState(null,'','#/verify');showAuth();toast(d.message||'კოდი გაიგზავნა.');}
   else {await refreshMe();toast('ანგარიში წარმატებით შეიქმნა.');await loadView(roleHome());}break;}
 case 'verify':{const d=await api('/auth/verify-email',{method:'POST',body:JSON.stringify({email:v.email,code:v.code})});sessionStorage.removeItem('helpdesk_pending_email');state.pendingEmail='';await refreshMe();toast(d.message||'ელფოსტა დადასტურდა.');await loadView(roleHome());break;}
 case 'forgot':{const d=await api('/auth/forgot',{method:'POST',body:JSON.stringify({email:v.email})});toast(d.message);if(d.code_mode){state.pendingEmail=v.email;state.authMode='reset-code';history.replaceState(null,'','#/reset-code');showAuth();}break;}
 case 'reset-code':{if(v.new_password!==v.confirm)throw Error('პაროლები ერთმანეთს არ ემთხვევა.');const d=await api('/auth/reset-with-code',{method:'POST',body:JSON.stringify({email:v.email,code:v.code,new_password:v.new_password})});toast(d.message);state.authMode='login';history.replaceState(null,'','#/login');showAuth();break;}
 case 'reset':{if(v.new_password!==v.confirm)throw Error('პაროლები ერთმანეთს არ ემთხვევა.');const d=await api('/auth/reset',{method:'POST',body:JSON.stringify({token:v.token,new_password:v.new_password})});toast(d.message);state.authMode='login';showAuth();break;}
 case 'avatar':{const file=form.querySelector('input[type=file]').files?.[0];if(!file)throw Error('აირჩიეთ სურათი.');const fd=new FormData();fd.append('file',file);const d=await api('/profile/avatar',{method:'POST',body:fd});state.user=d.user;toast('პროფილის სურათი განახლდა.');render();break;}
 case 'profile':{const d=await api('/profile',{method:'PUT',body:JSON.stringify({first_name:v.first_name,last_name:v.last_name,department:v.department})});state.user=d.user;toast('პროფილი განახლდა.');render();break;}
 case 'password':{if(v.new_password!==v.confirm)throw Error('ახალი პაროლები არ ემთხვევა.');const d=await api('/profile/password',{method:'PUT',body:JSON.stringify({old_password:v.old_password,new_password:v.new_password})});toast(d.message);render();break;}
 case 'user-create':{await api('/users',{method:'POST',body:JSON.stringify({first_name:v.first_name,last_name:v.last_name,email:v.email,department:v.department,password:v.password,role:v.role})});toast('მომხმარებელი დაემატა.');await loadView('users');break;}
 case 'user-edit':{await api('/users/'+v.id,{method:'PUT',body:JSON.stringify({first_name:v.first_name,last_name:v.last_name,department:v.department,role:v.role,is_active:v.is_active==='true'})});toast('მომხმარებელი განახლდა.');await loadView('users');break;}
 case 'category':{await api('/categories',{method:'POST',body:JSON.stringify(v)});toast('კატეგორია დაემატა.');await loadView('knowledge');break;}
 case 'article-create':case 'article-edit':{const payload={title:v.title,category_id:v.category_id,summary:v.summary,causes:v.causes.split('\n').map(x=>x.trim()).filter(Boolean),steps:v.steps.split('\n').map(x=>x.trim()).filter(Boolean),verify:v.verify,escalate:v.escalate};await api('/articles'+(kind==='article-edit'?'/'+v.id:''),{method:kind==='article-edit'?'PUT':'POST',body:JSON.stringify(payload)});toast('ინსტრუქცია შენახულია.');await loadView('knowledge');break;}
 case 'ticket-create':{const d=await api('/tickets',{method:'POST',body:JSON.stringify({title:v.title,description:v.description,category_id:v.category_id||null,priority:v.priority})});toast('მოთხოვნა შეიქმნა: '+d.ticket.code);await loadView('tickets');await openTicketDetail(d.ticket.id);break;}
 case 'ticket-update':{await api('/tickets/'+v.id,{method:'PUT',body:JSON.stringify({status:v.status,priority:v.priority,assigned_to:v.assigned_to||null})});toast('მოთხოვნა განახლებულია.');await loadView(state.view);await openTicketDetail(v.id);break;}
 case 'ticket-message':{await api('/tickets/'+v.id+'/messages',{method:'POST',body:JSON.stringify({body:v.body})});toast('პასუხი გაიგზავნა.');await openTicketDetail(v.id);break;}
 case 'attachment':{const file=form.querySelector('input[type=file]').files?.[0];if(!file)throw Error('აირჩიეთ ფაილი.');const fd=new FormData();fd.append('file',file);await api('/tickets/'+v.id+'/attachments',{method:'POST',body:fd});toast('ფაილი მიმაგრებულია.');await openTicketDetail(v.id);break;}
 case 'ai':{await sendChat(v.message);break;}
 }}catch(ex){toast(ex.message,true)}finally{if(submit&&submit.isConnected)submit.disabled=false}}
async function sendChat(text,fromVoice=false){if(!text?.trim())return;if(state.chatLoading)return;
 state.chatLoading=true;state.messages.push({role:'user',body:text.trim()});render();scrollChat();
 try{const r=await api('/ai/chat',{method:'POST',body:JSON.stringify({message:text.trim(),conversation_id:state.conversationId})});state.conversationId=r.conversation_id;state.messages.push({role:'assistant',body:r.answer});state.conversations=(await api('/ai/conversations')).items;render();scrollChat();if(fromVoice)await playSpeech(r.answer);
 }catch(ex){state.messages.pop();toast(ex.message,true);render();}finally{state.chatLoading=false;render();scrollChat()}}
let recorder=null,voiceStream=null,voiceChunks=[];
async function toggleRecording(){if(state.voiceRecording&&recorder){recorder.stop();state.voiceRecording=false;render();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('ბრაუზერი ხმოვან ჩაწერას არ უჭერს მხარს. სცადეთ Chrome ან Brave.');
 voiceStream=await navigator.mediaDevices.getUserMedia({audio:true});const mt=['audio/webm;codecs=opus','audio/webm','audio/ogg'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mt){voiceStream.getTracks().forEach(t=>t.stop());throw Error('ბრაუზერის აუდიოფორმატი არ არის მხარდაჭერილი.');}
 voiceChunks=[];recorder=new MediaRecorder(voiceStream,{mimeType:mt});
 recorder.ondataavailable=e=>{if(e.data.size)voiceChunks.push(e.data)};
 recorder.onstop=async()=>{voiceStream?.getTracks().forEach(t=>t.stop());voiceStream=null;
  const file=new Blob(voiceChunks,{type:mt.split(';')[0]});const form=new FormData();form.append('file',file,'recording.webm');
  try{toast('ხმოვანი ჩანაწერი მუშავდება...');const d=await api('/ai/transcribe',{method:'POST',body:form});if(!d.text?.trim())throw Error('ხმა ვერ ამოვიცანი. სცადეთ კვლავ.');await sendChat(d.text,true);}catch(ex){toast(ex.message,true)}
 };
 recorder.start();state.voiceRecording=true;render();toast('ჩაწერა დაიწყო. შესაჩერებლად კვლავ დააჭირეთ მიკროფონს.');
}
let currentAudio=null;
async function playSpeech(text){if(!state.config?.ai_enabled)return;
 try{if(currentAudio){currentAudio.pause();currentAudio=null}const r=await fetch('/api/ai/speech',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':state.csrf},body:JSON.stringify({body:text.slice(0,2000)})});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.detail||'ხმოვანი პასუხი ვერ მომზადდა.')}const blob=await r.blob();const url=URL.createObjectURL(blob);currentAudio=new Audio(url);currentAudio.onended=()=>URL.revokeObjectURL(url);await currentAudio.play();
 }catch(ex){toast((ex.message||'ხმის გაშვება ვერ მოხერხდა.')+' ტექსტური პასუხი ხელმისაწვდომია.',true)}}
document.addEventListener('submit',e=>{const form=e.target.closest('form[data-form]');if(form){e.preventDefault();onForm(form)}});
document.addEventListener('input',e=>{
 if(e.target.id==='knowledge-search'){state.query=e.target.value;const result=$('#article-results');if(result)result.innerHTML=articleGrid()}
 if(e.target.closest('form[data-form="register"]')){clearFieldError(e.target);e.target.closest('form')?.querySelector('.form-validation-summary')?.remove();}
});
document.addEventListener('change',e=>{
 if(e.target.matches('form[data-form="register"] [name="sector"]'))updateOtherProfession(e.target.form);
});

function syncScrollHeader(){
 const shell=document.querySelector('.shell');if(!shell)return;
 shell.classList.toggle('header-scrolled',window.scrollY>64);
}
window.addEventListener('scroll',syncScrollHeader,{passive:true});
function displayGlobalSearch(){
 const host=document.querySelector('#search-host');if(!host)return;
 const pages=[['home','მთავარი გვერდი'],['admin','მართვის ცენტრი'],['specialist','სამუშაო სივრცე'],['knowledge','ცოდნის ბაზა'],['tickets','მოთხოვნები'],['queue','ახალი მოთხოვნები'],['assigned','ჩემი დავალებები'],['users','მომხმარებლები'],['ai','AI ასისტენტი'],['notifications','შეტყობინებები'],['about','საიტის შესახებ'],['profile','ჩემი პროფილი'],['audit','აქტივობის ჟურნალი']].filter(([route])=>allowedViews().has(route));
 host.innerHTML=`<div class="search-dimmer" data-action="search-close"><div class="search-dialog" role="dialog" aria-modal="true" aria-label="სწრაფი ძებნა"><div class="search-input-row">${icon('search')}<input id="global-search-input" class="input" type="search" placeholder="მოძებნეთ გვერდი ან ტექნიკური პრობლემა..." aria-label="სწრაფი ძებნა" autofocus><kbd>ESC</kbd></div><div class="global-search-results" id="global-search-results"></div><div class="search-footer">${icon('info')} გვერდები იხსნება უშუალოდ თქვენს პორტალში. ტექნიკური პრობლემა მოიძებნება ცოდნის ბაზაში.</div></div></div>`;
 const input=host.querySelector('#global-search-input');input.addEventListener('input',()=>{
  const q=input.value.trim().toLocaleLowerCase('ka-GE');const filtered=pages.filter(([r,label])=>label.toLocaleLowerCase('ka-GE').includes(q));const results=host.querySelector('#global-search-results');
  results.innerHTML=`${filtered.length?filtered.map(([r,label])=>`<button data-action="quick-go" data-route="${r}">${icon('arrow')} ${esc(label)} <span>${icon('chevron')}</span></button>`).join(''):'<div class="search-no-results">ასეთი გვერდი ვერ მოიძებნა.</div>'}${q?`<button class="search-knowledge-option" data-action="quick-knowledge" data-query="${eattr(input.value.trim())}">${icon('book')} მოძებნე „${esc(input.value.trim())}“ ცოდნის ბაზაში ${icon('arrow')}</button>`:''}`;
 });
 input.dispatchEvent(new Event('input'));
 input.focus();
}
document.addEventListener('click',async e=>{
 if(e.target.classList?.contains('search-dimmer')){state.searchOpen=false;document.querySelector('#search-host').innerHTML='';return;}
 const auth=e.target.closest('[data-auth]');if(auth){e.preventDefault();state.authMode=auth.dataset.auth;history.replaceState(null,'','#/'+state.authMode);showAuth();return}
 const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();await loadView(nav.dataset.nav);return}
 const cat=e.target.closest('[data-category]');if(cat){state.category=cat.dataset.category;render();return}
 const b=e.target.closest('[data-action]');if(!b)return;
 e.preventDefault();const action=b.dataset.action,id=b.dataset.id;
 try{switch(action){
 case 'menu':state.sidebarOpen=!state.sidebarOpen;render();break;
 case 'brand-home':if(state.user){await loadView(roleHome())}else{history.replaceState(null,'','#/welcome');showWelcome()}break;
 case 'toggle-password':{
   const input=document.getElementById(b.getAttribute('aria-controls'));if(!input)break;
   const showing=input.type==='password';input.type=showing?'text':'password';
   b.setAttribute('aria-pressed',String(showing));b.setAttribute('aria-label',showing?'პაროლის დამალვა':'პაროლის ჩვენება');
   b.title=showing?'პაროლის დამალვა':'პაროლის ჩვენება';b.innerHTML=icon(showing?'eye-off':'eye');break;
 }
 case 'resend-code':{const email=document.querySelector('[data-form=verify] [name=email]')?.value||state.pendingEmail;const d=await api('/auth/resend-verification',{method:'POST',body:JSON.stringify({email})});toast(d.message);break;}
 case 'go-welcome':history.replaceState(null,'','#/welcome');showWelcome();break;
 case 'category-shortcut':state.category=id;state.query='';await loadView('knowledge');break;
 case 'sidebar-collapse':state.sideCollapsed=!state.sideCollapsed;localStorage.setItem('helpdesk_sidebar_compact',state.sideCollapsed?'1':'0');const sh=document.querySelector('.shell');if(sh)sh.classList.toggle('side-collapsed',state.sideCollapsed);break;
 case 'header-compact':state.headerPinnedCompact=!state.headerPinnedCompact;localStorage.setItem('helpdesk_header_compact',state.headerPinnedCompact?'1':'0');document.querySelector('.shell')?.classList.toggle('header-force-compact',state.headerPinnedCompact);syncScrollHeader();break;
 case 'global-search':state.searchOpen=true;displayGlobalSearch();break;
 case 'search-close':state.searchOpen=false;document.querySelector('#search-host').innerHTML='';break;
 case 'quick-go':{const route=b.dataset.route;state.searchOpen=false;await loadView(route);break;}
 case 'quick-knowledge':{state.searchOpen=false;state.category='';state.query=b.dataset.query||'';await loadView('knowledge');break;}
 case 'theme':state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('helpdesk_theme_v3',state.theme);document.documentElement.classList.toggle('light',state.theme==='light');render();break;
 case 'logout':await api('/auth/logout',{method:'POST'});state.sidebarOpen=false;state.user=null;state.csrf=null;state.authMode='login';state.modal=null;state.messages=[];state.conversationId=null;state.stats=null;state.tickets=[];state.users=[];state.logs=[];history.replaceState(null,'','#/login');showAuth();toast('თქვენ გამოხვედით სისტემიდან.');break;
 case 'close-modal':closeModal();break;
 case 'create-user':openUserForm();break;
 case 'edit-user':openUserForm(state.users.find(x=>x.id===id));break;
 case 'create-category':openCategoryForm();break;
 case 'create-article':openArticleForm();break;
 case 'edit-article':openArticleForm(state.articles.find(x=>x.id===id));break;
 case 'view-article':openArticle(state.articles.find(x=>x.id===id));break;
 case 'delete-article':if(confirm('ნამდვილად გსურთ ინსტრუქციის წაშლა?')){await api('/articles/'+id,{method:'DELETE'});toast('ინსტრუქცია წაიშალა.');await loadView('knowledge')}break;
 case 'create-ticket':await openTicketForm();break;
 case 'from-article-ticket':await openTicketForm(state.articles.find(x=>x.id===id));break;
 case 'view-ticket':if(state.user.role!=='USER'&&!state.agents?.length)state.agents=(await api('/agents')).items;await openTicketDetail(Number(id));break;
 case 'claim-ticket':await api('/tickets/'+id+'/claim',{method:'POST'});toast('მოთხოვნა თქვენ დაგენიშნათ.');await loadView(state.view);await openTicketDetail(Number(id));break;
 case 'read-notifications':await api('/notifications/read',{method:'POST'});toast('შეტყობინებები წაკითხულია.');await loadView('notifications');break;
 case 'new-conversation':state.conversationId=null;state.messages=[];render();break;
 case 'select-conversation':{const c=await api('/ai/conversations/'+id);state.conversationId=id;state.messages=c.messages;render();scrollChat();break;}
 case 'suggest':{const input=$('#chat-input');if(input){input.value=b.dataset.text;input.focus()}break;}
 case 'record':await toggleRecording();break;
 case 'speak':await playSpeech(b.dataset.text);break;
 }}catch(ex){toast(ex.message,true)}
});
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&state.user){e.preventDefault();state.searchOpen=true;displayGlobalSearch();return;}if(e.key==='Escape'&&state.searchOpen){state.searchOpen=false;document.querySelector('#search-host').innerHTML='';return;}if(e.key==='Escape'&&state.modal)closeModal();if(e.key==='Enter'&&!e.shiftKey&&e.target?.id==='chat-input'){e.preventDefault();e.target.closest('form').requestSubmit()}});
async function boot(){
 try{state.config=await api('/config');const hash=location.hash;
  if(hash.startsWith('#/reset?')){state.authMode='reset';showAuth();return;}
  try{await refreshMe();const view=hash.startsWith('#/')?hash.slice(2):roleHome();await loadView(allowedViews().has(view)?view:roleHome());}
  catch{state.user=null;state.csrf=null;state.authMode=hash==='#/register'?'register':hash==='#/verify'?'verify':hash==='#/forgot'?'forgot':hash==='#/reset-code'?'reset-code':'login';if(!hash||hash==='#/welcome'||hash==='#/')showWelcome();else showAuth()}
 }catch(ex){setMain(`<div class="boot"><div class="empty-icon">${icon('alert')}</div><h2>სერვერთან დაკავშირება ვერ მოხერხდა</h2><p class="muted">გაუშვით ლოკალური სერვერი და განაახლეთ გვერდი.</p><p class="small muted">${esc(ex.message)}</p><button class="btn" onclick="location.reload()">განახლება</button></div>`)}
}
boot();
