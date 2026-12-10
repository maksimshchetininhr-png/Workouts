// The only place the version lives: index.html shows it and the service worker
// cache is keyed on it, so bump this one line for each release.
const APP_VERSION = '5.31';

const STORAGE = {
  settings: 'trainingApp.settings.v1',
  logs: 'trainingApp.logs.v1',
  benchmarks: 'trainingApp.benchmarks.v1',
  restTimer: 'trainingApp.restTimer.v1',
  override: 'trainingApp.todayOverride.v1',
  meta: 'trainingApp.meta.v1',
  program: 'trainingApp.program.v1'
};

const defaultSettings = {
  startDate: '2026-10-10',
  sessionDates: {},
  planMode: 'simplified',
  profile: { age: 36, heightCm: 181, bodyweightKg: 82 },
  baselines: {
    deadlift5RM: '',
    chinupMax: 8,
    chestPress: 35,
    dbRow: 16,
    hipThrust: '',
    farmerCarryTotal: '',
    lateralRaise: 4,
    scaption: 4,
    hammerCurl: 10
  },
  prefs: { sound: true, wakeLock: true }
};

const cycles = [
  { weeks:[1,2,3,4], name:'Back + Biceps', focus:'Deadlift and chin-up strength, back hypertrophy, biceps growth' },
  { weeks:[5,6,7,8], name:'Delts + Triceps', focus:'Shoulder-friendly delt size, triceps growth, arm development' },
  { weeks:[9,10,11,12], name:'Arms + Functional Strength', focus:'Biceps/triceps, deadlift, weighted chin-up, carries and trunk strength' }
];

const progressionNote = (week) => {
  const phase = ((week - 1) % 4) + 1;
  return [
    'Establish loads. Stay around 3 RIR.',
    'Add reps where possible. Aim for ~2 RIR.',
    'Progress load if you hit the top of the rep range. Work around 1–2 RIR.',
    'Consolidation week: reduce working sets by ~30–40%; no grinders.'
  ][phase - 1];
};

const warmups = {
  1: {
    sat: [
      ['BikeErg / easy bike','3 min'],
      ['Hip hinge drill','10 reps'],
      ['Band external rotation','12/side'],
      ['Scapular pull-up','8 reps'],
      ['Deadlift ramp-up','3 progressive sets before work sets']
    ],
    sun: [
      ['Easy bike','3 min'],
      ['Band external rotation','12/side'],
      ['Serratus wall slide','8–10 reps'],
      ['Very light lateral raise','15 reps'],
      ['Light scaption','12 reps']
    ],
    wed: [
      ['Easy bike','3 min'],
      ['Hip hinge drill','8 reps'],
      ['Band external rotation','12/side'],
      ['Deadlift ramp-up','2 progressive technique sets'],
      ['Machine chest press ramp-up','1–2 light sets']
    ]
  },
  2: {
    sat: [
      ['BikeErg / easy bike','3 min'],
      ['Hip hinge drill','10 reps'],
      ['Band external rotation','12/side'],
      ['Scapular pull-up','8 reps'],
      ['Deadlift ramp-up','3 progressive sets before work sets']
    ],
    sun: [
      ['Easy bike','3 min'],
      ['Band external rotation','12/side'],
      ['Serratus wall slide','8–10 reps'],
      ['Light scaption','12 reps'],
      ['Very light lateral raise','15 reps']
    ],
    wed: [
      ['Easy bike','3 min'],
      ['Band external rotation','12/side'],
      ['Serratus wall slide','8–10 reps'],
      ['Machine chest press ramp-up','2 light sets'],
      ['Light cable lateral raise','12 reps/side']
    ]
  },
  3: {
    sat: [
      ['BikeErg / easy bike','3 min'],
      ['Hip hinge drill','10 reps'],
      ['Band external rotation','12/side'],
      ['Scapular pull-up','8 reps'],
      ['Deadlift ramp-up','3 progressive sets before work sets']
    ],
    sun: [
      ['Easy bike','3 min'],
      ['Band external rotation','12/side'],
      ['Serratus wall slide','8–10 reps'],
      ['Light scaption','12 reps'],
      ['Very light lateral raise','15 reps']
    ],
    wed: [
      ['Easy bike','3 min'],
      ['Hip hinge drill','8 reps'],
      ['Band external rotation','12/side'],
      ['Deadlift ramp-up','2 progressive technique sets'],
      ['Machine chest press ramp-up','1–2 light sets']
    ]
  }
};

const basePrograms = {
  1: {
    sat: [
      ['Deadlift',4,'5–7','Main strength lift. Build up gradually; one hard hinge day.'],
      ['Strict chin-up',4,'5–8','Main pulling goal. Neutral or supinated grip; no kipping.'],
      ['Chest-supported DB row',3,'8–12','Strict, chest supported.'],
      ['Hammer curl',2,'8–12','Direct biceps work without excessive fatigue.'],
      ['DB triceps extension / kickback',2,'10–15','Choose the pain-free shoulder-friendly option.'],
      ['Farmer carry',2,'30–40 m','Heavy, ribs down, shoulders relaxed.'],
      ['Ab wheel',3,'6–12','Gymnastics-style anti-extension core. Keep ribs down and stop before the lower back arches.']
    ],
    sun: [
      ['DB lateral raise',3,'12–20','Strict reps; no shrugging.'],
      ['DB scaption',3,'10–15','Pain-free scapular plane.'],
      ['Rear-delt raise',2,'12–20','Chest-supported if possible.'],
      ['Band triceps pressdown',3,'12–20','Shoulder-friendly triceps volume.'],
      ['Hanging knee raise',3,'8–15','Controlled; no swinging. Progress toward straighter-leg raises only if the shoulder stays calm.']
    ],
    wed: [
      ['Deadlift technique',2,'5','Light technique exposure at about 60–70% of Saturday; ~4 RIR.'],
      ['Machine chest press',4,'8–12','Pain-free ROM only.'],
      ['Hip thrust',3,'8–12','Moderately heavy; main secondary lower-body lift.'],
      ['Seated or cable row',3,'8–12','Controlled full ROM.'],
      ['Cable lateral raise',2,'12–20','Second weekly delt exposure; smooth pain-free reps.'],
      ['Cable curl',3,'8–12','Second direct biceps exposure.'],
      ['Cable triceps pushdown',3,'10–15','Second direct triceps exposure; no shoulder compensation.'],
      ['Hollow rock',3,'10–20','Gymnastics core control. Keep the lower back pressed down and make each rock smooth.']
    ]
  },
  2: {
    sat: [
      ['Deadlift',3,'5–6','Maintain strength with clean reps.'],
      ['Strict chin-up',3,'6–8','Maintain pulling strength.'],
      ['Chest-supported DB row',2,'8–12','Back maintenance without excess fatigue.'],
      ['Hammer curl',3,'8–12','Direct biceps volume.'],
      ['DB triceps extension / kickback',3,'10–15','Direct triceps volume; pain-free option only.'],
      ['Farmer carry',2,'30–40 m','Grip + trunk + loaded carry.'],
      ['Ab wheel',3,'6–12','Gymnastics-style anti-extension core. Keep ribs down and stop before the lower back arches.']
    ],
    sun: [
      ['DB lateral raise',3,'12–20','Primary lateral-delt work.'],
      ['DB scaption',2,'10–15','Pain-free shoulder-capacity work.'],
      ['Rear-delt raise',2,'12–20','Controlled; chest-supported if possible.'],
      ['Band triceps pressdown',4,'12–20','Main triceps-volume movement.'],
      ['Hanging knee raise',3,'8–15','Controlled; no swinging. Progress toward straighter-leg raises only if the shoulder stays calm.']
    ],
    wed: [
      ['Machine chest press',3,'8–12','Only if pain-free.'],
      ['Hip thrust',3,'8–12','Posterior-chain maintenance.'],
      ['Cable lateral raise',3,'12–20','Second shoulder session of the week; smooth pain-free reps.'],
      ['Cable rear-delt fly',2,'12–20','Light and controlled.'],
      ['Cable curl',3,'8–12','Second direct biceps exposure.'],
      ['Cable triceps pushdown',3,'10–15','Second direct triceps exposure.'],
      ['Hollow rock',3,'10–20','Gymnastics core control. Keep the lower back pressed down and make each rock smooth.']
    ]
  },
  3: {
    sat: [
      ['Deadlift',4,'4–6','Primary functional-strength lift.'],
      ['Weighted / strict chin-up',4,'4–6','Add load only when bodyweight sets are clean.'],
      ['Farmer carry',3,'30–40 m','Progress total load.'],
      ['Chest-supported DB row',2,'8–10','Keep back strength without crowding arm work.'],
      ['Hammer curl',2,'8–12','Direct biceps strength-hypertrophy work.'],
      ['DB triceps extension / kickback',2,'10–15','Direct triceps work; pain-free option only.'],
      ['Ab wheel',3,'6–12','Gymnastics-style anti-extension core. Keep ribs down and stop before the lower back arches.']
    ],
    sun: [
      ['DB lateral raise',3,'12–20','Upper-body hypertrophy.'],
      ['DB scaption',2,'12–15','Maintain shoulder capacity.'],
      ['Rear-delt raise',2,'12–20','Controlled.'],
      ['Band triceps pressdown',3,'12–20','Main triceps hypertrophy work.'],
      ['Suitcase carry',2,'30 m/side','Anti-lateral-flexion trunk + grip.'],
      ['Hanging knee raise',3,'8–15','No swinging. Progress toward straighter-leg raises only if the shoulder stays calm.']
    ],
    wed: [
      ['Deadlift technique',2,'3–5','Light technique exposure at about 60–70% of Saturday; keep it easy.'],
      ['Hip thrust',3,'6–10','Strong secondary hip-extension movement.'],
      ['Machine chest press',3,'8–12','Pain-free chest maintenance.'],
      ['Cable row',3,'8–12','Controlled upper-back work.'],
      ['Cable lateral raise',2,'12–20','Second weekly delt exposure; shoulder-friendly hypertrophy work.'],
      ['Cable curl',3,'8–12','Second direct biceps exposure.'],
      ['Cable triceps pushdown',3,'10–15','Second direct triceps exposure.'],
      ['Hollow rock',3,'10–20','Gymnastics core control. Keep the lower back pressed down and make each rock smooth.']
    ]
  }
};

const cfWednesdayPrograms = {
  1: [
    ['Deadlift technique',2,'5','Light technique exposure at about 60–70% of Saturday; ~4 RIR.'],
    ['DB bench press',4,'8–12','Neutral or comfortable grip; use only a pain-free shoulder range.'],
    ['Hip thrust',3,'8–12','Moderately heavy; main secondary lower-body lift.'],
    ['Ring row',3,'8–12','Strict body line; make the angle harder as reps improve.'],
    ['DB lateral raise',2,'12–20','Strict reps; no shrugging.'],
    ['Hammer curl',3,'8–12','Strict direct biceps work.'],
    ['DB triceps extension / kickback',3,'10–15','Choose the shoulder-friendly DB option.'],
    ['Hollow rock',3,'10–20','Keep the lower back pressed down and make each rock smooth.']
  ],
  2: [
    ['DB bench press',3,'8–12','Neutral or comfortable grip; use only a pain-free shoulder range.'],
    ['Hip thrust',3,'8–12','Posterior-chain maintenance.'],
    ['Ring row',3,'8–12','Strict body line; make the angle harder as reps improve.'],
    ['DB lateral raise',3,'12–20','Primary Wednesday delt work.'],
    ['Hammer curl',3,'8–12','Strict direct biceps work.'],
    ['DB triceps extension / kickback',3,'10–15','Choose the shoulder-friendly DB option.'],
    ['Hollow rock',3,'10–20','Keep the lower back pressed down and make each rock smooth.']
  ],
  3: [
    ['Deadlift technique',2,'3–5','Light technique exposure at about 60–70% of Saturday; keep it easy.'],
    ['Hip thrust',3,'6–10','Strong secondary hip-extension movement.'],
    ['DB bench press',3,'8–12','Neutral or comfortable grip; use only a pain-free shoulder range.'],
    ['Ring row',3,'8–12','Strict body line; progress the body angle before adding load.'],
    ['DB lateral raise',2,'12–20','Second weekly delt exposure.'],
    ['Hammer curl',3,'8–12','Strict direct biceps work.'],
    ['DB triceps extension / kickback',3,'10–15','Choose the shoulder-friendly DB option.'],
    ['Hollow rock',3,'10–20','Keep the lower back pressed down and make each rock smooth.']
  ]
};

const goalMap = {
  1: {
    'Deadlift': 'Cycle goal: build your clean 5–7 rep working load. By Week 3 aim for more reps or ~+5 kg at similar RIR and pain.',
    'Strict chin-up': 'Cycle goal: add clean reps across the four sets and improve your max strict-rep benchmark.',
    'Hammer curl': 'Arm goal: progress strict reps and load without swinging.',
    'Cable curl': 'Arm goal: progress reps first, then the smallest load increase while keeping full elbow flexion.',
    'Deadlift technique': 'Technique goal: practice crisp setup, bracing and bar path without fatigue; this is not a hard set day.',
    'Machine chest press': 'Secondary goal: reach all prescribed sets at 12 reps pain-free before increasing the stack.',
    'DB bench press': 'CF-gym press goal: build clean pain-free 8–12 rep sets, then increase the dumbbells by the smallest available step.',
    'Cable lateral raise': 'Secondary shoulder goal: build clean pain-free reps on the Wednesday delt exposure before adding load.'
  },
  2: {
    'DB lateral raise': 'Cycle goal: add strict reps first, then the smallest load jump without shrugging or shoulder irritation.',
    'DB scaption': 'Shoulder goal: own the current load for clean pain-free reps before increasing.',
    'Hammer curl': 'Arm goal: progress reps or load while keeping the eccentric controlled.',
    'DB triceps extension / kickback': 'Arm goal: progress the pain-free triceps variation without provoking the shoulder.',
    'Band triceps pressdown': 'Arm goal: add reps or band tension while keeping shoulders quiet.',
    'Cable triceps pushdown': 'Arm goal: progress triceps load/reps with no shoulder compensation.',
    'Cable curl': 'Arm goal: add reps, then load, while maintaining strict form.',
    'Machine chest press': 'Secondary goal: maintain or slowly progress pain-free pressing capacity.',
    'DB bench press': 'CF-gym press goal: maintain or slowly progress pain-free 8–12 rep dumbbell pressing.',
    'Cable lateral raise': 'Cycle goal: use Wednesday as the second shoulder session; progress reps first, then load without irritation.'
  },
  3: {
    'Deadlift': 'Cycle goal: strongest clean 4–6 rep sets of the program in Week 11; no grinders.',
    'Weighted / strict chin-up': 'Cycle goal: once 4 × 6 bodyweight is comfortable, add 2.5 kg and rebuild reps.',
    'Farmer carry': 'Cycle goal: carry ~10–20% more total load than your Week 9 baseline for the same distance.',
    'Hammer curl': 'Arm goal: beat your Cycle 2 biceps performance while keeping form strict.',
    'Band triceps pressdown': 'Arm goal: continue adding quality triceps volume without shoulder irritation.',
    'Cable curl': 'Arm goal: finish the cycle with your strongest strict 8–12 rep cable-curl sets.',
    'Cable triceps pushdown': 'Arm goal: finish the cycle with your strongest pain-free 10–15 rep pushdown sets.',
    'Deadlift technique': 'Technique goal: reinforce the Saturday deadlift pattern without adding meaningful fatigue.',
    'Hip thrust': 'Secondary strength goal: progress a strong 6–10 rep hip-extension pattern while the knee stays calm.',
    'DB bench press': 'CF-gym press goal: progress clean pain-free 8–12 rep dumbbell sets without forcing the shoulder.',
    'Cable lateral raise': 'Secondary shoulder goal: maintain or improve delt size with a second weekly pain-free exposure.'
  }
};

// v4.4: curated movement demo links. Exercise names open the primary demo;
// movements with more than one programmed option also expose alternate demo links.
const movementVideos = {
  'BikeErg / easy bike': [{label:'BikeErg setup', url:'https://www.youtube.com/watch?v=xWE5Q_NljyY'}],
  'Hip hinge drill': [{label:'Hip hinge drill', url:'https://www.youtube.com/watch?v=EK0P-9nIECY'}],
  'Band external rotation': [{label:'Band external rotation', url:'https://www.youtube.com/watch?v=aePkwVQ1yLw'}],
  'Scapular pull-up': [{label:'Scapular pull-up', url:'https://www.wodbuilders.com/en/exercises/scapular-pull-up'}],
  'Deadlift': [{label:'Deadlift technique', url:'https://www.youtube.com/watch?v=MBbyAqvTNkU'}],
  'Serratus wall slide': [{label:'Serratus wall slide', url:'https://fit-pro.com/videos-450-Functionally-Fit-Serratus-Wall-Slide.html'}],
  'GHD hip extension': [{label:'GHD hip extension', url:'https://www.youtube.com/watch?v=yCoUpLutVo8'}],
  'Chest-supported DB row': [{label:'Chest-supported row', url:'https://www.youtube.com/watch?v=0UBRfiO4zDs'}],
  'Machine chest press': [{label:'Machine chest press', url:'https://www.youtube.com/watch?v=NwzUje3z0qY'}],
  'DB bench press': [{label:'DB bench press', url:'https://www.youtube.com/watch?v=VmB1G1K7v94'}],
  'Ring row': [{label:'Ring row', url:'https://www.youtube.com/watch?v=sEAOZc77wk8'}],
  'Bodyweight glute bridge': [{label:'Glute bridge demos', url:'https://bretcontreras.com/the-evolution-of-the-hip-thrust/'}],
  'DB lateral raise': [{label:'DB lateral raise', url:'https://www.youtube.com/watch?v=4hTUCDUQaNA'}],
  'DB scaption': [{label:'DB scaption', url:'https://tigerfitness.com/blogs/exercise-database/dumbbell-scaption'}],
  'Cable lateral raise': [{label:'Cable lateral raise', url:'https://www.youtube.com/watch?v=lq7eLC30b9w'}],
  'Hip thrust': [{label:'Hip thrust', url:'https://www.youtube.com/watch?v=zbcGIPsNO6g'}],
  'Strict chin-up': [{label:'Strict pull/chin-up', url:'https://www.youtube.com/watch?v=HRV5YKKaeVw'}],
  'Farmer carry': [{label:'Farmer carry', url:'https://www.youtube.com/watch?v=lLAw6fUccKA'}],
  'Hammer curl': [{label:'Hammer curl', url:'https://www.youtube.com/watch?v=XOEL4MgekYE'}],
  'Ab wheel': [{label:'Ab wheel', url:'https://www.youtube.com/watch?v=OJIWMlLa38Q'}],
  'Hanging knee raise': [{label:'Hanging knee raise', url:'https://support.runna.com/en/articles/6376285-hanging-knee-raise-exercise-tutorial'}],
  'Hollow rock': [{label:'Hollow rock', url:'https://www.youtube.com/watch?v=SfkuOb_1GK8'}],
  'Seated or cable row': [{label:'Seated cable row', url:'https://www.youtube.com/watch?v=UCXxvVItLoM'}],
  'Leg curl': [{label:'Leg curl', url:'https://www.youtube.com/watch?v=jobEeklwrrs'}],
  'Cable triceps pushdown': [{label:'Cable triceps pushdown', url:'https://www.youtube.com/watch?v=_w-HpW70nSQ'}],
  'Pallof press': [{label:'Pallof press', url:'https://www.youtube.com/watch?v=HXrLaqNIkTs'}],
  'Rear-delt raise': [{label:'Rear-delt raise', url:'https://www.youtube.com/watch?v=a2S4pCIVZGw'}],
  'DB triceps extension / kickback': [
    {label:'DB triceps extension', url:'https://www.youtube.com/watch?v=k0OT0xqAXJs'},
    {label:'DB triceps kickback', url:'https://www.youtube.com/watch?v=dnyUwaA7Pok'}
  ],
  'Band triceps pressdown': [{label:'Band triceps pressdown', url:'https://www.youtube.com/watch?v=Tz-eIqfB-1Y'}],
  'Cable rear-delt fly': [{label:'Cable rear-delt fly', url:'https://www.youtube.com/watch?v=ATSjVXoOgVg'}],
  'Cable curl': [{label:'Cable curl', url:'https://www.youtube.com/watch?v=ra-Kxl5JmUU'}],
  'Weighted / strict chin-up': [
    {label:'Weighted chin-up', url:'https://www.youtube.com/watch?v=ktTWlfShrP8'},
    {label:'Strict pull/chin-up', url:'https://www.youtube.com/watch?v=HRV5YKKaeVw'}
  ],
  'Suitcase carry': [{label:'Suitcase carry', url:'https://www.muscleandstrength.com/exercises/dumbbell-suitcase-carry'}],
  '1-arm DB row': [{label:'1-arm DB row', url:'https://www.youtube.com/watch?v=dFzUjzfih7k'}],
  'Cable row': [{label:'Cable row', url:'https://www.youtube.com/watch?v=UCXxvVItLoM'}],
  'Optional curls + triceps': [
    {label:'Cable curl', url:'https://www.youtube.com/watch?v=ra-Kxl5JmUU'},
    {label:'Triceps pushdown', url:'https://www.youtube.com/watch?v=_w-HpW70nSQ'}
  ],
  'Ab wheel / hanging knee raise': [
    {label:'Ab wheel', url:'https://www.youtube.com/watch?v=OJIWMlLa38Q'},
    {label:'Hanging knee raise', url:'https://support.runna.com/en/articles/6376285-hanging-knee-raise-exercise-tutorial'}
  ]
};

const movementVideoAliases = {
  'Easy bike':'BikeErg / easy bike',
  'Deadlift ramp-up':'Deadlift',
  'Light DB row':'Chest-supported DB row',
  'Machine chest press ramp-up':'Machine chest press',
  'DB bench press ramp-up':'DB bench press',
  'Very light lateral raise':'DB lateral raise',
  'Light scaption':'DB scaption',
  'Light cable lateral raise':'Cable lateral raise',
  'Hip thrust ramp-up':'Hip thrust',
  'Deadlift technique':'Deadlift'
};

