import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BIKES = [
  'Honda Click 125i (2022, 15000 km)',
  'Yamaha NMAX 155 (2023, 12000 km)',
  'Yamaha Mio i 125 (2021, 18500 km)',
  'Yamaha Aerox 155 (2022, 14000 km)',
  'Honda Beat (2020, 22000 km)',
  'Honda ADV 160 (2024, 6500 km)',
  'Suzuki Raider R150 (2021, 19000 km)',
  'Yamaha Sniper 155 (2023, 9800 km)',
  'Honda Wave 110 (2019, 28000 km)',
  'Honda TMX 125 (2020, 25000 km)'
];

// 14 real motorcycle fault scenarios across 5 categories (Cebuano, Tagalog, English)
const SCENARIOS = [
  {
    id: 'weak_battery',
    category: 'Electrical',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Lisod paandaron akong motor kada buntag',
          'Dili mo-start akong motor inig pindot sa electric starter',
          'Maglisod og andar akong motor igka cold start'
        ],
        detailed: [
          'Lisod kaayo paandaron akong motor kada buntag, naay clicking sound inig pindot sa starter ug hinay ang suga',
          'Inig pindot nako sa starter click-click ra ang tingog, hinay ang busina ug headlight, 2 years na ang baterya',
          'Dili mo-crank ang starter, hinay kaayo ang dashboard light ug dili na mo-andar sa push start',
          'Maglisod og andar kada buntag, click ra ang tingog sa starter ug nidim ang headlight inig start'
        ],
        followup_reply: 'Tabangan tika, Bay. Antes ko mohatag og diagnosis, tubaga una ni nga mga pangutana:',
        followup_questions: [
          'Pila na ka tuig ang imong baterya?',
          'Naa bay clicking sound inig pindot sa starter ug hinay ba ang suga o busina?',
          'Mo-andar ba siya kung i-kickstart?'
        ],
        reply: 'Bay, base sa clicking sound ug hinay nga suga, kasagaran mahuyang na ang baterya o luag ang terminal sa imong motor.',
        causes: ['Mahuyang o discharged na ang 12V battery', 'Luag o tayaon ang battery terminals', 'Gubaon nga starter relay o solenoid'],
        checks: ['I-check ang boltahe sa baterya (dapat mga 12.6V)', 'Limpyohi ug hugti ang battery terminal bolts', 'Suwayi og kickstart kung naay kick lever'],
        mechanic: 'Dalha sa motoshop aron ma-load test ang baterya ug charging system kung mobalik ang problema.'
      },
      Tagalog: {
        vague: [
          'Hirap paandarin ang motor ko tuwing umaga',
          'Ayaw mag-start ng motor ko sa electric starter'
        ],
        detailed: [
          'Hirap paandarin ang motor tuwing umaga, may clicking sound sa starter at mahina ang ilaw at busina',
          'Click lang nang click kapag pinipindot ang push start at malabo na ang headlight, dalawang taon na ang battery',
          'Ayaw umikot ng starter motor at mahina ang ilaw sa dashboard kapag binubuksan ang susi'
        ],
        followup_reply: 'Tutulungan kita. Bago ako magbigay ng diagnosis, sagutin muna ito:',
        followup_questions: [
          'Ilang taon na ang battery ng motor mo?',
          'May clicking sound ba sa starter at mahina ba ang ilaw o busina?',
          'Umaandar ba ito kapag kinick-start?'
        ],
        reply: 'Base sa clicking sound at mahinang ilaw, malamang mahina na ang battery o maluwag ang terminal ng motor mo.',
        causes: ['Mahina o sira na ang 12V battery', 'Maluwag o may kalawang na battery terminals', 'Sirang starter relay o solenoid'],
        checks: ['I-check ang boltahe ng battery (dapat nasa 12.6V)', 'Linisin at higpitan ang battery terminals', 'Subukan ang kick-start kung meron'],
        mechanic: 'Dalhin sa mekaniko para ma-check ang battery health at stator charging kung paulit-ulit itong nangyayari.'
      },
      English: {
        vague: [
          'My motorcycle is hard to start every morning',
          'Electric starter is not starting my bike'
        ],
        detailed: [
          'My bike is hard to start in the morning, makes a clicking sound when pressing starter, and headlights are dim',
          'Push start only clicks repeatedly, horn is weak, and the battery is already over 2 years old',
          'Starter will not crank and dashboard lights dim heavily whenever I press the ignition button'
        ],
        followup_reply: 'I can help diagnose this. Please answer these quick questions first:',
        followup_questions: [
          'How old is your motorcycle battery?',
          'Do you hear a clicking sound or notice dim lights and a weak horn?',
          'Does it start if you use the kick-starter?'
        ],
        reply: 'Based on the clicking sound and dim lights, your motorcycle likely has a weak battery or a loose terminal connection.',
        causes: ['Weak or discharged 12V battery', 'Loose or corroded battery terminals', 'Faulty starter relay or solenoid'],
        checks: ['Test battery resting voltage (should be around 12.6V)', 'Clean and tighten both battery terminal connections', 'Try kick-starting if your motorcycle has one'],
        mechanic: 'Visit a repair shop for a battery load test and charging system inspection if it keeps losing charge.'
      }
    }
  },
  {
    id: 'spark_plug',
    category: 'Electrical',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Mag-putol-putol ang andar sa akong motor',
          'Walay kusog ug mag-ubo-ubo ang makina sa akong motor'
        ],
        detailed: [
          'Mag-putol-putol ang andar ug mag-misfire ang makina inig puga sa gasolina, dugay na wala mailisi ang spark plug',
          'Kusog ra ang starter ug hayag ang suga pero dili gyud mo-andar ang makina ug naay misfire',
          'Mag-kurog ug mag-ubo-ubo ang makina inig idle, usahay mapalong inig hunong sa traffic'
        ],
        followup_reply: 'Sige Bay, ato ning susihon. Tubaga una ni nga mga pangutana:',
        followup_questions: [
          'Kanus-a ka katapusan nag-ilis og spark plug?',
          'Kusog ba gihapon ang battery ug starter inig paandar?',
          'Mag-misfire o mag-putol-putol ba siya inig puga sa throttle?'
        ],
        reply: 'Bay, base sa misfire ug putol-putol nga andar, dakog tsansa nga hugaw, basa, o hilis na ang imong spark plug.',
        causes: ['Hugaw, itom, o hilis na ang spark plug', 'Luag o gubaon ang spark plug cap o ignition wire', 'Huyang nga kuryente gikan sa ignition coil'],
        checks: ['Tangtanga ug tan-awa ang tip sa spark plug kung itom o basa', 'Siguroha nga hugot ang pagkasaksak sa spark plug cap', 'Ilisi og bag-ong spark plug kung lapas na sa 8,000 km'],
        mechanic: 'Ipa-check sa mekaniko ang ignition coil ug fuel mixture kung mo-itom dayon ang bag-ong spark plug.'
      },
      Tagalog: {
        vague: [
          'Pumupugak-pugak ang takbo ng motor ko',
          'Walang hatak at parang nagmi-misfire ang makina'
        ],
        detailed: [
          'Pumupugak-pugak ang makina kapag pumipiga ng silinyador, malakas naman ang battery pero matagal nang hindi napapalitan ang spark plug',
          'Malakas ang starter pero ayaw tumuloy ng andar at nagmi-misfire kapag naka-idle',
          'Namamatay-matay sa traffic at palyado ang tunog ng makina tuwing binubuksan ang throttle'
        ],
        followup_reply: 'Suriin natin ito. Pakisagot muna ang mga tanong na ito:',
        followup_questions: [
          'Kailan ka huling nagpalit ng spark plug?',
          'Malakas pa ba ang crank ng starter at ilaw?',
          'Pumupugak ba ito kapag pumipiga ng gas?'
        ],
        reply: 'Base sa palyadong andar at misfire, malamang marumi, basa, o pudpod na ang spark plug ng motor mo.',
        causes: ['Marumi o pudpod na spark plug', 'Maluwag o bitak na spark plug cap', 'Mahinang ignition coil output'],
        checks: ['Inspect ang spark plug kung maitim o basa ng langis', 'Siguraduhing mahigpit ang spark plug cap', 'Magpalit ng bagong spark plug kung lampas 8,000 km na'],
        mechanic: 'Magpa-check sa mekaniko ng ignition coil at fuel-air mixture kung umitim agad ang bagong spark plug.'
      },
      English: {
        vague: [
          'My motorcycle engine is misfiring',
          'Engine stutters and loses power on acceleration'
        ],
        detailed: [
          'Engine stutters and misfires when twisting the throttle, battery is strong, spark plug has not been changed in over a year',
          'Starter cranks strongly and lights are bright, but the engine refuses to fire up and backfires occasionally',
          'Rough idling and frequent stalling at traffic stops with noticeable hesitation when accelerating'
        ],
        followup_reply: 'Let us narrow this down. Could you answer these questions first?',
        followup_questions: [
          'When did you last replace the spark plug?',
          'Does the starter crank normally with bright lights?',
          'Does the engine hesitate or misfire when accelerating?'
        ],
        reply: 'Your symptoms strongly point to a fouled, worn-out spark plug or a loose ignition connection causing misfires.',
        causes: ['Fouled or worn spark plug', 'Loose or cracked spark plug cap', 'Weak ignition coil'],
        checks: ['Remove and inspect the spark plug tip for heavy carbon or oil fouling', 'Ensure the spark plug boot snaps tightly in place', 'Replace the spark plug if past 8,000 km'],
        mechanic: 'Have a mechanic test the ignition coil and fuel mixture if a new spark plug fouls quickly.'
      }
    }
  },
  {
    id: 'charging_stator',
    category: 'Electrical',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Sige og ka-lowbat ang baterya sa akong motor',
          'Mawala-wala ang suga sa akong motor samtang nagdagan'
        ],
        detailed: [
          'Bag-o pa akong gipalit ang baterya pero after 3 days na-lowbat gihapon ug mokidlap-kidlap ang headlight inig rev',
          'Bisan bag-o ang battery, mahurot gihapon ang kuryente inig byahe ug hinay kaayo ang headlight sa gabii',
          'Mopalong ang dashboard ug headlight samtang nagdagan unya dili na ma-push start inig hunong'
        ],
        followup_reply: 'Ato ning tan-awon, Bay. Tubaga una ni:',
        followup_questions: [
          'Bag-o pa ba ang imong baterya pero dali gihapon ma-lowbat?',
          'Mokidlap-kidlap o mohinay ba ang headlight inig lubag sa gas?',
          'Naa ka bay gi-install nga daghang auxiliary lights o busina?'
        ],
        reply: 'Bay, kung bag-o ang baterya pero dali gihapon ma-lowbat, problema na ni sa charging system sama sa regulator/rectifier o stator.',
        causes: ['Gubaon nga regulator/rectifier (dili mo-charge)', 'Sunog o huyang nga stator coil', 'Grounded nga wiring o sobra ka bug-at nga aftermarket accessories'],
        checks: ['I-check kung hugot ang fuse ug wiring sa battery', 'Suwayi og pawng sa auxiliary lights aron makita kung sobra ang konsumo', 'Ipa-tester ang charging voltage samtang nag-rev (dapat 13.5V hangtod 14.5V)'],
        mechanic: 'Dalha dayon sa motoshop o auto-electrical aron ma-test ang rectifier ug stator coil para dili ka mapagngan sa dalan.'
      },
      Tagalog: {
        vague: [
          'Laging nalolowbat ang battery ng motor ko',
          'Kumurap-kurap ang headlight habang tumatakbo'
        ],
        detailed: [
          'Bagong palit ang battery pero pagkalipas ng ilang araw lowbat na naman at humihina ang headlight habang nagmamaneho',
          'Namamatay ang panel gauge sa biyahe at hindi nagcha-charge ang bagong battery ko',
          'Kumukurap ang ilaw kapag nire-rev ang makina at laging nauubusan ng kuryente ang motor'
        ],
        followup_reply: 'Alamin natin ang sanhi. Pakisagot muna ang mga ito:',
        followup_questions: [
          'Bago lang ba ang battery mo pero madaling ma-drain?',
          'Kumukurap o humihina ba ang headlight kapag nag-rev?',
          'May nakakabit bang dagdag na LED lights o malakas na busina?'
        ],
        reply: 'Kung bago ang battery pero nauubusan pa rin ng charge, malamang may problema sa regulator/rectifier o stator ng motor mo.',
        causes: ['Sirang regulator/rectifier', 'Mahina o sunog na stator coil', 'Grounded wiring o sobrang load mula sa accessories'],
        checks: ['Suriin ang main fuse at battery wiring kung maluwag', 'Patayin muna ang extra LED lights kung meron', 'Ipa-test ang charging voltage habang umaandar (dapat 13.5V-14.5V)'],
        mechanic: 'Ipatingin sa mekaniko ang rectifier at stator bago ka ma-aberya sa daan.'
      },
      English: {
        vague: [
          'My motorcycle battery keeps dying repeatedly',
          'Headlight flickers while riding'
        ],
        detailed: [
          'I just bought a brand new battery last week but it keeps draining and the headlight flickers while riding',
          'Dashboard resets during rides and the battery will not hold a charge even after recharging',
          'Lights dim when accelerating and the bike dies from a dead battery after short trips'
        ],
        followup_reply: 'Let us check your charging system. Please answer these first:',
        followup_questions: [
          'Is your battery new yet still draining within days?',
          'Do the lights flicker or dim when revving the engine?',
          'Do you have aftermarket auxiliary lights or horns wired in?'
        ],
        reply: 'Repeated battery drain on a new battery strongly indicates a faulty charging system such as the regulator/rectifier or stator.',
        causes: ['Faulty voltage regulator/rectifier', 'Damaged or weak stator coil', 'Parasitic wiring drain or overloaded aftermarket accessories'],
        checks: ['Inspect main fuse and battery cables for loose contacts', 'Disconnect aftermarket lights temporarily to test', 'Measure battery voltage while revving (healthy range is 13.5V to 14.5V)'],
        mechanic: 'Have a shop test the stator and regulator/rectifier soon so you do not get stranded.'
      }
    }
  },
  {
    id: 'carb_fi_clog',
    category: 'Engine',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Mokalit og palong akong motor inig idle',
          'Dili stable ang menor sa akong motor'
        ],
        detailed: [
          'Dili stable ang menor, mapalong inig buhi sa gas, ug kalas kaayo sa gasolina bisan bag-o ang spark plug',
          'Mag-hesitate o ma-choke inig puga sa throttle, unya dugay kaayo mo-stable ang idle sa buntag',
          'Baho og hilaw nga gasolina ang tambutso ug mag-saka-kanaog ang RPM samtang nag-idle'
        ],
        followup_reply: 'Ato ning susihon, Bay. Tubaga una ni nga mga pangutana:',
        followup_questions: [
          'Carburetor ba o Fuel Injection (FI) imong motor?',
          'Kanus-a katapusan nalimpyohan ang air filter ug throttle body o karburador?',
          'Mapalong ba siya inig buhi nimo sa gasolina?'
        ],
        reply: 'Bay, base sa dili stable nga menor ug pagka-choke inig puga, kasagaran hugaw na ang air filter, karburador, o FI throttle body.',
        causes: ['Barado o hugaw nga carburetor jets o FI throttle body', 'Hugaw kaayo nga air filter', 'Dili sakto ang idle/menor adjustment o hugaw nga fuel injector'],
        checks: ['I-check ang air filter kung puno na og abog ug ilisi kung itom na', 'Gamit og limpyo nga gasolina gikan sa kasaligan nga gas station', 'Tan-awa kung luag ba ang intake rubber hose'],
        mechanic: 'Ipa-FI cleaning (throttle body & injector) o carburetor overhaul ug tune-up sa kasaligan nga motoshop.'
      },
      Tagalog: {
        vague: [
          'Namamatay ang motor ko kapag naka-menor',
          'Hindi pantay ang menor ng motor ko'
        ],
        detailed: [
          'Hindi stable ang menor, namamatay kapag binitawan ang silinyador, at malakas sa gasolina kahit bago ang spark plug',
          'Parang nalulunod o naghe-hesitate kapag pinipiga ang gas at matagal mag-warm up sa umaga',
          'Taas-baba ang RPM sa idle at matagal na hindi nalilinis ang throttle body at air filter'
        ],
        followup_reply: 'Alamin natin kung fuel delivery ang problema. Sagutin muna ito:',
        followup_questions: [
          'Carburetor ba o Fuel Injected (FI) ang motor mo?',
          'Kailan huling nilinis ang air filter at throttle body o carb?',
          'Namamatay ba ito kapag binitawan ang gas?'
        ],
        reply: 'Base sa hindi pantay na menor at paglunod kapag pumipiga, malamang marumi na ang air filter, carburetor, o FI throttle body.',
        causes: ['Maruming carburetor jets o FI throttle body', 'Baradong air filter', 'Maling idle speed o baradong fuel injector'],
        checks: ['Tingnan ang air filter kung puno ng alikabok at palitan kung maitim na', 'Suriin kung may tagas o luwag ang intake hose', 'Gumamit ng malinis na gasolina'],
        mechanic: 'Magpa-FI cleaning o carburetor cleaning at tune-up sa mekaniko.'
      },
      English: {
        vague: [
          'My motorcycle stalls at idle',
          'Idle RPM is unstable and fluctuating'
        ],
        detailed: [
          'Unstable idle RPM, engine dies when releasing throttle, and fuel consumption increased even with a new spark plug',
          'Throttle hesitates and bogs down on acceleration and air filter has not been cleaned for over 10000 km',
          'Bike surges at idle and smells rich from exhaust whenever stopped in traffic'
        ],
        followup_reply: 'Let us check your air and fuel system. Please answer these first:',
        followup_questions: [
          'Is your bike carbureted or fuel-injected (FI)?',
          'When was the air filter and throttle body or carburetor last cleaned?',
          'Does it stall specifically when you let off the throttle?'
        ],
        reply: 'Unstable idling and throttle hesitation usually come from a clogged air filter, dirty carburetor, or carbon-fouled FI throttle body.',
        causes: ['Dirty carburetor jets or FI throttle body', 'Clogged air filter restricting airflow', 'Dirty fuel injector or improper idle adjustment'],
        checks: ['Inspect the air filter element and replace if heavily clogged', 'Check intake boots for cracks or air leaks', 'Refuel only at reputable stations to avoid contaminated gas'],
        mechanic: 'Schedule an FI throttle body cleaning or carburetor tune-up with a mechanic.'
      }
    }
  },
  {
    id: 'overheating_oil',
    category: 'Engine',
    urgency: 'Stop riding',
    cases: {
      Cebuano: {
        vague: [
          'Init kaayo ang makina sa akong motor',
          'Ni-siga ang temperature warning light sa akong motor'
        ],
        detailed: [
          'Ni-siga ang red temperature warning light, naay aso ug baho nga sunog sa makina, ug init kaayo ang radiator',
          'Nihubas ang coolant sa reservoir ug ni-overheat ang makina sa traffic, nag-init pag-ayo',
          'Dugay na wala ma-change oil, ni-init og maayo ang makina ug naay baho nga nasunog nga lana'
        ],
        followup_reply: 'Pahuwaya una ang motor, Bay. Tubaga ni dayon para safety:',
        followup_questions: [
          'Ni-siga ba ang red temperature warning light o naay aso?',
          'Liquid-cooled ba imong motor ug naa pa bay coolant sa reservoir?',
          'Kanus-a ka katapusan nag-change oil?'
        ],
        reply: 'HUNONG UNA OG PADAGAN, Bay! Delikado ang overheating kay pwede ma-seize o madaot og dako ang imong makina.',
        causes: ['Hubas o ubos kaayo ang coolant o engine oil', 'Gubaon nga radiator fan, thermostat, o water pump', 'Naay leak sa radiator o hose'],
        checks: ['Pabugnawa una ang makina sa landong (AYAW abrihi ang radiator cap samtang init!)', 'I-check ang engine oil level sa dipstick kung bugnaw na', 'Tan-awa ang ilawom sa motor kung naay tulo sa coolant o lana'],
        mechanic: 'Ayaw na ipugos og padagan. Ipa-tow o patawag og mekaniko aron ma-check ang coolant leak, oil level, ug radiator fan.'
      },
      Tagalog: {
        vague: [
          'Sobrang init ng makina ng motor ko',
          'Umilaw ang temperature warning sa dashboard'
        ],
        detailed: [
          'Umilaw ang red temperature warning light, umuusok ang makina, at amoy sunog habang nasa traffic',
          'Walang laman ang coolant reservoir at sobrang init ng makina, nag-overheat ang motor',
          'Matagal nang hindi nakapag-change oil at sobrang init na may amoy sunog na langis'
        ],
        followup_reply: 'Itabi muna ang motor para ligtas. Sagutin muna ito:',
        followup_questions: [
          'Umilaw ba ang red temperature warning o may usok?',
          'May coolant pa ba sa reservoir kung liquid-cooled ito?',
          'Kailan ka huling nagpa-change oil?'
        ],
        reply: 'ITIGIL MUNA ANG PAGTAKBO! Delikado ang overheating dahil maaaring masira o mag-seize ang makina.',
        causes: ['Kulang o ubos na coolant o engine oil', 'Sirang radiator fan, thermostat, o water pump', 'May tagas sa radiator o cooling hose'],
        checks: ['Palamigin muna nang tuluyan ang makina (HUWAG buksan ang radiator cap habang mainit!)', 'I-check ang engine oil dipstick kapag malamig na', 'Hanapin kung may tumutulong coolant o langis sa ilalim'],
        mechanic: 'Huwag nang pilitin itakbo. Ipa-check agad sa mekaniko ang cooling system at engine oil.'
      },
      English: {
        vague: [
          'My motorcycle engine is overheating',
          'The temperature warning light turned on'
        ],
        detailed: [
          'Red temperature warning light came on in traffic with steam and burning smell coming from the engine',
          'Coolant reservoir is empty and the radiator fan is not spinning while engine is extremely hot',
          'Overdue oil change and engine suddenly became excessively hot with a burnt oil odor'
        ],
        followup_reply: 'Pull over safely first. Please answer these quickly:',
        followup_questions: [
          'Is the red temperature warning light on or do you see smoke/steam?',
          'Have you checked your coolant reservoir and oil level recently?',
          'Is the radiator fan spinning when the engine gets hot?'
        ],
        reply: 'STOP RIDING IMMEDIATELY! Continuing to ride an overheating motorcycle can cause severe engine seizure.',
        causes: ['Critically low coolant or engine oil', 'Failed radiator fan, stuck thermostat, or bad water pump', 'Coolant leak in radiator or hoses'],
        checks: ['Turn off the engine and let it cool completely (NEVER open a hot radiator cap!)', 'Check engine oil level once cool', 'Look underneath for coolant puddles or oil leaks'],
        mechanic: 'Do not keep riding. Have a mechanic inspect the cooling system, fan, and oil before riding again.'
      }
    }
  },
  {
    id: 'engine_knocking',
    category: 'Engine',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Naay katingad-an nga tingog sa makina',
          'Saba kaayo ang makina sa akong motor'
        ],
        detailed: [
          'Naay ticking o lagatik nga tingog sa ibabaw sa makina inig paandar ug mosamot inig rev, 20000 km na wala ma-tune up',
          'Saba kaayo ang makina morag naay nag-kagalkal nga metal sa sulod labi na inig kusog ang dagan',
          'Naay clicking ug tapping noise sa cylinder head unya ubos na diay gamay ang engine oil'
        ],
        followup_reply: 'Ato ning paminawon og tarong, Bay. Tubaga una ni:',
        followup_questions: [
          'Unsa nga tingog — lagatik/ticking ba o kusog nga lagubo/knocking?',
          'Kanus-a ka katapusan nag-change oil ug nagpa-valve clearance tune-up?',
          'Mosamot ba ang tingog inig rev sa makina?'
        ],
        reply: 'Bay, ang lagatik o tapping sound sa makina kasagaran gikan sa luag nga valve clearance, hilis nga timing chain, o kulang nga lana.',
        causes: ['Luag nga valve clearance (kinahanglan og tune-up)', 'Hilis o luag nga timing chain ug tensioner', 'Ubos o dugay na kaayo nga engine oil'],
        checks: ['I-check dayon ang engine oil level sa dipstick', 'Paminawa kung sa cylinder head (ibabaw) o sa ilawom gikan ang tingog', 'Ayaw una pag-over-rev samtang wala pa ma-check'],
        mechanic: 'Dalha sa mekaniko para sa valve clearance adjustment ug timing chain inspection. Kung kusog nga lagubo sa ilawom, hunong dayon og padagan.'
      },
      Tagalog: {
        vague: [
          'May kakaibang tunog sa makina ng motor ko',
          'Maingay ang makina kapag umaandar'
        ],
        detailed: [
          'May lagitik o ticking sound sa ibabaw ng makina lalo na kapag nire-rev at matagal nang hindi natu-tune up',
          'Parang may kumakalampag na bakal sa loob ng makina at lumalakas habang bumibilis ang takbo',
          'May tapping noise sa cylinder head at mababa na pala ang engine oil level'
        ],
        followup_reply: 'Suriin natin ang tunog ng makina. Sagutin muna ito:',
        followup_questions: [
          'Anong klase ng tunog — lagitik/ticking ba o malakas na kalampag?',
          'Kailan ka huling nag-change oil at nagpa-valve tune-up?',
          'Lumalakas ba ang tunog kapag nagre-rev?'
        ],
        reply: 'Ang lagitik o tapping sound sa makina ay karaniwang dahil sa maluwag na valve clearance, timing chain, o kulang sa langis.',
        causes: ['Maluwag na valve clearance', 'Pudpod na timing chain o mahinang tensioner', 'Mababa o sobrang lumang engine oil'],
        checks: ['I-check agad ang engine oil level sa dipstick', 'Iwasang i-high rev ang makina habang may ingay', 'Pakinggan kung sa itaas o ilalim ng makina galing ang tunog'],
        mechanic: 'Ipatingin sa mekaniko para sa valve clearance tune-up at timing chain check. Kung malakas na katok sa ilalim, huwag nang itakbo.'
      },
      English: {
        vague: [
          'Strange noise coming from my motorcycle engine',
          'My engine sounds unusually loud lately'
        ],
        detailed: [
          'Metallic ticking and tapping noise from the top of the engine that speeds up with RPM, overdue for valve tune-up',
          'Rattling chain sound inside the engine block especially on cold start and acceleration',
          'Loud tapping from cylinder head and oil dipstick shows low oil level'
        ],
        followup_reply: 'Let us identify the noise safely. Please answer these first:',
        followup_questions: [
          'Is it a light ticking/tapping sound or a heavy knocking sound?',
          'When was your last oil change and valve clearance adjustment?',
          'Does the noise get faster or louder when you rev?'
        ],
        reply: 'Engine ticking or rattling commonly points to loose valve clearance, a worn timing chain tensioner, or low engine oil.',
        causes: ['Out-of-spec valve clearance', 'Worn timing chain or weak tensioner', 'Low or degraded engine oil'],
        checks: ['Check engine oil level immediately on the dipstick', 'Avoid high RPM riding until inspected', 'Note whether the noise comes from the top head or bottom crankcase'],
        mechanic: 'Have a mechanic perform a valve clearance check and inspect the timing chain. Stop riding if it becomes a heavy deep knock.'
      }
    }
  },
  {
    id: 'sudden_cutoff',
    category: 'Engine',
    urgency: 'Stop riding',
    cases: {
      Cebuano: {
        vague: [
          'Nikalit rag off akong motor samtang nagdagan',
          'Napalong akong motor sa tunga sa byahe'
        ],
        detailed: [
          'Naa kos byahe karon then nikalit rag off akong motor samtang nagdagan, naa pay gasolina pero dili na mo-andar balik',
          'Nikalit og kamatay ang makina sa highway, ni-off tanan suga sa dashboard ug dili na mo-on',
          'Napalong kalit samtang nagdagan sa traffic, mo-crank ang starter pero dili na gyud mo-spark o mo-andar'
        ],
        followup_reply: 'Ipadaplin una imong motor sa luwas nga lugar, Bay! Tubaga ni:',
        followup_questions: [
          'Naa pa bay suga sa dashboard inig on sa yawi?',
          'Check daw kung naa pa bay gasolina ug naka-saka ba ang side stand?',
          'Mo-crank pa ba ang starter o dead gyud tanan?'
        ],
        reply: 'HUNONG UG IPADAPLIN UNA SA LUWAS NGA LUGAR, Bay! Delikado ang kalit nga pagpalong sa dalan. Kasagaran problema ni sa fuel supply, blown fuse, side stand switch, o ignition.',
        causes: ['Napasok o putol nga main fuse / luag nga battery cable', 'Gubaon nga side stand switch o kill switch', 'Barado nga fuel pump / walay gasolina o gubaon nga ignition coil'],
        checks: ['I-check una kung naka-ON ang engine kill switch ug naka-saka ang side stand', 'Tan-awa ang fuel tank kung naa pa gyuy gasolina', 'I-check ang main fuse ug battery terminals kung luag'],
        mechanic: 'Ayaw ipugos og padagan sa traffic kung sige og palong. Patawag og mekaniko o i-check sa duol nga motoshop.'
      },
      Tagalog: {
        vague: [
          'Biglang namatay ang motor ko habang tumatakbo',
          'Namamatay ang makina ko sa gitna ng biyahe'
        ],
        detailed: [
          'Nasa biyahe ako ngayon tapos biglang nag-off ang motor ko habang tumatakbo, may gasolina pa pero ayaw na umandar',
          'Biglang namatay ang makina at nawalan ng ilaw ang buong panel gauge sa daan',
          'Nag-shut off habang nasa traffic, umiikot ang starter pero ayaw nang mag-start ng makina'
        ],
        followup_reply: 'Itabi muna ang motor sa ligtas na lugar. Sagutin muna ito:',
        followup_questions: [
          'May ilaw pa ba sa dashboard kapag binuksan ang susi?',
          'Sigurado bang may gasolina at nakataas ang side stand?',
          'Umiikot pa ba ang starter o patay talaga lahat?'
        ],
        reply: 'ITABI MUNA ANG MOTOR SA LIGTAS NA LUGAR! Mapanganib ang biglang pagkamatay ng makina sa daan. Madalas itong dulot ng fuse, side stand switch, fuel pump, o ignition issue.',
        causes: ['Pundidong main fuse o maluwag na battery terminal', 'Sirang side stand sensor o napindot na kill switch', 'Baradong fuel pump o sirang ignition coil'],
        checks: ['Suriin ang kill switch at siguraduhing nakataas ang side stand', 'Kumpirmahin na may gasolina pa sa tangke', 'I-check ang main fuse at higpit ng battery cables'],
        mechanic: 'Huwag nang ipilit sa highway kung paulit-ulit itong namamatay. Dalhin agad sa pinakamalapit na motoshop.'
      },
      English: {
        vague: [
          'My motorcycle suddenly shut off while riding',
          'Engine died in the middle of my trip'
        ],
        detailed: [
          'My bike suddenly cut off while riding on the road, fuel tank is half full, and now it will not start back up',
          'Complete power loss while cruising, dashboard went completely dark and engine died instantly',
          'Engine stalled unexpectedly in traffic, starter cranks fine but engine refuses to restart'
        ],
        followup_reply: 'Move your motorcycle safely to the side of the road first. Please check:',
        followup_questions: [
          'Do the dashboard lights still turn on with the key?',
          'Is the engine kill switch on and the side stand fully up?',
          'Does the starter crank or is electrical power completely dead?'
        ],
        reply: 'STOP AND PULL OVER SAFELY! Sudden engine cut-off in traffic is dangerous and usually stems from a blown fuse, faulty side-stand switch, fuel pump, or ignition fault.',
        causes: ['Blown main fuse or loose battery connection', 'Faulty side-stand switch or engaged kill switch', 'Fuel pump failure or faulty ignition coil'],
        checks: ['Confirm kill switch is in RUN and side stand is fully retracted', 'Verify fuel level in the tank', 'Inspect battery cables and main fuse box'],
        mechanic: 'Do not keep riding in traffic if the bike cuts out unpredictably. Have it towed or checked by the nearest mechanic.'
      }
    }
  },
  {
    id: 'soft_brakes',
    category: 'Brakes',
    urgency: 'Stop riding',
    cases: {
      Cebuano: {
        vague: [
          'Humok kaayo ang front brake',
          'Lalom kaayo pindoton ang preno sa akong motor'
        ],
        detailed: [
          'Humok kaayo ang front brake lever, halos mo-abot na sa handle grip ug dugay mo-hunong ang motor',
          'Walay kapit ang preno, morag naay hangin sa brake line ug ubos na kaayo ang brake fluid sa master cylinder',
          'Spongy kaayo ang front brake ug naay basa nga brake fluid sa caliper hose'
        ],
        followup_reply: 'Delikado ang problema sa preno, Bay. Tubaga una ni:',
        followup_questions: [
          'Mo-abot na ba sa handle grip ang brake lever inig puga?',
          'Naa ka bay makita nga tulo o basa nga brake fluid sa hose o caliper?',
          'Kanus-a ka katapusan nagpa-brake bleeding o nag-ilis og brake pad?'
        ],
        reply: 'HUNONG UNA OG PADAGAN, Bay! Delikado kaayo ang humok o walay kapit nga preno. Kasagaran naay hangin sa brake line, ubos ang brake fluid, o naay leak.',
        causes: ['Naay hangin sulod sa brake line (kinahanglan og bleeding)', 'Ubos o hugaw na kaayo ang brake fluid', 'Leak sa brake hose, caliper seal, o master cylinder'],
        checks: ['Tan-awa ang brake fluid sight glass sa master cylinder kung hubas na', 'Susiha ang brake hose ug caliper kung naay basa nga oil/fluid', 'Tan-awa ang gibag-on sa brake pads kung nipis na kaayo'],
        mechanic: 'Ayaw ipugos og padagan sa kusog nga dalan. Ipa-bleed, ipa-refill og sakto nga DOT3/DOT4 fluid, ug ipa-check ang leak sa mekaniko dayon.'
      },
      Tagalog: {
        vague: [
          'Sobrang lambot ng front brake ko',
          'Malalim pindutin ang preno ng motor ko'
        ],
        detailed: [
          'Sobrang lambot ng front brake lever, sumasagad na sa handle grip at mahina kumapit ang preno',
          'Parang may hangin sa brake line at halos ubos na ang brake fluid sa master cylinder',
          'Spongy ang pakiramdam ng preno at may tagas na fluid malapit sa caliper'
        ],
        followup_reply: 'Kritikal sa kaligtasan ang preno. Pakisagot muna ito:',
        followup_questions: [
          'Sumasagad na ba sa handle grip ang brake lever?',
          'May nakikita ka bang tagas ng brake fluid sa hose o caliper?',
          'Kailan huling nagpa-brake bleeding o nagpalit ng brake pads?'
        ],
        reply: 'ITIGIL MUNA ANG PAGTAKBO! Napakadelikado ng malambot o mahinang preno. Kadalasang may hangin sa linya, kulang sa brake fluid, o may tagas.',
        causes: ['May hangin sa hydraulic brake line', 'Mababa o lumang brake fluid', 'Tagas sa master cylinder, brake hose, o caliper'],
        checks: ['Tingnan ang brake fluid window sa master cylinder', 'Suriin ang hose at caliper kung may basang tagas', 'I-check kung sobrang nipis na ng brake pads'],
        mechanic: 'Huwag nang itakbo sa mabilis na kalsada. Dalhin agad sa mekaniko para sa brake bleeding at leak repair.'
      },
      English: {
        vague: [
          'My front brake feels very soft',
          'Brake lever goes too far back when squeezed'
        ],
        detailed: [
          'Front brake lever feels spongy and almost touches the handlebar grip with very weak stopping power',
          'Master cylinder fluid level is below minimum and there is fluid wetness around the front caliper hose',
          'Brakes suddenly lost pressure and I have to pump the lever several times just to slow down'
        ],
        followup_reply: 'Brakes are safety-critical. Please check these first:',
        followup_questions: [
          'Does the brake lever pull all the way to the handlebar grip?',
          'Do you see any fluid leaking near the hose or brake caliper?',
          'When was your brake fluid last bled or replaced?'
        ],
        reply: 'STOP RIDING IMMEDIATELY! Spongy or failing brakes are extremely dangerous and usually indicate air in the brake lines, low fluid, or a hydraulic leak.',
        causes: ['Air trapped in the hydraulic brake line', 'Low or degraded brake fluid', 'Leaking master cylinder, hose, or caliper seal'],
        checks: ['Check the brake fluid sight glass on the master cylinder', 'Inspect brake hose fittings and caliper for fluid leaks', 'Inspect brake pad thickness'],
        mechanic: 'Do not ride in traffic until a mechanic repairs any leak and properly bleeds the brakes with fresh DOT3/DOT4 fluid.'
      }
    }
  },
  {
    id: 'worn_brake_pads',
    category: 'Brakes',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Mo-iyak o mo-squeak akong preno',
          'Naay kaskas nga tingog inig preno nako'
        ],
        detailed: [
          'Kusog kaayo mo-squeak ug naay tingog nga metal nag-kaskas sa front disc inig preno nako',
          'Hugot pa man ang lever pero saba kaayo ang brake pads inig hinay-hinay og preno ug morag gagasgas ang rotor',
          'Nipis na kaayo tan-awon ang brake pads ug mo-iyak kada preno sa traffic'
        ],
        followup_reply: 'Ato ning tan-awon, Bay. Tubaga una ni:',
        followup_questions: [
          'Naa pa bay kapit ang preno o humok na pud ang lever?',
          'Kanus-a ka katapusan nag-ilis og brake pads o brake shoe?',
          'Metal-to-metal na ba ang kaskas nga tingog?'
        ],
        reply: 'Bay, ang pag-iyak o kaskas inig preno kasagaran timailhan nga nipis na ang brake pads o hugaw ang disc rotor.',
        causes: ['Hilis o nipis na kaayo ang brake pads o brake shoe', 'Abog o balas nga nasuksok sa caliper ug disc', 'Garas o bengkong nga brake disc rotor'],
        checks: ['Lili-a ang brake pads sa caliper kung hapit na mahurot ang lining', 'Susiha ang disc rotor kung naay lawom nga garas', 'Limpyohi ang caliper sa abog gamit ang brake cleaner o tubig (kung bugnaw)'],
        mechanic: 'Pailisi dayon ang brake pads sa motoshop sa dili pa madaot o magaras ang imong disc rotor.'
      },
      Tagalog: {
        vague: [
          'Umiiyak o sumisipol ang preno ng motor ko',
          'May kumakaskas na tunog tuwing nagpepreno ako'
        ],
        detailed: [
          'May matinis na squeaking at tunog na bakal na kumakaskas kapag pumipreno sa harap',
          'Malakas pa ang kapit ng preno pero maingay ang brake pads at parang may gasgas na sa disc rotor',
          'Halos ubos na ang kapal ng brake pads at laging umiiyak kapag nagbabagal'
        ],
        followup_reply: 'Tingnan natin ang preno mo. Sagutin muna ito:',
        followup_questions: [
          'Kumakapit pa ba nang maayos ang preno o malambot na rin?',
          'Kailan ka huling nagpalit ng brake pads o brake shoe?',
          'Tunog bakal na ba ang kaskas kapag nagpepreno?'
        ],
        reply: 'Ang squeaking o kaskas kapag nagpepreno ay karaniwang senyales ng pudpod na brake pads o maruming disc brake.',
        causes: ['Manipis o pudpod na brake pads / brake shoe', 'Alikabok o buhangin sa brake caliper', 'May gasgas o warped na disc rotor'],
        checks: ['Silipin ang kapal ng brake pads sa caliper', 'Suriin kung may malalim na gasgas ang disc rotor', 'Linisin ang alikabok sa brake assembly kapag malamig'],
        mechanic: 'Magpalit na agad ng brake pads sa mekaniko bago tuluyang masira ang disc rotor.'
      },
      English: {
        vague: [
          'My brakes squeak every time I stop',
          'Grinding sound when using the front brake'
        ],
        detailed: [
          'Loud squeaking and metallic grinding noise from the front disc whenever I apply the brakes',
          'Brake lever feels firm but pads look paper-thin and are scratching the rotor surface',
          'Rear drum brake screeches loudly during low-speed braking in traffic'
        ],
        followup_reply: 'Let us inspect your brakes. Please answer these first:',
        followup_questions: [
          'Does the brake still stop firmly or does it feel weak?',
          'When were your brake pads or brake shoes last replaced?',
          'Does it sound like sharp metal-on-metal grinding?'
        ],
        reply: 'Squeaking or grinding while braking typically means worn-out brake pads/shoes or dust buildup on the rotor.',
        causes: ['Worn-out brake pads or brake shoes', 'Dust or grit trapped between pad and rotor', 'Scored or glazed brake disc'],
        checks: ['Visually check remaining brake pad lining thickness', 'Check the brake disc for deep grooves', 'Rinse out brake dust once the disc is completely cool'],
        mechanic: 'Replace worn pads soon at a shop before metal backing plates permanently damage your brake disc.'
      }
    }
  },
  {
    id: 'cvt_dragging',
    category: 'Others',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Mag-kurog akong scooter inig arangkada',
          'Hinay kaayo ang arangkada sa akong motor'
        ],
        detailed: [
          'Mag-kurog o mag-dragging pag-ayo akong Click inig arangkada gikan sa hunong, dugay na wala ma-CVT cleaning',
          'Taas kaayo ang RPM pero hinay mo-dagan ang scooter ug naay nag-slip nga tingog sa CVT kilid',
          'Saba ang kilid sa CVT, naay kurog sa low speed ug lapas na sa 10000 km wala ma-check ang belt ug flyball'
        ],
        followup_reply: 'CVT issue ni kasagaran sa scooter, Bay. Tubaga una ni:',
        followup_questions: [
          'Kanus-a ka katapusan nagpa-CVT cleaning?',
          'Sa arangkada ra ba mag-kurog o bisan kusog na ang dagan?',
          'Pila na ka kilometro ang imong drive belt ug clutch lining?'
        ],
        reply: 'Bay, ang pag-kurog o dragging sa arangkada sa scooter kasagaran tungod sa abog sa CVT, hilis nga clutch lining, o luag nga drive belt.',
        causes: ['Abog ug hugaw sulod sa CVT bell ug clutch lining', 'Hilis nga flyball/roller weights o drive belt', 'Glazed o sunog nga clutch bell'],
        checks: ['I-check sa imong maintenance log kung kanus-a last CVT cleaning (recommended kada 3,000-5,000 km)', 'Paminawa kung naay squealing sound sa kilid sa CVT', 'Ayaw pag-sige og half-throttle hold sa tungas'],
        mechanic: 'Ipa-CVT cleaning sa motoshop ug ipa-inspect ang drive belt, flyballs, ug clutch lining.'
      },
      Tagalog: {
        vague: [
          'Nanginginig o nagda-dragging ang scooter ko sa arangkada',
          'Mahina ang hatak ng scooter ko'
        ],
        detailed: [
          'Malakas ang dragging at vibration kapag umaarangkada galing sa full stop at matagal nang walang CVT cleaning',
          'Mataas ang RPM pero mabagal umusad ang scooter at parang dumudulas ang belt sa pang-gilid',
          'Maingay ang pang-gilid at lampas 10000 km na hindi napapalitan ang flyball at V-belt'
        ],
        followup_reply: 'Mukhang pang-gilid o CVT ito. Sagutin muna ang mga tanong:',
        followup_questions: [
          'Kailan ka huling nagpa-CVT cleaning?',
          'Sa arangkada lang ba nanginginig o kahit mabilis na?',
          'Ilang kilometro na ang V-belt at clutch lining mo?'
        ],
        reply: 'Ang dragging at panginginig sa arangkada ng scooter ay kadalasang dulot ng maalikabok na CVT, pudpod na clutch lining, o maluwag na V-belt.',
        causes: ['Marumi at maalikabok na CVT clutch bell at lining', 'Pudpod na flyballs/rollers o V-belt', 'Slipping o glazed clutch bell'],
        checks: ['Tingnan kung lagpas na sa 3,000-5,000 km mula huling CVT cleaning', 'Pakinggan kung may matinis na tunog sa gilid kapag pumipiga', 'Iwasan ang sobrang pagpiga habang nakapreno'],
        mechanic: 'Magpa-CVT cleaning sa mekaniko at ipa-check ang V-belt kung may bitak na.'
      },
      English: {
        vague: [
          'My scooter shudders when taking off from a stop',
          'Scooter has weak acceleration and high RPM'
        ],
        detailed: [
          'Heavy CVT dragging and vibration on low-speed take-off, has not had CVT cleaning in over 8000 km',
          'Engine revs high but scooter barely accelerates with slipping sensation from the left CVT cover',
          'Rattling sound inside the CVT casing and noticeable loss of top speed'
        ],
        followup_reply: 'This sounds CVT-related. Please answer these first:',
        followup_questions: [
          'When was your last CVT cleaning?',
          'Does the vibration happen mostly on take-off from a stop?',
          'How many kilometers are on your current drive belt and rollers?'
        ],
        reply: 'Scooter take-off shuddering and sluggish acceleration are typically caused by CVT dust buildup, worn rollers, or a slipping drive belt.',
        causes: ['Dust buildup inside the CVT clutch bell and shoes', 'Flat-spotted roller weights or stretched V-belt', 'Glazed clutch lining'],
        checks: ['Check your maintenance log to see if CVT cleaning is overdue (every 3,000-5,000 km)', 'Listen for belt squealing under acceleration', 'Avoid holding throttle while braking on inclines'],
        mechanic: 'Book a CVT cleaning and have a mechanic inspect the drive belt for cracks and measure roller wear.'
      }
    }
  },
  {
    id: 'chain_sprocket',
    category: 'Others',
    urgency: 'Check soon',
    cases: {
      Cebuano: {
        vague: [
          'Saba kaayo ang kadena sa akong motor',
          'Naay lagubo sa luyo inig shift nako og gear'
        ],
        detailed: [
          'Luag kaayo ang kadena ug mo-igo sa swingarm inig lubak, unya uga na kaayo ug tayaon',
          'Naay lagatik ug kalit nga jerk inig kambyo og gear, ug talinis na kaayo ang ngipon sa sprocket',
          'Saba kaayo ang drive chain sa luyo bisan hinay ang dagan, dugay na wala ma-lubricate'
        ],
        followup_reply: 'Ato ning susihon, Bay. Tubaga una ni:',
        followup_questions: [
          'Luag ba kaayo ang kadena kung imong lihokon pataas ug paubos?',
          'Uga o tayaon na ba ang kadena ug talinis na ba ang sprocket?',
          'Mosaba ba siya inig lubak o inig shift og gear?'
        ],
        reply: 'Bay, ang saba ug lagubo sa luyo kasagaran gikan sa luag, uga nga kadena o hilis na nga sprocket set.',
        causes: ['Luag o stretched na nga drive chain', 'Uga ug tayaon nga kadena (kulang sa chain lube)', 'Hilis ug talinis na nga ngipon sa sprocket'],
        checks: ['I-check ang chain slack (dapat mga 20mm-30mm ra ang play)', 'Limpyohi ug butangi og chain lube (ayaw gamit og hugaw nga used oil)', 'Tan-awa ang rear sprocket kung murag shark-fin na ka talinis'],
        mechanic: 'Ipa-adjust ang kadena o pailisi ang tibuok chain and sprocket set sa motoshop aron dili maputol samtang nagdagan.'
      },
      Tagalog: {
        vague: [
          'Maingay ang kadena ng motor ko',
          'May kumakalampag sa likuran kapag nagpapalit ng gear'
        ],
        detailed: [
          'Maluwag na ang kadena at tumatama sa swingarm kapag nalulubak, tuyo at may kalawang na rin',
          'May lagutok kapag nagshi-shift ng gear at matulis na ang mga ngipin ng rear sprocket',
          'Maingay ang drive chain habang tumatakbo at matagal nang hindi nalalagyan ng chain lube'
        ],
        followup_reply: 'Check natin ang drive chain mo. Sagutin muna ito:',
        followup_questions: [
          'Maluwag ba ang kadena kapag ginalaw pataas at pababa?',
          'Tuyo o kinakalawang na ba ito at matulis na ba ang sprocket?',
          'Lumalakas ba ang ingay sa lubak o paglipat ng gear?'
        ],
        reply: 'Ang ingay at kalampag sa likod ay karaniwang dahil sa maluwag, tuyong kadena o pudpod na sprocket.',
        causes: ['Maluwag o stretched na drive chain', 'Tuyo at kinakalawang na kadena', 'Pudpod na sprocket teeth'],
        checks: ['Suriin ang chain slack (dapat nasa 20mm-30mm lang)', 'Linisin at lagyan ng tamang chain lube', 'Tingnan kung matulis na ang ngipin ng sprocket'],
        mechanic: 'Ipa-adjust ang tension ng kadena o magpalit ng bagong chain at sprocket set bago ito maputol sa daan.'
      },
      English: {
        vague: [
          'My motorcycle chain is very noisy',
          'Clunking noise from the rear when shifting gears'
        ],
        detailed: [
          'Drive chain is very loose, slaps against the swingarm over bumps, and looks dry and rusty',
          'Jerky shifting and rear sprocket teeth look sharp and hooked with loud chain rattling',
          'Chain makes constant grinding sound at low speed and has not been lubricated in months'
        ],
        followup_reply: 'Let us check your chain and sprocket. Please answer these first:',
        followup_questions: [
          'Does the chain have excessive up-and-down slack?',
          'Is the chain dry/rusty or do the sprocket teeth look sharp?',
          'Does it clunk over bumps or during gear shifts?'
        ],
        reply: 'Rear rattling and jerky shifting are usually caused by a loose, dry drive chain or worn-out sprockets.',
        causes: ['Excessively loose or stretched drive chain', 'Dry, rusted chain lacking lubrication', 'Worn, hooked sprocket teeth'],
        checks: ['Measure chain slack (typically 20mm to 30mm)', 'Clean and apply proper motorcycle chain lube', 'Inspect sprocket teeth for hooked or pointed wear'],
        mechanic: 'Have a shop tighten the chain or replace the chain and sprocket set before it snaps or derails.'
      }
    }
  },
  {
    id: 'flat_wobble_tire',
    category: 'Tires',
    urgency: 'Stop riding',
    cases: {
      Cebuano: {
        vague: [
          'Mag-kiay-kiay o mag-wobble ang ligid sa akong motor',
          'Morag na-flat akong ligid'
        ],
        detailed: [
          'Mag-wobble ug kusog ang manobela ug ang luyo morag mo-slide inig liko, naay nakatusok nga lansang sa ligid',
          'Flat kaayo ang rear tire ug naay bukol sa kilid sa goma, delikado na kaayo idagan',
          'Kalit nga ni-kiay ang ligid samtang nagdagan ug nihubas dayon ang hangin'
        ],
        followup_reply: 'Ipadaplin una, Bay, delikado ang problema sa ligid! Tubaga ni:',
        followup_questions: [
          'Flat ba gyud ang ligid o naay nakatusok nga lansang?',
          'Naa bay bukol o liki sa goma o bengkong ang yantas/rim?',
          'Mag-wobble ba ang manobela bisan hinay ang dagan?'
        ],
        reply: 'HUNONG UNA OG PADAGAN, Bay! Delikado kaayo ang flat, naay bukol, o nag-wobble nga ligid kay pwede ka madisgrasya o madaot ang yantas.',
        causes: ['Tinusok og lansang o buslot nga ligid (flat tire)', 'Naay bukol (bulge) o hilis na kaayo ang goma', 'Gubaon nga wheel bearing o bengkong nga rim'],
        checks: ['Tan-awa ang tibuok ligid kung naay lansang, hiwa, o bukol', 'Pislita ang ligid aron makita kung wala nay hangin', 'Lihoka gamay ang ligid side-to-side (kung naka-center stand) aron ma-check ang bearing'],
        mechanic: 'Ipa-vulcanize dayon sa pinakaduol nga vulcanizing shop o ilisi ang ligid/bearing sa dili pa mobalik sa kusog nga dalan.'
      },
      Tagalog: {
        vague: [
          'Gumegewang ang gulong ng motor ko',
          'Parang na-flat ang gulong ko'
        ],
        detailed: [
          'Malakas ang wobble ng manibela at parang dumudulas ang likod kapag lumiliko, may pako pala sa gulong',
          'Sobrang lambot at flat na ang gulong sa likod at may bukol na sa gilid ng goma',
          'Biglang gumegewang habang tumatakbo at mabilis naubos ang hangin ng gulong'
        ],
        followup_reply: 'Itabi muna ang motor para ligtas! Sagutin muna ito:',
        followup_questions: [
          'Flat na ba ang gulong o may nakatusok na pako?',
          'May bukol o bitak ba ang goma o baluktot ang rim?',
          'Gumegewang ba kahit mabagal lang ang takbo?'
        ],
        reply: 'ITIGIL MUNA ANG PAGTAKBO! Napakadelikado ng flat, may bukol, o gumegewang na gulong dahil maaari kang madulas o masira ang rim.',
        causes: ['Na-flat o napako ang gulong', 'May bukol o sobrang pudpod na goma', 'Sirang wheel bearing o baluktot na rim'],
        checks: ['Suriin ang gulong kung may pako, hiwa, o bukol', 'Tingnan kung ubos na ang hangin', 'Alugin ang gulong habang naka-center stand para ma-check ang wheel bearing'],
        mechanic: 'Dalhin agad sa pinakamalapit na vulcanizing o motoshop para maayos ang gulong o mapalitan ang bearing.'
      },
      English: {
        vague: [
          'My motorcycle wheel is wobbling',
          'I think I have a flat tire'
        ],
        detailed: [
          'Handlebars wobble badly and rear feels slippery in turns, found a nail stuck in the rear tire',
          'Rear tire is completely flat with a visible sidewall bulge',
          'Sudden loss of tire pressure and strong wobbling while riding on the road'
        ],
        followup_reply: 'Pull over right away for safety. Please check:',
        followup_questions: [
          'Is the tire visibly flat or punctured by a nail?',
          'Do you see any sidewall bulge, deep crack, or bent rim?',
          'Does the wheel wobble even at low speed?'
        ],
        reply: 'STOP RIDING IMMEDIATELY! Riding on a flat, punctured, bulged, or wobbling wheel is a severe crash hazard and can ruin your rim.',
        causes: ['Punctured or flat tire', 'Sidewall bulge or severely worn tire carcass', 'Worn wheel bearing or bent rim'],
        checks: ['Inspect the tire tread for nails, glass, or sidewall bulges', 'Check if the tire is completely deflated', 'With bike on center stand, check wheel for side-to-side bearing play'],
        mechanic: 'Walk or transport the bike to the nearest vulcanizing or repair shop for patching, tire replacement, or bearing service.'
      }
    }
  },
  {
    id: 'low_tire_pressure',
    category: 'Tires',
    urgency: 'Safe to ride',
    cases: {
      Cebuano: {
        vague: [
          'Bug-at gamay ang manobela sa akong motor',
          'Murag kulang sa hangin akong ligid'
        ],
        detailed: [
          'Bug-at gamay iliko ang manobela ug medyo humok ang front tire pero wala may lansang ug dugay na wala ma-hanginan',
          'Medyo hinay na ang PSI sa akong ligid after 1 month nga walay hangin, okay pa man ang tread',
          'Gahi-gahi o medyo bug-at daganon ang motor kay 20 PSI na lang ang ligid sa gas station gauge'
        ],
        followup_reply: 'Sayon ra ni i-check, Bay. Tubaga una ni:',
        followup_questions: [
          'Kanus-a ka katapusan nagpa-check sa tire pressure (PSI)?',
          'Naa ka bay makita nga lansang o kusog nga leak?',
          'Bag-o ug baga pa ba ang tread sa imong ligid?'
        ],
        reply: 'Bay, pwede ra ni idagan og hinay padulong sa gas station aron pahanginan — kasagaran ubos lang ang tire pressure (PSI) ani.',
        causes: ['Normal nga pag-ubos sa tire pressure (PSI) sa paglabay sa semana', 'Hinay nga leak sa tire valve stem', 'Dugay na wala ma-check ang hangin'],
        checks: ['Pahangini sa sakto nga PSI (kasagaran 29 PSI front, 33 PSI rear — tan-awa sa sticker sa motor)', 'Butangi og sabon nga tubig ang pito/valve aron makita kung naay bula nga leak', 'I-check ang tire pressure kada 1 hangtod 2 ka semana'],
        mechanic: 'Kung mohubas gihapon ang hangin sulod sa 1-2 ka adlaw, ipa-check sa vulcanizing shop ang valve stem o gamay nga tusok.'
      },
      Tagalog: {
        vague: [
          'Medyo mabigat iliko ang manibela ng motor ko',
          'Parang kulang lang sa hangin ang gulong ko'
        ],
        detailed: [
          'Medyo mabigat iliko ang manibela at bahagyang malambot ang gulong sa harap pero walang pako, isang buwan nang hindi napapahanginan',
          'Bumaba lang sa 20 PSI ang hangin ng gulong, makapal pa naman ang tread at hindi flat',
          'Parang mabigat ang takbo ng motor dahil matagal nang hindi na-check ang tire pressure'
        ],
        followup_reply: 'Madali lang ito i-check. Sagutin muna ito:',
        followup_questions: [
          'Kailan ka huling nagpa-check ng tire pressure (PSI)?',
          'May nakita ka bang pako o mabilis na paglabas ng hangin?',
          'Makapal pa ba ang tread ng gulong?'
        ],
        reply: 'Ligtas pa itong itakbo nang dahan-dahan papuntang gas station para magpahangin — malamang mababa lang ang tire pressure (PSI).',
        causes: ['Natural na pagbaba ng tire pressure sa paglipas ng linggo', 'Mahinang singaw sa tire valve stem', 'Matagal nang hindi nache-check ang PSI'],
        checks: ['Magpahangin sa tamang PSI (karaniwan 29 PSI harap, 33 PSI likod — tingnan ang sticker ng motor)', 'Suriin ang pito/valve kung may singaw', 'Regular na mag-check ng hangin kada 1-2 linggo'],
        mechanic: 'Kung mabilis pa ring bumababa ang hangin sa loob ng 1-2 araw, ipa-check sa vulcanizing shop ang valve o maliit na butas.'
      },
      English: {
        vague: [
          'Steering feels slightly heavy lately',
          'My tires feel a little underinflated'
        ],
        detailed: [
          'Steering feels slightly heavy and tires are a bit soft after a month without checking PSI, no nails visible and tread is good',
          'Gas station gauge showed 20 PSI on front tire, no obvious puncture or rapid air loss',
          'Ride feels sluggish simply because tire pressure has dropped slightly over several weeks'
        ],
        followup_reply: 'Let us verify this quickly. Please answer:',
        followup_questions: [
          'When did you last check your tire pressure (PSI)?',
          'Is air leaking rapidly or just slightly low?',
          'Is the tire tread still in good condition?'
        ],
        reply: 'Safe to ride slowly to the nearest gas station to inflate — this is usually just low tire pressure from normal gradual air loss.',
        causes: ['Normal gradual tire pressure loss over time', 'Minor leak at the valve core/stem', 'Overdue tire pressure check'],
        checks: ['Inflate to manufacturer-recommended PSI (commonly 29 PSI front, 33 PSI rear)', 'Check the valve stem with soapy water for tiny bubbles', 'Check tire pressure every 1 to 2 weeks'],
        mechanic: 'If the tire loses pressure again within 1 to 2 days, have a vulcanizing shop inspect for a slow puncture or faulty valve.'
      }
    }
  },
  {
    id: 'fuel_leak',
    category: 'Engine',
    urgency: 'Stop riding',
    cases: {
      Cebuano: {
        vague: [
          'Baho kaayo og gasolina akong motor',
          'Naay nagtulo nga gasolina sa ilawom sa akong motor'
        ],
        detailed: [
          'Kusog kaayo ang baho sa gasolina ug naay nagtulo sa ilawom sa karburador ug fuel hose',
          'Basa og gasolina ang kilid sa makina ug nagtulo sa semento inig park nako',
          'Naay fuel leak duol sa fuel line ug init ang makina, baho kaayo og gasolina'
        ],
        followup_reply: 'Pawnga dayon ang motor ug ayaw pag-sigarilyo duol, Bay! Tubaga ni:',
        followup_questions: [
          'Asa dapit gikan ang tulo — sa fuel hose, karburador, o fuel tank?',
          'Nagtulo ba siya bisan naka-off ang makina?'
        ],
        reply: 'HUNONG DAYON OG PADAGAN, Bay! Delikado kaayo ang fuel leak kay pwede mosilaob o masunog ang motor.',
        causes: ['Liki o luag nga fuel hose / clamp', 'Nag-overflow nga carburetor float needle', 'Leak sa fuel petcock o injector O-ring'],
        checks: ['Pawnga dayon ang makina ug ipalayo sa bisan unsang kayo o siga', 'Isira ang fuel petcock (OFF) kung carburetor type imong motor', 'Tan-awa kung asa gikan ang tulo nga dili mag-start sa makina'],
        mechanic: 'Ayaw gyud i-start o idagan ang motor. Patawag og mekaniko o i-tulod sa duol nga motoshop aron mailisan ang fuel hose o seal.'
      },
      Tagalog: {
        vague: [
          'Sobrang amoy gasolina ang motor ko',
          'May tumutulong gasolina sa ilalim ng motor'
        ],
        detailed: [
          'Malakas ang amoy ng gasolina at may tumutulo mula sa ilalim ng carburetor at fuel hose',
          'Basa ng gasolina ang gilid ng makina at may tulo sa sahig kapag naka-park',
          'May tagas ng gasolina malapit sa fuel line at mainit ang makina'
        ],
        followup_reply: 'Patayin agad ang makina at ilayo sa apoy! Sagutin ito:',
        followup_questions: [
          'Saan galing ang tulo — sa fuel hose, carburetor, o tangke?',
          'Tumutulo pa rin ba kahit naka-off ang makina?'
        ],
        reply: 'ITIGIL AGAD ANG PAGTAKBO! Napakadelikado ng fuel leak dahil malaki ang panganib ng sunog.',
        causes: ['Bitak o maluwag na fuel hose / clamp', 'Nag-ooverflow na carburetor float valve', 'Sirang fuel petcock o injector O-ring'],
        checks: ['Patayin agad ang makina at huwag mag-spark o manigarilyo malapit', 'Isara ang fuel petcock kung carburetor type', 'Hanapin ang pinanggagalingan ng tulo nang hindi ini-start ang motor'],
        mechanic: 'Huwag nang i-start ang motor. Ipaayos agad sa mekaniko ang hose, float needle, o O-ring.'
      },
      English: {
        vague: [
          'Strong gasoline smell coming from my motorcycle',
          'Fuel is dripping underneath my bike'
        ],
        detailed: [
          'Very strong gasoline smell with fuel actively dripping from the fuel hose and carburetor overflow',
          'Side of engine is wet with fuel and leaving puddles on the ground when parked',
          'Visible gasoline leak near the injector fuel line while engine is hot'
        ],
        followup_reply: 'Turn off the engine immediately and keep away from sparks. Check:',
        followup_questions: [
          'Where is the fuel dripping from — hose, carburetor, or tank?',
          'Does it continue dripping even with the ignition off?'
        ],
        reply: 'STOP RIDING IMMEDIATELY! A fuel leak poses a serious fire hazard and must be fixed before starting the engine again.',
        causes: ['Cracked or loose fuel hose or clamp', 'Stuck carburetor float needle causing overflow', 'Leaking fuel petcock or injector O-ring'],
        checks: ['Shut off the engine and keep away from flames or sparks', 'Turn the fuel petcock OFF if carbureted', 'Visually locate the leak without starting the engine'],
        mechanic: 'Do not start or ride the bike. Have a mechanic replace the damaged fuel line, seal, or float valve.'
      }
    }
  }
];

