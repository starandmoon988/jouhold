var USER_TERMS = [
    {title:'加入久候',body:'仅限年满18周岁且当前单身的成年人。请如实声明，尊重拒绝，不冒充、骚扰或索要证明。声明不代表平台已核实婚姻状况。'},
    {title:'发起联系',body:'本次开放的是免费体验。人物、来信、照片和微信号均为示例，不会向他人发送邀请，也不收取费用。'},
    {title:"回答五问",body:"五道题都要回答。完成后，你可以在本机预览自己的回答。请勿填写可识别身份的细节。"},
    {title:'联系频率',body:'本次体验中的微信交换申请为模拟操作。北京时间 22:30 至次日 08:30，消息静默，仍可浏览和填写。'},
    {title:'我的小世界',body:'仅使用有权使用的作品。文字不留链接、账号或联系方式，不提供音视频。所有展示空间共用图片额度，免费试用期间共可分享1张，手写作品最多1张。本人不得出镜，作品不得出现清晰可辨的人脸。'},
    {title:'由你选择',body:'匹配后可申请互看照片。如果双方都满意，并愿意进一步了解彼此，就可以申请交换微信。'}
  ];
  var PRIVACY_POLICY = [
    {title:'你填写的内容',body:'不需要手机号、真实姓名、证件或真人照片。未提交的资料和作品仅在本机当前标签页自动暂存，刷新后可继续。提交后移除暂存。已提交的资料仅用于本页体验，刷新后清除。请勿使用真实敏感信息。'},
    {title:'互动与隐私',body:'精神共鸣仅参考双方展示的作品和公开选择。私密收藏仅自己可见。拉黑和举报仅用于体验，不会发给后台。可在「我的 → 设置」清除本次记录。'},
    {title:'交换微信之后',body:'久候不接收社保参保证明、学历证明或单身承诺书。加上微信后，是否向对方出示这些材料，由你自己决定。愿你们从真诚开始，也尊重彼此的节奏和边界。'}
  ];
  var SENSITIVE_RULES = [
    { category: '强行绕过流程导流', pattern: /(加我?微|vx|v信|wx|微信号|手机号|qq号|telegram|电报|飞机号)[：:\s]*[a-zA-Z0-9_-]{4,}/i, label: '提前发送外部联系方式导流' },
    { category: '涉诈骗/杀猪盘/博彩投资', pattern: /(刷单|博彩|赌博|下注|带赚|稳赚不赔|内幕消息|币圈合约|炒币|转账投资|杀猪盘|裸聊)/i, label: '高风险投资/博彩/诈骗敏感词' },
    { category: '涉黄低俗骚扰', pattern: /(约炮|yp|包养|一夜情|发裸照|色情|成人服务|肉偿)/i, label: '低俗骚扰违禁词' },
    { category: '人身攻击辱骂', pattern: /(傻逼|脑残|滚蛋|蠢猪|去死|丑八怪|贱人|废物)/i, label: '辱骂与人身攻击' }
  ];