const dayNames = {
  1: { sat:'Pull Strength + Arms', sun:'Delts + Arms', wed:'Upper + Hips' },
  2: { sat:'Strength + Arms', sun:'Delts + Arms', wed:'Upper Pump + Hips' },
  3: { sat:'Strength + Carry', sun:'Arms + Trunk', wed:'Upper + Hips' }
};
const DAYS = ['sat','sun','wed'];

const ICONS = {
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  chev:'<path d="M9 6l6 6-6 6"/>',
  swap:'<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>'
};
function icon(name, cls=''){
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function videosForMovement(name){
  const base=name==='Deadlift volume'?'Deadlift':name==='Chin-up volume'?'Strict chin-up':name;
  const key=movementVideoAliases[base] || base;
  return movementVideos[key] || [];
}
function movementTitleHTML(name){
  const videos=videosForMovement(name), safe=escapeHtml(name);
  if(!videos.length) return safe;
  return `<a class="movement-link" href="${videos[0].url}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${safe} technique demo">${safe}<span class="video-indicator">${icon('play')}</span></a>`;
}
function videoChipsHTML(name){
  const videos=videosForMovement(name);
  if(!videos.length) return '';
  return `<div class="video-chips">${videos.map(v=>`<a class="video-chip" href="${v.url}" target="_blank" rel="noopener noreferrer">${icon('play')}${escapeHtml(videos.length>1?v.label:'Technique video')}</a>`).join('')}</div>`;
}

const benchmarkRows = [
  ['Strict chin-ups','max reps'],
  ['Weighted chin-up','3–5RM load'],
  ['Deadlift','comfortable 5RM'],
  ['Farmer carry 40 m','total load'],
  ['Machine chest press','8–12RM'],
  ['Hip thrust','8–10RM'],
  ['Ab wheel','max clean reps'],
  ['Bodyweight','kg'],
  ['Waist','cm']
];

const trendLifts = [
  {label:'Deadlift strength', names:['Deadlift'], mode:'load'},
  {label:'Deadlift volume', names:['Deadlift volume'], mode:'load'},
  {label:'Chin-up volume (BW)', names:['Chin-up volume'], mode:'reps',bodyweightOnly:true},
  {label:'Strict chin-up (BW)', names:['Strict chin-up','Weighted / strict chin-up'], mode:'reps',bodyweightOnly:true},
  {label:'Weighted chin-up (+kg)', names:['Weighted / strict chin-up'], mode:'load'},
  {label:'Machine chest press', names:['Machine chest press'], mode:'load'},
  {label:'DB bench (per hand)', names:['DB bench press'], mode:'load'},
  {label:'Hanging knee raise',names:['Hanging knee raise'],mode:'reps'},
  {label:'Hanging bent-leg raise',names:['Hanging bent-leg raise'],mode:'reps'},
  {label:'Hanging straight-leg raise',names:['Hanging straight-leg raise'],mode:'reps'},
  {label:'GHD sit-up',names:['GHD sit-up'],mode:'reps'},
  {label:'Farmer carry', names:['Farmer carry'], mode:'load'},
  {label:'Lateral raise', names:['DB lateral raise'], mode:'load'},
  {label:'Hammer curl', names:['Hammer curl'], mode:'load'}
];

function deepSettings(raw){
  const out = structuredClone(defaultSettings);
  if(!raw) return out;
  if(raw.startDate) out.startDate = raw.startDate;
  if(raw.planMode==='imported') out.planMode='imported';
  // Only accept real calendar dates for known sessions from older/imported settings.
  for(const [key,value] of Object.entries(raw.sessionDates || {})){
    if(/^w([1-9]|1[0-2])-(sat|sun|wed)$/.test(key) && validScheduleDate(value)) out.sessionDates[key]=value;
  }
  out.profile = {...out.profile, ...(raw.profile||{})};
  out.baselines = {...out.baselines, ...(raw.baselines||{})};
  out.prefs = {...out.prefs, ...(raw.prefs||{})};
  if(raw.chestStart && !raw.baselines?.chestPress) out.baselines.chestPress = raw.chestStart;
  if(raw.rowStart && !raw.baselines?.dbRow) out.baselines.dbRow = raw.rowStart;
  return out;
}


/* KB conditioning: one repeatable prescription per training day per 3-week block. */
const KB_BLOCKS = [
  {
    sat:{name:'Clean technique',mode:'EMOM',minutes:6,stations:['8 waist passes (4 each direction)','4 light dead-stop cleans (2 per side)','8 KB floor glute bridges'],why:'After heavy deadlifts and carries: low-volume clean practice, no hard swings or extra carries.'},
    sun:{name:'Swing engine',mode:'EMOM',minutes:6,stations:['10 two-hand Russian swings','8 waist passes (4 each direction)','4 cleans (2 per side)'],why:'A moderate hinge-based conditioning dose after upper-body skill work, without more pressing or heavy pulling.'},
    wed:{name:'Swing & clean',mode:'AMRAP',minutes:6,stations:['8 two-hand Russian swings','4 cleans (2 per side)','6 waist passes (3 each direction)'],roundReps:18,cap:4,why:'A short dynamic complex after upper strength and posterior-chain work; cap the volume.'}
  },
  {
    sat:{name:'Precision & control',mode:'EMOM',minutes:6,stations:['6 KB floor glute bridges','4 light dead-stop cleans (2 per side)','6 dead-bug heel taps (3 per side, bell close to chest)'],why:'Controlled low-volume technique and trunk work; no additional heavy hinge or grip work.'},
    sun:{name:'Switch & row',mode:'EMOM',minutes:8,stations:['8 hand-to-hand swings','6 light supported one-arm KB rows (3 per side)','4 cleans (2 per side)','8 waist passes (4 each direction)'],why:'Mix moderate swing practice with a small dose of supported horizontal pulling, without hard unsupported rows.'},
    wed:{name:'One-arm flow',mode:'EMOM',minutes:8,stations:['4 single-arm swings + 2 cleans, left arm','4 single-arm swings + 2 cleans, right arm'],why:'A smooth single-bell complex with limited repetitions, alternating arms and resting every minute.'}
  },
  {
    sat:{name:'Reset & brace',mode:'EMOM',minutes:6,stations:['6 light dead-stop swings (reset each rep)','8 waist passes (4 each direction)','6 dead-bug heel taps (3 per side, bell close to chest)'],why:'Only twelve easy swings in total after the heavy strength session; prioritize crisp technique.'},
    sun:{name:'Hand-switch flow',mode:'AMRAP',minutes:6,stations:['8 hand-to-hand swings','4 cleans (2 per side)','6 waist passes (3 each direction)'],roundReps:18,cap:4,why:'Conditioning without extra pressing; capped to respect recovery from Saturday.'},
    wed:{name:'Four-station engine',mode:'EMOM',minutes:8,stations:['8 two-hand Russian swings','4 cleans (2 per side)','8 waist passes (4 each direction)','6 dead-bug heel taps (3 per side, bell close to chest)'],why:'A mixed conditioning block with alternating dynamic and lower-fatigue stations rather than more heavy rows or presses.'}
  },
  {
    sat:{name:'Clean & control',mode:'EMOM',minutes:6,stations:['4 light cleans (2 per side) + 6 waist passes (3 each direction)','6 KB floor glute bridges + 6 dead-bug heel taps (3 per side)'],why:'A controlled skill finisher with only twelve cleans and no high-volume swings.'},
    sun:{name:'Swing variations',mode:'EMOM',minutes:8,stations:['8 two-hand Russian swings','6 hand-to-hand swings','4 cleans (2 per side)','6 light supported one-arm KB rows (3 per side)'],why:'Practice two swing variations, with a small horizontal pulling dose and plenty of rest.'},
    wed:{name:'Single-bell ladder flow',mode:'AMRAP',minutes:8,stations:['6 single-arm swings (3 per side)','6 cleans (3 per side)','8 waist passes (4 each direction)'],roundReps:20,cap:4,why:'A repeatable single-bell complex with no extra carries, pressing or heavy rows.'}
  }
];
// Preserve already logged/timed v1 workouts, and never compare different prescriptions.
const KB_DURATION_UPDATES = {
  '1-sun':{minutes:10,stations:[...KB_BLOCKS[0].sun.stations,'6 dead-bug heel taps (3 per side, bell close to chest)','Rest / easy breathing']},
  '1-wed':{minutes:8,cap:5},
  '2-sun':{minutes:10,stations:[...KB_BLOCKS[1].sun.stations,'Rest / easy breathing']},
  '3-sun':{minutes:10,cap:5},
  '4-sun':{minutes:10,stations:[...KB_BLOCKS[3].sun.stations,'Rest / easy breathing']}
};
function kbPlan(week,day){
  const block=Math.floor((week-1)/3);
  const p=KB_BLOCKS[block]?.[day];
  if(!p)return null;
  const key=(block+1)+'-'+day;
  const legacyId='kb-v1-'+key;
  const entry=getSessionLog(week,day);
  const change=KB_DURATION_UPDATES[key];
  const keepLegacy=entry.finisher?.id===legacyId || (entry.completed && !entry.finisher?.id);
  const updated=!!change&&!keepLegacy;
  return {...p,...(updated?change:{}),block:block+1,id:(updated?'kb-v2-':'kb-v1-')+key,firstWeek:block*3+1,lastWeek:block*3+3};
}
function kbRecord(entry,p){
  return entry?.finisher?.id===p?.id ? entry.finisher : {};
}
function kbScoreText(p,r){
  if(r.status==='skipped') return 'Skipped';
  if(r.status!=='done') return 'Not logged';
  const score=p.mode==='EMOM' ? r.rounds+'/'+p.minutes+' minutes' : r.rounds+' rounds + '+(r.extraReps||0)+' reps';
  return score+' · '+r.weightKg+' kg'+(r.effort?' · RPE '+r.effort:'')+(r.scaled?' · easy / scaled':'');
}
function kbComparableScores(week,day,p,weight){
  const records=[];
  for(let w=p.firstWeek;w<week;w++){
    const r=kbRecord(getSessionLog(w,day),p);
    if(r.status==='done' && !r.scaled && !isDeload(w) && Number(r.weightKg)===Number(weight)) records.push(r);
  }
  return records;
}
function kbRank(p,r){return p.mode==='EMOM'?Number(r.rounds):Number(r.rounds)*p.roundReps+Number(r.extraReps||0);}
function kbPreviousText(week,day,p,r){
  const prior=[];
  for(let w=p.firstWeek;w<week;w++){
    const old=kbRecord(getSessionLog(w,day),p);
    if(old.status==='done'&&!old.scaled&&!isDeload(w))prior.push({week:w,record:old});
  }
  if(!prior.length)return 'First benchmark for this prescription. Start light, then repeat the same bell and duration.';
  const last=prior.at(-1), comps=kbComparableScores(week,day,p,r.weightKg||last.record.weightKg);
  const best=comps.reduce((a,b)=>!a||kbRank(p,b)>kbRank(p,a)?b:a,null);
  return 'Last: W'+last.week+' · '+kbScoreText(p,last.record)+(best?' | Best at '+best.weightKg+' kg: '+kbScoreText(p,best):'');
}

/* Specific exercise demonstrations, including independent links inside complexes. */
const KB_VIDEO_DEMOS = [
  {pattern:/dead-stop cleans?/i,label:'Dead-stop kettlebell clean',url:'https://www.youtube.com/watch?v=-qRJt0Dil-o'},
  {pattern:/dead-stop swings?/i,label:'Dead-stop kettlebell swing',url:'https://www.originalkettlebell.com/en-us/exercise/kettlebell-dead-stop-swing'},
  {pattern:/hand-to-hand swings?/i,label:'Hand-to-hand swing — Lebe Stark',url:'https://www.youtube.com/watch?v=ae6nV6pFRG4&t=412s'},
  {pattern:/single-arm swings?/i,label:'Single-arm kettlebell swing',url:'https://www.youtube.com/watch?v=I0aqlPSIlC8'},
  {pattern:/Russian swings?/i,label:'Two-hand Russian swing',url:'https://patient.info/video/russian-kettlebell-swing'},
  {pattern:/cleans?/i,label:'Single-arm kettlebell clean',url:'https://www.youtube.com/watch?v=rndZDA3vUnU&t=110s'},
  {pattern:/waist passes/i,label:'Around-the-body kettlebell pass',url:'https://us.physitrack.com/home-exercise-video/around-the-body-kettlebell-pass'},
  {pattern:/supported one-arm KB rows?/i,label:'Bench-supported kettlebell row',url:'https://us.physitrack.com/home-exercise-video/kettlebell-row'},
  {pattern:/glute bridges?/i,label:'Kettlebell floor glute bridge',url:'https://www.youtube.com/watch?v=-EXktk7bwSU'},
  {pattern:/dead-bug heel taps/i,label:'Kettlebell dead bug (demo: arms extended; use bell close to chest as prescribed)',url:'https://www.joy2move.net/exercises/dead-bug-kettlebell'}
];
function kbMovementHTML(station){
  return station.split(' + ').map(part=>{
    const demo=KB_VIDEO_DEMOS.find(v=>v.pattern.test(part));
    const safe=escapeHtml(part);
    if(!demo)return safe;
    const label=escapeHtml('Watch '+demo.label);
    return '<a class="movement-link" href="'+escapeHtml(demo.url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'" style="display:inline;white-space:normal;text-decoration:underline;text-underline-offset:3px">'+safe+' <span class="video-indicator" aria-hidden="true">'+icon('play')+'</span></a>';
  }).join(' + ');
}

function kbFinisherHTML(week,day,entry){
  const p=kbPlan(week,day);if(!p)return '';
  const r=kbRecord(entry,p),easy=isDeload(week);
  const stations=p.stations.map((station,i)=>'<li><b>'+(p.mode==='EMOM'?'Min '+(i+1):String(i+1))+'.</b> '+kbMovementHTML(station)+'</li>').join('');
  const mode=p.mode==='EMOM'?'Repeat the sequence '+(p.minutes/p.stations.length)+' times. Rest for the remainder of each minute. Count programmed rest minutes as completed.':'Repeat in order at a controlled pace; stop at '+p.cap+' rounds, even if time remains.';
  const max=p.mode==='EMOM'?p.minutes:p.cap;
  const effort=easy?'easy technique only (RPE 4–5)':day==='sun'?'RPE 7–8':day==='wed'?'RPE 7':'RPE 6–7';
  return '<div class="section-title">KB finisher</div><section class="card kb-finisher">'+
    '<div class="kb-top"><div><div class="section-kicker">KB block '+p.block+' · W'+p.firstWeek+'–'+p.lastWeek+'</div><h3>'+escapeHtml(p.name)+'</h3></div><span class="badge">'+p.mode+' · '+p.minutes+' min</span></div>'+
    '<p class="muted small">'+escapeHtml(p.why)+'</p><p class="fine-print">Tap any movement to watch its technique video.</p><ol class="kb-stations">'+stations+'</ol>'+
    '<p class="small muted">'+escapeHtml(mode)+' One light bell; leave at least 15–20 seconds of rest on EMOM minutes. Aim for '+effort+', not exhaustion.</p>'+
    (easy?'<div class="callout warn"><strong>Deload:</strong> use a lighter bell and half the prescribed reps (or 1–2 easy rounds); rest for the remaining time. No benchmark.</div>':'')+
    '<p class="fine-print">Only perform pain-free, previously tolerated movements. Test swings/cleans light before timing them. Stop if knee or shoulder symptoms increase, or technique deteriorates; skip if needed.</p>'+
    '<div class="kb-status">'+escapeHtml(kbPreviousText(week,day,p,r))+'</div>'+
    '<div class="kb-clock"><div id="kbTime">'+fmtRest(p.minutes*60)+'</div><div id="kbCue" class="muted small">Ready</div>'+
    '<div class="kb-actions"><button type="button" class="primary compact" id="kbStart" '+(entry.completed||r.status==='done'?'disabled':'')+'>Start WOD</button><button type="button" class="secondary compact" id="kbReset" '+(entry.completed?'disabled':'')+'>Reset timer</button></div></div>'+
    '<div class="kb-fields"><label>KB weight (kg)<input id="kbWeight" type="number" inputmode="decimal" min="0.5" step="0.5" value="'+escapeHtml(r.weightKg??'')+'"></label>'+
    '<label>'+(p.mode==='EMOM'?'Completed minutes':'Completed rounds')+'<input id="kbRounds" type="number" inputmode="numeric" min="0" max="'+max+'" step="1" value="'+escapeHtml(r.rounds??'')+'"></label>'+
    (p.mode==='AMRAP'?'<label>Extra reps<input id="kbExtra" type="number" inputmode="numeric" min="0" max="'+(p.roundReps-1)+'" step="1" value="'+escapeHtml(r.extraReps??'')+'"></label>':'')+
    '<label>Effort (RPE 1–10)<input id="kbEffort" type="number" inputmode="numeric" min="1" max="10" step="1" value="'+escapeHtml(r.effort??'')+'"></label></div>'+
    '<label class="kb-scale"><input type="checkbox" id="kbScaled" '+(easy||r.scaled?'checked ':'')+(easy?'disabled':'')+'>Easy / modified session (not a benchmark)</label>'+
    '<div class="kb-actions"><button type="button" class="primary compact" id="kbSave">Save score</button><button type="button" class="secondary compact" id="kbSkip">'+(r.status==='done'?'Remove score / skip':'Skip finisher')+'</button></div>'+
    '<div class="kb-status" id="kbStatus">'+escapeHtml(kbScoreText(p,r))+'</div></section>';
}
function kbTimerEnd(entry,p,at=Date.now()){
  const start=Number(kbRecord(entry,p).timerStartedAt);
  return Number.isFinite(start)&&start>0 ? Math.min(at,start+p.minutes*60000) : null;
}
function updateKBClock(){
  if(!activeSession)return;
  const {week,day}=activeSession,p=kbPlan(week,day);
  const clock=document.getElementById('kbTime'),cue=document.getElementById('kbCue');
  if(!p||!clock||!cue)return;
  const entry=getSessionLog(week,day),r=kbRecord(entry,p),start=Number(r.timerStartedAt);
  const elapsed=start>0?Math.max(0,(Date.now()-start)/1000):0;
  const remain=Math.max(0,Math.ceil(p.minutes*60-elapsed));
  clock.textContent=fmtRest(remain);
  if(!start)cue.textContent=r.status==='done'?'Score saved':r.status==='skipped'?'Skipped':'Ready';
  else if(remain===0)cue.textContent='Time! Save your score.';
  else if(p.mode==='EMOM')cue.textContent='Minute '+(Math.floor(elapsed/60)+1)+' · '+p.stations[Math.floor(elapsed/60)%p.stations.length];
  else cue.textContent='Controlled pace · maximum '+p.cap+' rounds';
  const b=document.getElementById('kbStart');if(b)b.disabled=!!start||entry.completed||r.status==='done';
}
function bindKBFinisher(week,day,persistInputs){
  const p=kbPlan(week,day),key=logKey(week,day);
  if(!p)return;
  const el=id=>document.getElementById(id);
  const start=el('kbStart'),reset=el('kbReset'),save=el('kbSave'),skip=el('kbSkip');
  if(!start||!reset||!save||!skip)return;
  const persist=(entry,r)=>{entry.finisher={...r,id:p.id};logs[key]=entry;saveJSON(STORAGE.logs,logs);};
  const finishTiming=(entry,r)=>{
    if(entry.completed)return;
    const end=kbTimerEnd(entry,p);
    if(end!==null){
      const previous=new Date(entry.endedAt||entry.lastSetAt||entry.startedAt||0).getTime();
      entry.endedAt=new Date(Math.max(end,Number.isFinite(previous)?previous:0)).toISOString();
    }
  };
  start.onclick=()=>{
    const entry=persistInputs(),old=kbRecord(entry,p);
    if(entry.completed||old.timerStartedAt||old.status==='done')return;
    if(!allSetsComplete(week,day,entry)&&!confirm('Some strength sets are not logged. Start the finisher anyway?'))return;
    const at=Date.now();
    entry.startedAt ||= new Date(at).toISOString();
    entry.endedAt=null;
    clearRestTimer();
    persist(entry,{...old,timerStartedAt:at,status:'running'});
    updateKBClock();updateSessionClock();syncWakeLock();
  };
  reset.onclick=()=>{
    const entry=getSessionLog(week,day),r=kbRecord(entry,p);
    if(entry.completed||!r.timerStartedAt)return;
    if(!confirm('Reset the finisher timer?'))return;
    finishTiming(entry,r);
    const next={...r,status:r.status==='running'?'pending':r.status};delete next.timerStartedAt;
    persist(entry,next);updateKBClock();updateSessionClock();syncWakeLock();
  };
  save.onclick=()=>{
    const weight=Number(el('kbWeight').value),roundText=el('kbRounds').value,rounds=Number(roundText);
    const extra=Number(el('kbExtra')?.value||0),effortText=el('kbEffort').value,effort=effortText===''?null:Number(effortText);
    const max=p.mode==='EMOM'?p.minutes:p.cap;
    if(!Number.isFinite(weight)||weight<=0||roundText===''||!Number.isInteger(rounds)||rounds<0||rounds>max){toast('Enter the bell weight and a valid score');return;}
    if(p.mode==='AMRAP'&&(!Number.isInteger(extra)||extra<0||extra>=p.roundReps||(rounds===max&&extra>0))){toast('Enter valid extra reps within the round cap');return;}
    if(effort!==null&&(!Number.isInteger(effort)||effort<1||effort>10)){toast('RPE must be 1–10');return;}
    const entry=persistInputs(),old=kbRecord(entry,p);
    if(old.timerStartedAt&&Date.now()<Number(old.timerStartedAt)+p.minutes*60000&&!confirm('Finish the WOD timer early and save this score as scaled?'))return;
    const early=!!old.timerStartedAt&&Date.now()<Number(old.timerStartedAt)+p.minutes*60000;
    finishTiming(entry,old);
    const scaled=isDeload(week)||el('kbScaled').checked||early;
    persist(entry,{status:'done',weightKg:weight,rounds,extraReps:p.mode==='AMRAP'?extra:0,effort,scaled,completedAt:nowISO()});
    const comps=kbComparableScores(week,day,p,weight),best=comps.reduce((a,b)=>Math.max(a,kbRank(p,b)),0);
    render();toast(!scaled&&comps.length&&kbRank(p,entry.finisher)>best?'New KB best!':'KB score saved');
  };
  skip.onclick=()=>{
    const entry=persistInputs(),old=kbRecord(entry,p);
    if(old.status==='done'&&!confirm('Remove the saved KB score and mark this finisher skipped?'))return;
    finishTiming(entry,old);persist(entry,{status:'skipped',scaled:true,completedAt:nowISO()});
    render();toast('Finisher skipped');
  };
  updateKBClock();
}

let settings = deepSettings(loadJSON(STORAGE.settings, null));
let logs = loadJSON(STORAGE.logs, {});
let benchmarks = loadJSON(STORAGE.benchmarks, {});
let meta = loadJSON(STORAGE.meta, {});
let uploadedProgram = loadJSON(STORAGE.program, null);
applyOneTimeDataFixes();
let currentView = 'today';
let selectedWeek = clampWeek(getProgramWeek(new Date()));
let selectedDay = scheduledSession(new Date())?.day || 'sat';
let activeSession = null;
let timerTickHandle = null;
let restAlertedFor = null;
let wakeLock = null;
let wakeLockPending = false;
let audioCtx = null;

const app = document.getElementById('app');
const pageTitle = document.getElementById('pageTitle');
const settingsDialog = document.getElementById('settingsDialog');
const chooserDialog = document.getElementById('chooserDialog');
const summaryDialog = document.getElementById('summaryDialog');

// ---------- basics ----------
function loadJSON(key, fallback){
  try { return JSON.parse(localStorage.getItem(key)) ?? structuredClone(fallback); }
  catch { return structuredClone(fallback); }
}
function saveJSON(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

// One-time personal data corrections requested by the user.
function applyOneTimeDataFixes(){
  // Requested correction: Saturday 24 Oct 2026 should be exactly 60 minutes.
  const durationFixKey='fixed-2026-10-24-workout-duration-60m-v1';
  if(!meta?.[durationFixKey]){
    const targetDate=new Date(2026,9,24,12);
    const week=originalProgramWeek(targetDate);
    const day=dayKeyFromDate(targetDate);
    const key=logKey(week,day);
    const entry=logs[key];
    if(entry?.startedAt){
      const startMs=new Date(entry.startedAt).getTime();
      if(Number.isFinite(startMs)){
        const endISO=new Date(startMs+60*60*1000).toISOString();
        entry.endedAt=endISO;
        entry.finishedAt=endISO;
        entry.completed=true;
        logs[key]=entry;
        saveJSON(STORAGE.logs,logs);
        meta[durationFixKey]={applied:true,week,day,date:'2026-10-24',durationMinutes:60};
        saveJSON(STORAGE.meta,meta);
      }
    }
  }

  // Requested corrections: Wed 14 Oct and Wed 21 Oct were done at the CF gym.
  const renameToCf={
    'Machine chest press':'DB bench press',
    'Seated or cable row':'Ring row',
    'Cable row':'Ring row',
    'Cable rear-delt fly':'Ring row',
    'Cable lateral raise':'DB lateral raise',
    'Cable curl':'Hammer curl',
    'Cable triceps pushdown':'DB triceps extension / kickback'
  };
  const migrateWed=(date)=>{
    const fixKey=`fixed-${date}-wed-cf-gym-v1`;
    if(meta?.[fixKey]) return;
    const dateObj=parseLocalDate(date);
    const week=originalProgramWeek(dateObj);
    if(week<1 || week>12 || dayKeyFromDate(dateObj)!=='wed') return;
    const key=logKey(week,'wed');
    const entry=logs[key];
    if(!entry || !hasData(entry)) return;

    entry.exercises=entry.exercises||{};
    Object.entries(renameToCf).forEach(([oldName,newName])=>{
      const oldRows=entry.exercises[oldName];
      if(!oldRows?.some(rowHasData)) return;
      const newRows=entry.exercises[newName];
      if(!newRows?.some(rowHasData)) entry.exercises[newName]=oldRows;
      delete entry.exercises[oldName];
    });
    entry.gymType='cf';
    logs[key]=entry;
    saveJSON(STORAGE.logs,logs);
    meta[fixKey]={applied:true,week,day:'wed',date,gymType:'cf'};
    saveJSON(STORAGE.meta,meta);
  };
  migrateWed('2026-10-14');
  migrateWed('2026-10-21');

  // v2: robust slot-aware transfer. This runs even if the first rename pass
  // already executed, so all logged set rows end up on the exercises that were
  // actually performed at the CF gym.
  const transferCfWednesday=(date)=>{
    const fixKey=`fixed-${date}-wed-cf-gym-v2`;
    if(meta?.[fixKey]) return;
    const dateObj=parseLocalDate(date);
    const week=originalProgramWeek(dateObj);
    if(week<1 || week>12 || dayKeyFromDate(dateObj)!=='wed') return;

    const key=logKey(week,'wed');
    const entry=logs[key];
    if(!entry || !hasData(entry)) return;
    const ex=entry.exercises ||= {};

    const moveFirstAvailable=(target,sources)=>{
      if(ex[target]?.some(rowHasData)) return target;
      for(const source of sources){
        if(source===target) continue;
        if(ex[source]?.some(rowHasData)){
          ex[target]=ex[source];
          delete ex[source];
          return source;
        }
      }
      return null;
    };

    // One-to-one correspondence between the regular-gym logging slots and
    // what was actually performed on these two CF-gym Wednesdays.
    const moved={
      dbBench:moveFirstAvailable('DB bench press',[
        'Machine chest press'
      ]),
      ringRow:moveFirstAvailable('Ring row',[
        'Seated or cable row','Cable row','Cable rear-delt fly'
      ]),
      sideRaise:moveFirstAvailable('DB lateral raise',[
        'Cable lateral raise'
      ]),
      hammerCurl:moveFirstAvailable('Hammer curl',[
        'Cable curl'
      ]),
      dbTriceps:moveFirstAvailable('DB triceps extension / kickback',[
        'Cable triceps pushdown'
      ])
    };

    // Remove duplicate old aliases after a successful transfer so History,
    // workload and progression don't count the same work twice.
    const oldAliases=[
      'Machine chest press','Seated or cable row','Cable row','Cable rear-delt fly',
      'Cable lateral raise','Cable curl','Cable triceps pushdown'
    ];
    oldAliases.forEach(name=>{
      if(ex[name]?.some(rowHasData)){
        const target = name==='Machine chest press' ? 'DB bench press'
          : /Seated or cable row|Cable row|Cable rear-delt fly/.test(name) ? 'Ring row'
          : name==='Cable lateral raise' ? 'DB lateral raise'
          : name==='Cable curl' ? 'Hammer curl'
          : name==='Cable triceps pushdown' ? 'DB triceps extension / kickback'
          : null;
        if(target && ex[target]?.some(rowHasData)) delete ex[name];
      }
    });

    entry.gymType='cf';
    logs[key]=entry;
    saveJSON(STORAGE.logs,logs);
    meta[fixKey]={applied:true,week,day:'wed',date,gymType:'cf',moved};
    saveJSON(STORAGE.meta,meta);
  };
  transferCfWednesday('2026-10-14');
  transferCfWednesday('2026-10-21');
}
function clampWeek(w){ return Math.max(1, Math.min(12, w)); }
function cycleForWeek(w){ return w <= 4 ? 1 : w <= 8 ? 2 : 3; }
function phaseForWeek(w){ return ((w-1)%4)+1; }
function isDeload(w){ return phaseForWeek(w)===4; }
function dayKeyFromDate(d){ return ({6:'sat',0:'sun',3:'wed'})[d.getDay()] || null; }
function dayLabel(k){ return ({sat:'Saturday',sun:'Sunday',wed:'Wednesday'})[k]; }
function dayOrder(k){ return ({sat:0,sun:1,wed:2})[k] ?? 0; }
function sessionName(week, day){ return usesSimplePlan(week,day)?(day==='wed'&&!usesVolumePlan(week,day)?'Upper strength + deadlift technique':SIMPLE_NAMES[day]):dayNames[cycleForWeek(week)][day]; }
const WORKOUT_IMAGES = [
  'https://images.unsplash.com/photo-1723627635098-42d4a8b0952b?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1682530679202-a478ce18f924?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1741478551825-e7e5c77a2247?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1706029831385-1c89922848eb?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1758875570005-52f6fff50854?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1662045010187-80bf72e85eee?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1689514226761-336eaf77e311?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1688521011206-f72fce2343c4?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1688521010836-66731755220a?auto=format&fit=crop&w=1280&h=720&q=80',
  'https://images.unsplash.com/photo-1639653817991-52246d4527a5?auto=format&fit=crop&w=1280&h=720&q=80'
];
function workoutImageIndex(week,day){
  return ((week-1)*DAYS.length + dayOrder(day)) % WORKOUT_IMAGES.length;
}
function workoutImageUrl(week,day){
  return WORKOUT_IMAGES[workoutImageIndex(week,day)];
}
function workoutCoverHTML(week,day,displayDate=sessionDisplayDate(week,day)){
  const title=`${weekdayLabel(displayDate)} · ${sessionName(week,day)}`;
  return `<section class="workout-cover">
    <img src="${workoutImageUrl(week,day)}" alt="" loading="eager" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"
      onerror="this.closest('.workout-cover')?.classList.add('image-failed');this.remove()">
    <div class="workout-cover-shade"></div>
    <div class="workout-cover-copy">
      <div class="workout-cover-kicker">Week ${week} · Cycle ${cycleForWeek(week)}${isDeload(week)?' · Deload':''}</div>
      <div class="workout-cover-title">${escapeHtml(title)}</div>
    </div>
  </section>`;
}
function parseLocalDate(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d,12); }
function validScheduleDate(value){
  return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && dateKey(parseLocalDate(value))===value;
}
function programmeSessions(){
  return Array.from({length:12},(_,i)=>DAYS.map(day=>({week:i+1,day}))).flat();
}
function scheduledSession(date){
  return programmeSessions().find(s=>dateKey(sessionDate(s.week,s.day))===dateKey(date)) || null;
}
function getProgramWeek(date){
  if(Object.keys(settings.sessionDates).length){
    const t=dateKey(date);
    const sessions=programmeSessions().map(s=>({...s,date:dateKey(sessionDate(s.week,s.day))})).sort((a,b)=>a.date.localeCompare(b.date));
    if(t>sessions.at(-1).date) return 13;
    return sessions.filter(s=>s.date<=t).at(-1)?.week || 0;
  }
  return originalProgramWeek(date);
}
function originalProgramWeek(date){
  const start = parseLocalDate(settings.startDate);
  const calendarDay=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  const diff = calendarDay(date)-calendarDay(start);
  return Math.floor(diff/7)+1;
}
function stripTime(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
function formatDate(d){ return new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(d); }
// The workout slot (sat/sun/wed) is a programme identity, not a calendar weekday.
// A moved or manually logged session must use its real date for display.
function weekdayLabel(d){ return new Intl.DateTimeFormat(undefined,{weekday:'long'}).format(d); }
function recordedSessionDate(entry){
  for(const stamp of [entry?.startedAt,entry?.endedAt,entry?.finishedAt,entry?.lastSetAt]){
    if(!stamp)continue;
    const d=new Date(stamp);
    if(Number.isFinite(d.getTime()))return d;
  }
  return null;
}
function sessionDisplayDate(week,day,entry=getSessionLog(week,day)){
  return recordedSessionDate(entry)||sessionDate(week,day);
}
function formatShortDate(d){ return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(d); }
function dateKey(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function sessionDate(week, day){
  const moved=settings.sessionDates[logKey(week,day)];
  if(moved) return parseLocalDate(moved);
  const start = parseLocalDate(settings.startDate);
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate()+(week-1)*7);
  for(let i=0;i<7;i++){ if(dayKeyFromDate(d)===day) return d; d.setDate(d.getDate()+1); }
  return d;
}
function nextTrainingDate(from=new Date()){
  const dates=programmeSessions().map(s=>sessionDate(s.week,s.day)).filter(d=>dateKey(d)>=dateKey(from));
  return dates.sort((a,b)=>a-b)[0] || null;
}
// Logged workouts retain their dates and data; unstarted workouts keep their order.
function scheduleMovePlan(key, resume){
  if(!validScheduleDate(resume) || resume<dateKey(new Date())) throw new Error('Choose today or a future return date.');
  const sessions=programmeSessions(), index=sessions.findIndex(s=>logKey(s.week,s.day)===key);
  if(index<0 || hasData(getSessionLog(sessions[index].week,sessions[index].day))) throw new Error('Choose a workout that has not been started.');
  const movable=sessions.slice(index).filter(s=>!hasData(getSessionLog(s.week,s.day)));
  const moving=new Set(movable.map(s=>logKey(s.week,s.day)));
  const reserved=new Set(sessions.filter(s=>!moving.has(logKey(s.week,s.day))).map(s=>dateKey(sessionDate(s.week,s.day))));
  const cursor=parseLocalDate(resume);
  // Do not move the selected session ahead of an earlier programme session.
  for(const s of sessions.slice(0,index)){
    const prior=sessionDate(s.week,s.day);
    if(dateKey(cursor)<=dateKey(prior)){
      cursor.setTime(parseLocalDate(dateKey(prior)).getTime());
      cursor.setDate(cursor.getDate()+1);
    }
  }
  return movable.map(s=>{
    while(!dayKeyFromDate(cursor) || reserved.has(dateKey(cursor))) cursor.setDate(cursor.getDate()+1);
    const change={...s,from:dateKey(sessionDate(s.week,s.day)),to:dateKey(cursor)};
    cursor.setDate(cursor.getDate()+1);
    return change;
  });
}
function openScheduleMove(){
  const dialog=document.getElementById('scheduleDialog');
  const available=programmeSessions().filter(s=>!hasData(getSessionLog(s.week,s.day)));
  const select=document.getElementById('moveFrom');
  select.innerHTML=available.map(s=>`<option value="${logKey(s.week,s.day)}">W${s.week} · ${formatDate(sessionDate(s.week,s.day))} · ${escapeHtml(sessionName(s.week,s.day))}</option>`).join('');
  // Prefer the oldest recent missed workout (e.g. Saturday before Sunday).
  const missed=missedSessions(new Date(),21).reverse()[0];
  if(missed) select.value=logKey(missed.week,missed.day);
  const input=document.getElementById('resumeDate');
  input.min=dateKey(new Date()); input.value=dateKey(new Date());
  select.onchange=updateSchedulePreview; input.oninput=updateSchedulePreview;
  updateSchedulePreview(); dialog.showModal();
}
function updateSchedulePreview(){
  const preview=document.getElementById('schedulePreview'), button=document.getElementById('applyScheduleMove');
  try{
    const plan=scheduleMovePlan(document.getElementById('moveFrom').value,document.getElementById('resumeDate').value);
    button.disabled=!plan.some(s=>s.from!==s.to);
    preview.innerHTML=`<p>${plan.length} unstarted workouts. Logged workouts stay on their existing dates.</p><ol>${plan.map(s=>`<li>W${s.week} · ${escapeHtml(sessionName(s.week,s.day))}: ${formatDate(parseLocalDate(s.from))} → <strong>${formatDate(parseLocalDate(s.to))}</strong></li>`).join('')}</ol>`;
  }catch(error){ button.disabled=true; preview.textContent=error.message; }
}
function applyScheduleMove(event){
  event.preventDefault();
  try{
    const plan=scheduleMovePlan(document.getElementById('moveFrom').value,document.getElementById('resumeDate').value);
    const next={...settings.sessionDates};
    plan.forEach(s=>{next[logKey(s.week,s.day)]=s.to;});
    const updated={...settings,sessionDates:next};
    saveJSON(STORAGE.settings,updated); settings=updated;
    localStorage.removeItem(STORAGE.override);
    document.getElementById('scheduleDialog').close();
    selectedWeek=clampWeek(getProgramWeek(new Date()));
    render(); toast('Remaining programme moved');
  }catch(error){ document.getElementById('schedulePreview').textContent=error.message; }
}
function gymTypeForSession(week,day){
  if(day!=='wed') return 'cf';
  return logs[logKey(week,day)]?.gymType === 'cf' ? 'cf' : 'regular';
}

/* Strength + skills: replace only unstarted sessions, preserve historical prescriptions. */
const SIMPLE_REVISION = 'strength-skills-v2';
const SIMPLE_LEGACY_REVISION = 'strength-skills-v1';
const SIMPLE_CORE_STAGES = ['Hanging knee raise','Hanging bent-leg raise','Hanging straight-leg raise'];
const SIMPLE_NAMES = {sat:'Deadlift strength',sun:'Chin-up + core skill',wed:'Upper strength + deadlift volume'};
const SIMPLE_GOALS = {
  'Deadlift':'Main mission: 4 × 4–6 clean reps. Build to all sixes at ~2 RIR, then add a small load step.',
  'Strict chin-up technique':'Easy practice only. Keep at least 4 RIR so Sunday is the main pulling day.',
  'Chin-up volume':'Two strict working sets, aim for 8–12 reps with 2–3 RIR. Start with fewer reps if necessary; no failure before Sunday.',
  'Deadlift volume':'Three moderate working sets of 8–10 with 2–3 RIR. Progress this day separately from heavy deadlifts.',
  'Weighted / strict chin-up':'Main mission: 3 × 6–8 strict reps. Reach all eights at about 2 RIR before adding 2.5 kg; rebuild reps.',
  'Farmer carry':'Use the same 40 m distance. Progress total load only when posture and grip stay controlled.',
  'DB lateral raise':'Maintain shoulder-friendly delt volume; strict reps before weight.',
  'Hammer curl':'Support arm growth with controlled reps.',
  'DB triceps extension / kickback':'Support arm growth with a pain-free dumbbell variation.',
  'Deadlift technique':'Keep this exposure light, about 60–70% of the latest heavy working load, with at least 4 RIR.',
  'Machine chest press':'Main mission: build all sets to 12 comfortable reps at ~2 RIR, then add the smallest stack increment.',
  'DB bench press':'Main mission: build all sets to 12 comfortable reps at ~2 RIR, then add the smallest dumbbell increment.',
  'Seated or cable row':'Smooth full-range reps; add load after reaching the top of the range.',
  'Ring row':'Keep ring height and foot position consistent; progress to a harder angle when all reps are clean.',
  'GHD sit-up':'Start with a short, controlled range. Increase range gradually before reps or resistance.',
  'Hanging knee raise':'Controlled hanging raises, no kip. Progress to a longer lever only once all sets reach 10 comfortable reps.',
  'Hanging bent-leg raise':'Gradually straighten the knees as you lift. Record consistent range; aim for all sets of 10.',
  'Hanging straight-leg raise':'Strict straight-leg raises toward hip height, no swing. Build clean reps, not momentum.'
};
function usesSimplePlan(week,day){
  const entry=getSessionLog(week,day);
  if(entry.planRevision===SIMPLE_REVISION||entry.planRevision===SIMPLE_LEGACY_REVISION)return true;
  if(entry.planRevision==='legacy'||hasData(entry))return false;
  return !(week>=5 && settings.planMode==='imported' && uploadedProgram);
}
function simpleRevisionFor(week,day){
  const entry=getSessionLog(week,day);
  return entry.planRevision===SIMPLE_LEGACY_REVISION&&hasData(entry)?SIMPLE_LEGACY_REVISION:SIMPLE_REVISION;
}
function usesVolumePlan(week,day){
  return usesSimplePlan(week,day)&&simpleRevisionFor(week,day)===SIMPLE_REVISION;
}
function coreStageFor(week,day){
  const own=getSessionLog(week,day).coreStage;
  if(SIMPLE_CORE_STAGES.includes(own))return own;
  const earlier=Object.entries(logs).map(([k,e])=>({p:parseLogKey(k),e}))
    .filter(x=>x.p && x.p.day===day && sessionScore(x.p.week,x.p.day)<sessionScore(week,day) && SIMPLE_CORE_STAGES.includes(x.e.coreStage))
    .sort((a,b)=>sessionScore(b.p.week,b.p.day)-sessionScore(a.p.week,a.p.day));
  return earlier[0]?.e.coreStage||SIMPLE_CORE_STAGES[0];
}
function simpleExercises(week,day){
  const easy=isDeload(week),cf=gymTypeForSession(week,day)==='cf',volume=usesVolumePlan(week,day);
  const ex=(name,sets,reps,note)=>({name,sets,reps,note});
  const core=coreStageFor(week,day);
  let rows;
  if(day==='sat'){
    rows=[
      ex('Deadlift',easy?2:4,easy?'4–5':'4–6','Main strength lift. Target ~2 RIR; no grinders.'),
      volume?ex('Chin-up volume',easy?1:2,easy?'6–8':'8–12','Bodyweight working sets at 2–3 RIR (3–4 in deload). If 8 reps is too hard, do fewer clean reps; no bands, no failure. Keep Sunday strength fresh.'):ex('Strict chin-up technique',easy?1:2,'4–5','Easy bodyweight practice; leave at least 4 RIR. Reduce reps if needed. No added load. Sunday is the main chin-up day.'),
      ex('Farmer carry',easy?2:3,'40 m','Total load in kg, same 40 m each set. Stop before posture or grip breaks down.'),
      ex('GHD sit-up',easy?1:2,'6–10','Begin with short, controlled ROM; no aggressive hyperextension or high-volume sets. Use only if comfortable; progress range before reps.')
    ];
  }else if(day==='sun'){
    const arms=cycleForWeek(week)===2?'DB triceps extension / kickback':'Hammer curl';
    rows=[
      volume?ex('Weighted / strict chin-up',easy?2:3,easy?'3–4':'4–6','Main pulling strength lift, strict reps with 1–2 RIR (3–4 in deload). Add 2.5 kg only after all three sets reach six clean reps with at least 2 RIR.'):ex('Weighted / strict chin-up',easy?2:3,easy?'4–6':'6–8','Main skill-strength lift. Strict reps, no kipping; about 2 RIR. Add external weight only after all working sets reach 8 clean reps at bodyweight with ~2 RIR.'),
      ex('DB lateral raise',easy?2:3,'12–15','Controlled pain-free reps; no shrugging.'),
      ex(arms,easy?1:3,arms==='Hammer curl'?'8–12':'10–15',arms==='Hammer curl'?'Strict curls, no swinging.':'Use the comfortable DB variation; avoid painful shoulder positions.'),
      ex(core,easy?2:3,'6–10','Strict hanging raise. Record the chosen skill level, keep the same range and avoid swinging. Change stage only after all sets reach 10 clean, comfortable reps.')
    ];
  }else{
    rows=[
      volume?ex('Deadlift volume',easy?2:3,easy?'6–8':'8–10','Initial load about 70–75% of Saturday working weight. Leave 2–3 RIR (3–4 in deload), reset each rep, no grinders. If recovery suffers or swings feel compromised, stop after two sets.'):ex('Deadlift technique',easy?1:2,'3–5','About 65% of the most recent heavy deadlift working load; at least 4 RIR. Never a second hard hinge session.'),
      ex(cf?'DB bench press':'Machine chest press',easy?2:4,'8–12','Main upper-body strength lift. Comfortable shoulder-friendly ROM only; ~2 RIR. Stop rather than force painful pressing.'),
      ex(cf?'Ring row':'Seated or cable row',easy?2:3,'8–12',cf?'Strict body line. Record foot position / ring height in notes for comparable sessions.':'Controlled full ROM, strict reps.'),
      ex(core,easy?1:2,'6–10','Controlled hanging core practice, not a second hard skill day; stop if hanging irritates the shoulder.')
    ];
  }
  // Keep the installed, clinician-conditional knee prescription, including its set counts and notes.
  const rehab=importedSession(week,day)?.exercises?.filter(e=>isKneeRehab(e.name))||[];
  const fallback=ex('Supported wall sit (knee rehab)',easy?1:2,'30–40','Only if already tolerated or clinician-approved. Comfortable shallow knee angle, log seconds, no added load or automatic progression. Symptoms must return to baseline by next morning.');
  return [...(rehab.length?rehab.map(e=>({...e})): [fallback]),...rows];
}
function simpleWarmup(week,day){
  const common=[['Easy bike','3 min'],['Knee symptom check','Compare with usual baseline'],['Band external rotation','12/side, easy']];
  if(day==='sat')return [...common,['Hip hinge drill','8–10 reps'],['Deadlift ramp-up','2–3 gradual sets']];
  if(day==='sun')return [...common,['Serratus wall slide','8 reps'],['Scapular pull-up','5–8 comfortable reps']];
  return [...common,['Hip hinge drill','8 reps'],['Deadlift ramp-up','1–2 easy sets'],[gymTypeForSession(week,day)==='cf'?'DB bench press ramp-up':'Machine chest press ramp-up','1–2 easy sets']];
}
function simpleMainName(day,week){
  return day==='sat'?'Deadlift':day==='sun'?'Weighted / strict chin-up':gymTypeForSession(week,day)==='cf'?'DB bench press':'Machine chest press';
}
function simpleMissionHTML(week,day){
  const e=getExercises(week,day).find(e=>e.name===simpleMainName(day,week));
  if(!e)return '';
  const prev=previousPerformance(e,week,day);
  const title=day==='sat'?'Heavy deadlift':day==='sun'?'Strict chin-up progression':e.name;
  return '<section class="card goals-card"><div class="section-kicker goal-text">Today\'s main mission</div><h3>'+escapeHtml(title)+'</h3>'+
    '<p class="muted small">'+escapeHtml(isDeload(week)?'Deload: consolidate technique, stay well short of failure.':(usesVolumePlan(week,day)&&day==='sun'?'Main mission: 3 × 4–6 strict reps. Reach all sixes with at least 2 RIR, then add 2.5 kg if comfortable.':SIMPLE_GOALS[e.name]))+'</p>'+
    (prev?'<div class="exercise-meta">Last working session · W'+prev.week+' · '+escapeHtml(prev.load)+' · '+escapeHtml(prev.reps)+' reps</div>':'<div class="exercise-meta">Establish a comfortable baseline, not a max test.</div>')+
    '</section>';
}
function simpleCoreSwitcherHTML(week,day){
  if(day==='sat'||!usesSimplePlan(week,day))return '';
  const entry=getSessionLog(week,day),stage=coreStageFor(week,day);
  const locked=SIMPLE_CORE_STAGES.some(name=>(entry.exercises?.[name]||[]).some(rowHasData))||entry.completed;
  return '<section class="card"><label class="section-kicker" for="coreSkillStage">Hanging core skill</label>'+
    '<select id="coreSkillStage" aria-label="Hanging core skill" '+(locked?'disabled':'')+' style="display:block;width:100%;margin-top:7px;padding:10px">'+
    SIMPLE_CORE_STAGES.map((name,i)=>'<option value="'+i+'" '+(stage===name?'selected':'')+'>Level '+(i+1)+' · '+escapeHtml(name)+'</option>').join('')+
    '</select><p class="fine-print">'+(locked?'Skill level is locked for this logged session.':'Select the variation you can control pain-free. Progress only after all sets reach 10 clean reps; no kipping.')+'</p></section>';
}

function activeProgram(week){
  return week>=5 && week<=12 ? (uploadedProgram || bundledProgram) : null;
}
function importedSession(week,day){
  const s=activeProgram(week)?.sessions?.[logKey(week,day)];
  if(!s) return null;
  return day==='wed' ? (s[gymTypeForSession(week,day)] || s.regular) : s;
}
function getWarmup(week,day){
  if(usesSimplePlan(week,day))return simpleWarmup(week,day);
  const custom=importedSession(week,day);
  if(custom?.warmup) return custom.warmup.map(x=>[...x]);
  const list=warmups[cycleForWeek(week)][day].map(x=>[...x]);
  if(day==='wed' && gymTypeForSession(week,day)==='cf'){
    return list.map(([name,detail])=>{
      if(name==='Machine chest press ramp-up') return ['DB bench press ramp-up',detail];
      if(name==='Light cable lateral raise') return ['Very light lateral raise',detail];
      return [name,detail];
    });
  }
  return list;
}
function gymSwitcherHTML(week,day){
  if(day!=='wed') return '';
  const type=gymTypeForSession(week,day);
  return `<div class="gym-switcher" role="group" aria-label="Gym type">
    <button type="button" class="${type==='regular'?'active':''}" data-gym-type="regular">Regular gym</button>
    <button type="button" class="${type==='cf'?'active':''}" data-gym-type="cf">CF gym</button>
  </div>`;
}
function getExercises(week, day){
  if(usesSimplePlan(week,day))return simpleExercises(week,day);
  const custom=importedSession(week,day);
  // Import files contain explicit deload set counts for Weeks 8 and 12.
  // Do not apply the built-in 0.65 factor again.
  if(custom?.exercises) return custom.exercises.map(e=>({
    name:e.name, sets:e.sets, reps:e.reps, note:e.note||'',
    startWeightKg:e.startWeightKg??null
  }));
  const cycle = cycleForWeek(week);
  const source = day==='wed' && gymTypeForSession(week,day)==='cf'
    ? cfWednesdayPrograms[cycle]
    : basePrograms[cycle][day];
  const base = source.map(x=>({name:x[0], sets:x[1], reps:x[2], note:x[3]}));
  if(isDeload(week)){
    base.forEach((e, i)=>{ e.sets = Math.max(2, Math.round(e.sets*0.65)); if(i===0 && e.name==='Deadlift') e.reps = cycle===3 ? '4–5' : '5'; });
  }
  return base;
}
function logKey(week, day){ return `w${week}-${day}`; }
function parseLogKey(k){ const m=String(k).match(/^w(\d+)-(sat|sun|wed)$/); return m ? {week:Number(m[1]), day:m[2]} : null; }
function sessionScore(week, day){ return (week-1)*3+dayOrder(day); }
function getSessionLog(week, day){ return logs[logKey(week,day)] || {exercises:{}, notes:'', completed:false, startedAt:null, lastSetAt:null, endedAt:null}; }
function rowHasData(r){ return !!r && ((r.weight!=null && r.weight!=='') || (r.reps!=null && r.reps!=='')); }
function hasData(entry){
  return !!entry && (!!entry.startedAt || !!entry.completed || entry.finisher?.status==='done' || Object.values(entry.exercises||{}).some(sets=>(sets||[]).some(rowHasData)));
}
function nowISO(){ return new Date().toISOString(); }
function formatClock(iso){
  if(!iso) return '—';
  return new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit'}).format(new Date(iso));
}
function localDateTimeValue(iso){
  if(!iso) return '';
  const d=new Date(iso);
  if(!Number.isFinite(d.getTime())) return '';
  const p=n=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function isoFromLocalDateTime(value){
  if(!value) return null;
  const d=new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
}
function minutesBetween(startIso,endIso){
  if(!startIso || !endIso) return null;
  const ms=new Date(endIso)-new Date(startIso);
  return Number.isFinite(ms) && ms>=0 ? Math.round(ms/60000) : null;
}
function formatDuration(ms){
  if(!Number.isFinite(ms) || ms < 0) return '—';
  const total=Math.round(ms/1000), h=Math.floor(total/3600), m=Math.floor((total%3600)/60), sec=total%60;
  return h>0 ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${m}:${String(sec).padStart(2,'0')}`;
}
function fmtRest(sec){ return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`; }
function sessionDurationMs(entry, live=true){
  if(!entry?.startedAt) return null;
  const running=entry.finisher?.status==='running'&&Number(entry.finisher.timerStartedAt)>0;
  const end=entry.endedAt || (running&&live?new Date().toISOString():null) || entry.lastSetAt || (live?new Date().toISOString():null);
  return end ? Math.max(0,new Date(end)-new Date(entry.startedAt)) : null;
}
function isKneeRehab(name){ return /\(knee rehab\)/i.test(name); }
function isTimedKneeRehab(name){ return isKneeRehab(name) && /wall sit|isometric hold/i.test(name); }
function restSecondsFor(name){
  if(isKneeRehab(name)) return 90;
  if(/Deadlift (?:technique|volume)/i.test(name)) return 120;
  if(/Chin-up volume/i.test(name)) return 120;
  if(/Deadlift/i.test(name)) return 180;
  if(/Weighted \/ strict chin-up/i.test(name)) return 180;
  if(/Strict chin-up/i.test(name)) return 150;
  if(/Hip thrust/i.test(name)) return 150;
  if(/Machine chest press|DB bench press|Chest-supported DB row|1-arm DB row|Seated or cable row|Cable row|Farmer carry|Suitcase carry/i.test(name)) return 120;
  if(/Ring row/i.test(name)) return 90;
  if(/GHD hip extension|Leg curl|lateral raise|scaption|Hammer curl|Rear-delt|triceps|Cable curl|rear-delt fly/i.test(name)) return 90;
  return 60;
}
function weightOptional(name){
  return /chin-up|Ring row|GHD hip extension|GHD sit-up|Ab wheel|hanging (?:knee|bent-leg|straight-leg) raise|Hollow rock|Band external rotation|Pallof press|Band triceps|wall sit|isometric hold/i.test(name);
}
function rowIsComplete(name,row){
  const reps=Number(row?.reps);
  if(!row || row.reps==='' || !Number.isFinite(reps) || reps<=0) return false;
  if(weightOptional(name)) return true;
  const w=Number(row?.weight);
  return Number.isFinite(w) && w>0;
}
function exerciseComplete(e, entry){
  return Array.from({length:e.sets},(_,i)=>rowIsComplete(e.name,entry.exercises?.[e.name]?.[i])).every(Boolean);
}
function allSetsComplete(week,day,entry){ return getExercises(week,day).every(e=>exerciseComplete(e,entry)); }
function setCounts(week,day,entry){
  let done=0,total=0;
  getExercises(week,day).forEach(e=>{ for(let i=0;i<e.sets;i++){ total++; if(rowIsComplete(e.name,entry.exercises?.[e.name]?.[i])) done++; } });
  return {done,total};
}

// ---------- rest timer, sound, wake lock ----------
function loadRestTimer(){ return loadJSON(STORAGE.restTimer,null); }
function saveRestTimer(t){
  if(t) localStorage.setItem(STORAGE.restTimer,JSON.stringify(t));
  else localStorage.removeItem(STORAGE.restTimer);
}
function startRestTimer(exercise,setIndex,seconds){
  const t={exercise,setIndex,seconds,startedAt:Date.now(),endsAt:Date.now()+seconds*1000};
  saveRestTimer(t); restAlertedFor=null; updateRestTimerDock();
}
function clearRestTimer(){ saveRestTimer(null); restAlertedFor=null; updateRestTimerDock(); }
function addRestTime(seconds){
  const t=loadRestTimer(); if(!t) return;
  const base=Math.max(t.endsAt, Date.now());
  t.endsAt=base+seconds*1000; t.seconds+=seconds; saveRestTimer(t); restAlertedFor=null; updateRestTimerDock();
}
function updateRestTimerDock(){
  const dock=document.getElementById('restTimerDock'); if(!dock) return;
  let t=loadRestTimer();
  if(t && Date.now()-t.endsAt>120000){ saveRestTimer(null); t=null; }
  document.body.classList.toggle('timer-on', !!t);
  if(!t){ dock.classList.add('hidden'); return; }
  dock.classList.remove('hidden');
  const remain=Math.max(0,Math.ceil((t.endsAt-Date.now())/1000));
  const label=document.getElementById('restTimerLabel');
  const value=document.getElementById('restTimerValue');
  const bar=document.getElementById('restTimerBar');
  if(label) label.textContent=`${t.exercise} · after set ${Number(t.setIndex)+1}`;
  if(value) value.textContent=remain>0?fmtRest(remain):'GO';
  if(bar) bar.style.width=`${Math.min(100,Math.max(0,100-(remain/t.seconds)*100))}%`;
  dock.classList.toggle('done',remain===0);
  if(remain===0 && restAlertedFor!==t.endsAt){
    restAlertedFor=t.endsAt;
    // Don't alarm for a timer that ran out while the app was closed.
    if(Date.now()-t.endsAt<5000 && !document.hidden) restAlert();
  }
}
function unlockAudio(){
  try{
    audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
  }catch{ audioCtx=null; }
}
function beep(){
  if(!settings.prefs?.sound || !audioCtx) return;
  try{
    const t0=audioCtx.currentTime;
    [0,0.22,0.44].forEach((dt,i)=>{
      const o=audioCtx.createOscillator(), g=audioCtx.createGain();
      o.type='sine'; o.frequency.value=i===2?1175:880;
      g.gain.setValueAtTime(0.0001,t0+dt);
      g.gain.exponentialRampToValueAtTime(0.5,t0+dt+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+dt+0.18);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t0+dt); o.stop(t0+dt+0.2);
    });
  }catch{}
}
function restAlert(){
  if(navigator.vibrate) navigator.vibrate([160,100,160]);
  beep();
  document.body.classList.remove('flash'); void document.body.offsetWidth; document.body.classList.add('flash');
  setTimeout(()=>document.body.classList.remove('flash'),1600);
}
function sessionIsLive(){
  if(!activeSession) return false;
  const e=getSessionLog(activeSession.week,activeSession.day);
  return !!e.startedAt && !e.endedAt && !e.completed;
}
async function syncWakeLock(){
  const want = !!settings.prefs?.wakeLock && !document.hidden && sessionIsLive() && 'wakeLock' in navigator;
  if(wakeLockPending) return;
  try{
    if(want && !wakeLock){
      wakeLockPending=true;
      wakeLock=await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release',()=>{ wakeLock=null; });
    } else if(!want && wakeLock){
      const l=wakeLock; wakeLock=null; await l.release();
    }
  }catch{ wakeLock=null; }
  finally{ wakeLockPending=false; }
}
function updateSessionClock(){
  if(!activeSession) return;
  const {week,day}=activeSession, entry=getSessionLog(week,day);
  const elapsed=document.getElementById('sessionElapsed');
  const detail=document.getElementById('sessionTimeDetail');
  if(!elapsed || !detail) return;
  if(!entry.startedAt){
    elapsed.textContent=entry.completed?'Not timed':'0:00';
    detail.textContent=entry.completed?'Finished without the timer':'Tap Start when you begin the warm-up';
    return;
  }
  elapsed.textContent=formatDuration(sessionDurationMs(entry,!entry.endedAt));
  if(entry.endedAt) detail.textContent=`${formatClock(entry.startedAt)}–${formatClock(entry.endedAt)} · finished`;
  else if(entry.lastSetAt) detail.textContent=`Started ${formatClock(entry.startedAt)} · last set ${formatClock(entry.lastSetAt)}`;
  else detail.textContent=`Started ${formatClock(entry.startedAt)} · warm-up running`;
}
function ensureTimerTick(){
  if(timerTickHandle) clearInterval(timerTickHandle);
  timerTickHandle=setInterval(()=>{ updateSessionClock(); updateKBClock(); updateRestTimerDock(); syncWakeLock(); },1000);
  updateSessionClock(); updateKBClock(); updateRestTimerDock();
}

// ---------- load suggestions ----------
function roundStep(n, step){ return Math.round(n/step)*step; }
function numeric(v){ if(v===''||v==null) return null; const n=Number(v); return Number.isFinite(n) && n>0 ? n : null; }
function profileWeight(){ return numeric(settings.profile?.bodyweightKg) || 82; }
function repRange(reps){
  const nums=String(reps).match(/\d+/g)?.map(Number)||[];
  return nums.length ? {min:nums[0], max:nums[1]||nums[0]} : null;
}
function loadStep(name){
  if(/Deadlift|Hip thrust/.test(name)) return 5;
  if(/DB row|1-arm DB row|DB bench press|Hammer curl/.test(name)) return 2;
  if(/lateral raise|scaption|Rear-delt raise/i.test(name)) return 1;
  return 2.5;
}
// Match the training day before falling back to another working session.
// Exact exercise names keep heavy deadlifts separate from Wednesday technique work.
// Never let a deload become the baseline when a normal working session exists.
function previousExerciseLog(exerciseName, week, day){
  const currentScore=sessionScore(week,day);
  const candidates=[];
  Object.entries(logs).forEach(([key,entry])=>{
    const p=parseLogKey(key); if(!p) return;
    const score=sessionScore(p.week,p.day);
    if(score>=currentScore) return;
    const sets=entry.exercises?.[exerciseName];
    if(!sets?.some(rowHasData)) return;
    candidates.push({score,sets,week:p.week,day:p.day});
  });
  const working=candidates.filter(p=>!isDeload(p.week));
  const pool=working.length?working:candidates;
  pool.sort((a,b)=>Number(b.day===day)-Number(a.day===day) || b.score-a.score);
  return pool[0] || null;
}
function workingLoadProfile(e, rows){
  const range=repRange(e.reps);
  const weighted=rows
    .map((r,index)=>({row:r,index,weight:numeric(r.weight),reps:Number(r.reps)}))
    .filter(x=>x.weight && Number.isFinite(x.reps) && x.reps>0);
  if(!weighted.length) return null;

  const groups=new Map();
  weighted.forEach(x=>{
    const key=String(x.weight);
    if(!groups.has(key)) groups.set(key,{weight:x.weight,items:[]});
    groups.get(key).items.push(x);
  });

  const ranked=[...groups.values()].sort((a,b)=>{
    // Repeated loads are the strongest signal of the real working weight.
    if(b.items.length!==a.items.length) return b.items.length-a.items.length;

    // With a tie, prefer a load that actually landed in/above the programmed range.
    if(range){
      const aUsable=a.items.some(x=>x.reps>=range.min)?1:0;
      const bUsable=b.items.some(x=>x.reps>=range.min)?1:0;
      if(bUsable!==aUsable) return bUsable-aUsable;
    }

    // If still tied, the heavier successful set is usually the better working reference.
    return b.weight-a.weight;
  });

  const chosen=ranked[0];
  const reps=chosen.items.map(x=>x.reps);
  const rirs=chosen.items
    .map(x=>x.row.rir===''||x.row.rir==null?NaN:Number(x.row.rir))
    .filter(Number.isFinite);

  return {
    weight:chosen.weight,
    rows:chosen.items.map(x=>x.row),
    count:chosen.items.length,
    reps,
    minRep:Math.min(...reps),
    avgRep:reps.reduce((a,b)=>a+b,0)/reps.length,
    minRir:rirs.length?Math.min(...rirs):2
  };
}

function progressionFromLast(e, week, day){
  const prev=previousExerciseLog(e.name,week,day);
  if(!prev) return null;
  const rows=prev.sets.filter(rowHasData); if(!rows.length) return null;
  const profile=workingLoadProfile(e,rows);
  if(!profile) return null;

  const workingWeight=profile.weight;
  const reps=profile.reps;
  const range=repRange(e.reps);
  const minRir=profile.minRir;
  const step=loadStep(e.name);

  if(isDeload(week)){
    const v=Math.max(step, Math.min(roundStep(workingWeight*0.85,step), workingWeight-step));
    return {value:v, referenceWeight:workingWeight, tag:'deload', text:`Deload: about 85% of the previous working load (${workingWeight} kg). Keep reps crisp.`, kind:'deload'};
  }

  if(range && reps.length){
    // Use the actual working sets, not a lighter first/ramp set, for progression.
    if(profile.minRep>=range.max+4){
      const v=Math.max(workingWeight+step*2, roundStep(workingWeight*1.15,step));
      return {value:v, referenceWeight:workingWeight, tag:'↑↑ too light', text:`Your working sets at ${workingWeight} kg were far above the ${range.min}–${range.max} target. Increase about 10–15%.`, kind:'log'};
    }
    if(profile.minRep>=range.max+2 || profile.avgRep>=range.max+3){
      const v=Math.max(workingWeight+step, roundStep(workingWeight*1.10,step));
      return {value:v, referenceWeight:workingWeight, tag:'↑ too light', text:`Your working sets at ${workingWeight} kg clearly exceeded the ${range.min}–${range.max} target. Increase about 5–10%.`, kind:'log'};
    }

    const allTop=reps.every(r=>r>=range.max);
    const carryReady=!isCarryExercise(e.name)||!usesSimplePlan(week,day)||profile.rows.length>=e.sets&&profile.rows.every(r=>r.rir!==''&&r.rir!=null&&Number(r.rir)>=2);
    if(allTop && minRir>=1 && carryReady){
      return {value:roundStep(workingWeight+step,step), referenceWeight:workingWeight, tag:'↑ add load', text:`The working sets at ${workingWeight} kg reached ${range.max}+ reps with at least about 1 RIR. Add the normal load step.`, kind:'log'};
    }

    if(profile.avgRep<range.min && minRir<=1){
      const v=Math.max(step,workingWeight-step);
      return {value:v, referenceWeight:workingWeight, tag:'↓ too heavy', text:`The working sets at ${workingWeight} kg averaged below the ${range.min}–${range.max} target near failure. Reduce one load step.`, kind:'log'};
    }
  }

  return {value:workingWeight, referenceWeight:workingWeight, tag:'repeat', text:`Keep the ${workingWeight} kg working load and add reps. Increase once the working sets reach the top of the range with at least about 1 RIR.`, kind:'log'};
}
function baselineSuggestion(e,week,day){
  const phase=phaseForWeek(week);
  const b=settings.baselines||{}; const bw=profileWeight();
  const factors=[0.80,0.85,0.90,0.70];
  if(e.name==='Deadlift technique'){
    const prev=previousExerciseLog('Deadlift',week,day);
    const heavy=workingLoadProfile(e,prev?.sets||[])?.weight;
    if(heavy) return {value:roundStep(heavy*0.65,2.5),text:`Technique load: about 65% of your most recent heavy deadlift working load (${heavy} kg).`,kind:'rule'};
    const base=numeric(b.deadlift5RM);
    if(base) return {value:roundStep(base*0.55,2.5),text:`Technique calibration from your ${base} kg comfortable 5RM. Keep about 4 RIR.`,kind:'baseline'};
    return {value:roundStep(bw*0.55,2.5),text:'Conservative technique calibration. Keep it easy and crisp; about 4 RIR.',kind:'estimate'};
  }
  if(e.name==='Deadlift'){
    const base=numeric(b.deadlift5RM);
    if(base) return {value:roundStep(base*factors[phase-1],2.5), text:`Based on your ${base} kg comfortable 5RM.`, kind:'baseline'};
    return {value:roundStep(bw*0.80,2.5), text:`Conservative starting load from ${bw} kg bodyweight. It's a calibration load, not a strength prediction.`, kind:'estimate'};
  }
  if(e.name==='Strict chin-up'){
    const max=numeric(b.chinupMax)||8; const pct=[0.62,0.68,0.72,0.55][phase-1];
    const reps=Math.max(4,Math.min(8,Math.floor(max*pct)));
    return {value:null,text:`Bodyweight, about ${reps} reps per set. Your max: ${max} clean reps.`,kind:numeric(b.chinupMax)?'baseline':'estimate'};
  }
  if(e.name==='Weighted / strict chin-up'){
    return {value:null,text:'Start at bodyweight. When 4 × 6 is clean at about 1–2 RIR, add 2.5 kg.',kind:'rule'};
  }
  if(e.name==='Chest-supported DB row' || e.name==='1-arm DB row'){
    const v=numeric(b.dbRow)||16; return {value:v,text:`${v} kg per hand. Add load only once the top rep target is clean.`,kind:numeric(b.dbRow)?'baseline':'estimate'};
  }
  if(e.name==='Machine chest press'){
    const v=numeric(b.chestPress)||35; return {value:v,text:`${v} kg. Reach 12 pain-free reps on all sets before increasing.`,kind:numeric(b.chestPress)?'baseline':'estimate'};
  }
  if(e.name==='Hip thrust'){
    const base=numeric(b.hipThrust); if(base) return {value:roundStep(base*0.85,5),text:`Based on your ${base} kg 8–10RM.`,kind:'baseline'};
    return {value:roundStep(bw*0.90,5),text:`Conservative starting load from bodyweight. Adjust to about 3 RIR on the first set.`,kind:'estimate'};
  }
  if(e.name==='Farmer carry'){
    const base=numeric(b.farmerCarryTotal); const total=base||roundStep(bw*0.70,5);
    return {value:total,text:`About ${total} kg total (${roundStep(total/2,2.5)} kg per hand) for 30–40 m.`,kind:base?'baseline':'estimate'};
  }
  if(e.name==='Suitcase carry'){
    const base=numeric(b.farmerCarryTotal); const per=base?roundStep(base/2,2.5):roundStep(bw*0.35,2.5);
    return {value:per,text:`About ${per} kg in one hand. Keep your torso upright.`,kind:base?'baseline':'estimate'};
  }
  if(e.name==='DB lateral raise'){
    const v=numeric(b.lateralRaise)||4; return {value:v,text:`${v} kg per hand. Strict reps first.`,kind:'baseline'};
  }
  if(e.name==='DB scaption'){
    const v=numeric(b.scaption)||4; return {value:v,text:`${v} kg per hand while it stays shoulder-friendly.`,kind:'baseline'};
  }
  if(e.name==='Hammer curl'){
    const v=numeric(b.hammerCurl)||10; return {value:v,text:`${v} kg per hand. Use double progression.`,kind:'baseline'};
  }
  if(e.name==='DB bench press') return {value:null,text:'Use a pain-free DB load that leaves about 2–3 RIR; the app will progress from your logged CF-gym sets.',kind:'rule'};
  if(e.name==='Ring row') return {value:null,text:'Bodyweight. Adjust foot position/body angle to stay in the prescribed rep range with about 2 RIR.',kind:'rule'};
  if(/Cable|Leg curl|Seated or cable row/.test(e.name)) return {value:null,text:'Machine stacks vary. Pick a load that leaves about 3 RIR; the app will build from what you log.',kind:'rule'};
  if(/GHD hip extension/.test(e.name)) return {value:null,text:'Start with bodyweight. Add a light plate only after 15 controlled reps feel easy.',kind:'rule'};
  return null;
}

function simpleChinHistory(e,week,day){
  const a=previousExerciseLog(e.name,week,day);
  const b=previousExerciseLog('Strict chin-up',week,day);
  if(a)return a;
  return b;
}
function simpleChinSuggestion(e,week,day){
  const prev=simpleChinHistory(e,week,day);
  const rows=(prev?.sets||[]).filter(r=>rowIsComplete(e.name,r));
  const top=usesVolumePlan(week,day)?6:8, bottom=top-2;
  if(!rows.length)return {value:null,kind:'rule',text:'Start bodyweight. Aim for '+bottom+'–'+top+' clean reps with about 2 RIR.'};
  const weights=rows.map(r=>numeric(r.weight)||0);
  const groups=[...new Set(weights)].map(weight=>({weight,rows:rows.filter((r,i)=>weights[i]===weight)})).sort((a,b)=>b.rows.length-a.rows.length||b.weight-a.weight);
  const g=groups[0],w=g.weight;
  const ready=g.rows.length>=3&&g.rows.every(r=>Number(r.reps)>=top&&r.rir!==''&&r.rir!=null&&Number(r.rir)>=2);
  if(isDeload(week))return {value:w?Math.floor(w*.85/2.5)*2.5:null,kind:'deload',text:'Deload: reduce added load or use bodyweight; easy reps.'};
  const struggling=g.rows.some(r=>Number(r.reps)<bottom&&r.rir!==''&&r.rir!=null&&Number(r.rir)<=1);
  const v=ready?w+2.5:struggling?Math.max(0,w-2.5):w;
  return {value:v||null,kind:'rule',text:ready?'All working sets reached '+top+' with at least 2 RIR. Add 2.5 kg if comfortable.':struggling?'Keep the reps clean and reduce the external load if needed. Do not force the minimum reps.':'Repeat the working load, build clean reps, and log RIR.'};
}

function volumeDeadliftSuggestion(e,week,day){
  const prev=previousExerciseLog(e.name,week,day);
  const profile=workingLoadProfile(e,prev?.sets||[]);
  const easy=isDeload(week);
  if(profile){
    const w=profile.weight;
    if(easy)return {value:Math.max(2.5,Math.min(w,Math.floor(w*.85/2.5)*2.5)),referenceWeight:w,kind:'deload',text:'Reduce volume-day load, keep 3–4 RIR.'};
    const ready=profile.rows.length>=3&&profile.rows.every(r=>Number(r.reps)>=10&&r.rir!==''&&r.rir!=null&&Number(r.rir)>=2);
    const hard=profile.rows.some(r=>r.rir!==''&&r.rir!=null&&Number(r.rir)<2);
    const next=ready?w+2.5:hard?Math.max(2.5,w-2.5):w;
    return {value:next,referenceWeight:w,kind:'rule',text:ready?'All three sets reached 10 at 2+ RIR; add 2.5 kg.':hard?'Reduce load slightly to recover 2–3 RIR.':'Repeat this volume-day load and add clean reps when possible.'};
  }
  const heavy=workingLoadProfile({reps:'4–6'},previousExerciseLog('Deadlift',week,day)?.sets||[])?.weight;
  const reference=heavy||numeric(settings.baselines?.deadlift5RM)||profileWeight()*.8;
  const initial=Math.max(2.5,Math.floor(reference*(easy?.6:.725)/2.5)*2.5);
  return {value:initial,kind:easy?'deload':'rule',text:'Initial volume-day calibration: '+(heavy?'about 70–75% of the latest heavy working load, before any deload reduction.':'conservative estimate; adjust to 2–3 RIR.')};
}
function suggestedLoad(e,week,day){
  if(e.name==='Deadlift volume')return volumeDeadliftSuggestion(e,week,day);
  if(e.name==='Chin-up volume')return {value:null,kind:'rule',text:'Bodyweight, aim for 8–12 with 2–3 RIR. Fewer reps are fine; keep Sunday fresh.'};
  if(usesSimplePlan(week,day)&&e.name==='Weighted / strict chin-up')return simpleChinSuggestion(e,week,day);
  if(e.name==='Strict chin-up technique')return {value:null,kind:'rule',text:'Easy bodyweight practice, at least 4 RIR. Never increase load.'};
  if(isKneeRehab(e.name)) return {
    value:null, kind:'rule',
    text:'Knee rehab: do not auto-increase load or range. Keep pain at 3/10 or less and symptoms back to baseline by the next morning. Progress stages only with physiotherapist clearance.'
  };
  if(e.name==='Deadlift technique'){
    if(usesSimplePlan(week,day)){
      const base=baselineSuggestion(e,week,day);
      if(!isDeload(week))return base;
      const reduced=progressionFromLast(e,week,day);
      return {...base,value:Math.min(base.value,reduced?.value??base.value),kind:'deload',text:'Deload: easy technique work, no heavier than the previous light session.'};
    }
    if(isDeload(week)) return progressionFromLast(e,week,day) || baselineSuggestion(e,week,day);
    return baselineSuggestion(e,week,day);
  }
  return progressionFromLast(e,week,day) || baselineSuggestion(e,week,day);
}
function goalFor(e,week,day){ return day&&usesSimplePlan(week,day)?(SIMPLE_GOALS[e.name]||null):activeProgram(week)?.goals?.[e.name] || goalMap[cycleForWeek(week)]?.[e.name] || null; }

// Grey placeholders are today's suggested load/reps.
// Last week's actual load/reps are displayed separately above the set grid.
function setTargets(e, week, day, entry){
  const sug=suggestedLoad(e,week,day);
  const prevInfo=usesSimplePlan(week,day)&&e.name==='Weighted / strict chin-up'?simpleChinHistory(e,week,day):previousExerciseLog(e.name,week,day);
  const prev=(prevInfo?.sets||[]).filter(rowHasData);
  const range=repRange(e.reps);
  const saved=entry.exercises?.[e.name]||[];
  const out=[];

  const profile=workingLoadProfile(e,prev);
  const workingWeight=profile?.weight ?? sug?.referenceWeight ?? sug?.value ?? null;
  const suggestedWorkingWeight=sug?.value ?? workingWeight;
  const deload=isDeload(week);

  // Progress one rep at a time when the working load stays the same.
  let repBumpUsed=false;

  for(let i=0;i<e.sets;i++){
    const p=prev[i] || prev[prev.length-1] || {};
    const ownW=numeric(saved[i]?.weight);
    const ownR=numeric(saved[i]?.reps);
    const prevW=numeric(p.weight);
    const prevR=numeric(p.reps);

    let targetWeight=suggestedWorkingWeight ?? prevW ?? null;
    let targetRep=range?.min ?? prevR ?? null;

    if(usesSimplePlan(week,day)&&e.name==='Strict chin-up technique'){
      out.push({weight:ownW??null,reps:ownR??(deload?3:4)});continue;
    }
    if(usesSimplePlan(week,day)&&e.name==='Deadlift technique'){
      const light=numeric(sug?.value);
      const w=deload&&prevW?Math.min(prevW,light??prevW):light;
      out.push({weight:ownW??w,reps:ownR??(deload?3:5)});continue;
    }
    if(usesSimplePlan(week,day)&&e.name==='Weighted / strict chin-up'){
      const w=numeric(sug?.value);
      const same=(prevW||0)===(w||0);
      const top=usesVolumePlan(week,day)?6:8;
      let reps=deload?Math.min(usesVolumePlan(week,day)?3:4,prevR||4):top-2;
      if(!deload&&same&&prevR){
        reps=Math.min(top,prevR);
        const rir=p.rir===''||p.rir==null?null:Number(p.rir);
        if(prevR<top&&!repBumpUsed&&rir!==null&&rir>=2){reps=Math.min(top,reps+1);repBumpUsed=true;}
      }
      out.push({weight:ownW??w,reps:ownR??reps});continue;
    }

    if(e.name==='Chin-up volume'){
      const rir=p.rir===''||p.rir==null?null:Number(p.rir);
      const max=numeric(settings.baselines?.chinupMax)||8;
      let reps=prevR?Math.min(12,prevR):Math.max(1,Math.min(8,Math.floor(max-3)));
      if(deload)reps=Math.max(1,Math.floor(reps*.75));
      else if(prevR&&rir!==null&&rir>=3&&!repBumpUsed&&reps<12){reps++;repBumpUsed=true;}
      else if(prevR&&rir!==null&&rir<2)reps=Math.max(1,reps-1);
      out.push({weight:ownW??null,reps:ownR??reps});continue;
    }
    if(e.name==='Deadlift volume'){
      const w=numeric(sug?.value);
      let reps=range.min;
      const rir=p.rir===''||p.rir==null?null:Number(p.rir);
      if(!deload&&prevW===w&&prevR){
        reps=Math.min(10,prevR);
        if(rir!==null&&rir>=3&&!repBumpUsed&&reps<10){reps++;repBumpUsed=true;}
      }
      if(deload&&prevR)reps=Math.min(prevR,range.min);
      out.push({weight:ownW??w,reps:ownR??reps});continue;
    }
    // Tendon rehabilitation is clinician- and symptom-guided, never algorithmically progressed.
    // For timed holds the reps input records seconds, not repetition count.
    if(isKneeRehab(e.name)){
      out.push({
        weight:ownW ?? (weightOptional(e.name)?null:(deload?null:(prevW ?? e.startWeightKg ?? null))),
        reps:ownR ?? (range?.min ?? prevR ?? null)
      });
      continue;
    }

    // Deload always wins over normal progression logic:
    // fewer sets are already programmed, and grey targets must not increase.
    if(deload){
      if(weightOptional(e.name)){
        targetWeight=null;
      } else if(profile){
        const step=loadStep(e.name);
        targetWeight=sug?.kind==='deload' && sug.value!=null
          ? sug.value
          : Math.max(step,roundStep(workingWeight*0.85,step));
      }

      if(range){
        if(prevR){
          const reduced=Math.round(prevR*0.85);
          targetRep=Math.min(prevR,range.max,Math.max(range.min,reduced));
        } else {
          targetRep=range.min;
        }
      } else if(prevR){
        targetRep=prevR;
      }

      out.push({
        weight:ownW ?? targetWeight,
        reps:ownR ?? targetRep
      });
      continue;
    }

    if(weightOptional(e.name)){
      targetWeight=null;
      if(range && prevR){
        targetRep=Math.min(range.max,Math.max(range.min,prevR+(repBumpUsed?0:1)));
        if(prevR<range.max && !repBumpUsed) repBumpUsed=true;
      }
    } else if(range && prevW && prevR){
      // The exercise recommendation owns the load for every working set.
      // Historical ramp/back-off rows must not reintroduce a different load
      // or contradict an exercise-wide increase/reduction. Warm-ups are separate.
      if(targetWeight!==prevW){
        targetRep=range.min;
      } else {
        targetRep=Math.min(range.max,Math.max(range.min,prevR));
        if(prevR<range.max && !repBumpUsed){
          targetRep=Math.min(range.max,prevR+1);
          repBumpUsed=true;
        }
      }
    }

    out.push({
      weight:ownW ?? targetWeight,
      reps:ownR ?? targetRep
    });
  }
  return out;
}

// ---------- workload ----------
function isCarryExercise(name){ return /Farmer carry|Suitcase carry/i.test(name); }
function isChinupExercise(name){ return /chin-up/i.test(name); }
function perHandFactor(name){
  if(/Chest-supported DB row|1-arm DB row|DB bench press|DB lateral raise|DB scaption|Hammer curl|Rear-delt raise|DB triceps/i.test(name)) return 2;
  return 1;
}
function rowWork(name,row,bw){
  const reps=Number(row?.reps);
  if(!row || row.reps==='' || !Number.isFinite(reps) || reps<=0) return null;
  const w=Number(row.weight), hasW=row.weight!=='' && Number.isFinite(w) && w>0;
  if(isCarryExercise(name)) return {reps, tonnage:0, carry:hasW ? w*reps*(/Suitcase carry/i.test(name)?2:1) : 0};
  // Time-based rehabilitation holds are seconds, not strength repetitions.
  if(isTimedKneeRehab(name)) return {reps, tonnage:0, carry:0};
  let load=hasW?w:0;
  if(isChinupExercise(name)) load=bw+(hasW?w:0);
  return {reps, tonnage:load>0?load*reps*perHandFactor(name):0, carry:0};
}
function entryWorkload(entry){
  const bw=profileWeight();
  const r={tonnage:0,carryKgM:0,totalSets:0,totalReps:0,byExercise:{}};
  Object.entries(entry?.exercises||{}).forEach(([name,sets])=>{
    (sets||[]).forEach(row=>{
      const w=rowWork(name,row,bw); if(!w) return;
      const ex=r.byExercise[name] ||= {tonnage:0,carryKgM:0,sets:0,reps:0};
      ex.sets++; r.totalSets++; ex.reps+=w.reps; r.totalReps+=w.reps;
      ex.tonnage+=w.tonnage; r.tonnage+=w.tonnage; ex.carryKgM+=w.carry; r.carryKgM+=w.carry;
    });
  });
  return r;
}
function weeklyWorkload(week){
  const out={tonnage:0,carryKgM:0,totalSets:0,totalReps:0,byExercise:{}};
  DAYS.forEach(day=>{
    const w=entryWorkload(getSessionLog(week,day));
    out.tonnage+=w.tonnage; out.carryKgM+=w.carryKgM; out.totalSets+=w.totalSets; out.totalReps+=w.totalReps;
    Object.entries(w.byExercise).forEach(([n,v])=>{
      const ex=out.byExercise[n] ||= {tonnage:0,carryKgM:0,sets:0,reps:0};
      ex.tonnage+=v.tonnage; ex.carryKgM+=v.carryKgM; ex.sets+=v.sets; ex.reps+=v.reps;
    });
  });
  return out;
}
function weeklyTrainingTime(week){
  const sessions=DAYS.map(day=>sessionDurationMs(getSessionLog(week,day),false)).filter(ms=>Number.isFinite(ms) && ms>0);
  const totalMs=sessions.reduce((a,b)=>a+b,0);
  return {totalMs, sessions:sessions.length, avgMs:sessions.length?totalMs/sessions.length:0};
}
function fmtKg(n){ return Math.round(n).toLocaleString(); }

// ---------- shared fragments ----------
function escapeHtml(s){ return String(s??'').replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[m])); }
function missedSessions(today=new Date(), windowDays=10){
  const t=stripTime(today), out=[];
  for(let w=1;w<=12;w++) for(const d of DAYS){
    const dt=stripTime(sessionDate(w,d));
    if(dt>=t || t-dt>windowDays*86400000) continue;
    if(hasData(getSessionLog(w,d))) continue;
    out.push({week:w,day:d,date:new Date(dt)});
  }
  return out.sort((a,b)=>b.date-a.date).slice(0,3);
}
function missedHTML(excludeKey){
  const list=missedSessions().filter(m=>logKey(m.week,m.day)!==excludeKey);
  if(!list.length) return '';
  return `<section class="card missed-card"><div class="section-kicker warn-text">Missed recently</div>${list.map(m=>`
    <div class="missed-row"><div><strong>W${m.week} · ${weekdayLabel(m.date)}</strong><div class="exercise-meta">${sessionName(m.week,m.day)} · ${formatDate(m.date)}</div></div>
    <button type="button" class="secondary compact" data-choose="${m.week}-${m.day}">Do today</button></div>`).join('')}<button type="button" class="secondary full" data-move-program>Move remaining programme</button></section>`;
}
function backupReminderHTML(){
  if(!Object.values(logs).some(hasData)) return '';
  const last=meta.lastBackupAt?new Date(meta.lastBackupAt):null;
  const days=last?Math.floor((Date.now()-last)/86400000):null;
  if(days!==null && days<14) return '';
  return `<div class="callout backup-callout"><div><strong>${last?`Last backup ${days} days ago`:'No backup yet'}</strong><div class="exercise-meta">Your logs are stored only on this phone.</div></div><button type="button" class="secondary compact" data-backup-now>Back up</button></div>`;
}
function bindCommon(){
  app.querySelectorAll('[data-move-program]').forEach(b=>b.onclick=openScheduleMove);
  app.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{ const [w,d]=b.dataset.choose.split('-'); chooseSession(Number(w),d); });
  app.querySelectorAll('[data-backup-now]').forEach(b=>b.onclick=exportBackup);
  app.querySelectorAll('[data-open-chooser]').forEach(b=>b.onclick=openChooser);
  app.querySelectorAll('[data-open-session]').forEach(b=>b.onclick=()=>{
    const [w,d]=b.dataset.openSession.split('-'); selectedWeek=Number(w); selectedDay=d; currentView='program'; render(); window.scrollTo(0,0);
  });
}

