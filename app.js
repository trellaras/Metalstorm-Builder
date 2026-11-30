(function(){
'use strict';
var D = window.MS_DATA, P = D.planes, M = D.mods;
var U = window.MS_UPG;
var $ = function(s,el){return (el||document).querySelector(s);};
var esc = function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var hasGA = function(fn){ return window.GA && typeof window.GA[fn]==='function'; };

var ROLE_GR = {'Light Fighter':'Ελαφρύ μαχητικό','Medium Fighter':'Μεσαίο μαχητικό','Heavy Fighter':'Βαρύ μαχητικό','Interceptor':'Αναχαιτιστικό','Attack':'Επίθεσης'};
var TYPE_GR = {Agility:'Ευελιξία',Defense:'Άμυνα',Engine:'Κινητήρας',Flare:'Flares',Weapon:'Όπλα'};
var TRACK_GR = {fuselage:'Άτρακτος (Fuselage)',engines:'Κινητήρες (Engines)',avionics:'Αβιονικά (Avionics)'};
var AIR_CATS = {aircraft:1,fuselage:1,engines:1,avionics:1};

var GROUPS = [
 ['Επιβίωση',[['health','Ζωή (Health)','hp']]],
 ['Κινητήρας',[
   ['topspeed','Τελική ταχύτητα','km/h'],
   ['topspeed-afterburner','Τελική με afterburner','km/h'],
   ['acceleration','Επιτάχυνση','km/h/s'],
   ['acceleration-afterburner','Επιτάχυνση με afterburner','km/h/s'],
   ['climbspeed','Ταχύτητα ανόδου','km/h'],
   ['afterburnerfuel','Καύσιμο afterburner','',0,1],
   ['fuelregenerationtime','Αναπλήρωση καυσίμου','s',1,1]]],
 ['Ευελιξία',[
   ['optimalturnrate','Ρυθμός στροφής (ideal)','°/s',0,1],
   ['optimalturningspeed','Ideal turn speed','km/h'],
   ['optimalturningrange','Εύρος ideal στροφής','km/h'],
   ['highspeedturnrate','Στροφή σε τελική','°/s',0,1],
   ['rollrate','Roll rate','°/s'],
   ['turnreponsiveness','Απόκριση στροφής','',0,1],
   ['stallspeed','Stall speed','km/h',1]]],
 ['Αντίμετρα',[
   ['flarecount','Flares',''],
   ['flarecooldown','Flare cooldown','s',1,2],
   ['flareduration','Διάρκεια flare','s',0,2]]],
 ['Αισθητήρες',[
   ['detectionrange','Εμβέλεια εντοπισμού','km',0,1],
   ['radarrange','Εμβέλεια ραντάρ','km',0,1],
   ['radarcone','Κώνος ραντάρ','°'],
   ['lockwarningrange','Προειδοποίηση lock','km',0,1],
   ['missilewarningrange','Προειδοποίηση πυραύλου','km',0,1]]]
];
// game upgrade stat -> app stats
var SMAP = {
  stat_max_hp:['health'], stat_max_speed:['topspeed','topspeed-afterburner'], stat_max_speed_na:['topspeed'],
  stat_afterburner_speed:['topspeed-afterburner'], stat_acceleration:['acceleration','acceleration-afterburner'],
  stat_acceleration_na:['acceleration'], stat_afterburner_acceleration:['acceleration-afterburner'],
  stat_afterburner_fuel:['afterburnerfuel'], stat_fuel_regen:['fuelregenerationtime'],
  stat_simple_turn_rate:['optimalturnrate','highspeedturnrate'], stat_simple_roll_rate:['rollrate'],
  stat_turn_response:['turnreponsiveness'], stat_simple_corner_speed:['optimalturningrange'],
  stat_climb_speed:['climbspeed'], stat_detection_range:['detectionrange'], stat_radar_range:['radarrange'],
  stat_radar_arc:['radarcone'], stat_flare_duration:['flareduration'], stat_flare_cooldown:['flarecooldown'],
  stat_lock_warning_range:['lockwarningrange'], stat_missile_warning_range:['missilewarningrange']
};
var WM_MIS = {stat_damage:'damage', stat_missile_speed:'speed', stat_lock_time:'lockTime', stat_lock_angle:'lockAngle', stat_lock_range:'rangeValue'};
var WM_CAN = {stat_damage:'maxDamage', stat_overheat_time:'overheatTime', stat_ideal_range_cannon:'idealRange'};
var WM_ROC = {stat_damage:'damage', stat_hit_radius:'blastRadius', stat_ideal_range_rocket:'rangeValue'};
var MIS_GUID = {'missile-ir':['Heat-seeking'],'missile-sar':['Manual'],'missile-ar':['Radar','Hunter','Advanced Hunter'],'missile-br':['Beam-riding']};

// ---------- upgrades data (bundled or live-updated) ----------
function trimCMS(d){
  if(d.result) d = d.result.data.cmsSnapshotLocale;
  var gl = {};
  (d.upgradeStatGlossary||[]).forEach(function(g){ gl[g.key]=[g.name,g.positiveIsBenefit,g.description]; });
  return {snapshot:d.snapshotId, version:d.version, glossary:gl, planes:(d.planeUpgrades||[]).map(function(p){
    return {id:p.familyId, name:((p.aircraftDesignation||'')+' '+p.aircraftName).trim(), tracks:p.upgradeTracks.map(function(t){
      return {name:t.trackName||t.name, cat:t.category, color:t.color, nodes:t.upgradeNodes.map(function(n){
        return {l:n.level, v:n.variant, r:n.levelReq, n:n.name, s:n.stats.map(function(s){return [s.key,s.value];})};
      })};
    })};
  })};
}
try{
  if(hasGA('getUpdate')){ var raw = GA.getUpdate(); if(raw && raw.length>1000){ var t = trimCMS(JSON.parse(raw)); if(t.planes.length>=30) U = t; } }
}catch(e){}

var tok = function(s){ return s.toLowerCase().replace(/[^a-z0-9.\s/-]/g,' ').split(/\s+/).filter(Boolean).sort().join(' '); };
function linkUpgrades(){
  var byTok = {}; U.planes.forEach(function(u){ byTok[tok(u.name)] = u; });
  P.forEach(function(p){ p.upg = byTok[tok(p.name)] || null; });
}
linkUpgrades();

var RANGE = {};
GROUPS.forEach(function(g){g[1].forEach(function(s){
  var vals = P.map(function(p){return p.stats[s[0]];}).filter(function(v){return v!=null;});
  RANGE[s[0]] = {max:Math.max.apply(null,vals), min:Math.min.apply(null,vals), vals:vals};
});});

// ---------- state ----------
var state = {role:'Όλα', q:'', plane:null, cond:false};
var sv = {};
try{ sv = JSON.parse(localStorage.getItem('ga_builds2')||'{}'); }catch(e){ sv = {}; }
function newBuild(){ return {level:20, tracks:{}, slots:[{mod:'',lvl:5},{mod:'',lvl:5}], cond:false}; }
var B = newBuild();
function saveBuild(){ try{ sv[state.plane.name]=B; localStorage.setItem('ga_builds2', JSON.stringify(sv)); }catch(e){} }

// ---------- list ----------
function renderRoles(){
  var roles = ['Όλα'].concat(Object.keys(ROLE_GR));
  $('#roles').innerHTML = roles.map(function(r){
    return '<button class="chip'+(r===state.role?' on':'')+'" data-r="'+esc(r)+'">'+esc(ROLE_GR[r]||r)+'</button>';
  }).join('');
}
function renderList(){
  var q = state.q.trim().toLowerCase();
  var list = P.filter(function(p){ return (state.role==='Όλα' || p.role===state.role) && (!q || p.name.toLowerCase().indexOf(q)>=0); });
  $('#planes').innerHTML = list.map(function(p){
    return '<div class="card" data-n="'+esc(p.name)+'"><img loading="lazy" src="img/'+esc(p.img)+'" alt="">'+
      '<div class="n">'+esc(p.name)+'</div><div class="r"><span>'+esc(ROLE_GR[p.role]||p.role)+'</span>'+
      '<span class="lvl">Hangar '+p.hangar+'</span></div></div>';
  }).join('') || '<div class="empty" style="padding:20px">Δεν βρέθηκε αεροπλάνο.</div>';
  $('#count').innerHTML = P.length+' αεροπλάνα · '+M.length+' mods · upgrades v'+esc(U.version)+
    (hasGA('updateData')?'<br><button id="upd" class="chip" style="margin-top:10px">⟳ Ενημέρωση upgrades από playmetalstorm.com</button>':'');
}

// ---------- upgrades helpers ----------
function trackState(cat){ return B.tracks[cat] || (B.tracks[cat]={lvl:0,v:{}}); }
function nodesAt(t,l){ return t.nodes.filter(function(n){return n.l===l;}); }
function maxLevelOf(t){ var m=0; t.nodes.forEach(function(n){ if(n.l>m) m=n.l; }); return m; }
function reqOf(t,l){ var n=nodesAt(t,l)[0]; return n?n.r:99; }
function chosenNodes(t){
  if(t.cat==='aircraft') return t.nodes.filter(function(n){ return n.l<=B.level; });
  var ts = trackState(t.cat), out=[];
  for(var l=1;l<=ts.lvl;l++){
    var ns = nodesAt(t,l); if(!ns.length) continue;
    var pick = ns.filter(function(n){return n.v===(ts.v[l]||'a');})[0] || ns[0];
    out.push(pick);
  }
  return out;
}
function clampTracks(){
  var u = state.plane.upg; if(!u) return;
  u.tracks.forEach(function(t){
    if(t.cat==='aircraft') return;
    var ts = trackState(t.cat);
    while(ts.lvl>0 && reqOf(t,ts.lvl)>B.level) ts.lvl--;
  });
}
function upgradeSums(p){
  var air = {}, other = {}, weap = [];
  if(!p.upg) return {air:air, other:other, weap:weap};
  p.upg.tracks.forEach(function(t){
    var sums = {};
    chosenNodes(t).forEach(function(n){ n.s.forEach(function(s){ sums[s[0]] = (sums[s[0]]||0)+s[1]; }); });
    if(AIR_CATS[t.cat]){
      Object.keys(sums).forEach(function(k){
        if(SMAP[k]) SMAP[k].forEach(function(st){ air[st]=(air[st]||0)+sums[k]; });
        else other[k]=(other[k]||0)+sums[k];
      });
    } else weap.push({t:t, sums:sums});
  });
  return {air:air, other:other, weap:weap};
}
function glName(k){ return (U.glossary[k]||[k])[0]; }
function glGood(k,v){ var g=U.glossary[k]; var pos = g?g[1]:true; return pos ? v>0 : v<0; }
function pctChip(k,v){ return '<span class="pc '+(glGood(k,v)?'d-up':'d-down')+'">'+esc(glName(k))+' '+(v>=0?'+':'−')+Math.abs(v*100).toFixed(1).replace(/\.0$/,'')+'%</span>'; }

// ---------- stat calculation ----------
function modById(id){ for(var i=0;i<M.length;i++) if(M[i].id===id) return M[i]; return null; }
function slotOpen(i){ return B.level >= (i===0?16:20); }
function activeSlots(){ return B.slots.filter(function(s,i){ return slotOpen(i) && s.mod; }); }
function compute(p){
  var base = p.stats, up = upgradeSums(p), lvl = {}, perm = {}, cond = {}, hints = {};
  Object.keys(base).forEach(function(k){
    if(base[k]==null) return;
    lvl[k] = base[k]*(1+(up.air[k]||0));
    perm[k] = lvl[k]; cond[k] = 0;
  });
  activeSlots().forEach(function(sl){
    var m = modById(sl.mod); if(!m) return;
    var v = m.levels[sl.lvl-1];
    m.effects.forEach(function(e){
      e.stats.forEach(function(k){
        var b = lvl[k]; if(b==null) return;
        var nv;
        if(e.pct) nv = b*(1+e.pct*v/100);
        else if(e.fixed) nv = b*(1+e.fixed/100);
        else if(e.usage) nv = b/(1-v/100);
        else if(e.add) nv = b+e.add;
        else if(e.ehp) nv = b/(1-v/100);
        else if(e.flat) nv = b+v;
        if(nv==null) return;
        if(e.cond){ cond[k] += nv-b; (hints[k]=hints[k]||[]).push(m.name+': '+fmtD(nv-b,k)+' ('+e.cond+')'); }
        else perm[k] += nv-b;
      });
    });
  });
  return {lvl:lvl, perm:perm, cond:cond, hints:hints, up:up};
}
function decOf(k){ var d=0; GROUPS.forEach(function(g){g[1].forEach(function(s){ if(s[0]===k) d=s[4]||0; });}); return d; }
function fmt(v,k){ if(v==null) return '–'; var d=decOf(k); return (+(v*uf(UN[k])).toFixed(d)).toString(); }
function fmtD(d,k){ return (d>=0?'+':'−')+fmt(Math.abs(d),k); }
function rankOf(k,v,lower){ var better=0; RANGE[k].vals.forEach(function(x){ if(lower ? x<v-1e-9 : x>v+1e-9) better++; }); return better+1; }

// ---------- detail ----------
function openPlane(name, push){
  var p = P.filter(function(x){return x.name===name;})[0]; if(!p) return;
  state.plane = p;
  B = sv[p.name] ? JSON.parse(JSON.stringify(sv[p.name])) : newBuild();
  if(!B.tracks) B.tracks = {};
  state.cond = !!B.cond;
  if(push) history.pushState({p:name},'','#'+encodeURIComponent(name));
  show('detail'); renderDetail(); window.scrollTo(0,0);
}
function show(v){
  $('#list-view').classList.toggle('hidden', v!=='list');
  $('#detail-view').classList.toggle('hidden', v!=='detail');
  $('#back').classList.toggle('hidden', v!=='detail');
}
function slotHTML(i){
  var sl = B.slots[i], other = B.slots[1-i], need = i===0?16:20;
  if(!slotOpen(i)) return '<div class="slot locked"><div class="lab"><span>Slot '+(i+1)+'</span><span>🔒 level '+need+'</span></div><div class="mdesc">Ανέβασε το αεροπλάνο στο level '+need+' για να ξεκλειδώσει.</div></div>';
  var otherType = slotOpen(1-i) ? (modById(other.mod)||{}).type : null;
  var opts = '<option value="">— Χωρίς mod —</option>';
  Object.keys(TYPE_GR).forEach(function(t){
    var ms = M.filter(function(m){return m.type===t;});
    opts += '<optgroup label="'+TYPE_GR[t]+(t===otherType?' (ήδη στο άλλο slot)':'')+'">'+ms.map(function(m){
      return '<option value="'+m.id+'"'+(m.id===sl.mod?' selected':'')+(t===otherType?' disabled':'')+'>'+esc(m.name)+'</option>';
    }).join('')+'</optgroup>';
  });
  var m = modById(sl.mod), extra = '';
  if(m){
    extra = '<div class="levels">'+[1,2,3,4,5].map(function(l){
      return '<button data-slot="'+i+'" data-lvl="'+l+'" class="'+(l===sl.lvl?'on':'')+'">Lv '+l+'</button>';
    }).join('')+'</div><div class="mdesc"><span class="mtype">'+TYPE_GR[m.type]+'</span> '+esc(m.desc)+'</div>';
  }
  return '<div class="slot"><div class="lab"><span>Slot '+(i+1)+'</span><span>ξεκλειδώνει στο level '+need+'</span></div>'+
    '<select data-slot="'+i+'">'+opts+'</select>'+extra+'</div>';
}
function noteFor(m,lvl){ var i=lvl-1; return (m.note||'').replace('{v}',m.levels[i]).replace('{v2}',(m.levels2||[])[i]).replace('{v3}',(m.levels3||[])[i]); }

function trackHTML(t){
  var ts = trackState(t.cat), mx = maxLevelOf(t), cols = '';
  for(var l=1;l<=mx;l++){
    var ns = nodesAt(t,l), req = ns[0].r, locked = req>B.level;
    cols += '<div class="tcol'+(locked?' lk':'')+'"><div class="tl">'+l+'</div>'+ns.map(function(n){
      var on = l<=ts.lvl && (ts.v[l]||'a')===n.v;
      return '<button class="node'+(on?' on':'')+(ns.length>1?' ab':'')+'" data-cat="'+esc(t.cat)+'" data-nl="'+l+'" data-nv="'+n.v+'"'+(locked?' disabled':'')+'>'+(ns.length>1?n.v.toUpperCase():'●')+'</button>';
    }).join('')+'<div class="tr">'+(locked?'🔒':'')+'L'+req+'</div></div>';
  }
  var chosen = chosenNodes(t), sums = {};
  chosen.forEach(function(n){ n.s.forEach(function(s){ sums[s[0]]=(sums[s[0]]||0)+s[1]; }); });
  var chips = Object.keys(sums).filter(function(k){return Math.abs(sums[k])>1e-9;}).map(function(k){return pctChip(k,sums[k]);}).join('');
  var det = chosen.map(function(n){
    return '<div class="nd"><b>'+n.l+(nodesAt(t,n.l).length>1?n.v.toUpperCase():'')+'</b> '+esc(n.n)+' <span>'+n.s.map(function(s){return pctChip(s[0],s[1]);}).join(' ')+'</span></div>';
  }).join('');
  return '<div class="track" style="--tc:'+esc(t.color||'#f2c14e')+'"><div class="th"><span>'+esc(TRACK_GR[t.cat]||t.name)+'</span><span class="tlv">'+ts.lvl+'/'+mx+'</span></div>'+tbtns(t)+
    '<div class="tgrid">'+cols+'</div>'+
    (chips?'<div class="chipsum">'+chips+'</div>':'<div class="mdesc">Πάτα στα κουτάκια για να διαλέξεις upgrades. Από το level 5 και μετά διαλέγεις A ή B.</div>')+
    (det?'<details><summary>Τι έχεις διαλέξει</summary>'+det+'</details>':'')+'</div>';
}

function renderDetail(){
  var p = state.plane;
  clampTracks();
  var r = compute(p), anyCond = false;
  Object.keys(r.cond).forEach(function(k){ if(r.cond[k]) anyCond = true; });

  var statsHTML = '';
  GROUPS.forEach(function(g){
    statsHTML += '<div class="grp">'+g[0]+'</div>';
    g[1].forEach(function(s){
      var k=s[0], unit=s[2], lower=!!s[3], b=p.stats[k]; if(b==null) return;
      var lv = r.lvl[k], pv = r.perm[k], cv = r.cond[k]||0, fin = pv + (state.cond?cv:0);
      var mx = RANGE[k].max*1.6, w = function(v){return Math.max(0,Math.min(100,v/mx*100));};
      var good = function(d){ return lower ? d<0 : d>0; };
      var seg = function(a,c,cls){ if(Math.abs(c-a)<1e-9) return ''; var lo=Math.min(a,c), hi=Math.max(a,c); return '<i class="'+cls+'" style="left:'+w(lo)+'%;width:'+(w(hi)-w(lo))+'%"></i>'; };
      var bars = '<i class="b" style="width:'+w(Math.min(b,lv,pv))+'%"></i>';
      bars += seg(b,lv, good(lv-b)?'u':'l');
      bars += seg(lv,pv, good(pv-lv)?'g':'l');
      if(state.cond && cv) bars += seg(pv,pv+cv,'c');
      var dShown = fin-b, delta='';
      if(Math.abs(dShown)>1e-9){
        var pct = dShown/b*100;
        delta = ' <span class="'+(good(dShown)?'d-up':'d-down')+'">'+fmtD(dShown,k)+' ('+(pct>=0?'+':'−')+Math.abs(pct).toFixed(0)+'%)</span>';
      }
      var hint = (!state.cond && r.hints[k]) ? '<div class="hint">⚡ '+r.hints[k].map(esc).join(' · ')+'</div>' : '';
      statsHTML += '<div class="stat"><div class="row"><span>'+s[1]+(lower?' <small style="color:var(--mute)">(↓ καλύτερο)</small>':'')+
        '<span class="rank">#'+rankOf(k,fin,lower)+'/'+P.length+'</span></span><span class="v">'+
        (Math.abs(dShown)>1e-9 ? '<small>'+fmt(b,k)+' → </small>':'')+fmt(fin,k)+' <small>'+ul(unit)+'</small>'+delta+'</span></div>'+
        '<div class="bar">'+bars+'</div>'+hint+'</div>';
    });
  });
  var otherKeys = Object.keys(r.up.other).filter(function(k){return Math.abs(r.up.other[k])>1e-9;});
  if(otherKeys.length) statsHTML += '<div class="grp">Άλλα από upgrades</div><div class="chipsum">'+otherKeys.map(function(k){return pctChip(k,r.up.other[k]);}).join('')+'</div>';

  var fx = activeSlots().map(function(sl){
    var m = modById(sl.mod); if(!m) return '';
    return '<div class="fx"><b>'+esc(m.name)+' Lv'+sl.lvl+'</b> — '+esc(noteFor(m, sl.lvl) || m.desc)+'</div>';
  }).join('');

  // ---- weapons ----
  var tgt = null;
  activeSlots().forEach(function(sl){ var m=modById(sl.mod); if(m && m.missiles) tgt = {s:m.levels[sl.lvl-1], a:m.levels2[sl.lvl-1]}; });
  var weapSum = function(kind, item){
    var out = {};
    r.up.weap.forEach(function(wt){
      var c = wt.t.cat, hit = false;
      if(kind==='m' && c.indexOf('missile')===0){
        var g = MIS_GUID[c]; hit = g ? g.indexOf(item.guidance)>=0 : false;
        if(!hit && c!=='missile-ir' && item.guidance!=='Heat-seeking' && !r.up.weap.some(function(x){var gg=MIS_GUID[x.t.cat]; return gg && gg.indexOf(item.guidance)>=0;})) hit = true;
      }
      if(kind==='c' && c.indexOf('cannons')===0) hit = c.indexOf((item.type||'').toLowerCase())>=0;
      if(kind==='r' && c==='rockets') hit = true;
      if(hit) Object.keys(wt.sums).forEach(function(k){ out[k]=(out[k]||0)+wt.sums[k]; });
    });
    return out;
  };
  var cell = function(base, sum, key, suffix, dec, extraMul){
    if(base==null || base==='') return '–';
    var mul = (1+(sum[key]||0))*(extraMul||1);
    var cf=suffix==='km'?uf('km'):1, lab=suffix==='km'?ul('km'):suffix;
    if(Math.abs(mul-1)<1e-9) return (cf===1?base:+(base*cf).toFixed(dec))+lab;
    var v = base*mul, good = glGood(key, mul-1);
    return '<span class="'+(good?'d-up':'d-down')+'">'+(+(v*cf).toFixed(dec))+lab+'</span>';
  };
  var w = '';
  if(p.missiles.length){
    w += '<table class="wtable"><tr><th>Πύραυλος</th><th>×</th><th>Ζημιά</th><th>Εμβ.</th><th>Lock</th><th>Γωνία</th></tr>'+
      p.missiles.map(function(m){
        var s = weapSum('m',m);
        return '<tr><td>'+esc(m.guidance)+'<br><small style="color:var(--mute)">'+esc(m.rangeType)+'</small></td><td>'+(m.quantity||'–')+'</td><td>'+
          cell(m.damage,s,'stat_damage','',0)+'</td><td>'+cell(m.rangeValue,s,'stat_lock_range','km',1)+'</td><td>'+
          cell(m.lockTime,s,'stat_lock_time','s',2, tgt?1/(1+tgt.s/100):1)+'</td><td>'+cell(m.lockAngle,s,'stat_lock_angle','°',1, tgt?(1+tgt.a/100):1)+'</td></tr>';
      }).join('')+'</table>';
  }
  if(p.cannons.length){
    w += '<table class="wtable" style="margin-top:8px"><tr><th>Κανόνι</th><th>Max dmg</th><th>Ideal εμβ.</th><th>Overheat</th><th>AP</th></tr>'+
      p.cannons.map(function(c){ var s = weapSum('c',c);
        return '<tr><td>'+esc(c.type)+'</td><td>'+cell(c.maxDamage,s,'stat_damage','',0)+'</td><td>'+cell(c.idealRange,s,'stat_ideal_range_cannon','km',2)+'</td><td>'+cell(c.overheatTime,s,'stat_overheat_time','s',2)+'</td><td>'+esc(c.armorPiercing||'–')+'</td></tr>';}).join('')+'</table>';
  }
  if(p.rockets.length){
    w += '<table class="wtable" style="margin-top:8px"><tr><th>Ρουκέτες</th><th>×</th><th>Ζημιά</th><th>Εμβ.</th><th>Blast</th></tr>'+
      p.rockets.map(function(c){ var s = weapSum('r',c);
        return '<tr><td>'+esc(c.type)+'</td><td>'+(c.quantity||'–')+'</td><td>'+cell(c.damage,s,'stat_damage','',0)+'</td><td>'+cell(c.rangeValue,s,'stat_ideal_range_rocket','km',1)+'</td><td>'+cell(c.blastRadius,s,'stat_hit_radius','m',1)+'</td></tr>';}).join('')+'</table>';
  }
  var wsum = r.up.weap.map(function(wt){
    var ks = Object.keys(wt.sums).filter(function(k){return Math.abs(wt.sums[k])>1e-9;});
    if(!ks.length) return '';
    return '<div class="wsum"><b>'+esc(wt.t.name)+'</b><div class="chipsum">'+ks.map(function(k){return pctChip(k,wt.sums[k]);}).join('')+'</div></div>';
  }).join('');

  var ab = function(a,title){
    if(!a) return '';
    return '<div class="ab"><div class="t">'+esc(a.name)+'<small>'+title+'</small></div><div class="dsc">'+esc(a.desc)+'</div>'+
      (a.levels.length?'<div class="lv">'+a.levels.map(function(l,i){return '<span>Lv'+(i+1)+': '+esc(l)+'</span>';}).join('')+'</div>':'')+'</div>';
  };
  var pip = function(n){ var s=''; for(var i=0;i<5;i++) s+= i<n?'■':'□'; return s; };

  // ---- upgrades panel ----
  var upHTML;
  if(p.upg){
    var sys = p.upg.tracks.filter(function(t){return t.cat!=='aircraft';});
    upHTML = '<section class="panel"><h2>Level & Upgrades</h2>'+
      '<div class="lvlrow"><span>Level αεροπλάνου</span><b id="lvlv">'+B.level+'</b></div>'+
      '<input type="range" id="lvl" min="1" max="20" step="1" value="'+B.level+'">'+
      '<div class="mdesc">Το level ανεβάζει από μόνο του τη ζωή του αεροπλάνου (Aircraft track) και ξεκλειδώνει τα upgrades και τα slots των mods (16, 20).</div>'+
      '<div class="qbtns"><button id="upmaxa">Όλα A</button><button id="upmaxb">Όλα B</button><button id="upnone">Καθαρισμός</button></div>'+
      sys.map(trackHTML).join('')+'</section>';
  } else {
    upHTML = '<section class="panel"><h2>Level & Upgrades</h2><div class="empty">Δεν υπάρχουν δεδομένα upgrades για αυτό το αεροπλάνο στο playmetalstorm.com.</div></section>';
  }

  $('#detail-view').innerHTML =
    '<div class="dhead"><img src="img/'+esc(p.img)+'" alt=""><h1>'+esc(p.name)+'</h1>'+
    '<div class="sub">'+esc(ROLE_GR[p.role]||p.role)+' · Hangar level '+p.hangar+' · Δυσκολία '+p.difficulty+'/5</div>'+
    '<div class="pips"><span>Αντοχή <b>'+pip(p.ratings.durability)+'</b></span><span>Ταχύτητα <b>'+pip(p.ratings.speed)+'</b></span><span>Ευελιξία <b>'+pip(p.ratings.agility)+'</b></span></div>'+
    (p.traits.length?'<div class="tags">'+p.traits.map(function(t){return '<span class="tag">'+esc(t)+'</span>';}).join('')+'</div>':'')+'</div>'+
    upHTML+
    '<section class="panel"><h2>Mods</h2>'+slotHTML(0)+slotHTML(1)+
      (anyCond||state.cond?'<label class="toggle"><span>Υπολογισμός με τα bonus υπό συνθήκη<br><small style="color:var(--mute)">π.χ. κοντά στο έδαφος, καύσιμο κάτω από 50%</small></span><span class="sw"><input type="checkbox" id="cond"'+(state.cond?' checked':'')+'><span></span></span></label>':'')+
      (B.slots[0].mod||B.slots[1].mod?'<button class="reset" id="reset">Αφαίρεση mods</button>':'')+
    '</section>'+
    '<section class="panel"><h2>Στατιστικά</h2>'+
      '<div class="legend"><span><i style="background:var(--blue2)"></i>Βάση (wiki)</span><span><i style="background:var(--lvl)"></i>Level & upgrades</span><span><i style="background:var(--up)"></i>Mods</span><span><i style="background:var(--down)"></i>Χειροτέρευση</span><span><i style="background:var(--cond)"></i>Υπό συνθήκη</span></div>'+
      statsHTML+'</section>'+
    '<section class="panel"><h2>Εφέ mods</h2>'+(fx||'<div class="empty">Διάλεξε mods για να δεις τα εφέ τους.</div>')+'</section>'+
    (w||wsum?'<section class="panel"><h2>Οπλισμός</h2>'+w+(wsum?'<div style="margin-top:10px">'+wsum+'</div>':'')+'<div class="mdesc">Χρωματιστές τιμές: μαζί με τα upgrades όπλων'+(tgt?' και το Improved Targeting':'')+'.</div></section>':'')+
    ((p.passive||p.special)?'<section class="panel"><h2>Ικανότητες</h2>'+ab(p.special,'Special')+ab(p.passive,'Passive')+'</section>':'')+
    '<div class="foot">GREEK ARROWS · ΑΙΕΝ ΥΨΙΚΡΑΤΕΙΝ<br>Βασικά στατιστικά: metalstorm.wiki.gg · Upgrades: playmetalstorm.com (v'+esc(U.version)+')</div>';
}

function setAll(v){
  var u = state.plane.upg; if(!u) return;
  u.tracks.forEach(function(t){
    if(t.cat==='aircraft') return;
    var ts = trackState(t.cat); ts.v = {};
    if(v===null){ ts.lvl = 0; return; }
    var mx = maxLevelOf(t), l = 0;
    while(l<mx && reqOf(t,l+1)<=B.level) l++;
    ts.lvl = l;
    for(var i=1;i<=mx;i++) if(nodesAt(t,i).some(function(n){return n.v===v;})) ts.v[i]=v;
  });
}

// ---------- events ----------
document.addEventListener('click', function(e){
  var t = e.target.closest('[data-r],[data-n],[data-lvl],[data-nl],#back,#reset,#replay,#upd,#upmaxa,#upmaxb,#upnone');
  if(!t) return;
  if(t.dataset.r){ state.role = t.dataset.r; renderRoles(); renderList(); }
  else if(t.dataset.n){ openPlane(t.dataset.n, true); }
  else if(t.dataset.lvl){ B.slots[+t.dataset.slot].lvl = +t.dataset.lvl; saveBuild(); renderDetail(); }
  else if(t.dataset.nl){
    var ts = trackState(t.dataset.cat), l = +t.dataset.nl, v = t.dataset.nv;
    if(ts.lvl===l && (ts.v[l]||'a')===v) ts.lvl = l-1;
    else { ts.lvl = l; ts.v[l] = v; }
    saveBuild(); renderDetail();
  }
  else if(t.id==='upmaxa'){ setAll('a'); saveBuild(); renderDetail(); }
  else if(t.id==='upmaxb'){ setAll('b'); saveBuild(); renderDetail(); }
  else if(t.id==='upnone'){ setAll(null); saveBuild(); renderDetail(); }
  else if(t.id==='back'){ history.back(); }
  else if(t.id==='reset'){ B.slots=[{mod:'',lvl:5},{mod:'',lvl:5}]; state.cond=false; B.cond=false; saveBuild(); renderDetail(); }
  else if(t.id==='upd'){ t.textContent='Λήψη…'; t.disabled=true; GA.updateData(); }
});
document.addEventListener('change', function(e){
  var t = e.target;
  if(t.matches('select[data-slot]')){ B.slots[+t.dataset.slot].mod = t.value; saveBuild(); renderDetail(); }
  else if(t.id==='cond'){ state.cond = B.cond = t.checked; saveBuild(); renderDetail(); }
  else if(t.id==='lvl'){ B.level = +t.value; saveBuild(); var y=window.scrollY; renderDetail(); window.scrollTo(0,y); }
});
document.addEventListener('input', function(e){ if(e.target.id==='lvl'){ var o=$('#lvlv'); if(o) o.textContent=e.target.value; } });
$('#search').addEventListener('input', function(e){ state.q = e.target.value; renderList(); });
window.addEventListener('popstate', function(){
  var h = decodeURIComponent(location.hash.slice(1));
  if(h) openPlane(h,false); else show('list');
});
window.gaUpdateDone = function(ok, msg){
  if(ok){
    try{ var t = trimCMS(JSON.parse(GA.getUpdate())); if(t.planes.length>=30){ U = t; linkUpgrades(); } else ok=false; }catch(e){ ok=false; }
  }
  renderList();
  var b = $('#upd'); if(b) b.textContent = ok ? '✓ Ενημερώθηκε (v'+U.version+')' : '✗ Αποτυχία ενημέρωσης'+(msg?': '+msg:'');
};


// ===== i18n, units, saved builds =====
var I18=window.GA_I18N;
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lss(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var LANG=ls('ga_lang')==='en'?'en':'gr', UNIT=ls('ga_unit')||'kmh', UNITS=['kmh','mph','kn'];
var UF={kmh:1,mph:0.621371,kn:0.539957}; if(!UF[UNIT]) UNIT='kmh';
var UN={}; GROUPS.forEach(function(g){g[1].forEach(function(s){UN[s[0]]=s[2];});});
function uf(u){ return (u==='km/h'||u==='km/h/s'||u==='km')?UF[UNIT]:1; }
function ul(u){ var m={'km/h':['km/h','mph','kn'],'km/h/s':['km/h/s','mph/s','kn/s'],'km':['km','mi','nm']}[u]; return m?m[UNITS.indexOf(UNIT)]:u; }
function applyLang(root){
  root=root||document.body;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,a=[];
  while((n=w.nextNode())) a.push(n);
  a.forEach(function(n){ if(n.__g===undefined){ if(!I18.GRX.test(n.nodeValue)) return; n.__g=n.nodeValue; }
    var v=LANG==='en'?I18.trs(n.__g):n.__g; if(n.nodeValue!==v) n.nodeValue=v; });
  [].forEach.call(root.querySelectorAll('[placeholder],[aria-label],[label]'),function(el){
    ['placeholder','aria-label','label'].forEach(function(at){ var k='__g_'+at;
      if(el[k]===undefined){ var x=el.getAttribute(at); if(x==null||!I18.GRX.test(x)) return; el[k]=x; }
      el.setAttribute(at, LANG==='en'?I18.trs(el[k]):el[k]); }); });
}
function syncBtns(){ $('#lang').textContent=LANG==='en'?'GR':'EN'; $('#unit').textContent=['km/h','mph','kn'][UNITS.indexOf(UNIT)]; document.documentElement.lang=LANG==='en'?'en':'el'; }
function detailOpen(){ return state.plane && !$('#detail-view').classList.contains('hidden'); }
function refresh(){ syncBtns(); renderRoles(); renderList(); if(detailOpen()) renderDetail(); applyLang(document.body); }

function tbtns(t){
  if(!t.nodes.some(function(n){return n.v==='b';})) return '';
  var c=esc(t.cat);
  return '<div class="qbtns sm"><button data-ta="a" data-tc="'+c+'">Όλα A</button><button data-ta="b" data-tc="'+c+'">Όλα B</button><button data-ta="n" data-tc="'+c+'">Καθαρισμός</button></div>';
}
function setTrack(t,v){
  var ts=trackState(t.cat); ts.v={};
  if(v===null){ ts.lvl=0; return; }
  var mx=maxLevelOf(t), l=0; while(l<mx && reqOf(t,l+1)<=B.level) l++;
  ts.lvl=l; for(var i=1;i<=mx;i++) if(nodesAt(t,i).some(function(n){return n.v===v;})) ts.v[i]=v;
}

var SB={}, SBOPEN=false; try{ SB=JSON.parse(ls('ga_saved3')||'{}')||{}; }catch(e){ SB={}; }
function persistSB(){ lss('ga_saved3',JSON.stringify(SB)); }
function allSB(){ return Object.keys(SB).map(function(k){return SB[k];}).sort(function(a,b){return b.ts-a.ts;}); }
function savedFor(n){ return allSB().filter(function(b){return b.plane===n;}); }
function loadSB(id){ var b=SB[id]; if(!b) return; B=Object.assign(newBuild(),JSON.parse(JSON.stringify(b.build))); if(!B.tracks) B.tracks={}; state.cond=!!B.cond; saveBuild(); renderDetail(); window.scrollTo(0,0); }
function savedHTML(){
  var L=savedFor(state.plane.name);
  return '<section class="panel"><h2>Αποθηκευμένα builds</h2><div class="saverow"><input id="bname" placeholder="Όνομα build…" maxlength="40"><button class="chip" id="bsave">Αποθήκευση</button></div>'+
    (L.length?L.map(function(b){ return '<div class="sb"><span><b>'+esc(b.name)+'</b> <small>· L'+b.build.level+'</small></span><span><button class="chip" data-sl="'+b.id+'">Φόρτωση</button><button class="chip" data-sd="'+b.id+'">✕</button></span></div>'; }).join(''):'<div class="empty">Δεν υπάρχουν αποθηκευμένα builds για αυτό το αεροπλάνο.</div>')+'</section>';
}
function renderSaved(){
  var L=allSB();
  $('#saved').innerHTML='<details class="panel" id="sbd"'+(SBOPEN?' open':'')+'><summary>Αποθηκευμένα builds ('+L.length+')</summary>'+
    (L.length?L.map(function(b){ return '<div class="sb"><span><b>'+esc(b.name)+'</b> <small>· '+esc(b.plane)+' · L'+b.build.level+'</small></span><span><button class="chip" data-so="'+b.id+'">Άνοιγμα</button><button class="chip" data-sd="'+b.id+'">✕</button></span></div>'; }).join(''):'<div class="empty">Δεν έχεις αποθηκεύσει builds ακόμα.</div>')+
    '<div class="sb"><span><button class="chip" id="bexp">Εξαγωγή αρχείου</button> <button class="chip" id="bimpb">Εισαγωγή αρχείου</button></span></div></details>';
}

var _rr=renderRoles,_rl=renderList,_rd=renderDetail;
renderRoles=function(){ _rr(); applyLang($('#roles')); };
renderList=function(){ _rl(); renderSaved(); applyLang($('#list-view')); };
renderDetail=function(){
  _rd();
  var v=$('#detail-view'), ps=[].slice.call(v.querySelectorAll(':scope>section.panel'));
  var wrap=document.createElement('div'), L=document.createElement('div'), R=document.createElement('div'), tmp=document.createElement('div');
  wrap.className='cols'; L.className='colL'; R.className='colR';
  ps.forEach(function(p,i){ (i<2?L:R).appendChild(p); });
  tmp.innerHTML=savedHTML(); L.appendChild(tmp.firstChild);
  wrap.appendChild(L); wrap.appendChild(R); v.insertBefore(wrap, v.querySelector(':scope>.foot'));
  applyLang(v);
};

document.addEventListener('toggle',function(e){ if(e.target.id==='sbd') SBOPEN=e.target.open; },true);
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-sl],[data-sd],[data-so],[data-ta],#bsave,#bexp,#bimpb,#lang,#unit'); if(!t) return;
  var after=function(){ persistSB(); renderSaved(); applyLang($('#saved')); };
  if(t.id==='lang'){ LANG=LANG==='en'?'gr':'en'; lss('ga_lang',LANG); refresh(); }
  else if(t.id==='unit'){ UNIT=UNITS[(UNITS.indexOf(UNIT)+1)%3]; lss('ga_unit',UNIT); refresh(); }
  else if(t.id==='bsave'){
    var nm=($('#bname').value||'').trim()||('Build '+(savedFor(state.plane.name).length+1)), id='b'+Date.now().toString(36);
    SB[id]={id:id,plane:state.plane.name,name:nm,ts:Date.now(),build:JSON.parse(JSON.stringify(B))}; after(); renderDetail();
  }
  else if(t.id==='bexp'){
    var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(allSB(),null,1)],{type:'application/json'})); a.download='greek-arrows-builds.json'; a.click();
  }
  else if(t.id==='bimpb'){ $('#bimp').click(); }
  else if(t.dataset.sd){ delete SB[t.dataset.sd]; after(); if(detailOpen()) renderDetail(); }
  else if(t.dataset.so){ var b=SB[t.dataset.so]; if(b){ openPlane(b.plane,true); loadSB(b.id); } }
  else if(t.dataset.sl){ loadSB(t.dataset.sl); }
  else if(t.dataset.ta){
    var tr=state.plane.upg.tracks.filter(function(x){return x.cat===t.dataset.tc;})[0];
    if(tr){ setTrack(tr, t.dataset.ta==='n'?null:t.dataset.ta); saveBuild(); renderDetail(); }
  }
});
$('#bimp').addEventListener('change',function(e){
  var f=e.target.files[0]; if(!f) return; var r=new FileReader();
  r.onload=function(){ try{
    var o=JSON.parse(r.result), n=0; o=Array.isArray(o)?o:Object.keys(o).map(function(k){return o[k];});
    o.forEach(function(b){ if(b && b.plane && b.build && typeof b.build.level==='number' && P.some(function(p){return p.name===b.plane;})){
      var id=(b.id && !SB[b.id])?b.id:'i'+Date.now().toString(36)+(n++);
      SB[id]={id:id,plane:b.plane,name:String(b.name||'Build').slice(0,40),ts:b.ts||Date.now(),build:b.build}; } });
    SBOPEN=true; persistSB(); renderSaved(); applyLang($('#saved'));
  }catch(x){} e.target.value=''; };
  r.readAsText(f);
});

renderRoles(); renderList(); syncBtns(); applyLang();

// ---- live upgrades: upgrades.json is refreshed by the GitHub Action; bundled data is the fallback ----
try{
  fetch('upgrades.json',{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var t = (j.glossary && j.planes) ? j : trimCMS(j);
    if(!t.planes || t.planes.length<30) return;
    U = t; linkUpgrades(); renderList();
    if(detailOpen()) renderDetail();
  }).catch(function(){});
}catch(e){}
var h0 = decodeURIComponent(location.hash.slice(1)); if(h0) openPlane(h0,false);
})();
