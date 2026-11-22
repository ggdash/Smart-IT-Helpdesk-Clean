const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('app/static/app.js','utf8').replace(/\nboot\(\);\s*$/,'\n');
const ctx={
 document:{documentElement:{classList:{toggle(){}}},addEventListener(){}},
 window:{addEventListener(){}},
 localStorage:{getItem(){return null},setItem(){}},
 location:{hash:'',pathname:'/'},history:{replaceState(){}},
 setTimeout(){},clearTimeout(){},console,
};
vm.createContext(ctx);
vm.runInContext(code,ctx);
for(const [role,expectedRoute,panelText,forbidden] of [
 ['ADMIN','admin','მომხმარებლების მართვა','specialist'],
 ['AGENT','specialist','თავისუფალი მოთხოვნები','users'],
 ['USER','home','ინსტრუქციის მოძებნა','audit']
]){
 const result=vm.runInContext(`state.user={role:'${role}',first_name:'ნინო',last_name:'ტესტი',id:'123',email:'test@georgia.ge'};state.stats={total_tickets:0,open_tickets:0,in_progress:0,resolved:0,total_users:1,active_users:1,my_assigned:0,unassigned_open:0,waiting_for_user:0,latest:[],my_latest:[],statuses:[]};({home:roleHome(),views:Array.from(allowedViews()),html:roleHome()==='admin'?renderAdminHome():roleHome()==='specialist'?renderSpecialistHome():renderUserHome(),sidebar:sidebar()})`,ctx);
 assert.equal(result.home,expectedRoute);
 assert(result.views.includes(expectedRoute));
 assert(!result.views.includes(forbidden));
 assert(result.html.includes(panelText),role+' should contain unique functional title');
 assert(result.sidebar.includes('ჩემი პროფილი'));
 console.log(`${role} -> #/${result.home}, ${result.views.length} allowed pages`);
}