// ---------- render ----------
function render(){
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===currentView));
  activeSession=null;
  ({today:renderToday, program:renderProgram, progress:renderProgress, history:renderHistory}[currentView] || renderToday)();
  bindCommon();
  updateRestTimerDock();
  syncWakeLock();
}

function todaysOverride(){
  const ov=loadJSON(STORAGE.override,null);
  if(!ov) return null;
  if(ov.date===dateKey(new Date()) && ov.week>=1 && ov.week<=12 && DAYS.includes(ov.day)) return ov;
  localStorage.removeItem(STORAGE.override);
  return null;
}
function chooseSession(week, day){
  saveJSON(STORAGE.override,{date:dateKey(new Date()),week,day});
  if(chooserDialog.open) chooserDialog.close();
  currentView='today'; render(); window.scrollTo(0,0);
}
function openChooser(){
  const today=new Date();
  const cur=clampWeek(getProgramWeek(today));
  const seen=new Set(), opts=[];
  const add=(week,day,note)=>{ const k=logKey(week,day); if(seen.has(k)||week<1||week>12) return; seen.add(k); opts.push({week,day,note}); };
  missedSessions(today,21).forEach(m=>add(m.week,m.day,'Missed'));
  DAYS.forEach(d=>add(cur,d,''));
  if(cur<12) DAYS.forEach(d=>add(cur+1,d,''));
  chooserDialog.querySelector('.chooser-list').innerHTML=opts.map(o=>{
    const l=getSessionLog(o.week,o.day);
    const badge=l.completed?'<span class="badge good">Done</span>':o.note?`<span class="badge warn">${o.note}</span>`:hasData(l)?'<span class="badge warn">Started</span>':`<span class="badge">${formatShortDate(sessionDate(o.week,o.day))}</span>`;
    return `<button type="button" class="chooser-item" data-pick="${o.week}-${o.day}"><div><strong>W${o.week} · ${formatDate(sessionDisplayDate(o.week,o.day,l))}</strong><span>${sessionName(o.week,o.day)}${isDeload(o.week)?' · deload':''}</span></div>${badge}</button>`;
  }).join('');
  chooserDialog.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{ const [w,d]=b.dataset.pick.split('-'); chooseSession(Number(w),d); });
  chooserDialog.showModal();
}

