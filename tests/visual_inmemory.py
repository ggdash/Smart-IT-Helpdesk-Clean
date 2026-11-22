from playwright.sync_api import sync_playwright
from pathlib import Path
import json
R=Path('/mnt/data/helpdesk_final_work/app/static'); OUT=Path('/mnt/data/helpdesk_visual_check');OUT.mkdir(exist_ok=True)
CSS=(R/'styles.css').read_text(); JS=(R/'app.js').read_text()
HTML='<html lang="ka"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+CSS+'</style></head><body><div id="app"></div><div id="toast-zone" class="toast-zone"></div></body></html>'
MOCK='''window.__loggedIn=false;window.__testRole="ADMIN";window.fetch=async function(url,opts={}){
 const path=String(url).replace('/api/','').split('?')[0];let data={};let status=200;
 if(path==='config')data={ai_enabled:false,admin_exists:true,locale:'ka-GE',google_client_id:'',local_only:false};
 else if(path==='auth/me'){
   if(!window.__loggedIn)status=401;
   else data={user:{role:window.__testRole,id:'123',first_name:'ნინო',last_name:'ტესტი',email:'test@example.com',is_active:true},csrf:'abc'};
 }
 else if(path==='auth/login'){window.__loggedIn=true;data={user:{role:window.__testRole,id:'123',first_name:'ნინო',last_name:'ტესტი'}};}
 else if(path==='auth/logout'){window.__loggedIn=false;data={ok:true};}
 else if(path==='notifications')data={items:[]};
 else if(path==='stats')data={total_users:1,total_tickets:0,open_tickets:0,in_progress:0,resolved:0,active_agents:1,my_assigned:0,unassigned_open:0,waiting_for_user:0,latest:[],statuses:[]};
 else if(path==='categories'||path==='users'||path==='articles')data={items:[]};
 else data={items:[]};
 return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}})
};'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for role in ['ADMIN','AGENT','USER']:
  c=browser.new_context(viewport={'width':390,'height':720},device_scale_factor=1,is_mobile=True,has_touch=True)
  page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(HTML)
  page.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(){return null},setItem(){}}});Object.defineProperty(window,'sessionStorage',{configurable:true,value:{getItem(){return null},setItem(){},removeItem(){}}})")
  page.evaluate(MOCK)
  page.evaluate('(r)=>window.__testRole=r',role)
  page.add_script_tag(content=JS)
  page.wait_for_timeout(170)
  page.locator('[data-auth=login]').first.click()
  assert page.get_by_text('საიტის გაცნობა').count()
  page.locator('input[name=email]').fill('test@example.com');page.locator('input[name=password]').fill('Strong-Pass-2026!')
  page.locator('form[data-form=login] button[type=submit]').click();page.wait_for_timeout(230)
  assert page.locator('.shell').count()==1, f'{role} login failed'
  print(role,'layout',page.evaluate('({w:innerWidth,s:document.documentElement.scrollWidth})'))
  page.screenshot(path=str(OUT/f'{role.lower()}_mobile.png'))
  page.locator('[data-action=menu]').first.click();page.wait_for_timeout(260)
  if role=='USER':
   assert page.locator('.user-horizontal').is_visible()
   assert page.locator('.user-horizontal [data-action=logout]').is_visible()
   page.screenshot(path=str(OUT/'user_menu.png'))
   page.locator('.header-logout').click()
  else:
   assert page.locator('.sidebar.open').is_visible()
   logout=page.locator('.sidebar.open [data-action=logout]')
   assert logout.is_visible()
   box=logout.bounding_box();print('logout rect',box)
   assert box and 0<=box['y'] and box['y']+box['height']<=720, box
   page.screenshot(path=str(OUT/f'{role.lower()}_menu.png'))
   logout.click()
  page.wait_for_timeout(200)
  assert page.locator('.auth-page').count()==1,f'{role}: logout failed'
  assert not errors,errors
  c.close()
 c=browser.new_context(viewport={'width':1280,'height':800});page=c.new_page();page.set_content(HTML);page.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(){return null},setItem(){}}});Object.defineProperty(window,'sessionStorage',{configurable:true,value:{getItem(){return null},setItem(){},removeItem(){}}})");page.evaluate(MOCK);page.add_script_tag(content=JS);page.locator('[data-auth=login]').first.click()
 page.locator('input[name=email]').fill('test@example.com');page.locator('input[name=password]').fill('Strong-Pass-2026!');page.locator('form[data-form=login] button[type=submit]').click();page.wait_for_timeout(200)
 page.locator('[data-nav=about]').first.click();page.wait_for_timeout(150)
 page.locator('[data-action=theme]').first.click();page.wait_for_timeout(160)
 colors=page.locator('.about-roles .public-role').first.evaluate('(el)=>({fg:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor})')
 print('about light colors',colors); assert colors['bg']=='rgb(255, 255, 255)',colors
 page.screenshot(path=str(OUT/'about_light.png'))
 page.evaluate('document.body.style.zoom="0.75"');page.wait_for_timeout(140)
 print('75%',page.evaluate('({w:innerWidth,s:document.documentElement.scrollWidth})'))
 page.screenshot(path=str(OUT/'admin_zoom75.png'))
 browser.close()
print('IN-MEMORY BROWSER SMOKE PASS')
