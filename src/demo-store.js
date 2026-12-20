const STORAGE_KEY = 'canik-akademi-pages-demo-v4';
const SESSION_KEY = 'canik-akademi-pages-user-v1';

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const istanbulDay = (d = new Date()) => new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'}).format(d);
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

function buildInitialState() {
  const today = istanbulDay();
  const programs = [
    {id: 'p-piyano',  name: 'Piyano',  ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-keman',   name: 'Keman',   ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-gitar',   name: 'Gitar',   ages: '+6 yaş', mode: 'Birebir ve grup', minutes: 60},
    {id: 'p-baglama', name: 'Bağlama', ages: '+6 yaş', mode: 'Birebir ve grup', minutes: 60},
    {id: 'p-san',     name: 'Şan',     ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-flut',    name: 'Flüt',    ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-cello',   name: 'Çello',   ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-davul',   name: 'Davul',   ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-ney',     name: 'Ney',     ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-kanun',   name: 'Kanun',   ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-ud',      name: 'Ud',      ages: '+6 yaş', mode: 'Birebir',         minutes: 60},
    {id: 'p-resim',   name: 'Resim',   ages: '+6 yaş', mode: 'Birebir ve grup', minutes: 60}
  ];
  const pByName = Object.fromEntries(programs.map(p => [p.name, p.id]));

  const rooms = [
    {id: 'r-1', name: 'Piyano Salonu', capacity: 2},
    {id: 'r-2', name: 'Yaylılar Atölyesi', capacity: 4},
    {id: 'r-3', name: 'Akustik Stüdyo', capacity: 5},
    {id: 'r-4', name: 'Ritim & Nefesliler Odası', capacity: 3}
  ];
  const rByName = Object.fromEntries(rooms.map(r => [r.name, r.id]));

  const accounts = [
    {id: 'u-admin', login: 'yonetici', name: 'Onur (Yönetici)', role: 'admin', pass: 'Canik2026!Akademi'},
    {id: 'u-elif',  login: 'elif',     name: 'Elif Demir',      role: 'teacher', pass: 'Canik2026!Akademi'},
    {id: 'u-kerem', login: 'kerem',    name: 'Kerem Aydın',     role: 'teacher', pass: 'Canik2026!Akademi'},
    {id: 'u-murat', login: 'murat',    name: 'Murat Öztürk',    role: 'teacher', pass: 'Canik2026!Akademi'},
    {id: 'u-seda',  login: 'seda',     name: 'Seda Karaca',     role: 'teacher', pass: 'Canik2026!Akademi'},
    {id: 'u-veli',  login: 'veli',     name: 'Ahmet Kaya (Veli)', role: 'family', pass: 'Canik2026!Akademi'}
  ];

  const teachers = [
    {id: 't-suna',   profile_id: null,      name: 'Suna Alan',            bio: 'Görsel Sanatlar',  media: '', published: true,  program_ids: [pByName['Resim']]},
    {id: 't-ozgur',  profile_id: null,      name: 'Özgür Feryat Şenocak', bio: 'Müzik Öğretmeni',  media: '', published: true,  program_ids: []},
    {id: 't-kubra',  profile_id: null,      name: 'Kübra Koçyiğit',       bio: 'Müzik Öğretmeni',  media: '', published: true,  program_ids: []},
    {id: 't-mehmet', profile_id: null,      name: 'Mehmet Ali Erdoğan',   bio: 'Müzik Öğretmeni',  media: '', published: true,  program_ids: []},
    {id: 't-tuba',   profile_id: null,      name: 'Tuba Eroğlu',          bio: 'Görsel Sanatlar',  media: '', published: true,  program_ids: [pByName['Resim']]},
    {id: 't-elif',   profile_id: 'u-elif',  name: 'Elif Demir',           bio: 'Piyano ve Şan',    media: '', published: false, program_ids: [pByName['Piyano'], pByName['Şan']]},
    {id: 't-kerem',  profile_id: 'u-kerem', name: 'Kerem Aydın',          bio: 'Keman ve Çello',   media: '', published: false, program_ids: [pByName['Keman'], pByName['Çello']]},
    {id: 't-murat',  profile_id: 'u-murat', name: 'Murat Öztürk',         bio: 'Gitar ve Bağlama', media: '', published: false, program_ids: [pByName['Gitar'], pByName['Bağlama']]},
    {id: 't-seda',   profile_id: 'u-seda',  name: 'Seda Karaca',          bio: 'Flüt ve Davul',    media: '', published: false, program_ids: [pByName['Flüt'], pByName['Davul']]}
  ];

  const rawStudents = [
    ['s-1',  'Zeynep Kaya',    'Piyano',  'İleri',     'Ahmet Kaya',      '05324101101', true,  true,  't-elif'],
    ['s-2',  'Çağla Kaya',     'Keman',   'Başlangıç', 'Ahmet Kaya',      '05324101101', true,  true,  't-kerem'],
    ['s-3',  'Emir Yılmaz',    'Gitar',   'Orta',      'Selin Yılmaz',    '05334101102', true,  true,  't-murat'],
    ['s-4',  'Defne Arslan',   'Piyano',  'Orta',      'Burak Arslan',    '05354101103', true,  true,  't-elif'],
    ['s-5',  'Kaan Çelik',     'Davul',   'Orta',      'Gökhan Çelik',    '05364101104', false, true,  't-seda'],
    ['s-6',  'Ece Şahin',      'Şan',     'İleri',     'Derya Şahin',     '05374101105', true,  true,  't-elif'],
    ['s-7',  'Mert Koç',       'Bağlama', 'Orta',      'Hasan Koç',       '05384101106', true,  true,  't-murat'],
    ['s-8',  'Ada Yıldız',     'Keman',   'İleri',     'Pınar Yıldız',    '05394101107', true,  true,  't-kerem'],
    ['s-9',  'Kerem Aydınalp', 'Piyano',  'Başlangıç', 'Tuğba Aydınalp',  '05414101108', false, true,  't-elif'],
    ['s-10', 'Nehir Özkan',    'Flüt',    'Orta',      'Serkan Özkan',    '05424101109', true,  true,  't-seda'],
    ['s-11', 'Arda Demirci',   'Gitar',   'Başlangıç', 'Özlem Demirci',   '05434101110', true,  true,  't-murat'],
    ['s-12', 'İpek Acar',      'Çello',   'Orta',      'Cem Acar',        '05444101111', true,  true,  't-kerem'],
    ['s-13', 'Poyraz Kılıç',   'Davul',   'Başlangıç', 'Sinan Kılıç',     '05454101112', true,  true,  't-seda'],
    ['s-14', 'Duru Polat',     'Piyano',  'Orta',      'Ayşe Polat',      '05464101113', true,  true,  't-elif'],
    ['s-15', 'Çınar Erdoğan',  'Bağlama', 'İleri',     'Mustafa Erdoğan', '05054101114', true,  true,  't-murat'],
    ['s-16', 'Selin Aksoy',    'Şan',     'Orta',      'Berna Aksoy',     '05064101115', false, true,  't-elif'],
    ['s-17', 'Tuna Güneş',     'Keman',   'Orta',      'Hakan Güneş',     '05074101116', true,  true,  't-kerem'],
    ['s-18', 'Mina Korkmaz',   'Flüt',    'Başlangıç', 'Esra Korkmaz',    '05304101117', true,  true,  't-seda'],
    ['s-19', 'Bora Yavuz',     'Gitar',   'İleri',     'Kemal Yavuz',     '05314101118', true,  false, 't-murat'],
    ['s-20', 'Asya Tekin',     'Çello',   'Başlangıç', 'Nihan Tekin',     '05344101119', false, false, 't-kerem']
  ];
  const students = rawStudents.map(([id, name, pName, level, guardian_name, phone, photo_consent, active], i) => ({
    id, name, program: pByName[pName], level, guardian_name, phone, email: i === 0 || i === 1 ? 'ahmet.kaya@ornek.com' : '', photo_consent, active
  }));
  const staff_students = rawStudents.map(([id, , , , , , , , teacher]) => ({teacher, student: id}));
  const links = [{profile: 'u-veli', student: 's-1'}, {profile: 'u-veli', student: 's-2'}];

  const sessions = [];
  const participants = [];
  const addSess = (id, tId, rName, pName, sIds, offsetDays, hhmm, mins, cap, topic, atts = []) => {
    const dIso = addDays(today, offsetDays);
    const st = new Date(dIso + 'T' + hhmm + ':00+03:00');
    const en = new Date(+st + mins * 60000);
    sessions.push({id, series: null, program: pByName[pName], teacher: tId, room: rByName[rName], starts: st.toISOString(), ends: en.toISOString(), capacity: cap, topic, cancelled: false});
    sIds.forEach((sid, idx) => participants.push({session: id, student: sid, cancelled_at: null, attendance: atts[idx] || null}));
  };

  addSess('ss-1',  't-elif',  'Piyano Salonu',            'Piyano',  ['s-1'],         -4, '15:00', 45, 1, 'Chopin Vals nüans çalışması', ['Katıldı']);
  addSess('ss-2',  't-kerem', 'Yaylılar Atölyesi',        'Keman',   ['s-8'],         -4, '16:30', 45, 1, 'Vivaldi La Minör Konçerto 1. Bölüm', ['Katıldı']);
  addSess('ss-3',  't-murat', 'Akustik Stüdyo',           'Gitar',   ['s-3', 's-11'], -3, '17:00', 50, 3, 'Akor geçişleri ve arpej grup dersi', ['Katıldı', 'Katıldı']);
  addSess('ss-4',  't-seda',  'Ritim & Nefesliler Odası', 'Davul',   ['s-5'],         -2, '16:00', 45, 1, 'Senkop ve hi-hat koordinasyonu', ['Katılmadı']);
  addSess('ss-5',  't-elif',  'Piyano Salonu',            'Şan',     ['s-6'],         -2, '17:30', 45, 1, 'Diyafram ve rezonans egzersizleri', ['İzinli']);
  addSess('ss-6',  't-kerem', 'Yaylılar Atölyesi',        'Çello',   ['s-12'],        -1, '15:30', 45, 1, 'Pozisyon geçiş etütleri');
  addSess('ss-7',  't-murat', 'Akustik Stüdyo',           'Bağlama', ['s-7', 's-15'], -1, '18:00', 50, 3, 'Tezene tavırları ve Uzun İnce Bir Yoldayım');

  addSess('ss-8',  't-elif',  'Piyano Salonu',            'Piyano',  ['s-4'],          0, '10:30', 45, 1, 'Bach Menüet Sol Majör', ['Katıldı']);
  addSess('ss-9',  't-kerem', 'Yaylılar Atölyesi',        'Keman',   ['s-2'],          0, '11:30', 45, 1, 'Açık tel ve yay tutuşu', ['Katıldı']);
  addSess('ss-10', 't-seda',  'Ritim & Nefesliler Odası', 'Flüt',    ['s-10'],         0, '13:30', 45, 1, 'Nefes kontrolü ve legato etüdü');
  addSess('ss-11', 't-elif',  'Piyano Salonu',            'Piyano',  ['s-1'],          0, '15:00', 45, 1, 'Kış dinletisi genel provası');
  addSess('ss-12', 't-murat', 'Akustik Stüdyo',           'Gitar',   ['s-3', 's-11'],  0, '16:30', 50, 3, 'İki gitar düet repertuvarı');
  addSess('ss-13', 't-kerem', 'Yaylılar Atölyesi',        'Keman',   ['s-17'],         0, '17:30', 45, 1, 'Üçüncü pozisyon geçişleri');

  addSess('ss-14', 't-seda',  'Ritim & Nefesliler Odası', 'Davul',   ['s-13'],         1, '13:00', 45, 1, 'Temel baget ve paradiddle');
  addSess('ss-15', 't-elif',  'Piyano Salonu',            'Piyano',  ['s-9'],          1, '14:30', 45, 1, 'Nota okuma ve beş parmak egzersizi');
  addSess('ss-16', 't-elif',  'Piyano Salonu',            'Piyano',  ['s-14'],         2, '16:00', 45, 1, 'Burgmüller Arabesque Op. 100');
  addSess('ss-17', 't-kerem', 'Yaylılar Atölyesi',        'Keman',   ['s-8'],          2, '17:00', 45, 1, 'Dinleti eseri hız ve yay dengesi');
  addSess('ss-18', 't-murat', 'Akustik Stüdyo',           'Bağlama', ['s-7', 's-15'],  3, '17:30', 50, 3, 'Neşet Ertaş repertuvar çalışması');
  addSess('ss-19', 't-elif',  'Piyano Salonu',            'Şan',     ['s-16'],         4, '16:30', 45, 1, 'Artikülasyon ve eser yorumu');
  addSess('ss-20', 't-seda',  'Ritim & Nefesliler Odası', 'Flüt',    ['s-18'],         5, '15:30', 45, 1, 'İlk ses üretimi ve duruş');

  const credits = [{id: 'cr-1', source: 'ss-4', student: 's-5', program: pByName['Davul'], used_session: null, policy_hours: 24}];

  const progress = [
    {id: 'pr-1', student: 's-1', author: 't-elif', kind: 'Ödev', title: 'Hanon Etüt No. 1–5', note: 'Metronomla her gün 15 dk temiz artikülasyon.', due: addDays(today, 5), bpm: 88, stage: '', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-2', student: 's-1', author: 't-elif', kind: 'Ödev', title: 'Sol Minör Melodik Gam (4 Oktav)', note: 'Geçiş parmaklarına dikkat edilerek tamamlandı.', due: addDays(today, -2), bpm: 96, stage: '', done: true, visible: true, created: new Date().toISOString()},
    {id: 'pr-3', student: 's-1', author: 't-elif', kind: 'Repertuvar', title: 'Chopin — Vals La Minör (B. 150)', note: 'Kış dinletisi ana eseri, pedal geçişleri çok temiz.', due: null, bpm: 112, stage: 'Sahneye Hazır', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-4', student: 's-1', author: 't-elif', kind: 'Repertuvar', title: 'Bach — İki Sesli Envansiyon No. 8 Fa Majör', note: 'İki el bağımsızlığı oturdu.', due: null, bpm: 104, stage: 'Tamamlandı', done: true, visible: true, created: new Date().toISOString()},
    {id: 'pr-5', student: 's-1', author: 't-elif', kind: 'Repertuvar', title: 'Debussy — Clair de Lune', note: 'İlk sayfa deşifre aşamasında.', due: null, bpm: 54, stage: 'Çalışılıyor', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-6', student: 's-1', author: 't-elif', kind: 'Ders özeti', title: 'Dinleti Öncesi Müzikal İfade Çalışması', note: 'Cümle sonlarındaki nefesler ve sol el eşlik dengesi çok daha olgunlaştı.', due: null, bpm: null, stage: '', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-7', student: 's-1', author: 't-elif', kind: 'Özel not', title: 'Konservatuvar hazırlık potansiyeli', note: 'Önümüzdeki yıl yarı zamanlı konservatuvar sınav repertuvarına geçilebilir.', due: null, bpm: null, stage: '', done: false, visible: false, created: new Date().toISOString()},
    {id: 'pr-8', student: 's-8', author: 't-kerem', kind: 'Ödev', title: 'Kreutzer Etüt No. 2', note: 'Yay ortasında detaşe kontrolü.', due: addDays(today, 4), bpm: 84, stage: '', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-9', student: 's-8', author: 't-kerem', kind: 'Repertuvar', title: 'Vivaldi — La Minör Keman Konçertosu 1. Bölüm', note: 'Piyano eşlikli prova haftaya yapılacak.', due: null, bpm: 98, stage: 'Prova', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-10', student: 's-3', author: 't-murat', kind: 'Repertuvar', title: 'Romance Anónimo', note: 'Bölüm B bare geçişleri çalışılıyor.', due: null, bpm: 72, stage: 'Prova', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-11', student: 's-15', author: 't-murat', kind: 'Repertuvar', title: 'Çiçekdağı (Bozlak & Oyun Havası)', note: 'Şelpe ve tezene geçişleri sahneye hazır.', due: null, bpm: 116, stage: 'Sahneye Hazır', done: false, visible: true, created: new Date().toISOString()},
    {id: 'pr-12', student: 's-6', author: 't-elif', kind: 'Repertuvar', title: 'Caro Mio Ben — Giordani', note: 'Nefes desteği ve İtalyanca diksiyon çok başarılı.', due: null, bpm: 66, stage: 'Sahneye Hazır', done: false, visible: true, created: new Date().toISOString()}
  ];

  const plans = [
    {id: 'pl-1', student: 's-1', title: '2026–2027 İleri Seviye Piyano & Dinleti Planı', start_date: addDays(today, -30), end_date: addDays(today, 150)},
    {id: 'pl-2', student: 's-8', title: '2026–2027 Keman Konçerto ve Oda Müziği Planı', start_date: addDays(today, -25), end_date: addDays(today, 160)}
  ];
  const goals = [
    {id: 'g-1', plan: 'pl-1', title: 'Tüm majör ve minör gamları 4 oktav akıcı çalmak', done: true},
    {id: 'g-2', plan: 'pl-1', title: 'Bach İki Sesli Envansiyon No. 8 tamamlamak', done: true},
    {id: 'g-3', plan: 'pl-1', title: 'Chopin La Minör Vals ile Kış Dinletisi sahnesine çıkmak', done: false},
    {id: 'g-4', plan: 'pl-1', title: 'Debussy Clair de Lune eserini deşifre ve prova aşamasına getirmek', done: false},
    {id: 'g-5', plan: 'pl-2', title: '1–3. pozisyon geçişlerinde temiz entonasyon', done: true},
    {id: 'g-6', plan: 'pl-2', title: 'Kreutzer Etüt No. 2–5 serisi', done: false},
    {id: 'g-7', plan: 'pl-2', title: 'Vivaldi La Minör Konçerto 1. Bölüm sahne performansı', done: false}
  ];

  const content = [
    {id: 'c-ev1', kind: 'event', title: 'Yeni Dönem Müzik ve Resim Kayıtları', body: '+6 yaş tüm öğrencilerimiz için 60 dakikalık birebir ve grup müzik kursları ile resim atölyesi kayıtlarımız devam ediyor. Bilgi ve kayıt için 0551 875 86 56 numaralı telefondan veya WhatsApp hattımızdan ulaşabilirsiniz.', media: ''},
    {id: 'c-ev2', kind: 'event', title: 'Atölye ve Dinleti Paylaşımları', body: 'Kurs duyurularımız, öğrenci dinletileri, sergi tarihleri ve etkinlik fotoğraflarımız düzenli olarak bu alanda paylaşılacaktır.', media: 'prova.webp'},
    {id: 'c-1', kind: 'faq', title: 'Derslere nasıl kayıt olabilirim?', body: '0551 875 86 56 numaralı telefondan veya WhatsApp hattımız üzerinden doğrudan bilgi alıp kayıt oluşturabilirsiniz.', media: ''},
    {id: 'c-2', kind: 'faq', title: 'Yaş grubu ve ders süreleri nasıldır?', body: 'Tüm müzik ve resim kurslarımız +6 yaş için uygundur ve her ders 60 dakika sürer.', media: ''},
    {id: 'c-3', kind: 'faq', title: 'Gelemediğim dersler için telafi hakkı var mı?', body: 'Derse en az 24 saat kala bildirilen iptallerde eğitmeninizle birlikte uygun bir telafi saati planlanır.', media: ''}
  ];

  const applications = [
    {id: 'ap-1', name: 'Elif Naz Yıldırım', contact: '05328887766', age: 8, program: pByName['Piyano'], availability: 'Cumartesi 11:00–14:00', photo_consent: true, status: 'Yeni'},
    {id: 'ap-2', name: 'Barış Karahan', contact: '05447776655', age: 15, program: pByName['Gitar'], availability: 'Hafta içi 17:00 sonrası', photo_consent: false, status: 'Görüşüldü'},
    {id: 'ap-3', name: 'Zümra Çetin', contact: '05356665544', age: 10, program: pByName['Keman'], availability: 'Pazar öğleden sonra', photo_consent: true, status: 'Yeni'}
  ];

  const settings = {
    wa: 'https://wa.me/message/RNFDSIGIQPIOC1',
    address: 'Canik Sanat Akademi C.S.A., Hasköy, 55080 Canik/Samsun',
    map_url: 'https://maps.app.goo.gl/JCeW9DD81Q1VcMvL6?g_st=aw',
    hours: 24,
    notice: 'Canik Sanat Akademi başvuru kapsamında paylaştığınız iletişim bilgileri yalnızca ders planlaması ve bilgilendirme amacıyla kullanılır.',
    notice_version: 2,
    memo: 'Ders ve atölye planlamaları için güncel program listesini kontrol edelim.'
  };

  return {programs, rooms, accounts, teachers, students, staff_students, links, sessions, participants, credits, progress, materials: {}, plans, goals, notifications: [], content, applications, settings};
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const fresh = buildInitialState();
  saveDb(fresh);
  return fresh;
}
function saveDb(db) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch {}
}
export function resetDemoDb() {
  const fresh = buildInitialState();
  saveDb(fresh);
  return fresh;
}
function safeHttpsUrl(v) {
  const raw = String(v || '').trim();
  if (!raw) return '';
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') throw new Error('Adres HTTPS olmalı.');
    return u.href;
  } catch {
    throw new Error('Geçerli bir HTTPS adresi girin.');
  }
}
export function localMaterial(id) {
  const db = loadDb();
  const m = db.materials?.[id];
  if (!m?.file) throw new Error('Materyal bulunamadı.');
  const bin = atob(m.file);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ext = String(m.filename || '').split('.').pop().toLowerCase();
  const mime = {pdf: 'application/pdf', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4'}[ext] || 'application/octet-stream';
  return {blob: new Blob([bytes], {type: mime}), filename: m.filename || 'materyal'};
}
export function quickDemoLogin(loginName) {
  const db = loadDb();
  const u = db.accounts.find(a => a.login === loginName);
  if (u) localStorage.setItem(SESSION_KEY, u.id);
}

function currentUser(db) {
  const id = localStorage.getItem(SESSION_KEY);
  const a = db.accounts.find(x => x.id === id);
  return a ? {id: a.id, name: a.name, role: a.role, login: a.login} : null;
}

function occurrences(v) {
  const base = new Date(v.date + 'T12:00:00Z');
  const end = v.frequency === 'Tek' ? v.date : v.until;
  if (!end || end < v.date) throw new Error('Seri tarihi geçersiz.');
  const dates = [];
  for (let n = 0; n < 54; n++) {
    const d = new Date(base);
    if (v.frequency === 'Haftalık') d.setUTCDate(base.getUTCDate() + 7 * n);
    if (v.frequency === 'Aylık') {
      d.setUTCDate(1); d.setUTCMonth(base.getUTCMonth() + n);
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
      d.setUTCDate(Math.min(last, base.getUTCDate()));
    }
    const day = d.toISOString().slice(0, 10);
    if (day > end) break;
    dates.push(new Date(day + 'T' + v.time + ':00+03:00'));
    if (v.frequency === 'Tek') break;
  }
  return dates;
}

export async function localApi(path, body) {
  const db = loadDb();
  const u = currentUser(db);
  const pName = id => db.programs.find(p => p.id === id)?.name || '';
  const tName = id => db.teachers.find(t => t.id === id)?.name || '';
  const rName = id => db.rooms.find(r => r.id === id)?.name || '';

  if (path === 'public') {
    return {
      programs: db.programs,
      teachers: db.teachers.filter(t => t.published).map(t => ({id: t.id, name: t.name, bio: t.bio, media: t.media, programs: (t.program_ids || []).map(pName).filter(Boolean)})),
      content: db.content,
      settings: {wa: db.settings.wa, address: db.settings.address || '', map_url: db.settings.map_url || '', notice: db.settings.notice, notice_version: db.settings.notice_version}
    };
  }
  if (path === 'me') return {user: u, setup: db.accounts.length === 0};
  if (path === 'login') {
    const found = db.accounts.find(a => a.login === String(body.login || '').toLowerCase() && a.pass === body.password);
    if (!found) throw new Error('Kullanıcı adı veya parola hatalı.');
    localStorage.setItem(SESSION_KEY, found.id);
    return {ok: true};
  }
  if (path === 'logout') {
    localStorage.removeItem(SESSION_KEY);
    return {ok: true};
  }
  if (path === 'trial') {
    db.applications.unshift({id: uid(), name: body.name, contact: body.contact, age: Number(body.age), program: body.program, availability: body.availability, photo_consent: !!body.photo, status: 'Yeni'});
    saveDb(db);
    return {ok: true};
  }
  if (!u) throw new Error('Oturum açın.');

  if (path === 'panel') {
    const myTeacher = db.teachers.find(t => t.profile_id === u.id);
    const allowedStudents = db.students.filter(s =>
      u.role === 'admin' ||
      (u.role === 'teacher' && myTeacher && db.staff_students.some(ss => ss.teacher === myTeacher.id && ss.student === s.id)) ||
      (u.role === 'family' && db.links.some(l => l.profile === u.id && l.student === s.id))
    ).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    const sIds = new Set(allowedStudents.map(s => s.id));
    const sessions = db.sessions
      .filter(s => u.role === 'admin' || (u.role === 'teacher' && myTeacher && s.teacher === myTeacher.id) || (u.role === 'family' && db.participants.some(p => p.session === s.id && sIds.has(p.student))))
      .map(s => ({...s, teacher_name: tName(s.teacher), room_name: rName(s.room), program_name: pName(s.program)}))
      .sort((a, b) => a.starts.localeCompare(b.starts));
    const sessIds = new Set(sessions.map(s => s.id));
    const data = {
      u,
      students: allowedStudents,
      sessions,
      participants: db.participants.filter(p => sessIds.has(p.session) && sIds.has(p.student)),
      plans: db.plans.filter(p => sIds.has(p.student)),
      goals: db.goals,
      progress: db.progress.filter(e => sIds.has(e.student) && (u.role === 'admin' || e.visible || (myTeacher && e.author === myTeacher.id))),
      credits: db.credits.filter(c => sIds.has(c.student)),
      notifications: db.notifications.filter(n => sIds.has(n.student)),
      assignments: db.staff_students.filter(ss => sIds.has(ss.student)).map(ss => {
        const t = db.teachers.find(x => x.id === ss.teacher) || {};
        return {student: ss.student, teacher_id: ss.teacher, teacher_name: t.name || '', teacher_bio: t.bio || '', teacher_programs: (t.program_ids || []).map(pName).filter(Boolean)};
      }),
      programs: db.programs
    };
    if (u.role !== 'family') {
      data.teachers = u.role === 'admin' ? db.teachers : db.teachers.filter(t => t.profile_id === u.id);
      data.rooms = db.rooms;
      data.settings = db.settings;
    }
    if (u.role === 'admin') {
      data.accounts = db.accounts.map(({id, login, name, role}) => ({id, login, name, role}));
      data.applications = db.applications;
      data.links = db.links;
      data.content = db.content;
    }
    return data;
  }

  if (path.startsWith('action/')) {
    const op = path.slice(7);
    if (op === 'changePassword') {
      const acc = db.accounts.find(a => a.id === u.id);
      if (!acc || acc.pass !== body.current) throw new Error('Mevcut parola hatalı.');
      acc.pass = body.next; saveDb(db); return {ok: true};
    }
    if (op === 'preview' || op === 'schedule') {
      const dates = occurrences(body);
      const mins = Number(body.minutes || 45);
      for (const st of dates) {
        const en = new Date(+st + mins * 60000);
        const conflict = db.sessions.find(s => !s.cancelled && new Date(s.starts) < en && new Date(s.ends) > st &&
          (s.teacher === body.teacher || s.room === body.room || db.participants.some(p => p.session === s.id && !p.cancelled_at && (body.students || []).includes(p.student))));
        if (conflict) throw new Error('Çakışan eğitmen, derslik veya öğrenci var: ' + st.toLocaleString('tr-TR', {timeZone: 'Europe/Istanbul'}));
      }
      if (op === 'preview') return {dates: dates.map(d => d.toISOString())};
      const series = dates.length > 1 ? uid() : null;
      const ids = [];
      for (const st of dates) {
        const id = uid(); ids.push(id);
        db.sessions.push({id, series, program: body.program, teacher: body.teacher, room: body.room, starts: st.toISOString(), ends: new Date(+st + mins * 60000).toISOString(), capacity: Number(body.capacity || 1), topic: body.topic || '', cancelled: false});
        for (const sid of (body.students || [])) {
          db.participants.push({session: id, student: sid, cancelled_at: null, attendance: null});
          if (!db.staff_students.some(x => x.teacher === body.teacher && x.student === sid)) db.staff_students.push({teacher: body.teacher, student: sid});
        }
      }
      saveDb(db); return {count: ids.length, ids};
    }
    if (op === 'attendance') {
      const p = db.participants.find(x => x.session === body.session && x.student === body.student);
      if (p) p.attendance = body.status;
      saveDb(db); return {ok: true};
    }
    if (op === 'cancel') {
      const s = db.sessions.find(x => x.id === body.session);
      const p = db.participants.find(x => x.session === body.session && x.student === body.student);
      if (p) { p.cancelled_at = new Date().toISOString(); p.attendance = null; }
      const eligible = s && (new Date(s.starts).getTime() - Date.now() >= (db.settings.hours || 24) * 3600000);
      if (eligible && s) db.credits.push({id: uid(), source: s.id, student: body.student, program: s.program, used_session: null, policy_hours: db.settings.hours});
      if (s && !db.participants.some(x => x.session === s.id && !x.cancelled_at)) s.cancelled = true;
      saveDb(db); return {eligible};
    }
    if (op === 'move') {
      const s = db.sessions.find(x => x.id === body.session);
      if (s) {
        const dur = new Date(s.ends) - new Date(s.starts);
        const st = new Date(body.date + 'T' + body.time + ':00+03:00');
        s.starts = st.toISOString(); s.ends = new Date(+st + dur).toISOString();
        if (body.room) s.room = body.room;
      }
      saveDb(db); return {ok: true};
    }
    if (op === 'join' || op === 'makeup') {
      db.participants.push({session: body.session, student: body.student, cancelled_at: null, attendance: null});
      if (op === 'makeup') { const c = db.credits.find(x => x.id === body.credit); if (c) c.used_session = body.session; }
      saveDb(db); return {ok: true};
    }
    if (op === 'newMakeup') {
      const c = db.credits.find(x => x.id === body.credit);
      const id = uid();
      const st = new Date(body.date + 'T' + body.time + ':00+03:00');
      db.sessions.push({id, series: null, program: c.program, teacher: body.teacher, room: body.room, starts: st.toISOString(), ends: new Date(+st + Number(body.minutes || 45) * 60000).toISOString(), capacity: 1, topic: 'Telafi dersi', cancelled: false});
      db.participants.push({session: id, student: body.student, cancelled_at: null, attendance: null});
      c.used_session = id; saveDb(db); return {ids: [id]};
    }
    if (op === 'progress') {
      const id = uid();
      const myT = db.teachers.find(t => t.profile_id === u.id);
      const stage = body.kind === 'Repertuvar' ? (body.stage || 'Çalışılıyor') : '';
      db.progress.unshift({id, student: body.student, author: myT?.id || null, kind: body.kind, title: body.title, note: body.note || '', due: body.due || null, bpm: body.bpm ? Number(body.bpm) : null, stage, done: stage === 'Tamamlandı' || !!body.done, visible: body.kind !== 'Özel not' && body.visible !== false, filename: body.filename || undefined, created: new Date().toISOString()});
      if (body.kind === 'Materyal' && body.file) db.materials[id] = {filename: body.filename, file: body.file};
      saveDb(db); return {ok: true};
    }
    if (op === 'editProgress') {
      const x = db.progress.find(p => p.id === body.id);
      if (x) {
        x.title = body.title; x.note = body.note || ''; x.due = body.due || null; x.bpm = body.bpm ? Number(body.bpm) : null;
        if (x.kind === 'Repertuvar') { x.stage = body.stage || ''; x.done = x.stage === 'Tamamlandı'; }
        else if (body.done !== undefined) x.done = !!body.done;
        if (x.kind !== 'Özel not' && body.visible !== undefined) x.visible = !!body.visible;
      }
      saveDb(db); return {ok: true};
    }
    if (op === 'toggleProgress') {
      const x = db.progress.find(p => p.id === body.id);
      if (x) {
        if (body.stage !== undefined) { x.stage = body.stage; x.done = body.stage === 'Tamamlandı'; }
        else x.done = !!body.done;
      }
      saveDb(db); return {ok: true};
    }
    if (op === 'deleteProgress') {
      db.progress = db.progress.filter(p => p.id !== body.id);
      delete db.materials[body.id]; saveDb(db); return {ok: true};
    }
    if (op === 'plan') {
      const pid = uid();
      db.plans.unshift({id: pid, student: body.student, title: body.title, start_date: body.start, end_date: body.end});
      String(body.goals || '').split('\n').map(g => g.trim()).filter(Boolean).forEach(title => db.goals.push({id: uid(), plan: pid, title, done: false}));
      saveDb(db); return {ok: true};
    }
    if (op === 'goal') {
      const g = db.goals.find(x => x.id === body.id); if (g) g.done = !!body.done;
      saveDb(db); return {ok: true};
    }
    if (op === 'student') {
      if (body.id) {
        const s = db.students.find(x => x.id === body.id);
        if (s) Object.assign(s, {name: body.name, program: body.program, level: body.level, guardian_name: body.guardian_name || '', phone: body.phone || '', email: body.email || '', photo_consent: !!body.photo_consent, active: body.active !== false});
        if (body.teacher && !db.staff_students.some(x => x.teacher === body.teacher && x.student === body.id)) db.staff_students.push({teacher: body.teacher, student: body.id});
      } else {
        const id = uid();
        db.students.push({id, name: body.name, program: body.program, level: body.level, guardian_name: body.guardian_name || '', phone: body.phone || '', email: body.email || '', photo_consent: !!body.photo_consent, active: true});
        if (body.teacher) db.staff_students.push({teacher: body.teacher, student: id});
      }
      saveDb(db); return {ok: true};
    }
    if (op === 'convertApplication') {
      const a = db.applications.find(x => x.id === body.id);
      if (a) {
        const sid = uid();
        db.students.push({id: sid, name: body.name || a.name, program: body.program || a.program, level: body.level || 'Başlangıç', guardian_name: body.guardian_name || '', phone: body.phone || a.contact || '', email: body.email || '', photo_consent: !!a.photo_consent, active: true});
        if (body.teacher) db.staff_students.push({teacher: body.teacher, student: sid});
        a.status = 'Kayıt oldu'; saveDb(db); return {student: sid};
      }
    }
    if (op === 'application') { const a = db.applications.find(x => x.id === body.id); if (a) a.status = body.status; saveDb(db); return {ok: true}; }
    if (op === 'room') { db.rooms.push({id: uid(), name: body.name, capacity: Number(body.capacity)}); saveDb(db); return {ok: true}; }
    if (op === 'settings') {
      const mapRaw = String(body.map_url || '').trim();
      const mapSrc = mapRaw.match(/src=["']([^"']+)["']/i)?.[1] || mapRaw;
      const waRaw = String(body.wa || '').trim();
      const waClean = /^https:\/\/wa\.me\//i.test(waRaw) ? waRaw : waRaw.replace(/\D/g, '');
      Object.assign(db.settings, {wa: waClean, address: String(body.address || '').trim(), map_url: safeHttpsUrl(mapSrc), hours: Number(body.hours), notice: body.notice || '', memo: body.memo || ''});
      saveDb(db); return {ok: true};
    }
    if (op === 'program') { const p = db.programs.find(x => x.id === body.id); if (p) Object.assign(p, {ages: body.ages, mode: body.mode, minutes: Number(body.minutes)}); saveDb(db); return {ok: true}; }
    if (op === 'teacher') { const t = db.teachers.find(x => x.id === body.id); if (t) Object.assign(t, {bio: body.bio || '', media: safeHttpsUrl(body.media), published: !!body.published, program_ids: body.programs || []}); saveDb(db); return {ok: true}; }
    if (op === 'content') {
      const cleanMedia = safeHttpsUrl(body.media);
      if (body.id) { const c = db.content.find(x => x.id === body.id); if (c) Object.assign(c, {kind: body.kind, title: body.title, body: body.body || '', media: cleanMedia}); }
      else db.content.push({id: uid(), kind: body.kind, title: body.title, body: body.body || '', media: cleanMedia});
      saveDb(db); return {ok: true};
    }
    if (op === 'deleteContent') { db.content = db.content.filter(x => x.id !== body.id); saveDb(db); return {ok: true}; }
    if (op === 'account') {
      const id = uid();
      db.accounts.push({id, login: String(body.login).toLowerCase(), name: body.name, role: body.role, pass: body.password});
      if (body.role === 'teacher') {
        if (body.teacher) { const t = db.teachers.find(x => x.id === body.teacher); if (t) t.profile_id = id; }
        else db.teachers.push({id: uid(), profile_id: id, name: body.name, bio: '', media: '', published: false, program_ids: []});
      }
      if (body.role === 'family') (body.students || []).forEach(s => db.links.push({profile: id, student: s}));
      saveDb(db); return {ok: true};
    }
    if (op === 'resetPassword') { const a = db.accounts.find(x => x.id === body.profile); if (a) a.pass = body.password; saveDb(db); return {ok: true}; }
    if (op === 'link') {
      if (body.remove) db.links = db.links.filter(l => !(l.profile === body.profile && l.student === body.student));
      else if (!db.links.some(l => l.profile === body.profile && l.student === body.student)) db.links.push({profile: body.profile, student: body.student});
      saveDb(db); return {ok: true};
    }
    if (op === 'assign') {
      if (body.remove) db.staff_students = db.staff_students.filter(x => !(x.teacher === body.teacher && x.student === body.student));
      else if (!db.staff_students.some(x => x.teacher === body.teacher && x.student === body.student)) db.staff_students.push({teacher: body.teacher, student: body.student});
      saveDb(db); return {ok: true};
    }
  }
  return {ok: true};
}