function renderToday(){
  pageTitle.textContent='Today';
  const today=new Date();
  const w=getProgramWeek(today);
  const override=todaysOverride();
  const scheduled = scheduledSession(today);
  const target = override || scheduled;
  if(target){
    app.innerHTML = missedHTML(logKey(target.week,target.day))
      + sessionHTML(target.week,target.day,{context:'today', swapped:!!override, scheduled})
      + backupReminderHTML();
    bindSessionInputs(target.week,target.day);
    return;
  }
  const next=nextTrainingDate(today);
  if(!next){
    app.innerHTML=`<section class="card hero"><div class="hero-kicker">Program complete</div><h2 class="hero-title">12 weeks done</h2><p class="hero-note">Record your Week 12 benchmarks and compare them with Week 1 on the Progress tab.</p></section>${backupReminderHTML()}`;
    return;
  }
  const {week:nw,day:nd}=scheduledSession(next);
  const daysAway=Math.round((stripTime(next)-stripTime(today))/86400000);
  const beforeStart=w<1;
  app.innerHTML = `
    <section class="card hero">
      <div class="hero-kicker">${beforeStart?`Program starts in ${daysAway} day${daysAway===1?'':'s'}`:'Rest day'}</div>
      <div class="big-number">${formatDate(next)}</div>
      <p class="hero-note">Next: Week ${nw} · ${sessionName(nw,nd)}</p>
      <div class="hero-actions">
        <button type="button" class="hero-btn" data-open-session="${nw}-${nd}">Preview workout</button>
        ${beforeStart?'':'<button type="button" class="ghost-btn" data-open-chooser>Train today instead</button>'}
      </div>
    </section>
    ${beforeStart?'':missedHTML('')}
    ${programFocusHTML(clampWeek(nw),nd)}
    ${(activeProgram(clampWeek(nw))||usesSimplePlan(clampWeek(nw),nd)) ? programRulesHTML(clampWeek(nw),nd) : '<div class="callout warn"><strong>Joint rules:</strong> shoulder pain stays at 2/10 or less. No landmine press, dips, push-ups or free-weight chest pressing for now. No squats, lunges, running or jumping.</div>'}
    ${backupReminderHTML()}`;
}