function csvEscape(value) {
  const cleaned = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  return `"${cleaned.replace(/"/g, '""')}"`;
}

function formatFollowupTarget(scenario, langData) {
  return [
    `NEEDS_INFO: yes`,
    `CATEGORY: ${scenario.category}`,
    `URGENCY: ${scenario.urgency}`,
    `REPLY: ${langData.followup_reply}`,
    `QUESTIONS: ${langData.followup_questions.join('; ')}`
  ].join(' // ');
}

function formatDiagnosisTarget(scenario, langData) {
  return [
    `NEEDS_INFO: no`,
    `CATEGORY: ${scenario.category}`,
    `URGENCY: ${scenario.urgency}`,
    `REPLY: ${langData.reply}`,
    `CAUSES: ${langData.causes.join('; ')}`,
    `CHECKS: ${langData.checks.join('; ')}`,
    `MECHANIC: ${langData.mechanic}`
  ].join(' // ');
}

const rows = [];
let rowId = 1;

for (const scenario of SCENARIOS) {
  for (const [language, langData] of Object.entries(scenario.cases)) {
    // 1. Generate Turn-1 Follow-up examples (vague symptoms) across varied motorcycles
    for (const vaguePrompt of langData.vague) {
      const selectedBikes = [BIKES[(rowId) % BIKES.length], BIKES[(rowId + 3) % BIKES.length]];
      for (const bike of selectedBikes) {
        const inputText = `diagnose motorcycle | language: ${language} | turn: 1 | bike: ${bike} | symptoms: ${vaguePrompt}`;
        const targetText = formatFollowupTarget(scenario, langData);
        rows.push({
          id: rowId++,
          language,
          motorcycle: bike,
          turn: 1,
          category: scenario.category,
          urgency_level: scenario.urgency,
          input_text: inputText,
          target_text: targetText
        });
      }
    }

    // 2. Generate Turn-2 / Detailed full diagnosis examples across varied motorcycles
    for (const detailedPrompt of langData.detailed) {
      const selectedBikes = [
        BIKES[(rowId) % BIKES.length],
        BIKES[(rowId + 2) % BIKES.length],
        BIKES[(rowId + 5) % BIKES.length]
      ];
      for (const bike of selectedBikes) {
        const turnNum = (rowId % 2 === 0) ? 2 : 1;
        const inputText = `diagnose motorcycle | language: ${language} | turn: ${turnNum} | bike: ${bike} | symptoms: ${detailedPrompt}`;
        const targetText = formatDiagnosisTarget(scenario, langData);
        rows.push({
          id: rowId++,
          language,
          motorcycle: bike,
          turn: turnNum,
          category: scenario.category,
          urgency_level: scenario.urgency,
          input_text: inputText,
          target_text: targetText
        });
      }
    }
  }
}

