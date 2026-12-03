/* ===== Teszt és fogalomtár: rendező játék, fogalomtár, ugrás a fogalom helyére ===== */
import { $, $$, h, EN } from './util.js';

/* ---------- rendező játék: segít vagy árt? ---------- */
const SRT = [
  { k: 'j', t: 'Alapsík 2–2,5 m mélyen duzzadó agyagon', e: 'A meteorológiai határmélység alatt a víztartalom már nem változik évszakosan, így az alap nem mozog (térfogatváltozó agyag).' },
  { k: 'j', t: '1,0–1,5 m széles, kifelé lejtő járda a ház körül', e: 'A csapadékvíz nem az alapok mellett szivárog be, és az alap alatti víztartalom egyenletesebb marad (térfogatváltozó agyag).' },
  { k: 'r', t: 'Nyárfa a ház közvetlen közelében', e: 'A nagy vízigényű fa gyökere kiszívja a vizet az alapok alól, az agyag zsugorodik – akár 25 m-ről is károsíthat (térfogatváltozó agyag).' },
  { k: 'r', t: 'Részleges alápincézés duzzadó agyagon', e: 'A legrosszabb megoldás: a pincés rész mélyen, a többi sekélyen áll, így a két rész eltérően mozog (térfogatváltozó agyag).' },
  { k: 'j', t: 'Emeletenként vasbeton koszorú és födém löszön', e: 'A falsüllyedésre méretezett koszorú és födém merevíti az épületet: egy helyi roskadásnál is együtt dolgozik a szerkezet (roskadékony talaj).' },
  { k: 'j', t: 'Elárasztás és előterhelés az építés előtt', e: 'A területet elárasztják és töltést hordanak rá, így a roskadás még az építés előtt lejátszódik (roskadékony talaj).' },
  { k: 'r', t: 'Szikkasztó a ház mellett, roskadékony talajon', e: 'A tetővizet zárt csatornában, az épülettől távol kell elvezetni – a beszivárgó víz kiváltja a roskadást (roskadékony talaj).' },
  { k: 'r', t: 'Alapszélesítés, ha a roskadás mindhárom feltétele teljesül', e: 'Nem véd: ha talaj, terhelés és víz egyszerre jelen van, a talajtörés elleni biztonság növelése sem véd a hirtelen süllyedéstől (roskadékony talaj).' },
  { k: 'j', t: 'Ejtett döngölőlap egy 3 m vastag feltöltésen', e: 'Az ejtett döngölőlappal 2–4 m vastag réteg tömöríthető (vibrolappal csak 10–30 cm) (feltöltés).' },
  { k: 'r', t: 'Melléépítés egy feltöltésen álló házhoz', e: 'Kerülni kell: az új rész a régitől eltérően süllyed, a csatlakozásnál megreped (feltöltés).' },
  { k: 'j', t: 'Keskeny, sekély síkalap a tőzeg fölötti jó homokrétegben', e: 'A keskenyebb alap alatt kisebb a feszültségi határmélység, így kevesebb feszültség jut a szerves rétegre (szerves talaj).' },
  { k: 'j', t: 'Lépcsős töltésépítés ellensúlyozó padkákkal tőzegen', e: 'A következő lépcső csak akkor kerül fel, amikor az előző alatt a konszolidáció kellően előrehaladt – így épült a kaposvári elkerülő (szerves talaj).' },
  { k: 'r', t: 'Széles lemezalap a tőzeg fölötti fedőrétegen', e: 'A széles alap alatt mélyebbre jut a feszültség, nagyobb terhet kap a szerves réteg – minél keskenyebb alap kell (szerves talaj).' },
  { k: 'r', t: 'Tartós talajvízszint-süllyesztés tőzeges területen', e: 'A kiszáradó tőzeg zsugorodik és lebomlik: a terep és az épület süllyed (szerves talaj).' },
];
function sorter() {
  const host = $('#srt'); if (!host) return;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const score = h('span', { class: 'srt-score' });
  const bSol = h('button', { type: 'button', class: 'btn small' }, 'Megoldás'), bRe = h('button', { type: 'button', class: 'btn small' }, 'Újrakezdés');
  const pool = h('div', { class: 'srt-pool', 'aria-label': 'Besorolásra váró döntések' });
  const mkBin = (k, t, sub) => h('div', { class: 'srt-bin', role: 'button', tabindex: '0', 'data-k': k }, h('div', { class: 'srt-bin-h', html: `<b>${t}</b><small>${sub}</small>` }), h('div', { class: 'srt-bin-l' }));
  const binJ = mkBin('j', 'Segít', 'csökkenti a kár kockázatát'), binR = mkBin('r', 'Árt', 'nem véd, vagy növeli a kockázatot');
  const fb = h('div', { class: 'srt-fb', 'aria-live': 'polite' });
  host.classList.add('srt');
  host.append(h('div', { class: 'srt-bar' }, score, h('span', { class: 'srt-sp' }), bSol, bRe), pool, h('div', { class: 'srt-bins' }, binJ, binR), fb);
  const bins = [binJ, binR];
  let st, sel = null;
  const upd = () => { score.innerHTML = `Besorolva: <b>${st.done}/${SRT.length}</b> · elsőre jó: <b>${st.first}</b>`; };
  const select = (i) => { sel = i; $$('.srt-chip', pool).forEach((c) => c.classList.toggle('sel', +c.dataset.i === i)); bins.forEach((b) => b.classList.toggle('armed', i !== null)); };
  const binAt = (x, y) => bins.find((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }) || null;
  const place = (i, k, quiet) => {
    const it = SRT[i], c = $(`.srt-chip[data-i="${i}"]`, host); if (!c || c.classList.contains('placed')) return;
    if (it.k === k) {
      if (!st.tried.has(i) && !quiet) st.first++;
      st.done++; c.classList.remove('sel'); c.classList.add('placed');
      $('.srt-bin-l', k === 'j' ? binJ : binR).append(c);
      if (!quiet) { fb.dataset.s = 'ok'; fb.innerHTML = `<b>✓ ${it.t}</b>${it.e}`; }
    } else {
      st.tried.add(i); c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad');
      fb.dataset.s = 'bad'; fb.innerHTML = `<b>✗ Nem egészen – ${it.t}</b>${it.e}`;
    }
    select(null); upd();
    if (st.done === SRT.length && !quiet) { fb.dataset.s = 'done'; fb.innerHTML = `<b>Kész!</b>Mind a ${SRT.length} döntést besoroltad, ebből ${st.first} elsőre sikerült.`; }
  };
  const chip = (i) => {
    const c = h('button', { type: 'button', class: 'srt-chip', 'data-i': i, html: SRT[i].t });
    let drag = null;
    c.addEventListener('pointerdown', (e) => { if (c.classList.contains('placed')) return; drag = { x: e.clientX, y: e.clientY, on: false }; try { c.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 6) { drag.on = true; c.classList.add('drag'); select(null); }
      if (drag.on) { c.style.transform = `translate(${dx}px, ${dy}px)`; const b = binAt(e.clientX, e.clientY); bins.forEach((x) => x.classList.toggle('hover', x === b)); }
    });
    c.addEventListener('pointerup', (e) => {
      if (!drag) return; const was = drag.on; drag = null; c.classList.remove('drag'); c.style.transform = ''; bins.forEach((x) => x.classList.remove('hover'));
      if (c.classList.contains('placed')) return;
      if (was) { const b = binAt(e.clientX, e.clientY); if (b) place(i, b.dataset.k); } else select(sel === i ? null : i);
    });
    c.addEventListener('pointercancel', () => { drag = null; c.classList.remove('drag'); c.style.transform = ''; });
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!c.classList.contains('placed')) select(sel === i ? null : i); } });
    return c;
  };
  bins.forEach((b) => {
    const go = () => { if (sel !== null) place(sel, b.dataset.k); };
    b.addEventListener('click', go);
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  const reset = () => {
    st = { first: 0, done: 0, tried: new Set() }; sel = null;
    pool.innerHTML = ''; bins.forEach((b) => { $('.srt-bin-l', b).innerHTML = ''; b.classList.remove('armed'); });
    shuffle(SRT.map((x, i) => i)).forEach((i) => pool.append(chip(i)));
    fb.dataset.s = ''; fb.innerHTML = '<b>Kezdd el!</b>Húzd a kártyákat a megfelelő dobozba – vagy koppints egy kártyára, majd a dobozra.';
    upd();
  };
  bRe.addEventListener('click', reset);
  bSol.addEventListener('click', () => { SRT.forEach((it, i) => place(i, it.k, true)); fb.dataset.s = 'done'; fb.innerHTML = '<b>Megoldás</b>Minden döntés a helyére került. Az Újrakezdés gombbal újra próbálhatod.'; });
  reset();
}

/* ---------- fogalomtár ---------- */
const TOPICS = [
  { k: '0', t: 'Alapok', c: 'brand' },
  { k: '1', t: 'Térfogatváltozó agyag', c: 'c1' },
  { k: '2', t: 'Roskadékony talaj', c: 'c2' },
  { k: '3', t: 'Feltöltés', c: 'c3' },
  { k: '4', t: 'Szerves talaj', c: 'c4' },
];
const GL = [
  // alapok
  { k: '0', t: 'Kedvezőtlen altalaj', go: 'bevezeto', d: 'Olyan talaj, amelyre nem lehet „csak úgy” alapozni: a térfogatváltozó agyag, a roskadékony lösz, a feltöltés és a szerves talaj. Csak kellő óvatossággal és szakszerűséggel szabad rájuk alapozni.' },
  { k: '0', t: 'Állapotváltozó talaj', go: 'bevezeto', d: 'A térfogatváltozó agyag és a roskadékony lösz: ránézésre teherbíró, de az építés után külső hatásra – főleg a víztartalom változására – megváltozik az állapota, és az épület egyenlőtlenül mozdul el.' },
  { k: '0', t: 'Eleve gyenge talaj', go: 'bevezeto', d: 'A szerves talaj és a feltöltés: kis szilárdságú, nagyon összenyomódó, általában alkalmatlan a terhek viselésére. Felismerése viszonylag egyszerű, ha a feltárás elég alapos.' },
  { k: '0', t: 'Víztartalom – w', go: 'bevezeto', d: 'A talajban lévő víz tömegének és a száraz szemcsék tömegének aránya. Változása duzzadást, zsugorodást, roskadást okoz – a négy talaj közös nevezője a víz.' },
  { k: '0', t: 'Talajcsere', go: 'javitas', d: 'A rossz talaj kiemelése és jól tömöríthető szemcsés anyag (homokos kavics, kőzúzalék, törtbeton) beépítése rétegenként tömörítve; csak a talajvízszint felett végezhető.' },
  { k: '0', t: 'Talajjavítás', go: 'javitas', d: 'A talaj állapotának javítása tömörítéssel, szilárdítással, cserével vagy kiszorításos cölöpökkel – roskadékony talajon és feltöltésen hasonló módszerekkel.' },
  { k: '0', t: 'Térbeli merevség', go: 'iranyelvek', d: 'Koszorúk, födémtárcsák, talpkoszorú vagy vasalt alap: az épület együtt dolgozik, és az egyenlőtlen süllyedést kár nélkül áthidalhatja. Löszön, feltöltésen és szerves talajon is szabály.' },
  // térfogatváltozó agyag
  { k: '1', t: 'Térfogatváltozó agyag', go: 'terfogatvaltozo', d: 'Kövér agyag, amely átnedvesedéskor duzzad, kiszáradáskor zsugorodik. A kis terhelésű, nem kellő mélységben alapozott épületek legtöbbje előbb-utóbb megsérül rajta.' },
  { k: '1', t: 'Montmorillonit (szmektit)', go: 'agyagasvanyok', d: 'Lemezes agyagásvány, amelynek rétegei közé víz épül be: a rács „szétnyílik”, a talaj erősen duzzad, kiszáradáskor zsugorodik és összerepedezik.' },
  { k: '1', t: 'Kaolinit és illit', go: 'agyagasvanyok', d: 'Kevésbé aktív agyagásványok: a kaolinit alig, az illit közepesen duzzad – a montmorillonit a legerősebben.' },
  { k: '1', t: 'Plaszticitási index – I<sub>p</sub>', go: 'felismeres-agyag', d: 'A folyási és a sodrási határ különbsége. Térfogatváltozó agyagnál I<sub>p</sub> > 30–35%.' },
  { k: '1', t: 'Lineáris zsugorodás – z<sub>sl</sub>', go: 'felismeres-agyag', d: 'A kiszáradáskor bekövetkező hosszváltozás aránya; térfogatváltozó agyagnál > 5%. A felismerés további jellemzői: térfogatváltozás > 15%, fajlagos duzzadás > 0,04.' },
  { k: '1', t: 'Duzzadási nyomás', go: 'kis-hazak', d: 'Az a nyomás, amellyel a duzzadó agyag a terhet megemeli; ezeknél az agyagoknál 100 kPa fölött van. A nagyobb talpfeszültség ellensúlyozza, ezért sérülnek főleg a kis házak.' },
  { k: '1', t: 'Évszakos mozgás', go: 'evszakos', d: 'Télen-tavasszal a duzzadó agyag megemeli a kis terhelésű épületet, a repedések záródnak; nyár végére, ősszel a zsugorodás miatt süllyed, a repedések kinyílnak.' },
  { k: '1', t: 'Meteorológiai határmélység', go: 'szabalyok-agyag', d: 'Kb. 2–2,5 m: alatta a talaj víztartalma már nem változik évszakosan. Térfogatváltozó agyagon az alapsík ne legyen ennél közelebb a terepszinthez.' },
  { k: '1', t: 'Aktív zóna', go: 'alapmegerosites', d: 'Az agyag felső része, amelynek víztartalma évszakosan változik, ezért duzzad és zsugorodik. Alatta az agyag már nem mozog – ide kell levinni a terhet.' },
  { k: '1', t: 'Részleges alápincézés', go: 'szabalyok-agyag', d: 'Térfogatváltozó agyagon a legrosszabb megoldás: a pincés rész mélyen, a többi sekélyen áll, így a két rész eltérően mozog. Teljes alápincézés kell.' },
  { k: '1', t: 'Nagy vízigényű fa', go: 'szabalyok-agyag', d: 'Nyárfa, fűz, tölgy: a gyökere kiszívja a vizet az alapok alól, az agyag zsugorodik. Brit tapasztalat szerint akár 25 m távolságból is károsíthat.' },
  { k: '1', t: 'Szakaszos alábetonozás', go: 'alapmegerosites', d: 'A megrepedt ház alapjának mélyítése 1 m-es szakaszokban, felváltva: a gödör fölött a fal boltívként hidal át, és a teher az aktív zóna alá kerül.' },
  // roskadékony talaj
  { k: '2', t: 'Roskadékony talaj', go: 'roskadekony', d: 'Szárazon teherbíró, átázva hirtelen összeroskadó talaj; a mozgás egyszeri és visszafordíthatatlan. Ilyen a lösz, a laza finomhomok és a friss feltöltés.' },
  { k: '2', t: 'Lösz', go: 'roskadasveszelyes', d: 'Szél hordta, laza vázú iszapos finomhomok makropórusos szerkezettel. Magyarország területének mintegy harmadát borítja; szárazon függőleges falban is megáll.' },
  { k: '2', t: 'Makropórus', go: 'harom-feltetel', d: 'A lösz nagy, csőszerű pórusai. A vázat gyenge mész- és agyaghidak tartják, amelyeket a víz meggyengít – ekkor a váz összeroskad.' },
  { k: '2', t: 'Roskadás', go: 'harom-feltetel', d: 'Átázás hatására, terhelés alatt bekövetkező hirtelen, egyszeri, visszafordíthatatlan összenyomódás. A telített lösz már a puszta terhelés hatására is roskadhat.' },
  { k: '2', t: 'A roskadás három feltétele', go: 'harom-feltetel', d: 'Roskadékony talaj, terhelés és víz együtt. Ha mindhárom megvan, az alapszélesítés – a talajtörés elleni biztonság növelése – sem védi meg az épületet.' },
  { k: '2', t: 'Roskadási tényező – i<sub>r</sub>', go: 'odometer', d: 'i<sub>r</sub> = Δh / h: az elárasztáskor bekövetkező összenyomódás és a minta magasságának aránya. Ha i<sub>r</sub> > 0,01 (1%), a talaj roskadásveszélyes.' },
  { k: '2', t: 'Elárasztásos ödométeres vizsgálat', go: 'odometer', d: 'A mintát természetes víztartalmán terhelik, majd a választott terhelési fokozaton elárasztják; a roskadékony minta ekkor hirtelen többletösszenyomódást szenved.' },
  { k: '2', t: 'Elárasztás és előterhelés', go: 'vedekezes-losz', d: 'A területet alacsony gátak között elárasztják, majd töltést hordanak rá, így a roskadás még az építés előtt lejátszódik.' },
  { k: '2', t: 'Mélytömörítés (vibroflotáció)', go: 'vedekezes-losz', d: 'Nagy felületű terhelésnél – például csarnokpadozat alatt – a roskadékony talaj javításának egyik módja; a feltöltésnél is szóba jön.' },
  { k: '2', t: 'Vízüveges szilárdítás', go: 'vedekezes-losz', d: 'Talajszilárdítás vízüveggel: a roskadékony talaj nagy felületű javításának egyik eljárása.' },
  { k: '2', t: 'Talajégetés', go: 'vedekezes-losz', d: 'Hőkezelés, amely a roskadékony talaj szerkezetét szilárdítja; környezetvédelmi okokból háttérbe szorult.' },
  // feltöltés
  { k: '3', t: 'Feltöltés', go: 'feltoltes', d: 'Mesterségesen létrehozott, heterogén réteg: téglagyári gödrök, bányák, várárkok, salakhányók, szemétlerakók helyén. Tömörsége és összenyomhatósága tág határok között változik.' },
  { k: '3', t: 'Kommunális hulladék', go: 'veszelyesseg', d: 'A házi szemetet tartalmazó feltöltés mindig nagyon veszélyes: bomlik, gázt termel, és sokáig süllyed.' },
  { k: '3', t: 'Friss feltöltés', go: 'veszelyesseg', d: 'A 8–10 évnél fiatalabb, tömörítetlen feltöltés: nagyon veszélyes, és roskadhat is.' },
  { k: '3', t: 'Hulladéklerakó-gáz', go: 'gazok', d: 'A lebomló szerves anyagból képződő gáz, nagyjából fele-fele arányban metán és szén-dioxid; mérgező gázok (pl. cián) is fejlődhetnek.' },
  { k: '3', t: 'Metán', go: 'gazok', d: 'A levegővel 5 és 15 térfogatszázalék között robbanóképes elegyet alkot; pincékben, padló alatt, közműbevezetéseknél gyűlik össze. Loscoe, 1986: egy ház felrobbant.' },
  { k: '3', t: 'Korlátozott talpfeszültség', go: 'iranyelvek', d: 'Feltöltésen a talpfeszültség – a feltöltés állapotától függően – ne haladja meg a 150–200 kPa értéket.' },
  { k: '3', t: 'Melléépítés', go: 'iranyelvek', d: 'Feltöltésen kerülni kell: az új épületrész a régitől eltérően süllyed, és a csatlakozásnál megreped.' },
  { k: '3', t: 'Vibrolap, vibrohenger', go: 'javitas', d: 'Felszíni tömörítő eszközök: vibrolappal 10–30 cm, vibrohengerrel 30–50 cm vastag réteg tömöríthető.' },
  { k: '3', t: 'Ejtett döngölőlap', go: 'javitas', d: 'Nehéz lap ejtegetése: 2–4 m vastag feltöltés tömöríthető vele. Roskadékony talajon 3–5 tonnás lapot ejtenek 3–5 m magasról.' },
  { k: '3', t: 'Talajkiszorításos cölöp', go: 'javitas', d: 'Kiszorítja és tömöríti a környező talajt, és egyben merevítő elemként is működik az építmény alatt.' },
  { k: '3', t: 'Cementinjektálás feltöltésben', go: 'javitas', d: 'Kis mennyiségű bentonittal, felülről lefelé kell végezni – a talajba juttatott cement kitölti a feltöltés hézagait. Azért felülről, mert a már kiinjektált felső zóna lezárja a felszín felé vezető utat, így a mélyebb szakaszokban a habarcs nem tör fel a nagy hézagú feltöltésben. Egyenletes, jól áteresztő talajban (lásd a védekezés tananyagát) ezzel szemben csőfelhúzás közben, alulról felfelé injektálnak.' },
  { k: '3', t: 'Hazai kárstatisztika', go: 'statisztika', d: 'A károsodott szerkezeti elemek 40%-a, a válaszfalak 57%-a, a padozatok 70%-a állt feltöltésen; a károk 87%-át víz váltotta ki.' },
  // szerves talaj
  { k: '4', t: 'Szerves talaj', go: 'szerves', d: 'Sötét színű, könnyű, nagy víztartalmú, gyakran rostos talaj. A feltöltés mellett ez okozza a legtöbb károsodást.' },
  { k: '4', t: 'Szerves iszap és agyag', go: 'szerves', d: 'A nagyobb szervesanyag-tartalmú iszapok és agyagok: a tőzegnél kevésbé veszélyesek, de szintén kedvezőtlenek – nagy a víztartalmuk és az összenyomhatóságuk.' },
  { k: '4', t: 'Tőzeg', go: 'felismeres-tozeg', d: 'A legveszélyesebb szerves talaj: vízzel teli, rostos váz, víztartalma több száz százalék – rostos tőzegnél akár 2000% – is lehet.' },
  { k: '4', t: 'Összenyomódási modulus – E<sub>oed</sub>', go: 'szamokban', d: 'A talaj összenyomhatóságát jellemző modulus oldalirányú alakváltozás nélkül. Tőzegben csak 300–2000 kPa, ezért ugyanaz a teher sokszoros süllyedést okoz.' },
  { k: '4', t: 'Vízáteresztő képesség – k', go: 'idobeli', d: 'Megmutatja, milyen gyorsan szivároghat ki a víz a talajból. Szerves talajban kicsi, ezért a konszolidáció lassú.' },
  { k: '4', t: 'Konszolidáció', go: 'idobeli', d: 'A telített talaj időben lezajló összenyomódása a pórusvíz kiszivárgásával; szerves talajban a kis k miatt lassú.' },
  { k: '4', t: 'Másodlagos kompresszió', go: 'idobeli', d: 'A konszolidáció után, a szerves anyag bomlása miatt hosszan – akár évtizedekig – tartó összenyomódás.' },
  { k: '4', t: 'Fedőréteg', go: 'fedoreteg', d: 'A szerves réteget takaró jó állapotú talaj, gyakran homok vagy iszapos homok. Ilyenkor először a kis mélységű síkalapozás lehetőségét kell megvizsgálni.' },
  { k: '4', t: 'Feszültségi határmélység', go: 'fedoreteg', d: 'Az a mélység, ameddig a teher számottevő feszültséget okoz. Keskenyebb alap alatt kisebb, így kevesebb feszültség jut a szerves rétegre.' },
  { k: '4', t: 'Feszültséghagyma', go: 'fedoreteg', d: 'Az alap alatti azonos σ<sub>z</sub>/q arányú pontokat összekötő, hagyma alakú görbék (Boussinesq szerint); a 0,2 q izobár mélysége a keskeny alapnál kisebb.' },
  { k: '4', t: 'Ellensúlyozó padka', go: 'kaposvar', d: 'A töltés lábához épített oldalsó terhelés, amely a talajtörés ellen véd. Kaposváron a töltés lépcsőkben, padkákkal épült a tőzegen.' },
  { k: '4', t: 'Mélyített síkalap', go: 'szabalyok-szerves', d: 'Ha a tőzeg a felszín közelében van, a szerves réteg alatti, megfelelő teherbírású talajra alapozunk vele – vagy (részleges) talajcserét alkalmazunk.' },
];
function gloss() {
  const box = $('#gloss'); if (!box) return;
  const norm = (x) => x.replace(/<[^>]+>/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const top = (k) => TOPICS.find((x) => x.k === k);
  const bar = h('div', { class: 'gl-bar' });
  const inp = h('input', { class: 'gl-in', type: 'search', placeholder: 'Keresés a fogalmak között… (pl. lösz, metán, tőzeg)', 'aria-label': 'Keresés a fogalomtárban' });
  const cnt = h('span', { class: 'gl-cnt mono' });
  bar.append(inp, cnt);
  const chips = h('div', { class: 'gl-chips', role: 'group', 'aria-label': 'Szűrés talajra' });
  const dl = h('dl', { class: 'gl-list' });
  let topic = 'all';
  const chip = (k, t, col) => { const b = h('button', { type: 'button', class: k === topic ? 'on' : null, style: col ? `--gc:var(--${col})` : null }, t); b.addEventListener('click', () => { topic = k; $$('button', chips).forEach((x) => x.classList.toggle('on', x === b)); render(); }); chips.append(b); };
  chip('all', 'Mind'); TOPICS.forEach((x) => chip(x.k, x.t, x.c));
  // a névelő (a, az; angolul the, a, an) nem számít a sorrendben
  const items = GL.map((g) => ({ g, key: norm(g.t).replace(/^(the|an|az|a)\s+/, '') })).sort((a, b) => a.key.localeCompare(b.key, EN ? 'en' : 'hu')).map(({ g }) => {
    const tp = top(g.k);
    const d = h('div', { class: 'gl-i', style: `--gc:var(--${tp.c})` },
      h('span', { class: 'gl-tp' }, tp.t), h('dt', { html: g.t }),
      h('dd', {}, h('p', { html: g.d }), h('a', { href: '#' + g.go }, 'Ugrás a fejezethez →')));
    return { d, k: g.k, s: norm(g.t + ' ' + g.d) };
  });
  const none = h('p', { class: 'gl-none', hidden: true }, 'Nincs találat – próbálj rövidebb szórészletet.');
  items.forEach((x) => dl.append(x.d)); dl.append(none);
  const render = () => {
    const q = norm(inp.value.trim()); let n = 0;
    items.forEach((x) => { const on = (topic === 'all' || x.k === topic) && (!q || x.s.includes(q)); if (x.d.hidden === on) x.d.hidden = !on; if (on) n++; });
    const txt = `${n} / ${GL.length} fogalom`; if (cnt.textContent !== txt) cnt.textContent = txt;
    if (none.hidden !== !!n) none.hidden = !!n;
  };
  inp.addEventListener('input', render);
  render();
  box.append(bar, chips, dl);
}

/* ---------- ugrások: a cél a ragadós fejléc alá kerül (mért magasság), 3,3 s-ig utánaigazít; felhasználói mozdulat leállítja ---------- */
let jumpStop = null;
function jumpTo(id) {
  if (jumpStop) jumpStop();
  const el = id === 'top' ? null : document.getElementById(id); if (id !== 'top' && !el) return false;
  const bar = $('.topbar');
  const go = () => scrollTo({ top: el ? Math.max(0, el.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0) - 10) : 0, behavior: 'instant' });
  const tms = [], EVS = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  const stop = () => { tms.forEach(clearTimeout); EVS.forEach((e) => removeEventListener(e, stop, true)); if (jumpStop === stop) jumpStop = null; };
  jumpStop = stop; go();
  [250, 700, 1400, 2200, 3300].forEach((ms) => tms.push(setTimeout(go, ms))); tms.push(setTimeout(stop, 3400));
  setTimeout(() => EVS.forEach((e) => addEventListener(e, stop, { capture: true, passive: true })), 0);
  return true;
}
function jumps() {
  // a görgetési margó a fejléc mért magasságához igazodik (keskeny kijelzőn a fejléc két soros), az igaz/hamis sáv alatta ragad
  const bar = $('.topbar');
  const pad = () => { if (!bar) return; document.documentElement.style.scrollPaddingTop = (bar.offsetHeight + 10) + 'px'; document.documentElement.style.setProperty('--tbh', bar.offsetHeight + 'px'); };
  pad(); addEventListener('resize', pad); addEventListener('load', pad); if (bar && window.ResizeObserver) new ResizeObserver(pad).observe(bar);
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('#gloss a[href^="#"], .gl-back a[href^="#"]'); if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    if (jumpTo(id)) { e.preventDefault(); try { history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id); } catch (er) { /* */ } }
  });
  // más oldalról horgonnyal érkezve (pl. #alapmegerosites): a később felépülő tartalom ne vigye el a célt; frissítéskor a keep-pos dönt
  const id = decodeURIComponent(location.hash.slice(1)); const el = id && id !== 'top' && document.getElementById(id);
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (el && !(nav && nav.type === 'reload') && !(window.__keepPos && window.__keepPos.restoring)) requestAnimationFrame(() => jumpTo(id));
}

export function teszt() { sorter(); gloss(); jumps(); }