function programRulesHTML(week,day){
  const rules=activeProgram(week)?.rehabRules || (day&&usesSimplePlan(week,day)?bundledProgram.rehabRules:null);
  if(!rules) return '';
  return `<div class="callout warn"><strong>Knee rehabilitation:</strong> pain no greater than ${escapeHtml(rules.maxPainDuringExercise)}/10. ${escapeHtml(rules.nextMorning)} ${escapeHtml(rules.progression)} ${escapeHtml(rules.avoid)}</div>`;
}
function programFocusHTML(week,day){
  if(day&&usesSimplePlan(week,day))return '<section class="card cycle-card"><div class="section-kicker">Strength + skills · Week '+week+'</div><h3>One main mission per workout</h3><p class="muted small">Four main movements, knee rehab and a short KB finisher. Strength deloads every fourth programme week; KB blocks rotate every third week.</p></section>';
  const program=activeProgram(week), cycle=cycles[cycleForWeek(week)-1];
  return `<section class="card cycle-card"><div class="section-kicker">${program?'Weeks 5–12':'Current focus'}</div><h3>${escapeHtml(program?.name || cycle.name)}</h3><p class="muted small">${escapeHtml(program?.description || cycle.focus)}</p></section>`;
}
function warmupHTML(week,day,log){
  const list=getWarmup(week,day);
  const open=!log.startedAt && !log.completed;
  return `<details class="card warmup-card" ${open?'open':''}>
    <summary><div><div class="section-kicker">Warm-up</div><strong>${list.length} movements · about 8 min</strong></div>${icon('chev','chev')}</summary>
    <div class="warmup-list">${list.map(([n,d],i)=>`<div class="warmup-row"><span class="warmup-num">${i+1}</span><div><strong>${movementTitleHTML(n)}</strong><div class="exercise-meta">${escapeHtml(d)}</div></div></div>`).join('')}</div>
  </details>`;
}
function sessionGoalsHTML(week, exercises,day){
  const goals=exercises.map(e=>({name:e.name,goal:goalFor(e,week,day)})).filter(x=>x.goal);
  if(!goals.length) return '';
  return `<details class="card goals-card"><summary><div><div class="section-kicker goal-text">Goals this session</div><strong>${goals.map(g=>escapeHtml(g.name)).join(' · ')}</strong></div>${icon('chev','chev')}</summary>
    <div class="goal-list">${goals.map(g=>`<div class="session-goal"><strong>${escapeHtml(g.name)}</strong><div class="exercise-meta">${escapeHtml(g.goal)}</div></div>`).join('')}</div></details>`;
}
function sessionHTML(week,day,{context='program', swapped=false, scheduled=null}={}){
  const cycleNo=cycleForWeek(week), ex=getExercises(week,day), log=getSessionLog(week,day);
  const {done,total}=setCounts(week,day,log);
  const started=!!log.startedAt;
  const plannedDate=sessionDate(week,day);
  const displayDate=recordedSessionDate(log)||(context==='today'?new Date():plannedDate);
  const dateText=formatDate(displayDate);
  const differentDate=dateKey(displayDate)!==dateKey(plannedDate);
  const firstOpen=ex.findIndex(e=>!exerciseComplete(e,log));
  const pct=total?Math.round(done/total*100):0;
  let clockBtn='';
  if(!log.completed) clockBtn = started
    ? `<button type="button" class="ghost-btn" id="resetSessionTimer">Reset</button>`
    : `<button type="button" class="hero-btn" id="startSessionTimer">Start warm-up</button>`;
  const links = context==='today' ? `<div class="hero-links">
      ${swapped && scheduled ? `<button type="button" class="link-btn" id="backToSchedule">Back to scheduled workout</button>` : swapped ? `<button type="button" class="link-btn" id="backToSchedule">Clear swap</button>` : ''}
      <button type="button" class="link-btn" data-open-chooser>${icon('swap')}Switch session</button></div>` : '';
  return `
    ${gymSwitcherHTML(week,day)}
    ${workoutCoverHTML(week,day,displayDate)}
    <section class="card hero">
      <div class="hero-top"><div class="hero-kicker">${dateText} · Week ${week} · Cycle ${cycleNo}${isDeload(week)?' · Deload':''}</div><span class="badge ${log.completed?'good':'on-dark'}">${log.completed?'✓ Done':'~60 min'}</span></div>
      <h2 class="hero-title">${sessionName(week,day)}</h2>
      ${differentDate?`<p class="hero-note">Scheduled: ${formatDate(plannedDate)}</p>`:''}
      <p class="hero-note">${progressionNote(week)}</p>
      <div class="hero-clock">
        <div><div class="clock-value" id="sessionElapsed">0:00</div><div class="clock-detail" id="sessionTimeDetail"></div></div>
        <div class="hero-clock-actions">
          ${clockBtn}
          ${(log.startedAt||log.completed)?'<button type="button" class="ghost-btn" id="editSessionTime">Edit time</button>':''}
        </div>
      </div>
      ${(log.startedAt||log.completed)?`<div class="session-time-editor" id="sessionTimeEditor" hidden>
        <div class="session-time-fields">
          <label><span>Start</span><input type="datetime-local" id="sessionStartEdit" value="${localDateTimeValue(log.startedAt)}"></label>
          <label><span>End</span><input type="datetime-local" id="sessionEndEdit" value="${localDateTimeValue(log.endedAt||log.finishedAt)}"></label>
          <label><span>Duration</span><div class="duration-input"><input type="number" min="1" step="1" inputmode="numeric" id="sessionDurationEdit" value="${minutesBetween(log.startedAt,log.endedAt||log.finishedAt)??''}" placeholder="60"><em>min</em></div></label>
        </div>
        <div class="session-time-actions">
          <button type="button" class="secondary compact" id="cancelSessionTime">Cancel</button>
          <button type="button" class="primary compact" id="saveSessionTime">Save time</button>
        </div>
      </div>`:''}
      <div class="hero-progress"><div class="bar"><span id="setsBar" style="width:${pct}%"></span></div><span id="setsLabel">${done}/${total} sets</span></div>
      ${links}
    </section>
    ${usesSimplePlan(week,day)?simpleMissionHTML(week,day):''}
    ${programRulesHTML(week,day)}
    ${warmupHTML(week,day,log)}
    ${usesSimplePlan(week,day)?'':sessionGoalsHTML(week,ex,day)}
    ${simpleCoreSwitcherHTML(week,day)}
    <div class="section-title">Workout</div>
    <div class="hint-row"><span>Grey numbers are today's suggested load/reps. Tap ${icon('check')} to log them, or type your own.</span><span>RIR = clean reps left before failure. If joint pain appears, reduce load/range or stop and note it.</span></div>
    <section class="card exercise-list">${ex.map((e,i)=>exerciseHTML(week,day,e,i,log,i===firstOpen)).join('')}</section>
    ${kbFinisherHTML(week,day,log)}
    <div class="section-title">Notes</div>
    <section class="card">
      <textarea id="sessionNotes" placeholder="Energy, shoulder/knee response, anything to change next time...">${escapeHtml(log.notes||'')}</textarea>
      <button id="finishBtn" type="button" class="${log.completed?'secondary':'primary'} full" style="margin-top:12px">${log.completed?'Reopen workout':'Finish workout'}</button>
      <p class="autosave-note">Everything saves automatically as you go.</p>
    </section>`;
}
function exerciseSummary(e,log,sug){
  const rows=(log.exercises?.[e.name]||[]).slice(0,e.sets).filter(r=>rowIsComplete(e.name,r));
  if(!rows.length) return `${e.sets} × ${escapeHtml(e.reps)}${sug?.value!=null?` · ${sug.value} kg`:''}`;
  const u=isCarryExercise(e.name)?' m':isTimedKneeRehab(e.name)?' s':'';
  const ws=rows.map(r=>numeric(r.weight));
  const same=ws.every(w=>w===ws[0]);
  const body=same
    ? `${ws[0]?`${ws[0]} kg `:''}× ${rows.map(r=>escapeHtml(r.reps)+u).join(', ')}`
    : rows.map(r=>`${numeric(r.weight)||'BW'}×${escapeHtml(r.reps)}${u}`).join(', ');
  return `${rows.length}/${e.sets} · ${body}`;
}
function suggestionHTML(sug, hidden){
  if(!sug) return '';
  const tag=sug.tag || ({baseline:'from baseline', estimate:'calibration'})[sug.kind] || '';
  return `<div class="suggestion ${sug.kind}" data-suggestion ${hidden?'hidden':''}>
    ${sug.value!=null?`<div class="sug-line"><span>Suggested</span><strong>${sug.value} kg</strong>${tag?`<em>${tag}</em>`:''}</div>`:''}
    <div class="sug-text">${escapeHtml(sug.text)}</div></div>`;
}
function previousPerformance(e,week,day){
  const prev=usesSimplePlan(week,day)&&e.name==='Weighted / strict chin-up'?simpleChinHistory(e,week,day):previousExerciseLog(e.name,week,day);
  if(!prev) return null;
  const rows=(prev.sets||[]).filter(rowHasData);
  if(!rows.length) return null;
  const reps=rows.map(r=>Number(r.reps)).filter(n=>Number.isFinite(n)&&n>0);
  const weights=rows.map(r=>numeric(r.weight));
  const realWeights=weights.filter(Boolean);
  let load='BW';
  if(realWeights.length){
    const same=realWeights.every(w=>w===realWeights[0]);
    load=same ? `${realWeights[0]} kg` : rows.map(r=>numeric(r.weight)?`${numeric(r.weight)} kg`:'BW').join(' / ');
  }
  return {
    week:prev.week,
    isLastWeek:prev.week===week-1,
    load,
    reps:reps.join(' / ') || '—'
  };
}
function liveProgressionGuidance(e,week,day,entry){
  if(isKneeRehab(e.name)) return 'Log pain and check your knee the following morning. Do not increase range or resistance automatically; move to a new stage only after clinician approval.';
  const range=repRange(e.reps);
  if(!range) return '';
  if(e.name==='Strict chin-up technique'||e.name==='Deadlift technique')return 'Technique only: stay at least 4 RIR; no load or rep progression here.';
  if(isDeload(week)){
    return 'Deload week: follow the reduced grey targets, keep the reps easy, and leave about 3–4 RIR. Do not progress load or reps this week.';
  }
  const rows=(entry.exercises?.[e.name]||[]).slice(0,e.sets).filter(r=>rowIsComplete(e.name,r));
  if(e.name==='Chin-up volume')return 'Build clean bodyweight reps at 2–3 RIR, up to 2 × 12. Add a rep when the previous sets were comfortable. If Sunday performance drops, reduce Saturday reps or sets.';
  if(e.name==='Deadlift volume')return rows.length>=e.sets&&rows.every(r=>Number(r.reps)>=10&&r.rir!==''&&r.rir!=null&&Number(r.rir)>=2)&&rows.every(r=>numeric(r.weight)===numeric(rows[0].weight))?'All three sets reached 10 at 2+ RIR. Add 2.5 kg next time if recovery is good.':'Build to 3 × 10 with 2–3 RIR. Progress separately from Saturday; stop after two sets if fatigued.';
  if(usesVolumePlan(week,day)&&e.name==='Weighted / strict chin-up')return rows.length>=e.sets&&rows.every(r=>Number(r.reps)>=6&&r.rir!==''&&r.rir!=null&&Number(r.rir)>=2)&&rows.every(r=>(numeric(r.weight)||0)===(numeric(rows[0].weight)||0))?'All three sets reached six at 2+ RIR. Add 2.5 kg next time if comfortable.':'Build to 3 × 6 strict reps with 1–2 RIR. Log RIR, do not force reps.';
  if(usesSimplePlan(week,day)&&e.name==='Weighted / strict chin-up')return rows.length>=e.sets&&rows.every(r=>Number(r.reps)>=8&&r.rir!==''&&r.rir!=null&&Number(r.rir)>=2)&&rows.every(r=>(numeric(r.weight)||0)===(numeric(rows[0].weight)||0))?'All sets reached 8 with at least 2 RIR. Add 2.5 kg next time if shoulder and technique stay comfortable.':'Build to 3 × 8 strict reps at the same load with at least 2 RIR. Log RIR; do not force weighted reps.';
  if(SIMPLE_CORE_STAGES.includes(e.name)&&usesSimplePlan(week,day))return 'Progress controlled reps at this skill level. Once all sets reach 10 clean, pain-free reps, choose the next level on a future workout.';
  if(e.name==='GHD sit-up')return 'Build comfortable range first, then clean reps. No forced end range or added weight.';
  if(e.name==='Farmer carry'&&usesSimplePlan(week,day))return 'Keep the distance fixed at 40 m. Increase total load only when all carries are controlled with grip and posture in reserve.';
  const step=loadStep(e.name);

  if(!rows.length){
    if(weightOptional(e.name)){
      if(/Ab wheel/i.test(e.name)) return `Progress when all sets reach ${range.max} clean reps: increase rollout range or use a harder variation.`;
      if(/Hanging knee raise/i.test(e.name)) return `Progress when all sets reach ${range.max} clean reps: move toward straighter-leg raises.`;
      if(/Hollow rock/i.test(e.name)) return `Progress when all sets reach ${range.max} clean reps: use a longer lever or harder hollow variation.`;
      if(isChinupExercise(e.name)) return `Build to ${range.max} reps on every set with about 1–2 RIR, then add a small external load if appropriate.`;
    }
    return `Increase weight once every set reaches ${range.max} reps with clean form and at least about 1 RIR.`;
  }

  const reps=rows.map(r=>Number(r.reps)).filter(n=>Number.isFinite(n)&&n>0);
  const rirs=rows.map(r=>r.rir===''||r.rir==null?NaN:Number(r.rir)).filter(Number.isFinite);
  const minRir=rirs.length?Math.min(...rirs):2;
  const minRep=Math.min(...reps), avgRep=reps.reduce((a,b)=>a+b,0)/reps.length;
  const complete=rows.length>=e.sets;

  if(!complete && reps[reps.length-1]>=range.max+3 && !weightOptional(e.name)){
    return `This set is well above the ${range.min}–${range.max} target. The load is probably too light; increase for the next set if technique is solid.`;
  }
  if(!complete) return `${rows.length}/${e.sets} sets logged. Stay in the ${range.min}–${range.max} range and keep roughly 1–3 clean reps in reserve.`;

  if(minRep>=range.max+4 && !weightOptional(e.name)) return `Far above target: next time increase roughly 10–15% and aim back at ${range.min}–${range.max} reps.`;
  if((minRep>=range.max+2 || avgRep>=range.max+3) && !weightOptional(e.name)) return `Clearly above target: next time increase roughly 5–10% and return to ${range.min}–${range.max} reps.`;
  if(reps.every(r=>r>=range.max) && minRir>=1){
    if(weightOptional(e.name)) return `Top of the range achieved. Progress the movement difficulty next time rather than chasing more reps.`;
    return `Top of the range achieved with reps in reserve. Next time add about ${step} kg and restart near ${range.min} reps.`;
  }
  if(reps.every(r=>r>=range.max) && minRir<1) return `You reached the rep ceiling, but too close to failure. Repeat the load until you can do it with at least about 1 RIR.`;
  if(avgRep<range.min && minRir<=1 && !weightOptional(e.name)) return `Below the target range near failure. Reduce about one load step next time.`;
  return `Keep the same load and add reps next time. Increase only when all sets reach ${range.max} with at least about 1 RIR.`;
}
function progressionPanelBody(e,week,day,entry){
  const prev=previousPerformance(e,week,day);
  const sug=suggestedLoad(e,week,day);
  const prevLabel=prev ? (prev.isLastWeek?'Last week':`Last logged · W${prev.week}`) : 'Last week';
  const prevLoad=prev?.load||'—';
  const prevReps=prev?.reps||'—';
  const repLabel=isCarryExercise(e.name)?'distance':'reps';

  return `
    <div class="progression-compare single">
      <div class="progression-cell">
        <span>${prevLabel}</span>
        <strong>${escapeHtml(prevLoad)}</strong>
        <small>${escapeHtml(prevReps)} ${repLabel}</small>
      </div>
    </div>
    <div class="progression-guidance">${escapeHtml(liveProgressionGuidance(e,week,day,entry) || sug?.text || '')}</div>
  `;
}
function progressionPanelHTML(e,week,day,entry){
  return `<div class="progression-panel" data-progression>${progressionPanelBody(e,week,day,entry)}</div>`;
}
function exerciseHTML(week,day,e,index,log,open){
  const saved=log.exercises?.[e.name] || [];
  const enc=encodeURIComponent(e.name);
  const goal=usesSimplePlan(week,day)?e.name===simpleMainName(day,week):goalFor(e,week,day);
  const sug=suggestedLoad(e,week,day);
  const targets=setTargets(e,week,day,log);
  const done=exerciseComplete(e,log);
  const unit=isCarryExercise(e.name)?'m':isTimedKneeRehab(e.name)?'seconds':'reps';
  const wPh=t=>t.weight ?? (weightOptional(e.name)?'BW':'–');
  return `<details class="exercise ${done?'done':''}" data-card="${enc}" ${open?'open':''}>
    <summary>
      <span class="ex-index">${done?icon('check'):index+1}</span>
      <div class="ex-head"><div class="ex-title">${escapeHtml(e.name)}${goal?'<span class="badge goal-badge">Goal</span>':''}</div><div class="ex-sub" data-summary>${exerciseSummary(e,log,sug)}</div></div>
      ${icon('chev','chev')}
    </summary>
    <div class="ex-body">
      <div class="ex-meta"><strong>${e.sets} sets · ${escapeHtml(e.reps)}</strong> · rest ${fmtRest(restSecondsFor(e.name))} · ${escapeHtml(e.note)}</div>
      ${videoChipsHTML(e.name)}
      ${progressionPanelHTML(e,week,day,log)}
      <div class="set-grid">
        <div></div><div class="head">kg</div><div class="head">${unit}</div><div class="head">RIR</div><div></div>
        ${Array.from({length:e.sets},(_,s)=>{
          const r=saved[s]||{}, t=targets[s];
          const a=(f)=>`data-ex="${enc}" data-set="${s}" data-field="${f}"`;
          return `<div class="set-num">${s+1}</div>
            <input inputmode="decimal" ${a('weight')} value="${escapeHtml(r.weight)}" placeholder="${wPh(t)}" aria-label="Set ${s+1} load in kg">
            <input inputmode="numeric" ${a('reps')} value="${escapeHtml(r.reps)}" placeholder="${t.reps??'–'}" aria-label="Set ${s+1} ${unit}">
            <input inputmode="numeric" ${a('rir')} value="${escapeHtml(r.rir)}" placeholder="–" aria-label="Set ${s+1} reps in reserve">
            <button type="button" class="check-btn ${rowIsComplete(e.name,r)?'on':''}" data-check="${enc}" data-set="${s}" aria-label="Log set ${s+1}">${icon('check')}</button>`;
        }).join('')}
      </div>
    </div>
  </details>`;
}