// Deterministic shuffle so classes are evenly mixed
for (let i = rows.length - 1; i > 0; i--) {
  const j = (i * 37 + 13) % (i + 1);
  [rows[i], rows[j]] = [rows[j], rows[i]];
}

const header = 'id,language,motorcycle,turn,category,urgency_level,input_text,target_text';
const csvLines = [
  header,
  ...rows.map((r) =>
    [
      r.id,
      r.language,
      r.motorcycle,
      r.turn,
      r.category,
      r.urgency_level,
      r.input_text,
      r.target_text
    ]
      .map(csvEscape)
      .join(',')
  )
];

const outPath = path.join(__dirname, 'tanongmoto_dataset.csv');
fs.writeFileSync(outPath, csvLines.join('\n'), 'utf8');

// Print dataset summary for capstone documentation
const byCategory = {};
const byLanguage = {};
for (const r of rows) {
  byCategory[r.category] = (byCategory[r.category] || 0) + 1;
  byLanguage[r.language] = (byLanguage[r.language] || 0) + 1;
}

console.log('============================================');
console.log('TanongMoto Custom Dataset Generated!');
console.log(`File: ${outPath}`);
console.log(`Total Rows: ${rows.length}`);
console.log('By Category:', byCategory);
console.log('By Language:', byLanguage);
console.log('============================================');