window.SincereMatch={config:{USER_TERMS,PRIVACY_POLICY,SENSITIVE_RULES}}
;
(function(S){
'use strict'
const $=id=>document.getElementById(id)
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const toast=t=>S.toast(t)
const blocked=t=>/(?:[a-z]{2,10}:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}\b|[\u4e00-\u9fff]+\.(?:中国|公司|网络|com|cn)|(?:\d{1,3}\.){3}\d{1,3}|[\w.-]+@[\w.-]+|1[3-9]\d{9}|(?:微信|微号|vx|qq|v信|电话|手机)[:号]?[-_a-z0-9]{4,})/i.test(t.normalize('NFKC').replace(/[\s\u200b-\u200f\ufeff]/g,'').replace(/。(?=[a-z])/ig,'.'))
function arrival(){
 for(const element of [$('reader'),$('sheet')]){
  if(typeof element.showModal==='function')continue
  element.classList.add('simpleDialog')
  element.showModal=()=>{element.setAttribute('open','');element.open=true;document.body.classList.add('dialogOpen')}
  element.close=()=>{element.removeAttribute('open');element.open=false;document.body.classList.remove('dialogOpen');if(element.onclose)element.onclose()}
 }
 const form=$('enter'), shell=$('app-shell')
 const dialog=$('reader'), rules=$('rules'), start=$('start'), status=$('read-status')
 const section=(title,items)=>'<h3>'+title+'</h3>'+items.map(r=>'<h4>'+esc(r.title)+'</h4><p>'+esc(r.body)+'</p>').join('')
 rules.innerHTML=section('用户说明须知',S.config.USER_TERMS)+section('隐私政策',S.config.PRIVACY_POLICY)
 const ok=()=>$('adult').checked&&$('accept').checked
 const visible=()=>dialog.open&&!document.hidden&&ok()
 const readDurationMs=5000
 let elapsed=0,since=null,atEnd=false,timer
 function update(){
  const now=performance.now()
  if(since!==null)elapsed=Math.min(readDurationMs,elapsed+now-since)
  const active=visible()
  since=active?now:null
  if(active&&rules.clientHeight>0&&rules.scrollTop+rules.clientHeight>=rules.scrollHeight-2)atEnd=true
  const remaining=Math.ceil((readDurationMs-elapsed)/1000)
  start.hidden=!ok()
  $('returnCheck').hidden=ok()
  start.disabled=!(active&&atEnd&&remaining===0)
  $('read-progress').value=elapsed/1000
  const message=!ok()?'请先返回勾选两项声明，再开始计时。':remaining?'还需阅读 '+remaining+' 秒'+(atEnd?' · 已读至文末':''):(atEnd?'已读至文末，请确认是否同意。':'阅读时间已满足，请继续向下滚动至文末。')
  if(status.textContent!==message)status.textContent=message
  if(!active||!remaining){clearInterval(timer);timer=null}
  else if(!timer)timer=setInterval(update,200)
 }
 function openReader(){
  if(!dialog.open)dialog.showModal()
  update()
 }
 form.reset()
 $('review').onclick=openReader
 $('returnCheck').onclick=()=>{dialog.close();update();(!$('adult').checked?$('adult'):$('accept')).focus()}
 $('dismiss').onclick=()=>{dialog.close();update()}
 dialog.onclose=update
 rules.onscroll=update
 document.addEventListener('visibilitychange',update)
 form.onchange=()=>{
  if(ok()){rules.scrollTop=0;openReader()}
  else{elapsed=0;since=null;atEnd=false;update()}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  update()
  if(start.disabled)return
  dialog.close()
  since=null
  start.disabled=true
  S.entered=true
  try{S.render()}catch(error){
   S.entered=false;$('boot').hidden=false;console.error(error);return
  }
  $('arrival').hidden=true
  shell.hidden=false;shell.inert=false
  window.scrollTo(0,0)
 }
 document.addEventListener('input',e=>{
  const f=e.target
  if(!f.matches('input:not([type]),input[type=text],input[type=search],textarea'))return
  if(blocked(f.value)){
   f.value=f.lastClean||''
   toast('请用纯文字分享，去掉网址和联系方式。')
  }
  f.lastClean=f.value
 },true)
 document.addEventListener('paste',e=>{
  if(e.target.matches('input,textarea')&&e.clipboardData&&(e.clipboardData.files.length||blocked(e.clipboardData.getData('text/plain')))){
   e.preventDefault();toast('仅可粘贴不含网址或联系方式的文字。')
  }
 },true)
 document.addEventListener('drop',e=>e.preventDefault())
 $('review').disabled=false;$('boot').hidden=true
}
async function photo(file){
 if(!file||file.size>8388608)throw Error('请选择 8 MB 以内的图片。')
 const bytes=new Uint8Array(await file.arrayBuffer())
 const png=bytes.slice(0,8).join()==='137,80,78,71,13,10,26,10'
 if(!png&&bytes.slice(0,3).join()!=='255,216,255')throw Error('仅支持静态 JPG 或 PNG。')
 if(png){
 const v=new DataView(bytes.buffer)
 for(let i=8;i+8<=bytes.length;i+=12+v.getUint32(i)){
 if(v.getUint32(i+4)===0x6163544c)throw Error('请使用静态图片。')
 }
 }
 const img=await (async()=>{
  if(typeof createImageBitmap==='function')try{return await createImageBitmap(file)}catch{}
  const obj=URL.createObjectURL(file),pic=new Image()
  try{await new Promise((resolve,reject)=>{pic.onload=resolve;pic.onerror=()=>reject(Error('图片无法读取，请另选一张。'));pic.src=obj});return pic}
  finally{URL.revokeObjectURL(obj)}
 })()
 try{
 const cv=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(img.width,img.height))
 cv.width=Math.max(1,img.width*scale);cv.height=Math.max(1,img.height*scale)
 const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height)
 for(const q of [.84,.72,.55,.4,.28]){
 const src=cv.toDataURL('image/jpeg',q)
 if(src.startsWith('data:image/jpeg')&&src.length<=409600)return src
 }
 throw Error('请换一张尺寸更小的图片。')
 }finally{if(img.close)img.close()}
}
S.world={arrival,photo,blocked,esc}
})(window.SincereMatch)
;
(()=>{
'use strict'
const S=window.SincereMatch, {esc:e,blocked,photo}=S.world,$=id=>document.getElementById(id)
const shell=$('app-shell'),dialog=$('sheet'), logo=document.querySelector('.invitation b').innerHTML
const themes=['湖畔暖阳','海边来信','春日小径','山间小屋','秋日书房','星河入梦','窗边手账','街角胶片','蓝调夜游']
const questions=[
 ['关于钱','你怎么看待花钱和存钱？一起生活后，你希望怎样安排收支？'],
 ['关于父母','当父母的期待和你们的决定发生冲突时，你会怎么做？'],
 ['关于感情','在亲密关系里，哪些事是你无法接受的？'],
 ['关于争执','当你和喜欢的人都觉得委屈时，你会怎样处理分歧？'],
 ['关于过去','可以聊聊你过去的感情经历，以及这些经历对你产生的影响吗？']]
const values=[
 ['goal','关系期待','认真寻找长期伴侣','先交朋友，再慢慢了解'],
 ['marry','婚姻态度','期待结婚','只恋爱不结婚','顺其自然'],
 ['child','生育意愿','想要孩子','不打算要','一起商量'],
 ['care','孩子数量与分工','一个，共同照顾','两个或更多，共同照顾','待定','不适用'],
 ['work','工作与生活','尽量平衡','现阶段重心在事业','留更多时间给生活'],
 ['sleep','日常作息','早睡早起','夜里更有精神','时间灵活'],
 ['alone','独处空间','需要固定的独处时间','偶尔独处','更喜欢一起活动']]
const shelf=[['song','歌单',3,'歌名 · 歌手'],['book','书房',3,'书名 · 作者'],['film','放映室',3,'电影名'],['note','我的文字',2,'写下一段想分享的文字']]
const basic=[['name','称呼'],['sex','性别',['女','男']],['year','出生年份'],['city','常住城市'],['height','身高（厘米）'],['edu','学历',['高中及以下','大专','本科','硕士','博士']],['job','职业方向'],['history','婚姻状况',['未婚','离异无孩','离异有孩','丧偶']],['smoke','吸烟情况',['不吸烟','偶尔吸烟','吸烟']],['seek','想认识',['男','女','不限']]]
const year=new Date().getFullYear(), age=p=>year-Number(p.year)
const defaults=()=>({theme:0,images:[],prefs:{},names:[],id:'self',code:'JH260815'})
const clone=x=>JSON.parse(JSON.stringify(x))
const FREE_TRIAL=true
const sample={...defaults(),mode:'设置偏好',growth:'在江边的小城长大，晚饭后常和家人沿河散步。',ask0:'周末的哪一刻最让你放松？',name:'溪禾',sex:'女',seek:'男',year:year-34,city:'上海',height:166,edu:'本科',job:'编辑',history:'未婚',smoke:'不吸烟',line:'散步的时候，喜欢看看别人家窗台上的花。',song0:'岁月神偷',book0:'小王子',film0:'海街日记',note0:'天晴的时候，沿河走到第三座桥，刚好赶上日落。',child:'一起商量',care:'待定',...Object.fromEntries(values.map(([k,l,v])=>[k,v])),q0:'日常会记账，也会留一笔钱去旅行。',q1:'先听听彼此的想法，再各自和家人聊。',q2:'不接受欺骗和冷暴力。',q3:'先抱一抱，等平静一些再聊。',q4:'过去让我懂得了及时表达。',min:32,max:38,tall:175,prefs:{age:1,height:1,smoke:2,city:1}}
const bios=[
 ['南风','男',36,179,'上海','建筑设计','喜欢清晨的街道，也喜欢傍晚有人一起散步。','小王子','岁月神偷','我住过的小城有一条河。直到今天，听见渡船的汽笛声，我还是会想起家。','宁波、泉州、济州岛'],
 ['林深','男',35,173,'上海','景观设计','去年种下的柠檬树，今年终于开花了。','树木之歌','贝加尔湖畔','家里有个院子。小时候觉得浇花是件苦差事，长大后反而有了满阳台的花。','大理、苏州'],
 ['知夏','女',33,168,'上海','出版','想把每一个春天都夹在书里。','小王子','晴天','小时候在小镇长大，放学后最喜欢去妈妈工作的书店。','东京、扬州'],
 ['迟舟','男',39,181,'北京','工程师','周六会去菜场，常常因为一把香椿改变整桌菜单。','人间草木','好久不见','三代人围着一张桌子吃饭，是我对家的第一段记忆。','成都、厦门'],
 ['秋白','女',36,171,'北京','插画师','把散步路上遇见的小事画成明信片。','人间草木','旅行的意义','小时候跟着父母去不同城市生活，画画让我有了熟悉的角落。','杭州、敦煌'],
 ['海盐','女',31,162,'杭州','建筑师','比起看海，我更喜欢等潮水退去。','海边的卡夫卡','风吹麦浪','放学回家的路上总是能听见海浪。','大连、青岛']]
const answers=[
 ['每个月先留一笔储蓄，剩下的各自安排。','我们先达成共识，再由我和父母沟通。','我很在意承诺，不能接受故意隐瞒。','散步十分钟，回来听对方说完。','结束过一段长距离恋爱，学会了提前说出需要。'],
 ['大额开支一起商量，留一点自由支配的钱。','重要的事我们自己做决定。','希望相互尊重，不翻对方的手机。','我会说清楚需要安静多久，约好再谈。','无'],
 ['会为共同的家攒钱，也会为喜欢的东西花钱。','耐心解释，也守住两个人的边界。','不接受用沉默惩罚对方。','先说感受，尽量不去指责。','以前不善于表达，现在会主动沟通。']]
const people=bios.map(([name,sex,n,height,city,job,line,book0,song0,growth,travel],i)=>({...sample,id:String(i),code:'JH30'+(1201+i),name,sex,seek:sex==='男'?'女':'男',year:year-n,height,city,job,line,book0,song0,growth,travel,theme:[1,3,2,4,5,0][i],film0:['海街日记','小森林','心灵奇旅','饮食男女','情书','蓝色大门'][i],note0:['海风把书页吹回了昨天。','今天路过一棵树，认出了它的名字。','想让春天停在翻页的那一刻。','最喜欢菜场刚开门的声音。','画了窗边的小橘子。','一整个下午，看潮水把脚印带走。'][i],ask0:'你最近一次发自内心地笑，是因为什么？',min:25,max:45,prefs:{age:1,smoke:i===1?2:1},sleep:i%2?'时间灵活':'早睡早起',child:'一起商量',care:'待定',alone:i%2?'偶尔独处':'需要固定的独处时间',...Object.fromEntries(answers[i%3].map((v,j)=>['q'+j,v]))}))
let draft=defaults(),user=null,view='edit',last='meet',selected=null,leaf=0,channel='全部',bookmark=0,member=false,requests=[],reading=false
const saved=new Set(),hidden=new Set(),links={},reports=[],messages=[],chatHistory=new Set()
const iconPaths={meet:'M3 20h18M5 16h14L12 3v13M9 7l-5 6h5Z',square:'M12 3a9 9 0 1 0 .01 0M16 8l-3 6-5 2 3-6Z',stories:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20',mine:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',fav:'M12 20L4 12C-2 4 8 1 12 7C16 1 26 4 20 12Z',back:'M15 5l-7 7 7 7',mail:'M3 5h18v14H3ZM3 6l9 7 9-7',more:'M5 12h.2M12 12h.2M19 12h.2'}
const icon=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="${k==='fav'&&saved.has(selected?.id)?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='more'?4:1.65}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[k]}"/></svg>`
const btn=(act,label,cls='soft')=>`<button type="button" class="${cls}" data-go="${act}">${label}</button>`
const ib=(act,key,title)=>`<button type="button" class="ib" aria-label="${title}" title="${title}" data-go="${act}">${icon(key)}</button>`
const art=n=>`<div class="art t${n}" role="img" aria-label="${themes[n]||'山野晴日'}"></div>`
const heading=(title,copy='')=>`<h1>${title}</h1>${copy?'<p class="desc">'+copy+'</p>':''}`
const fold=(title,body)=>`<details><summary>${title}</summary><div class="inside">${body}</div></details>`
let toastTimer
function toast(msg){const t=$('tip');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3200)}
function modal(title,body,headerActions=''){$('sheetBody').innerHTML=`<header><h2 id="sheet-title">${title}</h2><div>${headerActions}${btn('close','关闭','text')}</div></header>${body}`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function field(k,label,opts,required=false,placeholder='',multi=false){
 const v=draft[k]??'',attr=`name="${k}" ${required?'required':''}`
 const numeric=['height','year','min','max','tall'].includes(k)
 const other=opts&&opts.includes('其他')&&v&&!opts.includes(v)
 const input=opts?`<select ${attr}><option value="">请选择</option>${opts.map(o=>`<option ${o===v||other&&o==='其他'?'selected':''}>${o}</option>`).join('')}</select>${opts.includes('其他')?`<input aria-label="补充${label}" name="custom-${k}" maxlength="60" value="${other?e(v):''}" placeholder="请补充" ${other||v==='其他'?'required':'hidden disabled'}>`:''}`:
 multi?`<textarea ${attr} rows="${k.startsWith('note')?4:3}" maxlength="1000" placeholder="${placeholder}">${e(v)}</textarea>`:
 `<input ${attr} value="${e(v)}" maxlength="${k==='name'?12:80}" placeholder="${placeholder}" ${numeric?'type="number" min="'+(k==='year'?year-100:['height','tall'].includes(k)?80:18)+'" max="'+(k==='year'?year-18:['height','tall'].includes(k)?250:100)+'"':''}>`
 return `<label>${label}${input}</label>`
}
const prefLabels={age:'年龄范围',height:'身高下限',city:'同城生活',edu:'本科及以上',smoke:'不吸烟',history:'未婚',child:'生育意愿一致',marry:'婚姻态度一致'}
function preferences(){
 return '<p>只设置你在意的条件。选择「比较在意」或「不可让步」后，请填写对应的年龄范围或最低身高；不设限制时请选择「随缘」。</p>'+Object.entries(prefLabels).map(([k,l])=>`<div class="pref"><label>${l}<select name="pref-${k}">${['随缘','比较在意','不可让步'].map((a,i)=>`<option value="${i}" ${(draft.prefs[k]||0)===i?'selected':''}>${a}</option>`).join('')}</select></label>${k==='age'?'<div class="grid">'+field('min','最小年龄')+field('max','最大年龄')+'</div>':k==='height'?field('tall','最低身高（厘米）'):''}</div>`).join('')
}
function album(){
 const n=member?4:1
 return `<p>共用 ${draft.images.length} / ${n} 张，见字如面最多 1 张。摄影可有人物远景，请勿本人出镜或展示可辨认的人脸。手写作品限字迹或书法。</p>${draft.images.map((x,i)=>`<figure><img src="${x.src}" alt="${x.kind}"><figcaption>${x.kind} ${btn('remove:'+i,'移除','text')}</figcaption></figure>`).join('')}${draft.images.length<n?`<label>类别<select id="kind"><option>摄影作品</option><option>见字如面</option></select></label><label class="check"><input type="checkbox" id="rights">我有权分享，并确认图片符合要求，不含联系方式或二维码。</label><input hidden id="file" type="file" accept="image/jpeg,image/png">${btn('choose','选择文件')}<p>静态 JPG 或 PNG，最多 8 MB。仅本机预览，未接入人脸审核。</p>`:''}`
}
const scratchKey='jouhold.entry.v1'
let warned=false
function clearScratch(){
 try{sessionStorage.removeItem(scratchKey)}catch{}
}
function countInterests(d){
 return shelf.filter(([k,,n])=>Array.from({length:n},(_,j)=>d[k+j]).some(t=>t?.trim())).length+
 Number(!!d.travel?.trim())+new Set(d.images.map(i=>i.kind)).size
}
function countLabel(){
 const n=countInterests(draft)
 return n<3?'已选 '+n+' 项，还差 '+(3-n)+' 项':'已选 '+n+' 项，已满足要求'
}
function saveScratch(){
 if($('interestStatus'))$('interestStatus').textContent=countLabel()
 if(demo||!['edit','five'].includes(view))return
 try{sessionStorage.setItem(scratchKey,JSON.stringify({draft,view}))}
 catch{if(!warned){warned=true;toast('浏览器无法暂存，请在本页完成填写。')}}
}
function resume(){
 let state
 try{state=JSON.parse(sessionStorage.getItem(scratchKey))}catch{return}
 if(!state?.draft)return
 const d=state.draft,clean=defaults()
 const keys=[...basic,...values].map(x=>x[0]).concat(['mode','growth','travel','line','min','max','tall','ask0','ask1'],questions.map((_,i)=>'q'+i),shelf.flatMap(([k,,n])=>Array.from({length:n},(_,i)=>k+i)))
 for(const k of keys)if(['number','string'].includes(typeof d[k]))clean[k]=String(d[k]).slice(0,1000)
 for(const k in prefLabels)if([0,1,2].includes(d.prefs?.[k]))clean.prefs[k]=d.prefs[k]
 if(Number.isInteger(d.theme)&&themes[d.theme])clean.theme=d.theme
 if(Array.isArray(d.images))clean.images=d.images.slice(0,1).filter(i=>['摄影作品','见字如面'].includes(i?.kind)&&typeof i.src==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(i.src))
 draft=clean
 if(state.view==='five'&&profileComplete(clean))view='five'
 toast('已恢复本页上次填写的内容。')
}
function profileComplete(d){
 return [...basic,...values].every(([k])=>d[k]&&validText(String(d[k])))&&d.line&&d.growth&&(d.ask0||d.ask1)&&countInterests(d)>=3&&
 (d.mode==='不限'||(d.mode==='设置偏好'&&Object.values(d.prefs).some(Boolean)))
}
function edit(){
 const shelves=shelf.map(([k,l,n,h])=>fold(l+' · 最多 '+n+({song:' 首',book:' 本',film:' 部',note:' 条'}[k]),Array.from({length:n},(_,j)=>field(k+j,l+' '+(j+1),null,false,h,k==='note')).join(''))).join('')
 return `<div class="cover" id="cover">${art(draft.theme)}</div><form id="profile">
 <div class="row"><small>${user?'编辑主页':'第一步 · 共两步'}</small>${!user?btn('sample','填入示例资料','text'):btn('cancel','取消编辑','text')}</div>
 ${heading('从认识你开始','在这里，你不展示自己的样子，而展示自己眼中的世界。')}
 ${demo?'<small>正在编辑示例资料，退出体验后恢复原来的填写内容。</small>':''}
 <h2>关于我</h2><p>也可以直接填入示例资料。请用昵称和大致信息，内容仅供自己预览。</p><div class="grid">${basic.map(a=>field(...[a[0],a[1],a[2],true])).join('')}</div>
 ${field('line','一句话介绍自己',null,true,'最近让你开心的一件小事')}
 <h2>我期待的生活</h2><div class="grid">${values.map(([k,l,...v])=>field(k,l,[...v,'其他'],true)).join('')}</div>
 ${field('mode','我在意的择偶条件',['不限','设置偏好'],true)}
 <fieldset id="prefBox" ${draft.mode==='设置偏好'?'':'hidden disabled'}>${preferences()}</fieldset>
 ${field('growth','成长环境',null,true,'简单说说你在怎样的环境中长大，无需透露家庭隐私。',true)}
 <h2>我眼中的世界</h2><p>从歌单、书房、放映室、文字、旅行、摄影作品、见字如面中任选至少三项，每项分享一条即可。可以只写文字，无需上传图片。请勿添加外链或音视频。</p>
 ${fold('装扮主页<span id="themeName" role="status">'+themes[draft.theme]+'</span>',
 '<div id="themePreview" class="cover" aria-hidden="true">'+art(draft.theme)+'</div><div class="themes" role="group" aria-label="选择主页封面">'+themes.map((t,i)=>
 '<button type="button" class="pick" aria-label="'+t+'" aria-pressed="'+(draft.theme===i)+'" data-go="theme:'+i+'">'+art(i)+t+'</button>').join('')+'</div>')}
 <p id="interestStatus" role="status">${countLabel()}</p>
 ${shelves}

 ${fold('旅行',field('travel','去过的地方',null,false,'',true))}
 ${fold('摄影作品与见字如面','<div id="album">'+album()+'</div>')}
 <h2>专属问题</h2><p>想问对方什么？至少写一个问题。</p>${field('ask0','问题一')+field('ask1','问题二')}
 <button class="main">完成主页</button></form>`
}
function five(){
 return `<form id="five"><small>第二步 · 共两步</small>${heading('想听你说说','五道题都要回答，长短随你。完成后会进入示例推荐；在「我的」可以预览自己的主页。你的资料不会发布给其他人。')}
 ${questions.map(([l,q],i)=>`<section class="question"><h2><i>0${i+1}</i>${l}</h2>${field('q'+i,q,null,true,'写下你的想法',true)}</section>`).join('')}<button class="main">完成五问</button></form>`
}
function compare(a,b){
 const tests={age:[a.min||a.max,(!a.min||age(b)>=+a.min)&&(!a.max||age(b)<=+a.max),'期望 '+(a.min||18)+'–'+(a.max||100)+' 岁，对方 '+age(b)+' 岁'],
 height:[a.tall,+b.height>=+a.tall,'期望至少 '+a.tall+' 厘米，对方 '+b.height+' 厘米'],
 city:[1,a.city.trim()===b.city.trim(),'你在'+a.city+'，对方在'+b.city],
 edu:[1,['本科','硕士','博士'].includes(b.edu),'期望本科及以上，对方为'+b.edu],
 smoke:[1,b.smoke==='不吸烟','期望不吸烟，对方'+b.smoke],
 history:[1,b.history==='未婚','期望未婚，对方'+b.history],
 child:[1,a.child===b.child,'生育意愿分别为「'+a.child+'」「'+b.child+'」'],
 marry:[1,a.marry===b.marry,'婚姻态度分别为「'+a.marry+'」「'+b.marry+'」']}
 const misses=[],hits=[]
 let hard=!!(a.seek!=='不限'&&a.seek!==b.sex)
 for(const [k,[active,fit,note]] of Object.entries(tests)){
  if(!active||!a.prefs[k])continue
  if(fit)hits.push(prefLabels[k])
  else if(a.prefs[k]===2)hard=true
  else misses.push(note)
 }
 return {hard,hits,misses,total:hits.length+misses.length}
}
function common(a,b){
 const hits=[]
 for(const [k,l,n] of shelf.slice(0,3)){
  const fieldSet=p=>Array.from({length:n},(_,j)=>p[k+j]?.split(/[·｜|]/)[0].trim().toLowerCase()).filter(Boolean)
  const same=fieldSet(a).find(v=>fieldSet(b).includes(v))
  if(same)hits.push('你们的'+l+'里都有《'+same+'》')
 }
 for(const [k,l] of values)if(a[k]===b[k]&&!['待定','不适用'].includes(a[k]))hits.push(l+' · 都选择了「'+a[k]+'」')
 return hits
}
const link=p=>links[p.id]||(links[p.id]={step:0,yes:false,theirs:false})
function match(p){
 const mine=compare(user,p),other=compare(p,user),same=common(user,p)
 const banned=mine.hard||other.hard||hidden.has(p.id)||mine.misses.length>2||other.misses.length>2
 const tentative=mine.misses.length+other.misses.length>0
 const rel=link(p)
 return {p,mine,other,same,banned,tentative,ready:!banned&&!rel.pass&&(!mine.misses.length||rel.yes)&&(!other.misses.length||rel.theirs)}
}
function reason(m){
 const {mine,same,other}=m
 return `<p class="fit">${mine.total?'符合你的条件 '+mine.hits.length+' / '+mine.total:'未限定客观条件'} · 生活选择相同 ${values.filter(([k])=>user[k]===m.p[k]).length} / 7</p>
 ${mine.hits.length?'<small>'+mine.hits.join(' · ')+'</small>':''}
 ${same.length?'<p class="echo">'+same.slice(0,2).map(e).join('<br>')+'</p>':''}
 ${mine.misses.map(x=>'<p class="difference">'+e(x)+'</p>').join('')}
 ${other.misses.length&&!link(m.p).theirs?'<p>对方也有需要考虑的条件，等对方自己决定。</p>':''}`
}
function decision(m){
 const r=link(m.p)
 if(m.banned||r.pass||m.ready)return ''
 if(m.mine.misses.length&&!r.yes)return `<p>有些不同，你还愿意了解对方吗？</p><div class="actions">${btn('yes:'+m.p.id,'愿意了解','solid')}${btn('pass:'+m.p.id,'暂时不了')}</div>`
 return btn('their:'+m.p.id,'体验对方也愿意了解')
}
const meta=p=>e([age(p)+' 岁',p.city,p.job].join(' · '))
function card(m){
 const p=m.p
 return `<article class="match">${btn('open:'+p.id,art(p.theme),'landscape')}<div class="pad"><div class="row"><h2>${e(p.name)}</h2><small>${meta(p)}</small></div>
 ${reason(m)}${decision(m)}
 ${btn('open:'+p.id,'走进'+e(p.name)+'的世界','text')}
 ${link(p).step>0?btn('flow:'+p.id,'查看进展'):''}</div></article>`
}
function meet(){
 const list=people.filter(p=>!link(p).pass).map(match).filter(m=>!m.banned).sort((a,b)=>b.same.length-a.same.length)
 const found=list.filter(m=>m.ready),maybe=list.filter(m=>!m.ready)
 return heading('遇见','以下为示例人物，邀请与回信仅供体验。')+
 (found.length?'<h2>精神共鸣</h2>'+found.map(card).join(''):'<div class="empty">'+art(6)+'<h2>缘分有自己的时间</h2><p>暂时没有双向匹配的人。去看看别人眼中的世界吧。</p></div>')+
 (maybe.length?'<h2>也许值得认识</h2>'+maybe.map(card).join(''):'')+btn('square','去广场走走','main')
}
function square(){
 const filters={全部:'line',文字:'note0',书房:'book0',歌单:'song0',旅行:'travel'}
 return heading('社区广场','从一句话、一本书，认识一个人。以下为示例主页。')+'<div class="tabs">'+Object.keys(filters).map(x=>btn('filter:'+x,x,channel===x?'solid':'soft')).join('')+'</div><div class="gallery">'+
 (people.filter(p=>!hidden.has(p.id)&&!link(p).pass&&p[filters[channel]]).map(p=>btn('open:'+p.id,art(p.theme)+`<div class="pad"><small>${e(p.name)} · ${p.city}</small><p>${e(p[filters[channel]])}</p></div>`,'tile')).join('')||'<p>暂时没有作品。</p>')+'</div>'
}
function pages(p){
 const pages=[['初见',art(p.theme)+`<div class="pad"><small>${meta(p)}</small><h1>${e(p.name)}</h1><blockquote>${e(p.line||p.note0||'很高兴在这里认识你。')}</blockquote><small>${p.code}</small></div>`]]
 const items=(k,n)=>Array.from({length:n},(_,i)=>p[k+i]).filter(x=>x?.trim())
 const spread=(l,s)=>{if(s)pages.push([l,`<div class="pad"><h2>${l}</h2>${s}</div>`])}
 for(const img of p.images)spread(img.kind,`<img src="${img.src}" alt="${img.kind}">`)
 spread('我眼中的世界',items('note',2).filter(x=>x!==p.line).map(x=>'<blockquote>'+e(x)+'</blockquote>').join(''))
 spread('我的精神角落',shelf.slice(0,3).map(([k,l,n])=>items(k,n).length?'<h3>'+l+'</h3>'+items(k,n).map(x=>'<p>'+e(x)+(p!==user&&itemsFrom(user,k).includes(x)?' · 你也喜欢':'')+'</p>').join(''):'').join(''))
 spread('我的生活',`<p>${e(p.sex)} · ${e(p.height)} cm · ${e(p.edu)} · ${e(p.history)} · ${e(p.smoke)}</p>`+[['growth','成长环境'],['travel','旅行'],['sleep','作息'],['alone','独处']].filter(([k])=>p[k]).map(([k,l])=>'<h3>'+l+'</h3><p>'+e(p[k])+'</p>').join(''))
 spread('关于我们',values.slice(0,5).map(([k,l])=>`<h3>${l}${user!==p&&user[k]===p[k]?' · 你们相同':''}</h3><p>${e(p[k])}</p>`).join(''))
 spread('我的五个回答',questions.map(([l,q],i)=>fold(l,`<small>${q}</small><p>${e(p['q'+i])}</p>`)).join('')+items('ask',2).map(x=>'<blockquote>'+e(x)+'</blockquote>').join(''))
 if(p!==user){
 const m=match(p)
 spread('如果你也想认识我',`<p>很高兴，你愿意花时间了解我。</p>${reason(m)}${decision(m)}${m.ready?(link(p).step?'<p>你已经邀请过对方了。可在「我的」查看进展。</p>':btn('invite:'+p.id,'邀请 TA 看我的主页','main')):'<p>双方都有意愿后，才会开放邀请。</p>'}`)
 }
 return pages
}
function itemsFrom(p,k){return [p[k+0],p[k+1],p[k+2]]}
function book(){
 const p=selected,all=pages(p)
 leaf=Math.max(0,Math.min(leaf,all.length-1))
 return `<header class="bar">${ib('return','back','返回')}<strong>${e(p.name)}的小册子</strong>${p===user?'':ib('save','fav',saved.has(p.id)?'取消收藏':'私密收藏')+ib('more','more','更多')}</header>
 <div class="row">${btn('index','目录','text')}<small>${leaf+1} / ${all.length}　${all[leaf][0]}</small></div>
 <section class="page" id="page">${all[leaf][1]}</section>
 <div class="turn">${leaf?btn('page:'+(leaf-1),'上一页'):'<span></span>'}<span class="dots">${all.map((x,i)=>i===leaf?'●':'○').join(' ')}</span>${leaf<all.length-1?btn('page:'+(leaf+1),'下一页','solid'):btn('return','读完了')}</div>`
}
const tales=[
 ['一首歌的时间','他在歌单里认出了我每天通勤都会听的歌。','他说那首歌刚好够他从车站走到家。第一次见面，我们也走了那段路，原来只有四分钟。那天我们走了半小时。',1],
 ['两个人的书店','我们都在同一本书里折了角。','聊起书的那天，我们约好各自选一家喜欢的书店。第一家店隔着一条街，第二家在另一座城市。后来，周末一起逛书店成了习惯。',4],
 ['春天的第一场雨','我说想再慢一些，他说好。','我们没有急着见面，先聊了好几个星期。等到春雨落下，我们约在公园。两个人都有点紧张，后来一只小狗跑过来，替我们打了招呼。',2]]
function stories(){
 return heading('脱单故事馆','那些等到彼此的人')+'<small>以下均为示例故事，人物与情节为虚构</small>'+tales.map(([l,q,t],i)=>`<article class="match"><div class="storyScene scene${i}" role="img" aria-label="${l}"></div><div class="pad"><h2>${l}</h2><p>${q}</p>${fold('继续读','<p>'+t+'</p>')}</div></article>`).join('')
}
function visiblePeople(){return people.filter(p=>!hidden.has(p.id))}
function mine(){
 const active=visiblePeople().filter(p=>link(p).step>0)
 return heading('我的')+(demo?btn('resumeDraft','返回填写主页','text'):'')+`<article class="match">${art(user.theme)}<div class="pad"><h2>${e(user.name)}</h2><p>${meta(user)}</p><small>${user.code} · ${FREE_TRIAL?'免费试用':member?'终身会员（体验）':'普通用户'}</small><div class="actions">${btn('open:self','预览主页')+btn('edit','编辑资料')}</div></div></article>
 ${btn('notes','我的相处偏好','menu')}
 <h2>相识进展 · 示例</h2>${active.length?active.map(p=>btn('flow:'+p.id,e(p.name)+' · '+steps[link(p).step],'menu')).join(''):'<p>你的邀请会留在这里。</p>'}
 ${btn('messages','站内信'+(unread()?' · '+unread()+' 封未读':''),'menu')+btn('saved','私密收藏','menu')+btn('about','关于久候','menu')+btn('settings','设置','menu')}`
}
const steps=['','等待回应','互看照片','等待照片授权','查看照片','申请交换微信','等待微信确认','查看会员确认','查看微信号','已结束']
const trust='社保参保证明、学历证明和单身承诺书可以帮助彼此增进信任。加上微信后，是否出示、何时出示由你决定。请遮挡证件号码等隐私信息，避免发送原件。久候不接收这些材料。'
const channels={wxpay:'微信支付',alipay:'支付宝'}
const terms='<p>双方同意交换微信后，有 24 小时完成确认。终身会员每人一次性支付 52 元，不自动续费。已有会员直接确认，无需再次付款。</p><p><strong>超时退款</strong><br>24 小时内若仅一方付款，且双方未完成确认，平台将自动发起全额原路退款，无需申请。到账时间以支付渠道为准。</p><p><strong>服务完成后</strong><br>双方完成确认、会员权益生效且平台已向双方开放彼此的微信号后，因改变心意、未添加好友或交往未达预期等个人原因，会员费不予退还。法律法规另有规定的，从其规定。</p>'
function checkout(p,r,go){
 const deadline=new Date(r.until).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})
 let html='<p>请在 '+deadline+'（北京时间）前完成确认。</p>'
 if(r.paid&&r.withdrawn)return html+'<p>已停止交换。确认期结束后，将自动发起原路退款。</p>'+go('timeout','体验确认超时')
 if(r.paid)return html+'<p>'+(r.channel?channels[r.channel]+' · 已模拟支付 ¥52.00':'已使用会员权益')+'，等待对方完成。</p>'+go('pair','体验对方完成确认')+btn('timeout:'+p.id,'体验对方超时未确认','text')
 if(member)return html+go('pay','使用已有会员权益')
 if(people.some(x=>link(x).paid&&link(x).step===7))return html+'<p>已有一笔会员费在等待双方确认，请勿重复付款。</p>'
 return '<h3>终身会员　¥52.00</h3>'+html+terms+'<fieldset class="methods"><legend>支付方式</legend>'+Object.entries(channels).map(([k,v])=>'<button type="button" data-go="'+k+':'+p.id+'" aria-pressed="'+(r.channel===k)+'">'+v+'</button>').join('')+'</fieldset><label class="ack"><input type="checkbox" id="billingAck">我已阅读并同意上述会员及退款规则</label>'+go('pay','模拟支付 ¥52.00 · 不扣款')
}
function updateExpiry(r){
 if(r.step!==7||Date.now()<r.until)return false
 const p=people.find(x=>links[x.id]===r)
 const note=r.paid&&r.channel?'已模拟发起全额原路退款，¥52.00 将退回'+channels[r.channel]+'原支付账户。':'本次没有新付款，无需退款。'
 Object.assign(r,{step:5,expired:note,paid:false,until:0,channel:null})
 if(p)post(p,'的交换确认已超时',note+'微信号未公开。')
 return true
}
let demo=false, serial=0,returnDraft=null
const replies={
 1:['接受了你的邀请','看过你的主页，TA 也愿意认识你。你们匹配成功了。','婉拒了你的邀请','TA 决定不再继续了解。无需回复，也不会再向对方发出邀请。'],
 3:['同意互看照片','双方都已授权，现在可以查看彼此的示例照片。','婉拒了互看照片','TA 暂时不愿分享照片。双方的照片都没有展示。'],
 4:['也愿意继续了解','看过照片后，你们都希望继续认识彼此。','决定止步于此','看过照片后，TA 决定不再继续。互看权限已关闭。'],
 6:['同意交换微信',FREE_TRIAL?'你们都愿意继续认识彼此。现在可以免费查看示例微信号。':'双方已同意。请在 24 小时内完成会员确认，双方完成后才能查看微信号。','婉拒了交换微信','TA 决定不交换联系方式。微信号未公开，也没有产生费用。']
}
function post(p,title,text){
 const r=link(p)
 r.latest=++serial
 messages.unshift({id:serial,from:p.id,title,text,read:false,time:new Date().toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'})})
}
const mailList=()=>messages.filter(m=>!hidden.has(m.from))
const unread=()=>mailList().filter(m=>!m.read).length
function inbox(){
 for(const r of Object.values(links))updateExpiry(r)
 const items=mailList().map(m=>btn('letter:'+m.id,'<small>'+(m.read?'已读':'● 未读')+' · '+m.time+'</small><br>'+e(people[m.from].name+m.title),'menu')).join('')
 modal('站内信', '<small>示例回信 · 仅本次体验可见</small>'+(items||'<p>还没有收到回信。</p>')+
 visiblePeople().filter(p=>[1,3,4,6,7].includes(link(p).step)).map(p=>btn('flow:'+p.id,'继续与'+p.name+'的互动','menu')).join('')+(chatHistory.size?btn('chatHistory','历史对话','menu'):'')+(demo?btn('again','重新体验邀请与回信','text')+btn('resumeDraft','返回填写主页','text'):''))
}
function letter(id){
 const m=mailList().find(x=>x.id===+id)
 if(!m)return inbox()
 m.read=true
 const p=people[m.from],r=link(p)
 render()
 modal(p.name+m.title,'<small>久候 · 示例回信 · '+m.time+'</small><p>'+m.text+'</p>'+
 (r.step>0&&r.step<9?btn('flow:'+p.id,r.latest===m.id?(r.step===5?'考虑下一步':steps[r.step]):'查看当前进展','main'):'')+btn('messages','返回站内信','text'))
}
const canOpenChat=p=>p&&!hidden.has(p.id)&&link(p).step>=2&&link(p).step<=8
const reportReasons=['疑似诈骗','骚扰或威胁','其他站内违规']
function chat(p){
 if(!canOpenChat(p))return inbox()
 const first=!chatHistory.size
 chatHistory.add(p.id)
 modal('与'+e(p.name)+'的示例对话','<small>虚构站内文字对话 · 无法发送真实消息</small>'+
 (first?'<p>交友请谨慎。先在站内了解，不急着交换联系方式，不转账、不代付。</p>':'')+
 '<section class="simulate"><p><strong>'+e(p.name)+'：</strong>你好，我也喜欢周末去散步。</p><p><strong>我：</strong>很高兴认识你。我想先在站内慢慢聊。</p></section>'+
 btn('messages','返回站内信','text'),ib('chatSafety:'+p.id,'more','拉黑或举报'))
}
function blockPerson(p){
 const pending=links[p.id]
 hidden.add(p.id);saved.delete(p.id)
 for(let i=messages.length-1;i>=0;i--)if(messages[i].from===p.id)messages.splice(i,1)
 if(pending?.paid&&pending.step===7)pending.withdrawn=true
 else delete links[p.id]
}
function reportDemo(p){
 const evidence='<section class="simulate"><h3>示例聊天截图</h3><p>对方：你好，我也喜欢周末去散步。</p><p>我：我想先在站内慢慢聊。</p><small>虚构证据占位，不支持上传真实截图。</small></section>'
 return modal('举报并拉黑','<p>只受理久候站内文字对话，不受理站外纠纷。以下仅演示流程，不会提交真实举报。</p>'+evidence+
 '<p>请选择一个示例举报原因：</p>'+reportReasons.map((label,k)=>btn('reportSample'+k+':'+p.id,label,'menu')).join('')+btn(hidden.has(p.id)?'chatHistory':'chat:'+p.id,'取消','text'))
}
function startDemo(){
 if(!demo)returnDraft=clone(draft)
 demo=true
 draft=clone(sample);user=clone(sample)
 member=false;requests=[];messages.length=0;reports.length=0;chatHistory.clear();selected=null
 for(const p of people)delete links[p.id]
 hidden.clear();saved.clear()
 Object.assign(link(people[0]),{step:2})
 Object.assign(link(people[1]),{step:9,pass:true})
 post(people[1],...replies[1].slice(2))
 post(people[0],...replies[1].slice(0,2))
 dialog.close();navigate('mine');inbox()
}
function portrait(person,label){
 return '<figure class="portrait"><div role="img" aria-label="'+label+' · 虚构照片" class="'+(person.sex==='女'?'woman':'man')+'"><span>久候 · 示例照</span></div><figcaption>'+label+'</figcaption></figure>'
}
function flow(p){
 const r=link(p)
 updateExpiry(r)
 const go=(a,l)=>btn(a+':'+p.id,l,'main')
 const response=(a,yes='同意',no='婉拒')=>'<section class="simulate"><small>选择你想收到的示例回信</small><div class="actions">'+btn(a+':'+p.id,yes,'solid')+btn('decline:'+p.id,no)+'</div></section>'
 const body=[
 '', '<p>已邀请对方看你的主页。</p>'+response('reply','愿意认识'),
 '<p>匹配成功。双方同意后才会同时展示照片，公开主页上看不到。</p>'+portrait(user,'我的示例照')+go('photo','同意展示示例照并申请互看'),
 '<p>已发出互看申请，双方照片仍未公开。</p>'+response('allow'),
 r.step===4?'<p>示例互看 · 人物照片由 AI 生成</p><div class="duo">'+portrait(p,p.name)+portrait(user,'我')+'</div>'+(r.liked?response('like','也愿意继续','暂不继续'):go('interested','我愿意继续了解')):'',
 '<p>你们都愿意继续了解。想好后，再决定是否交换微信。</p>'+go('wechat','确认申请交换微信'),
 '<p>已发出交换微信的邀请，等待对方同意。</p>'+response('agree'),
 r.step===7?checkout(p,r,go):'',
 r.step===8?'<p>双方已同意交换微信。</p><div class="simulate">'+p.name+'的微信号<br><strong>JH·示例·'+p.code.slice(-4)+'</strong><br><small>虚构号码，无法添加</small></div><h3>加微信之后</h3><p>'+trust+'</p>':'',
 '<p>这段互动已结束，照片与联系方式均不可见。</p>']
 modal('和'+e(p.name)+' · '+steps[r.step],'<small>示例互动</small>'+(r.expired?'<p>上次确认已超时。'+r.expired+'</p>':'')+(canOpenChat(p)?go('chat','打开示例文字对话'):'')+body[r.step]+(r.step>0&&r.step<8?btn('close','再了解下','text')+(!r.paid?btn('stop:'+p.id,'结束这次互动','text'):''):'')+btn('messages','查看站内信','menu'))
}
function advance(p,act){
 if(!user||!p||p===user||!match(p).ready||!validAnswers(user))return
 const r=link(p)
 updateExpiry(r)
 const stage=r.step
 if(stage===4&&act==='interested'){r.liked=true;return flow(p)}
 if(stage===4&&!r.liked&&['like','decline'].includes(act))return flow(p)
 if(act==='decline'&&replies[stage]){
  saved.delete(p.id);post(p,...replies[stage].slice(2));r.step=9;r.pass=true
  render();return inbox()
 }
 const expected=['invite','reply','photo','allow','like','wechat','agree',r.paid?'pair':'pay']
 if(stage===7){
  if(r.withdrawn&&act==='pair')return flow(p)
  if(act==='timeout'&&r.paid){r.until=Date.now();updateExpiry(r);render();return inbox()}
  if(!r.paid&&!member&&Object.hasOwn(channels,act)){
   r.channel=act
   dialog.querySelectorAll('.methods button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go===act+':'+p.id)))
   return
  }
  if(act==='pay'&&!r.paid&&!member){
   if(people.some(x=>link(x).paid&&link(x).step===7))return flow(p)
   if(!r.channel||!$('billingAck')?.checked)return modal('请确认支付信息','<p>请选择支付方式并勾选会员及退款规则。</p>'+btn('flow:'+p.id,'返回确认','main'))
  }
 }
 if(act==='stop'&&!r.paid&&r.step>0&&r.step<8){saved.delete(p.id);r.step=9;r.paid=false;r.pass=true;dialog.close();navigate('meet');return}
 if(expected[r.step]!==act)return flow(p)
 if(act==='wechat'){
  const date=new Date(Date.now()+28800000).toISOString().slice(0,10)
  requests=requests.filter(t=>t===date)
  if(requests.length>=5)return modal('今天的申请已用完','<p>每天最多发起 5 次互换微信申请。</p>')
  requests.push(date);r.expired=false
 }
 if(act==='agree'&&!FREE_TRIAL){
  Object.assign(r,{until:Date.now()+86400000,withdrawn:false,channel:null,paid:false})
  setTimeout(()=>{if(links[p.id]===r&&updateExpiry(r)){if(view in tabs)render();if(dialog.open&&dialog.querySelector('[data-go="pay:'+p.id+'"],[data-go="pair:'+p.id+'"]'))inbox()}},86400010)
 }
 if(act==='pay'){if(member)r.channel=null;r.paid=true}
 else if(FREE_TRIAL&&act==='agree')r.step=8
 else r.step++
 if(act==='pair')member=true
 if(replies[stage])post(p,...replies[stage].slice(0,2))
 if(act==='pair')post(p,'已完成会员确认','双方均已完成确认。现在可以查看对方的示例微信号。')
 if(view==='book'){view='mine';window.scrollTo(0,0)}
 render();if(replies[stage]||act==='pair')return inbox();flow(p)
}
function settings(){
 return heading('设置')+btn('policy','用户说明须知与隐私政策','menu')+btn('blocked','黑名单','menu')+btn('reset','重新考虑暂时跳过的人','menu')+(FREE_TRIAL?'':btn('price','会员与退款说明','menu'))+
 '<p>北京时间 22:30 至次日 08:30，消息静默。你仍可以浏览和填写。</p><hr>'+btn('delete','清除体验记录','text')
}
function notice(){
 return S.config.USER_TERMS.concat(S.config.PRIVACY_POLICY).map(r=>'<h3>'+e(r.title)+'</h3><p>'+e(r.body)+'</p>').join('')
}
const tabs={meet:'遇见',square:'广场',stories:'故事馆',mine:'我的'}
function render(){
 for(const r of Object.values(links))updateExpiry(r)
 const body={edit,five,meet,square,stories,mine,book,settings}[view]()
 const nav=user&&view in tabs
 shell.innerHTML=`<div class="workspace">
 ${view==='book'?'':`<header class="bar">${view==='five'||view==='settings'?ib('back','back','返回'):''}${btn('about',logo,'logo')}${nav?'<span class="mailIcon">'+ib('messages','mail','站内信')+(unread()?'<b>'+unread()+'</b>':'')+'</span>':''}</header>`}
 <main class="${view}">${body}</main>
 ${nav?`<nav>${Object.entries(tabs).map(([k,t])=>btn(k,icon(k)+t,k===view?'here':'')).join('')}</nav>`:''}
 </div>`
 if(view==='book'){
  let point
  $('page').ontouchstart=ev=>point=ev.touches[0]
  $('page').ontouchend=ev=>{
   if(!point)return
   const end=ev.changedTouches[0],dx=end.clientX-point.clientX
   if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(end.clientY-point.clientY))turn(leaf+(dx<0?1:-1))
  }
  $('page').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)$('page').querySelectorAll('details').forEach(o=>{if(o!==d)o.open=false})})
 }
}
function navigate(k){view=k;render();window.scrollTo(0,0)}
function turn(i){leaf=i;navigate('book')}
function validText(t){return !blocked(t)&&!S.config.SENSITIVE_RULES.some(x=>x.pattern.test(t))}
function validAnswers(u){
 const a=questions.map((_,i)=>String(u['q'+i]||'').trim())
 return a.every(t=>t&&validText(t)&&!/^(.)\1{5,}$/.test(t)&&/[\p{L}\p{N}]/u.test(t))&&new Set(a).size>=2
}
function input(f){
 if(!f.name||f.disabled||f.matches?.(':disabled'))return
 const k=f.name
 if(k.startsWith('pref-'))draft.prefs[k.slice(5)]=Number(f.value)
 else if(k.startsWith('custom-'))draft[k.slice(7)]=f.value.trim()||'其他'
 else if(f.tagName==='SELECT'&&f.value==='其他'&&f.nextElementSibling?.name===('custom-'+k)){
  draft[k]=f.nextElementSibling.value.trim()||'其他'
 }else draft[k]=f.value.trim()
}
shell.oninput=ev=>{input(ev.target);saveScratch()}
shell.onchange=async ev=>{
 const f=ev.target
 input(f)
 if(f.name==='mode')$('prefBox').disabled=$('prefBox').hidden=f.value!=='设置偏好'
 if(f.tagName==='SELECT'&&f.nextElementSibling?.name?.startsWith('custom-')){
  const custom=f.nextElementSibling
  custom.disabled=custom.hidden=f.value!=='其他';custom.required=!custom.disabled
  if(!custom.disabled){input(custom);custom.focus()}
 }
 saveScratch()
 if(f.id==='file'&&f.files.length){
 const file=f.files[0],kind=$('kind').value,owner=draft
 f.value=''
 try{
 const src=await photo(file)
 if(!f.isConnected||draft!==owner||!$('rights').checked||draft.images.length>=(member?4:1))return
 if(kind==='见字如面'&&draft.images.some(x=>x.kind===kind))return toast('见字如面最多一张。')
 draft.images.push({src,kind});$('album').innerHTML=album();saveScratch()
 }catch(err){toast(err.name==='Error'?err.message:'无法读取图片。')}
 }
}
shell.addEventListener('invalid',ev=>{const d=ev.target.closest('details');if(d)d.open=true},true)
shell.onsubmit=ev=>{
 ev.preventDefault()
 const form=ev.target
 for(const field of form.elements){
  if(field.matches?.(':disabled'))continue
  input(field)
  if(field.name&&!field.disabled&&((field.required&&!field.value.trim())||!validText(field.value))){
   const d=field.closest('details');if(d)d.open=true;field.focus();return toast('请检查填写内容，去掉网址、联系方式或不合适的文字。')
  }
 }
 if(form.id==='profile'){
  if(draft.mode==='不限'){draft.prefs={};draft.min=draft.max=draft.tall=''}
  else if(!Object.values(draft.prefs).some(Boolean)){ $('prefBox')?.scrollIntoView({block:'center'});return toast('请选择一项你在意的条件，或选择“不限”。')}
  if(countInterests(draft)<3){$('interestStatus')?.scrollIntoView({block:'center'});return toast(countLabel()+'。每个栏目分享一条即可。')}
  if(!draft.ask0&&!draft.ask1){form.elements.namedItem?.('ask0')?.focus();return toast('请写下一个你想问对方的问题。')}
  if(!profileComplete(draft))return toast('请补充基本资料、成长环境和生活选择。')
  if(draft.prefs.age&&+draft.max&&+draft.min>+draft.max){form.elements.namedItem?.('max')?.focus();return toast('最小年龄不能高于最大年龄。')}
  if(draft.prefs.age&&!draft.min&&!draft.max){form.elements.namedItem?.('min')?.focus();return toast('请填写最小年龄或最大年龄。')}
  if(draft.prefs.height&&!draft.tall){form.elements.namedItem?.('tall')?.focus();return toast('请填写最低身高。')}
  navigate('five');return saveScratch()
 }
 if(form.id==='five'){
  if(!validAnswers(draft))return toast('请分别回答五道题，避免重复或只填符号。')
  if(!demo)clearScratch();user=clone(draft)
  navigate('meet')
 }
}
function action(a,id,b){
 const p=id==='self'?user:people.find(x=>x.id===id)
 if(a==='close')return dialog.close()
 if(a==='about')return modal('关于久候',`<div class="logo">${logo}</div>${art(0)}<h3>只要是对的人，久一点也没有关系。</h3><section class="mark-note"><div role="img" aria-label="久候帆船标志">${document.querySelector('.invitation b svg').outerHTML}</div><div><h4>标志寓意</h4><p>帆船有自己的航向，也有自己的速度。湖水给人一份安静，暖阳让等待的日子依旧明亮。</p></div></section>`)
 if(a==='theme'){
  const theme=Number(id)
  if(!Number.isInteger(theme)||!themes[theme])return
  draft.theme=theme;saveScratch()
  $('cover').innerHTML=$('themePreview').innerHTML=art(draft.theme)
  $('themeName').textContent=themes[draft.theme]
  shell.querySelectorAll('.pick').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.go==='theme:'+id)))
  return
 }
 if(a==='demo'&&!user)return modal('体验匹配与站内信','<p>以溪禾的身份读两封示例回信。人物、照片和微信号均为虚构。点「返回填写主页」可回到刚才的草稿。</p>'+btn('begin','打开示例信箱','main'))
 if(a==='begin'&&!user)return startDemo()
 if(a==='resumeDraft'&&demo){
  dialog.close();demo=false;draft=returnDraft||defaults();returnDraft=null;user=null;selected=null;member=false;requests=[];messages.length=0;reports.length=0;chatHistory.clear();hidden.clear();saved.clear();channel='全部'
  for(const k of Object.keys(links))delete links[k]
  navigate('edit');return
 }
 if(a==='again'&&demo)return modal('重新体验？','<p>会清空本次示例资料、回信、收藏和互动记录。</p>'+btn('restart','重新开始','main')+btn('messages','取消','text'))
 if(a==='restart'&&demo)return startDemo()
 if(a==='sample'&&(Object.keys(draft).length>Object.keys(defaults()).length||draft.theme||draft.images.length||Object.keys(draft.prefs).length))return modal('填入示例资料？','<p>将替换当前填写的内容。</p>'+btn('replace','确认替换','main')+btn('close','取消'))
 if(a==='sample'||a==='replace'){dialog.close();draft=clone(sample);saveScratch();return render()}
 if(a==='choose'){if(!$('rights').checked)return toast('请先确认作品符合要求。');return $('file').click()}
 if(a==='remove'){draft.images.splice(+id,1);$('album').innerHTML=album();saveScratch();return}
 if(a==='back'){if(view!=='five')return navigate('mine');navigate('edit');return saveScratch()}
 if(!user)return
 if(a in tabs)return navigate(a)
 if(a==='filter'){channel=id;return render()}
 if(a==='edit'){draft=clone(user);return navigate('edit')}
 if(a==='cancel'){if(!demo)clearScratch();draft=clone(user);return navigate('mine')}
 if(a==='notes'){
  const choices=values.map(([k,l])=>'<p><small>'+l+'</small><br>'+e(user[k])+'</p>').join('')
  const pref=n=>Object.entries(user.prefs).filter(([k,v])=>v===n).map(([k])=>prefLabels[k]+(k==='age'?'（'+(user.min||18)+'–'+(user.max||100)+' 岁）':k==='height'?'（'+user.tall+' 厘米）':'')).map(e).join('、')
  return modal('我的相处偏好','<small>根据你的选择整理，仅自己可见。</small><h3>我看重的条件</h3><p>不可让步 · '+(pref(2)||'未限定')+'<br>比较在意 · '+(pref(1)||'未限定')+'</p><hr>'+choices+'<hr><h3>我想问对方</h3>'+[user.ask0,user.ask1].filter(Boolean).map(x=>'<p>'+e(x)+'</p>').join(''))
 }
 if(a==='settings')return navigate(a)
 if(a==='policy')return modal('用户说明须知与隐私政策',notice())
 if(!FREE_TRIAL&&a==='price')return modal('会员与退款说明',terms)
 if(a==='reset'){for(const r of Object.values(links))if(!r.step)r.pass=false;navigate('meet');return toast('已恢复备选推荐。')}
 if(a==='delete')return modal('清除本次体验记录？','<p>本页没有真实注册账号。确认后将清空本次填写的资料、作品、收藏和互动记录，无法恢复。</p>'+btn('close','取消')+btn('erase','确认清除并退出','danger'))
 if(a==='erase'){returnDraft=null;clearScratch();dialog.close();return location.reload()}
 if(a==='blocked')return modal('黑名单',people.filter(x=>hidden.has(x.id)).map(x=>btn('unblock:'+x.id,'解除对 '+x.name+' 的屏蔽','menu')).join('')||'<p>暂无屏蔽记录。</p>')
 if(a==='unblock'){hidden.delete(id);return action('blocked')}
 if(a==='messages')return inbox()
 if(a==='letter')return letter(id)
 if(a==='saved')return modal('私密收藏',visiblePeople().filter(x=>saved.has(x.id)).map(x=>btn('open:'+x.id,x.name,'menu')).join('')||'<p>这里暂时是空的。</p>')
 if(a==='open'&&p&&!hidden.has(id)&&!link(p).pass){dialog.close();last=view;bookmark=window.scrollY;selected=p;return turn(0)}
 if(a==='return'){navigate(last);return window.scrollTo(0,bookmark)}
 if(a==='page'){dialog.close();return turn(+id)}
 if(a==='index')return modal('目录',pages(selected).map(([l],i)=>btn('page:'+i,l,'menu')).join(''))
 if(a==='save'){const k=selected.id;if(saved.has(k))saved.delete(k);else saved.add(k);render();return toast(saved.has(k)?'已加入私密收藏':'已取消收藏')}
 if(a==='chat')return chat(p)
 if(a==='chatHistory')return modal('历史对话','<small>本次体验的虚构对话</small>'+people.filter(x=>chatHistory.has(x.id)).map(x=>hidden.has(x.id)
  ? (reports.some(y=>y[0]===x.id)?'<p>'+e(x.name)+' · 已拉黑、已完成模拟举报</p>':btn('reportChat:'+x.id,e(x.name)+' · 已拉黑，补报示例','menu'))
  :btn('chat:'+x.id,e(x.name),'menu')).join('')+btn('messages','返回站内信','text'))
 if(a==='chatSafety'&&p&&chatHistory.has(id)&&canOpenChat(p))return modal('安全操作',
  btn('blockChat:'+id,'拉黑','menu')+btn('reportChat:'+id,'举报并拉黑','menu')+btn('chat:'+id,'返回对话','text'))
 if(a==='reportChat'&&p&&chatHistory.has(id)&&(hidden.has(id)||canOpenChat(p))&&!reports.some(x=>x[0]===id))return reportDemo(p)
 if(/^reportSample[0-2]$/.test(a)&&p&&chatHistory.has(id)&&(hidden.has(id)||canOpenChat(p))&&!reports.some(x=>x[0]===id)){
  reports.push([id,reportReasons[Number(a.slice(-1))]])
  blockPerson(p);render()
  return modal('已拉黑 · 模拟举报已记录','<p>已在本次体验中断开联系。真实版将先由系统判断风险，拿不准的由人工在固定时段复核。此处没有发送真实举报。</p>'+btn('chatHistory','查看历史对话','menu'))
 }
 if(a==='blockChat'&&p&&chatHistory.has(id)&&canOpenChat(p)){blockPerson(p);render();return action('chatHistory')}
 if(a==='more'&&selected)return modal('更多',btn('block','拉黑','menu'))
 if(a==='block'&&selected){blockPerson(selected);dialog.close();return navigate('meet')}
 if(['chatSafety','reportChat','blockChat'].includes(a)||/^reportSample[0-2]$/.test(a))return
 if(!p||p===user||hidden.has(id))return
 if(['yes','pass','their'].includes(a)){
  link(p)[a==='their'?'theirs':a]=true
  if(a==='pass'){saved.delete(id);dialog.close();navigate('meet');return toast('已收起。可在「我的 → 设置」重新考虑。')}
  if(a==='yes'){
   render()
   const m=match(p)
   return modal('你和'+p.name,reason(m)+'<h3>对方在意的条件</h3><p>'+e(m.other.hits.join(' · ')||'暂无共同项')+'</p>'+m.other.misses.map(x=>'<p>'+e(x)+'</p>').join('')+btn('open:'+id,'走进'+p.name+'的世界','main'))
  }
  return render()
 }
 if(a==='flow')return flow(p)
 advance(p,a)
}
function handle(ev){
 const b=ev.target.closest('[data-go]')
 if(!b)return
 const [a,id]=b.dataset.go.split(':')
 action(a,id,b)
}
shell.onclick=dialog.onclick=handle
document.addEventListener('keydown',ev=>{
 if(view!=='book'||dialog.open||ev.target?.matches?.('input,textarea,select'))return
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft')turn(leaf+(ev.key==='ArrowRight'?1:-1))
})
Object.assign(S,{render:()=>{resume();render()},toast})
S.world.arrival()
})()