function bindSessionInputs(week,day){
  activeSession={week,day};
  const key=logKey(week,day);
  app.querySelectorAll('[data-gym-type]').forEach(btn=>btn.addEventListener('click',()=>{
    const next=btn.dataset.gymType;
    const entry=getSessionLog(week,day);
    const current=gymTypeForSession(week,day);
    if(next===current) return;
    const hasLogged=Object.values(entry.exercises||{}).some(rows=>(rows||[]).some(rowHasData));
    if(hasLogged && !confirm('Switch gym for this Wednesday? Existing logged sets will stay saved, but exercises from the other gym may be hidden.')) return;
    entry.gymType=next;
    logs[key]=entry;
    saveJSON(STORAGE.logs,logs);
    render();
  }));
  const exercises=getExercises(week,day);
  const byName=Object.fromEntries(exercises.map(e=>[e.name,e]));
  const field=(enc,s,f)=>app.querySelector(`[data-ex="${enc}"][data-set="${s}"][data-field="${f}"]`);
  const persistInputs=()=>{
    const entry=getSessionLog(week,day);
    if(usesSimplePlan(week,day)){entry.planRevision=simpleRevisionFor(week,day);if(day!=='sat')entry.coreStage=coreStageFor(week,day);}
    entry.exercises=entry.exercises||{};
    app.querySelectorAll('[data-ex]').forEach(inp=>{
      const ex=decodeURIComponent(inp.dataset.ex), set=Number(inp.dataset.set), f=inp.dataset.field;
      entry.exercises[ex]=entry.exercises[ex]||[]; entry.exercises[ex][set]=entry.exercises[ex][set]||{};
      entry.exercises[ex][set][f]=inp.value.trim().replace(',','.');
    });
    entry.notes=document.getElementById('sessionNotes')?.value||'';
    logs[key]=entry; saveJSON(STORAGE.logs,logs); return entry;
  };
  const coreSelect=document.getElementById('coreSkillStage');
  if(coreSelect)coreSelect.onchange=()=>{
    const stage=SIMPLE_CORE_STAGES[Number(coreSelect.value)];if(!stage)return;
    const entry=getSessionLog(week,day);
    if(entry.completed||SIMPLE_CORE_STAGES.some(name=>(entry.exercises?.[name]||[]).some(rowHasData)))return;
    const saved=persistInputs();saved.planRevision=simpleRevisionFor(week,day);saved.coreStage=stage;logs[key]=saved;saveJSON(STORAGE.logs,logs);render();
  };
  bindKBFinisher(week,day,persistInputs);
  const updateHeroProgress=(entry)=>{
    const {done,total}=setCounts(week,day,entry);
    const bar=document.getElementById('setsBar'), lbl=document.getElementById('setsLabel');
    if(bar) bar.style.width=`${total?Math.round(done/total*100):0}%`;
    if(lbl) lbl.textContent=`${done}/${total} sets`;
  };
  const refreshCard=(name)=>{
    const e=byName[name]; if(!e) return null;
    const enc=encodeURIComponent(name);
    const card=app.querySelector(`[data-card="${enc}"]`); if(!card) return null;
    const entry=getSessionLog(week,day);
    const targets=setTargets(e,week,day,entry);
    for(let s=0;s<e.sets;s++){
      const wI=field(enc,s,'weight'), rI=field(enc,s,'reps');
      if(wI) wI.placeholder=targets[s].weight ?? (weightOptional(name)?'BW':'–');
      if(rI) rI.placeholder=targets[s].reps ?? '–';
      card.querySelector(`[data-check][data-set="${s}"]`)?.classList.toggle('on',rowIsComplete(name,entry.exercises?.[name]?.[s]));
    }
    const sug=suggestedLoad(e,week,day);
    card.querySelector('[data-summary]').innerHTML=exerciseSummary(e,entry,sug);
    const progEl=card.querySelector('[data-progression]');
    if(progEl) progEl.innerHTML=progressionPanelBody(e,week,day,entry);
    const wasDone=card.classList.contains('done'), nowDone=exerciseComplete(e,entry);
    card.classList.toggle('done',nowDone);
    card.querySelector('.ex-index').innerHTML=nowDone?icon('check'):String(exercises.indexOf(e)+1);
    updateHeroProgress(entry);
    return {wasDone,nowDone,card};
  };
  const advanceFrom=(card)=>{
    card.open=false;
    const next=[...app.querySelectorAll('details.exercise')].find(c=>!c.classList.contains('done'));
    if(next){ next.open=true; setTimeout(()=>next.scrollIntoView({behavior:'smooth',block:'start'}),80); }
    else (document.querySelector('.kb-finisher') || document.getElementById('finishBtn'))?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const registerSet=(name,s)=>{
    const entry=persistInputs();
    const row=entry.exercises?.[name]?.[s];
    const complete=rowIsComplete(name,row);
    if(!complete && row?.completedAt){
      delete row.completedAt;
      if(entry.endedAt && !entry.completed) entry.endedAt=null;
      saveJSON(STORAGE.logs,logs);
    }
    if(complete && !row.completedAt){
      const stamp=nowISO(); row.completedAt=stamp;
      if(!entry.startedAt){
        entry.startedAt=stamp;
        document.getElementById('startSessionTimer')?.remove();
        toast('Session timer started now (warm-up not timed)');
      }
      entry.lastSetAt=stamp;
      if(allSetsComplete(week,day,entry)){ entry.endedAt=stamp; clearRestTimer(); toast('All strength sets logged. KB finisher next.'); }
      else { entry.endedAt=null; startRestTimer(name,s,restSecondsFor(name)); }
      logs[key]=entry; saveJSON(STORAGE.logs,logs);
    }
    const res=refreshCard(name);
    if(res && !res.wasDone && res.nowDone) advanceFrom(res.card);
    updateSessionClock(); syncWakeLock();
  };

  app.querySelectorAll('[data-ex]').forEach(inp=>inp.addEventListener('change',()=>{
    const name=decodeURIComponent(inp.dataset.ex);
    registerSet(name,Number(inp.dataset.set));
  }));
  app.querySelectorAll('[data-check]').forEach(btn=>btn.addEventListener('click',()=>{
    const enc=btn.dataset.check, name=decodeURIComponent(enc), s=Number(btn.dataset.set);
    const entry=getSessionLog(week,day);
    if(rowIsComplete(name,entry.exercises?.[name]?.[s])){ toast('Already logged. Edit the numbers to change it.'); return; }
    const wI=field(enc,s,'weight'), rI=field(enc,s,'reps');
    const fill=(inp)=>{ if(inp && !inp.value && Number.isFinite(Number(inp.placeholder)) && inp.placeholder!=='') inp.value=inp.placeholder; };
    fill(wI); fill(rI);
    if(!rowIsComplete(name,{weight:wI?.value,reps:rI?.value})){
      toast(weightOptional(name)?'Enter reps first':'Enter load and reps first');
      (rI && !rI.value ? rI : wI)?.focus();
      return;
    }
    document.activeElement?.blur?.();
    registerSet(name,s);
  }));
  document.getElementById('sessionNotes')?.addEventListener('input',persistInputs);

  const startBtn=document.getElementById('startSessionTimer');
  if(startBtn) startBtn.onclick=()=>{
    unlockAudio();
    const entry=persistInputs(); entry.startedAt=nowISO(); entry.lastSetAt=null; entry.endedAt=null;
    logs[key]=entry; saveJSON(STORAGE.logs,logs); render(); toast('Workout timer started');
  };
  const resetBtn=document.getElementById('resetSessionTimer');
  if(resetBtn) resetBtn.onclick=()=>{
    if(!confirm('Reset this session timer and set timestamps? Your weights and reps stay.')) return;
    const entry=persistInputs(); entry.startedAt=null; entry.lastSetAt=null; entry.endedAt=null;
    Object.values(entry.exercises||{}).forEach(sets=>(sets||[]).forEach(r=>{ if(r) delete r.completedAt; }));
    logs[key]=entry; saveJSON(STORAGE.logs,logs); clearRestTimer(); render();
  };

  const editTimeBtn=document.getElementById('editSessionTime');
  const timeEditor=document.getElementById('sessionTimeEditor');
  const startEdit=document.getElementById('sessionStartEdit');
  const endEdit=document.getElementById('sessionEndEdit');
  const durationEdit=document.getElementById('sessionDurationEdit');

  const syncDurationFromTimes=()=>{
    if(!startEdit || !endEdit || !durationEdit) return;
    const start=isoFromLocalDateTime(startEdit.value), end=isoFromLocalDateTime(endEdit.value);
    const mins=minutesBetween(start,end);
    durationEdit.value=mins==null?'':mins;
  };
  const syncTimesFromDuration=()=>{
    if(!startEdit || !endEdit || !durationEdit) return;
    const mins=Number(durationEdit.value);
    if(!Number.isFinite(mins) || mins<=0) return;
    const start=isoFromLocalDateTime(startEdit.value);
    const end=isoFromLocalDateTime(endEdit.value);
    if(start){
      endEdit.value=localDateTimeValue(new Date(new Date(start).getTime()+mins*60000).toISOString());
    } else if(end){
      startEdit.value=localDateTimeValue(new Date(new Date(end).getTime()-mins*60000).toISOString());
    }
  };

  if(editTimeBtn && timeEditor){
    editTimeBtn.onclick=()=>{ timeEditor.hidden=!timeEditor.hidden; };
    document.getElementById('cancelSessionTime')?.addEventListener('click',()=>{ timeEditor.hidden=true; });
    startEdit?.addEventListener('change',syncDurationFromTimes);
    endEdit?.addEventListener('change',syncDurationFromTimes);
    durationEdit?.addEventListener('change',syncTimesFromDuration);
    document.getElementById('saveSessionTime')?.addEventListener('click',()=>{
      const entry=persistInputs();
      const start=isoFromLocalDateTime(startEdit?.value);
      const end=isoFromLocalDateTime(endEdit?.value);
      if(!start || !end){ toast('Enter both start and end time'); return; }
      if(new Date(end)<=new Date(start)){ toast('End time must be after start time'); return; }
      entry.startedAt=start;
      entry.endedAt=end;
      if(entry.completed) entry.finishedAt=end;
      logs[key]=entry;
      saveJSON(STORAGE.logs,logs);
      render();
      toast('Workout time updated');
    });
  }
  document.getElementById('finishBtn').onclick=()=>{
    const entry=persistInputs();
    if(entry.completed){
      entry.completed=false; entry.endedAt=null; delete entry.finishedAt;
      logs[key]=entry; saveJSON(STORAGE.logs,logs); render(); return;
    }
    const {done,total}=setCounts(week,day,entry);
    if(done<total && !confirm(`${total-done} of ${total} sets aren't logged. Finish anyway?`)) return;
    if(kbPlan(week,day)&&getSessionLog(week,day).finisher?.status==='running'&&!confirm('The KB timer is running or its score is not saved. Finish without a score?')) return;
    entry.completed=true; entry.finishedAt=nowISO();
    if(entry.startedAt){
      const times=[entry.endedAt,entry.lastSetAt].filter(Boolean).map(x=>new Date(x).getTime()).filter(Number.isFinite);
      const p=kbPlan(week,day),kbEnd=p?kbTimerEnd(entry,p):null;
      if(kbEnd!==null)times.push(kbEnd);
      entry.endedAt=times.length?new Date(Math.max(...times)).toISOString():entry.finishedAt;
    }
    if(entry.finisher?.status==='running'){delete entry.finisher.timerStartedAt;entry.finisher.status='skipped';entry.finisher.scaled=true;}
    logs[key]=entry; saveJSON(STORAGE.logs,logs); clearRestTimer();
    render(); window.scrollTo(0,0); showSummary(week,day);
  };
  document.getElementById('backToSchedule')?.addEventListener('click',()=>{ localStorage.removeItem(STORAGE.override); render(); window.scrollTo(0,0); });
  ensureTimerTick();
}

function sessionBests(week,day,entry){
  const score=sessionScore(week,day), out=[];
  Object.entries(entry.exercises||{}).forEach(([name,sets])=>{
    const rows=(sets||[]).filter(r=>rowIsComplete(name,r));
    if(!rows.length) return;
    const ws=rows.map(r=>numeric(r.weight)).filter(Boolean);
    const prevRows=[];
    Object.entries(logs).forEach(([k,en])=>{
      const p=parseLogKey(k); if(!p || sessionScore(p.week,p.day)>=score) return;
      (en.exercises?.[name]||[]).forEach(r=>{ if(rowIsComplete(name,r)) prevRows.push(r); });
    });
    if(!prevRows.length) return;
    if(!ws.length){
      if(!isChinupExercise(name)) return;
      const best=Math.max(...rows.map(r=>Number(r.reps)));
      const prev=Math.max(...prevRows.filter(r=>!numeric(r.weight)).map(r=>Number(r.reps)),0);
      if(prev>0 && best>prev) out.push({name,text:`${best} reps (previous best ${prev})`});
      return;
    }
    const top=Math.max(...ws);
    const prevTop=Math.max(...prevRows.map(r=>numeric(r.weight)||0),0);
    if(prevTop>0 && top>prevTop) out.push({name,text:`${top} kg (previous best ${prevTop} kg)`});
    else if(prevTop>0 && top===prevTop){
      const repsAt=Math.max(...rows.filter(r=>numeric(r.weight)===top).map(r=>Number(r.reps)));
      const prevRepsAt=Math.max(...prevRows.filter(r=>numeric(r.weight)===top).map(r=>Number(r.reps)),0);
      if(repsAt>prevRepsAt) out.push({name,text:`${repsAt} reps at ${top} kg (previous best ${prevRepsAt})`});
    }
  });
  return out;
}
function showSummary(week,day){
  const entry=getSessionLog(week,day), wl=entryWorkload(entry);
  const {done,total}=setCounts(week,day,entry);
  const dur=sessionDurationMs(entry,false);
  const prevEntry=week>1?getSessionLog(week-1,day):null;
  const prevWl=prevEntry && hasData(prevEntry) ? entryWorkload(prevEntry) : null;
  const change=prevWl && prevWl.tonnage>0 && wl.tonnage>0 ? (wl.tonnage-prevWl.tonnage)/prevWl.tonnage*100 : null;
  const bests=sessionBests(week,day,entry);
  summaryDialog.querySelector('.summary-body').innerHTML=`
    <div class="section-kicker">Week ${week} · ${formatDate(sessionDisplayDate(week,day,entry))} · ${sessionName(week,day)}</div>
    <h2 style="margin:4px 0 14px">Workout complete</h2>
    <div class="stat-grid">
      <div class="stat"><span>Time</span><strong>${dur?formatDuration(dur):'—'}</strong></div>
      <div class="stat"><span>Sets</span><strong>${done}/${total}</strong></div>
      <div class="stat"><span>Volume</span><strong>${wl.tonnage?fmtKg(wl.tonnage)+' kg':'—'}</strong>${change!==null?`<em class="${change>=0?'up':'down'}">${change>=0?'+':''}${change.toFixed(0)}% vs W${week-1}</em>`:''}</div>
    </div>
    ${bests.length?`<div class="settings-section">New bests</div>${bests.map(b=>`<div class="pr-row">${icon('check')}<div><strong>${escapeHtml(b.name)}</strong><span>${b.text}</span></div></div>`).join('')}`:''}
    ${entry.finisher&&kbPlan(week,day)?'<div class="settings-section">KB finisher</div><p class="small">'+escapeHtml(kbScoreText(kbPlan(week,day),kbRecord(entry,kbPlan(week,day))))+'</p>':''}
    ${isDeload(week)?'<p class="muted small">Deload week: lower volume is the point.</p>':''}
    ${entry.notes?`<div class="settings-section">Notes</div><p class="muted small">${escapeHtml(entry.notes)}</p>`:''}`;
  summaryDialog.showModal();
}

function renderProgram(){
  pageTitle.textContent='Program';
  const cur=getProgramWeek(new Date());
  app.innerHTML = `
    <div class="week-tabs">${Array.from({length:12},(_,i)=>{
      const w=i+1, all=DAYS.every(d=>getSessionLog(w,d).completed);
      return `<button class="week-pill ${selectedWeek===w?'active':''} ${w===cur?'current':''} ${all?'complete':''}" data-week="${w}">W${w}${isDeload(w)?'<small>deload</small>':''}</button>`;
    }).join('')}</div>
    <div class="day-grid">${DAYS.map(d=>{
      const l=getSessionLog(selectedWeek,d), date=sessionDisplayDate(selectedWeek,d,l);
      return `<button class="day-btn ${selectedDay===d?'active':''}" data-day="${d}"><span>${weekdayLabel(date)}${l.completed?' ✓':''}</span><small>${formatShortDate(date)}</small></button>`;
    }).join('')}</div>
    ${programFocusHTML(selectedWeek,selectedDay)}
    ${sessionHTML(selectedWeek,selectedDay,{context:'program'})}`;
  app.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>{selectedWeek=Number(b.dataset.week);render();});
  app.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{selectedDay=b.dataset.day;render();});
  app.querySelector('.week-pill.active')?.scrollIntoView({inline:'center',block:'nearest'});
  bindSessionInputs(selectedWeek,selectedDay);
}

// ---------- progress ----------
function liftSeries(lift){
  const pts=[];
  Object.entries(logs).map(([k,e])=>({p:parseLogKey(k),e})).filter(x=>x.p && !isDeload(x.p.week))
    .sort((a,b)=>sessionScore(a.p.week,a.p.day)-sessionScore(b.p.week,b.p.day))
    .forEach(({p,e})=>{
      lift.names.forEach(name=>{
        const rows=(e.exercises?.[name]||[]).filter(r=>rowIsComplete(name,r)&&(!lift.bodyweightOnly||!numeric(r.weight)));
        if(!rows.length) return;
        if(lift.mode==='reps'){
          const best=rows.reduce((a,r)=>Number(r.reps)>Number(a.reps)?r:a,rows[0]);
          const add=numeric(best.weight);
          pts.push({week:p.week, value:Number(best.reps), label:`${best.reps} reps${add?` +${add} kg`:''}`, unit:'reps'});
        } else {
          const weighted=rows.filter(r=>numeric(r.weight)); if(!weighted.length) return;
          const top=Math.max(...weighted.map(r=>numeric(r.weight)));
          const reps=Math.max(...weighted.filter(r=>numeric(r.weight)===top).map(r=>Number(r.reps)));
          pts.push({week:p.week, value:top, label:`${top} kg × ${reps}${isCarryExercise(name)?' m':''}`, unit:'kg'});
        }
      });
    });
  return pts;
}
function sparkline(values){
  const W=300,H=64,p=6;
  if(values.length<2) return `<svg class="spark" viewBox="0 0 ${W} ${H}"><line x1="${p}" y1="${H/2}" x2="${W-p}" y2="${H/2}" class="spark-base"/><circle cx="${W-p}" cy="${H/2}" r="5"/></svg>`;
  const min=Math.min(...values), max=Math.max(...values), span=max-min||1;
  const pts=values.map((v,i)=>[p+i*(W-2*p)/(values.length-1), H-p-((v-min)/span)*(H-2*p)]);
  const line=pts.map(([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area=`${p},${H} ${line} ${W-p},${H}`;
  const [lx,ly]=pts[pts.length-1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polygon points="${area}" class="spark-area"/><polyline points="${line}"/><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="5"/></svg>`;
}
function liftTrendsHTML(){
  const cards=trendLifts.map(l=>({l,pts:liftSeries(l)})).filter(x=>x.pts.length);
  if(!cards.length) return `<section class="card"><div class="empty">Log a few sessions and your main lifts will chart here.</div></section>`;
  return `<div class="trend-grid">${cards.map(({l,pts})=>{
    const first=pts[0], last=pts[pts.length-1], diff=last.value-first.value;
    const delta=pts.length<2?'first log':`${diff>0?'+':''}${Number.isInteger(diff)?diff:diff.toFixed(1)} ${last.unit}`;
    return `<div class="trend-card"><div class="trend-head"><strong>${l.label}</strong><span class="trend-delta ${diff>0?'up':diff<0?'down':''}">${delta}</span></div>
      <div class="trend-value">${last.label}</div>${sparkline(pts.map(x=>x.value))}
      <div class="trend-foot">${pts.length} session${pts.length===1?'':'s'} · W${first.week}–W${last.week}</div></div>`;
  }).join('')}</div><p class="fine-print">Best set per session. Deload weeks are left out so they don't look like drops.</p>`;
}
function targetSummary(){
  const cur=clampWeek(getProgramWeek(new Date()));
  const specs=[
    {name:'Deadlift',names:['Deadlift'],mode:'load',note:'Build to 4 × 6 clean reps at ~2 RIR, then add load.'},
    {name:'Deadlift volume',names:['Deadlift volume'],mode:'load',note:'3 × 10 at 2–3 RIR before adding 2.5 kg.'},
    {name:'Chin-up volume',names:['Chin-up volume'],mode:'reps',bodyweightOnly:true,note:'Build to 2 × 12 clean reps at 2–3 RIR.'},
    {name:'Strict chin-up',names:['Strict chin-up','Weighted / strict chin-up'],mode:'reps',bodyweightOnly:true,note:'Build to 3 × 6 clean reps at ~2 RIR, then add external load.'},
    {name:'Weighted chin-up',names:['Weighted / strict chin-up'],mode:'load',note:'Added weight only. Progress reps first.'},
    {name:'Machine chest press',names:['Machine chest press'],mode:'load',note:'4 × 12 pain-free at ~2 RIR, then increase the stack.'},
    {name:'DB bench press',names:['DB bench press'],mode:'load',note:'4 × 12 pain-free, then smallest DB increment. Per hand.'},
    {name:'Farmer carry',names:['Farmer carry'],mode:'load',note:'Compare controlled carries over a fixed 40 m.'}
  ];
  const out=specs.map(t=>({...t,value:liftSeries(t).at(-1)?.label||'Set your baseline'}));
  const stage=coreStageFor(cur,'sun');
  const skill=liftSeries({names:[stage],mode:'reps'}).at(-1);
  out.push({name:'Hanging core skill',value:'Level '+(SIMPLE_CORE_STAGES.indexOf(stage)+1)+(skill?' · '+skill.label:''),note:stage+' · build to clean sets of 10 before progressing.'});
  return out;
}
function weeklySummaryHTML(){
  const rows=Array.from({length:12},(_,i)=>{ const week=i+1; return {week,...weeklyWorkload(week),...weeklyTrainingTime(week)}; })
    .filter(r=>r.totalSets>0 || r.sessions>0);
  if(!rows.length) return `<div class="empty">Log your sets and each week's volume and training time will show here.</div>`;
  const max=Math.max(...rows.map(r=>r.tonnage),1);
  return `<div class="week-list">${rows.map((r,i)=>{
    const prev=rows[i-1];
    const change=prev && prev.week===r.week-1 && prev.tonnage>0 && r.tonnage>0 ? (r.tonnage-prev.tonnage)/prev.tonnage*100 : null;
    return `<div class="week-row ${isDeload(r.week)?'deload':''}">
      <div class="week-row-label">W${r.week}${isDeload(r.week)?'<small>deload</small>':''}</div>
      <div class="week-row-main">
        <div class="bar"><span style="width:${Math.max(2,r.tonnage/max*100)}%"></span></div>
        <div class="week-row-meta"><strong>${r.tonnage>0?fmtKg(r.tonnage)+' kg':'—'}</strong>${change===null?'':`<span class="${change>=0?'up':'down'}">${change>=0?'+':''}${change.toFixed(0)}%</span>`}${r.carryKgM>0?`<span>${fmtKg(r.carryKgM)} kg·m carries</span>`:''}${r.sessions?`<span>${formatDuration(r.totalMs)} · ${r.sessions} session${r.sessions===1?'':'s'}</span>`:''}</div>
      </div></div>`;
  }).join('')}</div>`;
}
function latestWorkloadBreakdownHTML(){
  const rows=Array.from({length:12},(_,i)=>({week:i+1,...weeklyWorkload(i+1)})).filter(r=>r.tonnage>0 || r.carryKgM>0);
  if(!rows.length) return '';
  const latest=rows[rows.length-1];
  const items=Object.entries(latest.byExercise).filter(([,v])=>v.tonnage>0 || v.carryKgM>0).sort((a,b)=>(b[1].tonnage+b[1].carryKgM)-(a[1].tonnage+a[1].carryKgM));
  return `<details class="card breakdown-card"><summary><div><div class="section-kicker">Week ${latest.week} breakdown</div><strong>${latest.totalSets} logged sets</strong></div>${icon('chev','chev')}</summary>
    <div class="workload-breakdown">${items.map(([name,v])=>`<div class="breakdown-row"><div><strong>${escapeHtml(name)}</strong><div class="exercise-meta">${v.sets} sets · ${v.reps} ${v.carryKgM>0?'m':'reps'}</div></div><div class="breakdown-value">${v.tonnage>0?fmtKg(v.tonnage)+' kg':fmtKg(v.carryKgM)+' kg·m'}</div></div>`).join('')}</div></details>`;
}
function benchmarksHTML(){
  return `<section class="card bench-list">${benchmarkRows.map(([name,unit])=>`
    <div class="bench-row"><div class="bench-head"><strong>${name}</strong><span>${unit}</span></div>
    <div class="bench-inputs">${[1,4,8,12].map(w=>`<label><span>W${w}</span><input inputmode="decimal" data-bench="${encodeURIComponent(name)}" data-bw="${w}" value="${escapeHtml(benchmarks[name]?.[w]??'')}"></label>`).join('')}</div></div>`).join('')}</section>`;
}
function renderProgress(){
  pageTitle.textContent='Progress';
  let completed=0;
  for(let w=1;w<=12;w++) DAYS.forEach(d=>{ if(getSessionLog(w,d).completed) completed++; });
  const cur=getProgramWeek(new Date());
  app.innerHTML=`
    <section class="card hero">
      <div class="hero-kicker">12-week strength passport</div>
      <h2 class="hero-title">${completed} of 36 sessions done</h2>
      <div class="hero-progress"><div class="bar"><span style="width:${completed/36*100}%"></span></div><span>${cur<1?'Not started':cur>12?'Finished':`Week ${cur}`}</span></div>
      <p class="hero-note">Clean reps and calm joints matter more than maxing out.</p>
    </section>
    <div class="section-title">Strength & skill progress</div>
    ${liftTrendsHTML()}
    <div class="section-title">Next milestones</div>
    <section class="card"><div class="target-grid">${targetSummary().map(t=>`<div class="target-card"><strong>${t.name}</strong><div class="target-value">${t.value}</div><div class="target-note">${t.note}</div></div>`).join('')}</div></section>
    <div class="section-title">Weekly volume & time</div>
    <section class="card">${weeklySummaryHTML()}<p class="fine-print">Volume is load × reps. Per-hand dumbbell loads are doubled, chin-ups include bodyweight, and carries are counted separately in kg·m. Compare weeks within the same cycle.</p></section>
    ${latestWorkloadBreakdownHTML()}
    <div class="section-title">Benchmarks</div>
    <p class="fine-print" style="margin:0 2px 8px">Test in Weeks 1, 4, 8 and 12. Saves automatically.</p>
    ${benchmarksHTML()}
    <section class="card"><h3>12-week win condition</h3><p class="muted small">Stronger chin-up, stronger deadlift, heavier carry, better physique, with no worsening of shoulder or knee symptoms.</p></section>`;
  app.querySelectorAll('[data-bench]').forEach(inp=>inp.addEventListener('change',()=>{
    const n=decodeURIComponent(inp.dataset.bench), w=inp.dataset.bw;
    benchmarks[n]=benchmarks[n]||{}; benchmarks[n][w]=inp.value.trim();
    saveJSON(STORAGE.benchmarks,benchmarks); toast('Benchmark saved');
  }));
}

function renderHistory(){
  pageTitle.textContent='History';
  const items=Object.entries(logs).map(([k,e])=>({...parseLogKey(k),entry:e})).filter(x=>x.week && hasData(x.entry));
  items.forEach(x=>{ x.date=sessionDisplayDate(x.week,x.day,x.entry); });
  items.sort((a,b)=>(b.date-a.date) || (sessionScore(b.week,b.day)-sessionScore(a.week,a.day)));
  if(!items.length){
    app.innerHTML=`<section class="card"><div class="empty">No sessions logged yet. Your finished workouts will appear here.</div></section>`;
    return;
  }
  const finished=items.filter(x=>x.entry.completed).length;
  app.innerHTML=`<p class="fine-print" style="margin:4px 2px 0">${items.length} session${items.length===1?'':'s'} logged · ${finished} finished. Tap one to view or edit it.</p>`+items.map(x=>{
    const wl=entryWorkload(x.entry), {done,total}=setCounts(x.week,x.day,x.entry), dur=sessionDurationMs(x.entry,false);
    return `<button type="button" class="card history-card" data-open-session="${x.week}-${x.day}">
      <div class="history-top"><span>${formatDate(x.date)}</span><span class="badge ${x.entry.completed?'good':'warn'}">${x.entry.completed?'Done':'In progress'}</span></div>
      <div class="history-title">W${x.week} · ${sessionName(x.week,x.day)}</div>
      <div class="history-stats"><span>${done}/${total} sets</span><span>${dur?formatDuration(dur):'not timed'}</span>${wl.tonnage?`<span>${fmtKg(wl.tonnage)} kg</span>`:''}</div>
      ${x.entry.finisher&&kbPlan(x.week,x.day)?'<div class="history-notes">KB · '+escapeHtml(kbScoreText(kbPlan(x.week,x.day),kbRecord(x.entry,kbPlan(x.week,x.day))))+'</div>':''}
      ${x.entry.notes?`<div class="history-notes">${escapeHtml(x.entry.notes)}</div>`:''}
    </button>`;
  }).join('');
}

// ---------- backup ----------
function updateBackupStatus(){
  const el=document.getElementById('backupStatus'); if(!el) return;
  const n=Object.values(logs).filter(hasData).length;
  const last=meta.lastBackupAt?new Date(meta.lastBackupAt):null;
  el.textContent=`${n} session${n===1?'':'s'} stored on this device. ${last?`Last backup: ${formatDate(last)}.`:'No backup yet.'}`;
}
function backupData(){
  return {version:3,app:APP_VERSION,exportedAt:nowISO(),settings,logs,benchmarks,customProgram:uploadedProgram};
}
async function exportBackup(){
  const data=backupData();
  const name=`training-backup-${dateKey(new Date())}.json`;
  const json=JSON.stringify(data,null,2);
  const markDone=()=>{ meta.lastBackupAt=nowISO(); saveJSON(STORAGE.meta,meta); updateBackupStatus(); toast('Backup saved'); if(currentView==='today') render(); };
  try{
    const file=new File([json],name,{type:'application/json'});
    if(navigator.canShare?.({files:[file]})){ await navigator.share({files:[file],title:'Training backup'}); markDone(); return; }
  }catch(err){ if(err?.name==='AbortError') return; }
  const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  markDone();
}
// The token exists only for this request: never persist it or include it in backups.
async function uploadGitHubBackup(){
  const input=document.getElementById('githubToken');
  let token=input.value.trim();
  input.value='';
  const status=document.getElementById('githubBackupStatus');
  const button=document.getElementById('githubBackupBtn');
  if(!token){ status.textContent='Enter a GitHub token for this upload.'; return; }
  if(!confirm('Upload all workout logs, times, loads, reps, notes, settings and benchmarks to maksimshchetininhr-png/Workouts on main? This replaces backups/workouts.json. Anyone with repository access can read it, including older versions in Git history.')){ token=''; return; }
  button.disabled=true;
  status.textContent='Uploading backup…';
  try{
    const url='https://api.github.com/repos/maksimshchetininhr-png/Workouts/contents/backups/workouts.json';
    const headers={Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
    // Snapshot before awaiting network calls so one upload represents one point in time.
    const bytes=new TextEncoder().encode(JSON.stringify(backupData(),null,2));
    let binary='';
    for(const byte of bytes) binary+=String.fromCharCode(byte);
    const content=btoa(binary);
    const options={headers,cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(30000)};
    const existing=await fetch(`${url}?ref=main`,options);
    let sha;
    if(existing.ok){
      const file=await existing.json();
      if(file.type!=='file' || !file.sha) throw new Error('The backup path is not a file.');
      sha=file.sha;
    } else if(existing.status!==404){ throw new Error(githubBackupError(existing.status)); }
    const result=await fetch(url,{...options,signal:AbortSignal.timeout(30000),method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({message:'Back up workout data',branch:'main',content,...(sha?{sha}:{})})});
    if(!result.ok) throw new Error(githubBackupError(result.status));
    meta.lastBackupAt=nowISO();
    saveJSON(STORAGE.meta,meta);
    updateBackupStatus();
    status.textContent='Backup uploaded to backups/workouts.json on main.';
  } catch(error){
    status.textContent=error.name==='TimeoutError' || error.name==='TypeError'
      ? 'Upload could not be confirmed. Check your connection and the repository before retrying.'
      : error.message;
  } finally { token=''; input.value=''; button.disabled=false; }
}
function githubBackupError(status){
  if(status===401 || status===403) return 'GitHub denied access. Check the token has Contents: read and write access to this repository.';
  if(status===404) return 'Repository unavailable. Check token access to maksimshchetininhr-png/Workouts.';
  if(status===409 || status===422) return 'GitHub could not save the backup. Check branch rules or a concurrent update, then try again.';
  return `GitHub backup failed (HTTP ${status}). Try again later.`;
}
function importBackup(ev){
  const file=ev.target.files?.[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const d=JSON.parse(reader.result);
      if(!d || typeof d!=='object' || !d.logs) throw new Error('bad');
      if(!confirm(`Replace the data on this phone with this backup${d.exportedAt?` from ${formatDate(new Date(d.exportedAt))}`:''}?`)) return;
      settings=deepSettings(d.settings); logs=d.logs||{}; benchmarks=d.benchmarks||{};
      saveJSON(STORAGE.settings,settings); saveJSON(STORAGE.logs,logs); saveJSON(STORAGE.benchmarks,benchmarks);
      // Older backups omit customProgram; never remove an installed programme implicitly.
      if(Object.prototype.hasOwnProperty.call(d,'customProgram')
         && (d.customProgram===null || validProgram(d.customProgram))){
        uploadedProgram=d.customProgram;
        if(uploadedProgram) saveJSON(STORAGE.program,uploadedProgram);
        else localStorage.removeItem(STORAGE.program);
      }
      settingsDialog.close(); toast('Backup imported'); render();
    }catch{ alert('Could not read this backup file.'); }
    finally{ ev.target.value=''; }
  };
  reader.readAsText(file);
}
// Programme import changes future workout prescriptions ONLY, not training data.
function validProgram(d){
  if(!d || d.type!=='training-program-v1' || d.version!==1
    || d.startWeek!==5 || d.endWeek!==12
    || typeof d.name!=='string' || d.name.length<2 || d.name.length>150
    || !d.sessions || typeof d.sessions!=='object') return false;
  for(let w=5;w<=12;w++){
    for(const day of ['sat','sun','wed']){
      const raw=d.sessions['w'+w+'-'+day];
      if(!raw) return false;
      const options=day==='wed'?[raw.regular,raw.cf]:[raw];
      for(const sess of options){
        if(!sess || !Array.isArray(sess.exercises) || sess.exercises.length<1 || sess.exercises.length>20
          || !Array.isArray(sess.warmup) || sess.warmup.length>15) return false;
        if(sess.warmup.some(x=>!Array.isArray(x) || x.length!==2
          || x.some(y=>typeof y!=='string' || y.length>300))) return false;
        const names=new Set();
        for(const ex of sess.exercises){
          if(!ex || typeof ex.name!=='string' || ex.name.length<2 || ex.name.length>100
            || names.has(ex.name) || !Number.isInteger(ex.sets) || ex.sets<1 || ex.sets>8
            || typeof ex.reps!=='string' || ex.reps.length>32 || !/\d/.test(ex.reps)
            || typeof ex.note!=='string' || ex.note.length>1200) return false;
          names.add(ex.name);
        }
      }
    }
  }
  return true;
}
function updateProgramStatus(){
  const el=document.getElementById('programStatus');
  if(!el) return;
  el.textContent=settings.planMode==='imported'&&uploadedProgram
    ? uploadedProgram.name+' · Applies to unstarted Weeks 5–12 workouts. Existing logs retained.'
    : 'Strength + skills · simplified programme for unstarted workouts. Existing logged workouts and knee rehabilitation retained.';
}
function importProgram(ev){
  const file=ev.target.files?.[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const d=JSON.parse(reader.result);
      if(!validProgram(d)) throw new Error('invalid programme');
      if(!confirm('Import '+d.name+' for Weeks 5–12? Your workout logs, benchmarks and settings will remain unchanged.')) return;
      uploadedProgram=d;
      settings.planMode='imported';saveJSON(STORAGE.settings,settings);
      saveJSON(STORAGE.program,uploadedProgram);
      settingsDialog.close();
      toast('Programme imported');
      render();
    }catch(err){
      alert('Could not read this programme file. Select a training-program-v1 JSON export.');
    }finally{ ev.target.value=''; }
  };
  reader.readAsText(file);
}
function restoreBuiltInProgram(){
  if(!uploadedProgram) return;
  if(!confirm('Restore the built-in workout programme? Your training logs will remain saved.')) return;
  uploadedProgram=null;
  settings.planMode='simplified';saveJSON(STORAGE.settings,settings);
  localStorage.removeItem(STORAGE.program);
  settingsDialog.close(); toast('Built-in programme restored'); render();
}
function toast(msg){
  const t=document.createElement('div'); t.className='toast'; t.textContent=msg;
  document.body.appendChild(t); setTimeout(()=>t.remove(),1800);
}

// ---------- settings ----------
function updateBaselineHints(){
  const bw=Number(document.getElementById('bodyweightInput')?.value)||profileWeight();
  const dl=roundStep(bw*0.80,2.5), hip=roundStep(bw*0.90,5), farmer=roundStep(bw*0.70,5);
  const set=(id,txt)=>{ const el=document.getElementById(id); if(el) el.textContent=txt; };
  set('deadliftAutoHint',`If blank: first-session calibration load of about ${dl} kg. This is not an estimated max.`);
  set('chinupAutoHint','If blank: the app assumes 8 and learns from your first logged sets.');
  set('hipAutoHint',`If blank: first-session calibration load of about ${hip} kg, then adjust to the target RIR.`);
  set('farmerAutoHint',`If blank: starting load of about ${farmer} kg total (${roundStep(farmer/2,2.5)} kg per hand).`);
}
function setInput(id,value){ const el=document.getElementById(id); if(el) el.value=value??''; }
function numOrBlank(id){ const v=document.getElementById(id)?.value; return v===''?'':Number(v); }
function numOr(id,fallback){ const v=Number(document.getElementById(id)?.value); return Number.isFinite(v)&&v>0?v:fallback; }
function openSettings(){
  setInput('startDateInput',settings.startDate);
  setInput('ageInput',settings.profile.age); setInput('heightInput',settings.profile.heightCm); setInput('bodyweightInput',settings.profile.bodyweightKg);
  setInput('deadliftBaselineInput',settings.baselines.deadlift5RM); setInput('chinupBaselineInput',settings.baselines.chinupMax);
  setInput('chestBaselineInput',settings.baselines.chestPress); setInput('rowBaselineInput',settings.baselines.dbRow);
  setInput('hipThrustBaselineInput',settings.baselines.hipThrust); setInput('farmerBaselineInput',settings.baselines.farmerCarryTotal);
  setInput('lateralBaselineInput',settings.baselines.lateralRaise); setInput('scaptionBaselineInput',settings.baselines.scaption); setInput('hammerBaselineInput',settings.baselines.hammerCurl);
  document.getElementById('soundPref').checked=!!settings.prefs.sound;
  document.getElementById('wakePref').checked=!!settings.prefs.wakeLock;
  updateBaselineHints(); updateBackupStatus(); updateProgramStatus();
  document.getElementById('bodyweightInput').oninput=updateBaselineHints;
  settingsDialog.showModal();
}
function saveSettings(e){
  e.preventDefault();
  const startDate=document.getElementById('startDateInput').value||settings.startDate;
  if(startDate!==settings.startDate && Object.keys(settings.sessionDates).length){
    if(!confirm('Changing the programme start date clears your moved schedule. Workout logs stay intact. Continue?')) return;
    settings.sessionDates={};
  }
  settings.startDate=startDate;
  settings.profile={age:numOr('ageInput',settings.profile.age), heightCm:numOr('heightInput',settings.profile.heightCm), bodyweightKg:numOr('bodyweightInput',settings.profile.bodyweightKg)};
  settings.baselines={
    deadlift5RM:numOrBlank('deadliftBaselineInput'), chinupMax:numOrBlank('chinupBaselineInput'), chestPress:numOrBlank('chestBaselineInput'), dbRow:numOrBlank('rowBaselineInput'),
    hipThrust:numOrBlank('hipThrustBaselineInput'), farmerCarryTotal:numOrBlank('farmerBaselineInput'), lateralRaise:numOrBlank('lateralBaselineInput'), scaption:numOrBlank('scaptionBaselineInput'), hammerCurl:numOrBlank('hammerBaselineInput')
  };
  settings.prefs={sound:document.getElementById('soundPref').checked, wakeLock:document.getElementById('wakePref').checked};
  saveJSON(STORAGE.settings,settings);
  selectedWeek=clampWeek(getProgramWeek(new Date()));
  settingsDialog.close(); render(); toast('Settings saved');
}

// ---------- wiring ----------
document.querySelectorAll('[data-app-version]').forEach(el=>el.textContent=`v${APP_VERSION}`);
document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>{ currentView=b.dataset.view; render(); window.scrollTo(0,0); }));
document.getElementById('settingsBtn').onclick=openSettings;
document.getElementById('moveProgramBtn').onclick=()=>{settingsDialog.close();openScheduleMove();};
document.getElementById('scheduleMoveForm').onsubmit=applyScheduleMove;
document.getElementById('saveSettingsBtn').onclick=saveSettings;
document.getElementById('exportBtn').onclick=exportBackup;
document.getElementById('githubBackupBtn').onclick=uploadGitHubBackup;
settingsDialog.addEventListener('close',()=>{ document.getElementById('githubToken').value=''; });
document.getElementById('importInput').onchange=importBackup;
document.getElementById('programImportInput').onchange=importProgram;
document.getElementById('resetProgramBtn').onclick=restoreBuiltInProgram;
document.getElementById('resetBtn').onclick=()=>{
  if(!confirm('Delete all workout logs, benchmarks and settings on this phone? Export a backup first if unsure.')) return;
  Object.values(STORAGE).forEach(k=>localStorage.removeItem(k));
  location.reload();
};
document.getElementById('restTimerAdd')?.addEventListener('click',()=>addRestTime(30));
document.getElementById('restTimerSkip')?.addEventListener('click',()=>clearRestTimer());
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ updateRestTimerDock(); updateSessionClock(); } syncWakeLock(); });
window.addEventListener('focus',()=>{ updateRestTimerDock(); updateSessionClock(); });
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register(`./service-worker.js?v=${APP_VERSION}`).then(r=>r.update()).catch(()=>{}));
}
render();
ensureTimerTick();
