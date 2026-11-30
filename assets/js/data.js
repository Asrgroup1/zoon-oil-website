/* ============================================================
   ZOON — content data
   Products & news are plain JS objects: edit here to add/remove
   content. Image paths point to assets/img — replace SVG
   placeholders with real photos (keep the same file names or
   update the paths below).
   ============================================================ */

/* oilType: fullsyn | semisyn | mineral | atf
   carType: passenger | suv | commercial | moto */
const PRODUCTS = [
  {
    id: "x9000-0w20",
    name: "ZOON X9000",
    visc: "0W-20",
    oilType: "fullsyn",
    carType: ["passenger", "suv"],
    liters: ["1L", "4L", "6L", "200L"],
    hero: true,
    images: ["assets/img/p1-1.svg", "assets/img/p1-2.svg", "assets/img/p1-3.svg", "assets/img/p1-4.svg"],
    desc: {
      en: "Ultra-low viscosity full synthetic oil for modern gasoline and hybrid engines. Maximizes fuel economy while providing outstanding wear protection from cold start to highway speed.",
      ko: "최신 가솔린 및 하이브리드 엔진을 위한 초저점도 100% 합성유. 냉간 시동부터 고속 주행까지 뛰어난 마모 보호와 함께 연비를 극대화합니다.",
      ru: "Полностью синтетическое масло сверхнизкой вязкости для современных бензиновых и гибридных двигателей. Максимальная экономия топлива и превосходная защита от износа."
    },
    specs: [
      ["API", "SP / RC"],
      ["ILSAC", "GF-6A"],
      ["SAE", "0W-20"],
      ["Viscosity Index", "224"],
      ["Flash Point", "228 °C"],
      ["Pour Point", "-45 °C"]
    ]
  },
  {
    id: "x9000-5w30",
    name: "ZOON X9000",
    visc: "5W-30",
    oilType: "fullsyn",
    carType: ["passenger", "suv"],
    liters: ["1L", "4L", "6L", "200L"],
    hero: true,
    images: ["assets/img/p2-1.svg", "assets/img/p2-2.svg", "assets/img/p2-3.svg", "assets/img/p2-4.svg"],
    desc: {
      en: "Our best-selling full synthetic formula. Advanced Korean additive technology keeps engines clean, quiet and protected under any driving condition.",
      ko: "가장 사랑받는 100% 합성 포뮬러. 첨단 한국 첨가제 기술이 어떤 주행 조건에서도 엔진을 깨끗하고 조용하게 보호합니다.",
      ru: "Наш бестселлер — полностью синтетическая формула. Передовые корейские присадки сохраняют двигатель чистым, тихим и защищённым в любых условиях."
    },
    specs: [
      ["API", "SP"],
      ["ACEA", "C3"],
      ["SAE", "5W-30"],
      ["Viscosity Index", "172"],
      ["Flash Point", "232 °C"],
      ["Pour Point", "-42 °C"]
    ]
  },
  {
    id: "x7000-5w40",
    name: "ZOON X7000",
    visc: "5W-40",
    oilType: "fullsyn",
    carType: ["passenger", "suv"],
    liters: ["1L", "4L", "200L"],
    hero: true,
    images: ["assets/img/p3-1.svg", "assets/img/p3-2.svg", "assets/img/p3-3.svg", "assets/img/p3-4.svg"],
    desc: {
      en: "High-performance synthetic oil for turbocharged and high-output engines. Exceptional thermal stability for spirited driving and demanding climates.",
      ko: "터보차저 및 고출력 엔진용 고성능 합성유. 뛰어난 열 안정성으로 격렬한 주행과 혹독한 기후에 대응합니다.",
      ru: "Высокоэффективное синтетическое масло для турбированных и мощных двигателей. Исключительная термостабильность для динамичной езды."
    },
    specs: [
      ["API", "SP / CF"],
      ["ACEA", "A3/B4"],
      ["SAE", "5W-40"],
      ["Viscosity Index", "175"],
      ["Flash Point", "236 °C"],
      ["Pour Point", "-40 °C"]
    ]
  },
  {
    id: "x7000-10w40",
    name: "ZOON X7000",
    visc: "10W-40",
    oilType: "semisyn",
    carType: ["passenger", "suv"],
    liters: ["1L", "4L", "5L", "200L"],
    hero: false,
    images: ["assets/img/p4-1.svg", "assets/img/p4-2.svg", "assets/img/p4-3.svg", "assets/img/p4-4.svg"],
    desc: {
      en: "Reliable semi-synthetic oil for everyday driving. Balanced protection and value for gasoline, diesel and LPG passenger vehicles with higher mileage.",
      ko: "일상 주행을 위한 신뢰할 수 있는 부분 합성유. 주행거리가 많은 가솔린, 디젤, LPG 승용차를 위한 균형 잡힌 보호와 가치.",
      ru: "Надёжная полусинтетика для повседневной езды. Сбалансированная защита для бензиновых, дизельных и LPG авто с большим пробегом."
    },
    specs: [
      ["API", "SN Plus"],
      ["ACEA", "A3/B4"],
      ["SAE", "10W-40"],
      ["Viscosity Index", "158"],
      ["Flash Point", "226 °C"],
      ["Pour Point", "-36 °C"]
    ]
  },
  {
    id: "truckd-15w40",
    name: "ZOON TRUCK-D",
    visc: "15W-40",
    oilType: "mineral",
    carType: ["commercial"],
    liters: ["4L", "6L", "20L", "200L"],
    hero: true,
    images: ["assets/img/p5-1.svg", "assets/img/p5-2.svg", "assets/img/p5-3.svg", "assets/img/p5-4.svg"],
    desc: {
      en: "Heavy-duty diesel engine oil for trucks, buses and construction machinery. Superior soot control and extended drain intervals for hard-working fleets.",
      ko: "트럭, 버스, 건설기계용 대형 디젤 엔진오일. 뛰어난 그을음 제어와 연장된 교환 주기로 열심히 일하는 차량을 지원합니다.",
      ru: "Масло для тяжёлых дизельных двигателей грузовиков, автобусов и спецтехники. Превосходный контроль сажи и увеличенные интервалы замены."
    },
    specs: [
      ["API", "CK-4 / SN"],
      ["ACEA", "E9"],
      ["SAE", "15W-40"],
      ["Viscosity Index", "138"],
      ["Flash Point", "230 °C"],
      ["Pour Point", "-30 °C"]
    ]
  },
  {
    id: "motor-10w50",
    name: "ZOON MOTO-R",
    visc: "10W-50 4T",
    oilType: "fullsyn",
    carType: ["moto"],
    liters: ["1L", "4L"],
    hero: false,
    images: ["assets/img/p6-1.svg", "assets/img/p6-2.svg", "assets/img/p6-3.svg", "assets/img/p6-4.svg"],
    desc: {
      en: "Full synthetic 4T motorcycle oil with JASO MA2 certification. Crisp clutch engagement, smooth gearbox feel and protection at sustained high RPM.",
      ko: "JASO MA2 인증 100% 합성 4T 모터사이클 오일. 정확한 클러치 체결, 부드러운 기어박스 감각, 지속적인 고회전 보호.",
      ru: "Полностью синтетическое мотоциклетное масло 4T с сертификацией JASO MA2. Чёткое сцепление и защита на высоких оборотах."
    },
    specs: [
      ["API", "SN"],
      ["JASO", "MA2"],
      ["SAE", "10W-50"],
      ["Viscosity Index", "168"],
      ["Flash Point", "234 °C"],
      ["Pour Point", "-38 °C"]
    ]
  },
  {
    id: "atf-z6",
    name: "ZOON ATF-Z",
    visc: "ATF VI",
    oilType: "atf",
    carType: ["passenger", "suv", "commercial"],
    liters: ["1L", "4L", "20L"],
    hero: false,
    images: ["assets/img/p7-1.svg", "assets/img/p7-2.svg", "assets/img/p7-3.svg", "assets/img/p7-4.svg"],
    desc: {
      en: "Fully synthetic automatic transmission fluid for 6–10 speed gearboxes. Silky shifts, anti-shudder durability and long fluid life.",
      ko: "6~10단 변속기용 100% 합성 자동변속기유. 부드러운 변속, 셔더 방지 내구성, 긴 수명.",
      ru: "Полностью синтетическая жидкость для АКПП с 6–10 передачами. Плавные переключения и долгий срок службы."
    },
    specs: [
      ["Type", "ATF Dexron VI"],
      ["JASO", "1A-LV"],
      ["Viscosity @100°C", "5.9 cSt"],
      ["Viscosity Index", "152"],
      ["Flash Point", "212 °C"],
      ["Pour Point", "-48 °C"]
    ]
  },
  {
    id: "ecoh-0w16",
    name: "ZOON ECO-H",
    visc: "0W-16",
    oilType: "fullsyn",
    carType: ["passenger"],
    liters: ["1L", "4L"],
    hero: false,
    images: ["assets/img/p8-1.svg", "assets/img/p8-2.svg", "assets/img/p8-3.svg", "assets/img/p8-4.svg"],
    desc: {
      en: "Next-generation ultra-efficiency oil for the latest hybrid and downsized engines. Designed for maximum fuel savings without compromising protection.",
      ko: "최신 하이브리드 및 다운사이징 엔진을 위한 차세대 초고효율 오일. 보호 성능 저하 없이 최대 연비 절감을 위해 설계.",
      ru: "Сверхэффективное масло нового поколения для новейших гибридных двигателей. Максимальная экономия топлива без ущерба для защиты."
    },
    specs: [
      ["API", "SP / RC"],
      ["ILSAC", "GF-6B"],
      ["SAE", "0W-16"],
      ["Viscosity Index", "230"],
      ["Flash Point", "224 °C"],
      ["Pour Point", "-46 °C"]
    ]
  }
];

/* News: kind = "article" (photo + text) or "video" (YouTube embed + text).
   For video items set `youtubeId` — the part after v= in the YouTube URL. */
const NEWS = [
  {
    id: "seoul-motor-show-2026",
    kind: "article",
    date: "2026-06-18",
    image: "assets/img/news-1.svg",
    title: {
      en: "ZOON Shines at Seoul Mobility Show 2026",
      ko: "ZOON, 2026 서울모빌리티쇼에서 빛나다",
      ru: "ZOON блистает на Seoul Mobility Show 2026"
    },
    excerpt: {
      en: "Our booth welcomed over 40,000 visitors and unveiled the next-generation X-Series lineup.",
      ko: "4만 명 이상의 방문객을 맞이하며 차세대 X-시리즈 라인업을 공개했습니다.",
      ru: "Наш стенд посетили более 40 000 гостей, мы представили линейку X-Series нового поколения."
    },
    body: {
      en: "<p>ZOON Lubricants made a golden impression at the Seoul Mobility Show 2026, held at KINTEX. Over ten days, more than 40,000 visitors experienced our interactive engine-protection demo and the striking 'Liquid Gold' installation.</p><p>The highlight of the show was the unveiling of the next-generation X-Series — including the new X9000 0W-20 formulated specifically for hybrid powertrains. Journalists from 12 countries attended the launch presentation.</p><p>We thank every visitor, partner and team member who made this show our most successful exhibition to date.</p>",
      ko: "<p>ZOON 윤활유가 킨텍스에서 열린 2026 서울모빌리티쇼에서 골드 임팩트를 남겼습니다. 열흘 동안 4만 명 이상의 방문객이 인터랙티브 엔진 보호 데모와 '리퀴드 골드' 설치물을 경험했습니다.</p><p>이번 쇼의 하이라이트는 하이브리드 파워트레인 전용으로 개발된 새로운 X9000 0W-20을 포함한 차세대 X-시리즈 공개였습니다. 12개국의 기자들이 런칭 발표회에 참석했습니다.</p><p>역대 가장 성공적인 전시회를 만들어 주신 모든 방문객, 파트너, 팀원께 감사드립니다.</p>",
      ru: "<p>ZOON Lubricants произвела золотое впечатление на Seoul Mobility Show 2026 в выставочном центре KINTEX. За десять дней более 40 000 посетителей познакомились с нашей интерактивной демонстрацией защиты двигателя и инсталляцией «Жидкое золото».</p><p>Главным событием стала презентация X-Series нового поколения, включая новый X9000 0W-20, созданный специально для гибридных силовых установок. На презентации присутствовали журналисты из 12 стран.</p><p>Благодарим всех посетителей, партнёров и членов команды за самую успешную выставку в нашей истории.</p>"
    }
  },
  {
    id: "x9-series-launch",
    kind: "video",
    date: "2026-05-02",
    image: "assets/img/news-2.svg",
    youtubeId: "M7lc1UVf-VE", /* replace with your real YouTube video ID */
    title: {
      en: "New X9 Series — Official Launch Film",
      ko: "새로운 X9 시리즈 — 공식 런칭 필름",
      ru: "Новая серия X9 — официальный фильм о запуске"
    },
    excerpt: {
      en: "Watch the official film introducing our most advanced motor oil formula ever created.",
      ko: "역대 가장 진보된 엔진오일 포뮬러를 소개하는 공식 필름을 만나보세요.",
      ru: "Смотрите официальный фильм о самой продвинутой формуле моторного масла в нашей истории."
    },
    body: {
      en: "<p>The X9 Series represents five years of research at our Seoul R&D center. Every element — from the Group IV base stocks to the proprietary ZDDP-boron additive package — was engineered for one purpose: absolute engine protection.</p><p>The launch film, shot on location at Korea International Circuit, follows a single drop of oil through the heart of a turbocharged engine at 7,000 RPM.</p>",
      ko: "<p>X9 시리즈는 서울 R&D 센터에서 5년간의 연구 결과입니다. 그룹 IV 기유부터 독자적인 ZDDP-보론 첨가제 패키지까지 모든 요소가 단 하나의 목적, 완벽한 엔진 보호를 위해 설계되었습니다.</p><p>코리아 인터내셔널 서킷에서 촬영된 런칭 필름은 7,000 RPM으로 회전하는 터보 엔진의 심장을 통과하는 오일 한 방울을 따라갑니다.</p>",
      ru: "<p>Серия X9 — результат пяти лет исследований в нашем центре R&D в Сеуле. Каждый элемент — от базовых масел группы IV до фирменного пакета присадок ZDDP-бор — создан с одной целью: абсолютная защита двигателя.</p><p>Фильм, снятый на трассе Korea International Circuit, следует за каплей масла сквозь сердце турбированного двигателя на 7 000 об/мин.</p>"
    }
  },
  {
    id: "global-expansion",
    kind: "article",
    date: "2026-03-21",
    image: "assets/img/news-3.svg",
    title: {
      en: "ZOON Expands to Central Asia and the Middle East",
      ko: "ZOON, 중앙아시아와 중동으로 확장",
      ru: "ZOON выходит на рынки Центральной Азии и Ближнего Востока"
    },
    excerpt: {
      en: "New distribution partnerships bring ZOON products to 8 additional countries this year.",
      ko: "새로운 유통 파트너십으로 올해 8개국에 ZOON 제품이 추가로 공급됩니다.",
      ru: "Новые дистрибьюторские партнёрства принесут продукцию ZOON ещё в 8 стран в этом году."
    },
    body: {
      en: "<p>ZOON Lubricants has signed distribution agreements covering Uzbekistan, Kazakhstan, the UAE, Saudi Arabia and four other markets, bringing our global footprint to more than 30 countries.</p><p>\"Central Asia is one of the fastest-growing automotive markets in the world, and drivers there demand real quality,\" said our Export Director. \"Korean products have an outstanding reputation in the region — we intend to strengthen it.\"</p><p>First shipments from Busan port are scheduled for Q3 2026, supported by regional marketing campaigns and technical training programs for partner teams.</p>",
      ko: "<p>ZOON 윤활유는 우즈베키스탄, 카자흐스탄, UAE, 사우디아라비아 등 8개 시장을 아우르는 유통 계약을 체결하여 글로벌 진출 국가를 30개국 이상으로 확대했습니다.</p><p>수출 담당 이사는 \"중앙아시아는 세계에서 가장 빠르게 성장하는 자동차 시장 중 하나이며, 그곳의 운전자들은 진정한 품질을 요구합니다. 한국 제품은 이 지역에서 뛰어난 평판을 갖고 있으며, 우리는 이를 더욱 강화할 것입니다.\"라고 말했습니다.</p><p>부산항에서의 첫 선적은 2026년 3분기로 예정되어 있으며, 지역 마케팅 캠페인과 파트너 팀을 위한 기술 교육 프로그램이 함께 지원됩니다.</p>",
      ru: "<p>ZOON Lubricants подписала дистрибьюторские соглашения, охватывающие Узбекистан, Казахстан, ОАЭ, Саудовскую Аравию и ещё четыре рынка — теперь наша география превышает 30 стран.</p><p>«Центральная Азия — один из самых быстрорастущих автомобильных рынков мира, и водители там требуют настоящего качества, — отметил наш директор по экспорту. — Корейская продукция имеет отличную репутацию в регионе, и мы намерены её укрепить».</p><p>Первые отгрузки из порта Пусан запланированы на третий квартал 2026 года при поддержке региональных маркетинговых кампаний и программ технического обучения для команд партнёров.</p>"
    }
  },
  {
    id: "api-sp-certification",
    kind: "article",
    date: "2026-01-15",
    image: "assets/img/news-4.svg",
    title: {
      en: "Full X-Series Line Earns API SP Certification",
      ko: "X-시리즈 전 라인, API SP 인증 획득",
      ru: "Вся линейка X-Series получила сертификацию API SP"
    },
    excerpt: {
      en: "Independent testing confirms our formulas exceed the newest API SP performance standard.",
      ko: "독립 테스트 결과, 당사 포뮬러가 최신 API SP 성능 기준을 초과하는 것으로 확인되었습니다.",
      ru: "Независимые испытания подтвердили: наши формулы превосходят новейший стандарт API SP."
    },
    body: {
      en: "<p>Every product in the ZOON X-Series has been officially licensed under API Service Category SP, the most demanding gasoline engine oil standard, following months of independent laboratory and engine-dynamometer testing.</p><p>API SP addresses low-speed pre-ignition (LSPI), timing chain wear and turbocharger deposit control — critical protection areas for modern downsized engines.</p>",
      ko: "<p>ZOON X-시리즈의 모든 제품이 수개월간의 독립 실험실 및 엔진 다이나모미터 테스트를 거쳐 가장 까다로운 가솔린 엔진오일 기준인 API SP 서비스 카테고리 라이선스를 공식 취득했습니다.</p><p>API SP는 저속 조기 점화(LSPI), 타이밍 체인 마모, 터보차저 침전물 제어 등 최신 다운사이징 엔진의 핵심 보호 영역을 다룹니다.</p>",
      ru: "<p>Каждый продукт серии ZOON X-Series официально лицензирован по категории API SP — самому строгому стандарту масел для бензиновых двигателей — после многомесячных независимых лабораторных и стендовых испытаний.</p><p>API SP охватывает защиту от преждевременного зажигания на низких оборотах (LSPI), износа цепи ГРМ и отложений в турбокомпрессоре — критические зоны для современных двигателей.</p>"
    }
  },
  {
    id: "factory-tour",
    kind: "video",
    date: "2025-11-08",
    image: "assets/img/news-5.svg",
    youtubeId: "M7lc1UVf-VE", /* replace with your real YouTube video ID */
    title: {
      en: "Inside Our Blending Facility — Factory Tour",
      ko: "블렌딩 시설 내부 — 팩토리 투어",
      ru: "Внутри нашего завода — видеоэкскурсия"
    },
    excerpt: {
      en: "Take a 4K tour through the automated production lines where every bottle of ZOON is born.",
      ko: "모든 ZOON 제품이 탄생하는 자동화 생산 라인을 4K 영상으로 둘러보세요.",
      ru: "Совершите 4K-тур по автоматизированным линиям, где рождается каждая бутылка ZOON."
    },
    body: {
      en: "<p>From base-oil intake to the final holographic seal, our facility runs a fully automated, ISO 9001-certified production process with laboratory checks at seven stages.</p><p>This film shows the journey of a single batch: blending, quality control, bottling and palletizing — all in under six hours.</p>",
      ko: "<p>기유 입고부터 최종 홀로그램 씰까지, 당사 시설은 7단계 실험실 검사를 갖춘 완전 자동화된 ISO 9001 인증 생산 공정을 운영합니다.</p><p>이 영상은 블렌딩, 품질 관리, 병입, 팔레타이징까지 단 6시간 만에 완료되는 하나의 배치 여정을 보여줍니다.</p>",
      ru: "<p>От приёмки базового масла до финальной голографической пломбы — наш завод работает по полностью автоматизированному процессу, сертифицированному по ISO 9001, с лабораторным контролем на семи этапах.</p><p>Этот фильм показывает путь одной партии: смешивание, контроль качества, розлив и паллетирование — всё менее чем за шесть часов.</p>"
    }
  }
];

const TEAM = [
  {
    photo: "assets/img/team-1.svg",
    name: { en: "Kim Joon-ho", ko: "김준호", ru: "Ким Джун-хо" },
    role: { en: "Chief Executive Officer", ko: "대표이사", ru: "Генеральный директор" },
    kr: "대표이사"
  },
  {
    photo: "assets/img/team-2.svg",
    name: { en: "Song Min-ji", ko: "송민지", ru: "Сон Мин-джи" },
    role: { en: "Head of R&D", ko: "연구개발 총괄", ru: "Руководитель R&D" },
    kr: "연구개발 총괄"
  },
  {
    photo: "assets/img/team-3.svg",
    name: { en: "Han Li-na", ko: "한리나", ru: "Хан Ли-на" },
    role: { en: "Export Director", ko: "수출 이사", ru: "Директор по экспорту" },
    kr: "수출 이사"
  },
  {
    photo: "assets/img/team-4.svg",
    name: { en: "David Park", ko: "박다윗", ru: "Дэвид Пак" },
    role: { en: "Marketing Director", ko: "마케팅 이사", ru: "Директор по маркетингу" },
    kr: "마케팅 이사"
  }
];

/* Type/vehicle label keys for rendering badges & filters */
const OIL_TYPE_KEY = {
  fullsyn: "cat.fullsyn",
  semisyn: "cat.semisyn",
  mineral: "cat.mineral",
  atf: "cat.atf"
};
const CAR_TYPE_KEY = {
  passenger: "cat.passenger",
  suv: "cat.suv",
  commercial: "cat.commercial",
  moto: "cat.moto"
};

const LABEL_CATALOGUE_PRODUCTS = [
  {
    id: "zoon-px-sp-0w-20",
    name: "ZOON PX SP",
    visc: "0W-20",
    oilType: "fullsyn",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/px-sp-0w-20-4l.webp"],
    hero: "/assets/img/packs/px-sp-0w-20-4l.webp",
    desc: {"en":"Fully synthetic engine oil for gasoline and T-GDI engines.","ko":"가솔린 및 T-GDI 엔진용 완전 합성 엔진오일입니다.","ru":"Полностью синтетическое моторное масло для бензиновых двигателей и T-GDI."},
    specs: [["cat.labelMarking","API SP/CF"]]
  },
  {
    id: "zoon-moto-4t-sl-10w-40",
    name: "ZOON MOTO 4T",
    visc: "10W-40",
    oilType: null,
    carType: ["moto"],
    liters: ["1 L"],
    images: ["/assets/img/packs/moto-4t-sl-10w-40-1l.webp"],
    hero: "/assets/img/packs/moto-4t-sl-10w-40-1l.webp",
    desc: {"en":"Four-stroke motorcycle engine oil with API SL and MA2 markings on the label.","ko":"라벨에 API SL 및 MA2가 표시된 4행정 오토바이 엔진오일입니다.","ru":"Моторное масло для четырёхтактных мотоциклов. На этикетке указаны API SL и MA2."},
    specs: [["cat.labelMarking","API SL / MA2"]]
  },
  {
    id: "zoon-df-dctf-premium",
    name: "ZOON DF",
    visc: "DCTF Premium",
    oilType: "atf",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/df-dctf-premium-4l.webp"],
    hero: "/assets/img/packs/df-dctf-premium-4l.webp",
    desc: {"en":"Fully synthetic dual-clutch transmission fluid.","ko":"듀얼 클러치 변속기용 완전 합성 오일입니다.","ru":"Полностью синтетическая жидкость для коробок передач с двойным сцеплением."},
    specs: [["cat.labelMarking","DCTF Premium"]]
  },
  {
    id: "zoon-cv-cvtf-premium",
    name: "ZOON CV",
    visc: "CVTF Premium",
    oilType: "atf",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/cv-cvtf-premium-4l.webp"],
    hero: "/assets/img/packs/cv-cvtf-premium-4l.webp",
    desc: {"en":"Fully synthetic continuously variable transmission fluid.","ko":"무단 변속기용 완전 합성 오일입니다.","ru":"Полностью синтетическая жидкость для бесступенчатых коробок передач."},
    specs: [["cat.labelMarking","CVTF Premium"]]
  },
  {
    id: "zoon-atf-multi",
    name: "ZOON ATF Multi",
    visc: "",
    oilType: "atf",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/atf-multi-4l.webp"],
    hero: "/assets/img/packs/atf-multi-4l.webp",
    desc: {"en":"Fully synthetic automatic transmission fluid.","ko":"자동 변속기용 완전 합성 오일입니다.","ru":"Полностью синтетическая жидкость для автоматических коробок передач."},
    specs: [["cat.labelMarking","ATF Multi"]]
  },
  {
    id: "zoon-iii-atf-dexron-iii",
    name: "ZOON III",
    visc: "ATF Dexron III",
    oilType: "atf",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/iii-atf-dexron-iii-4l.webp"],
    hero: "/assets/img/packs/iii-atf-dexron-iii-4l.webp",
    desc: {"en":"Fully synthetic automatic transmission fluid labelled ATF Dexron III.","ko":"라벨에 ATF Dexron III가 표시된 완전 합성 자동 변속기 오일입니다.","ru":"Полностью синтетическая жидкость для автоматических коробок передач с обозначением ATF Dexron III на этикетке."},
    specs: [["cat.labelMarking","ATF Dexron III"]]
  },
  {
    id: "zoon-ev-transmission-fluid",
    name: "ZOON EV",
    visc: "Transmission Fluid",
    oilType: "atf",
    carType: ["passenger"],
    liters: ["4 L"],
    images: ["/assets/img/packs/ev-transmission-fluid-4l.webp"],
    hero: "/assets/img/packs/ev-transmission-fluid-4l.webp",
    desc: {"en":"Fully synthetic transmission fluid for electric vehicles.","ko":"전기차 변속기용 완전 합성 오일입니다.","ru":"Полностью синтетическая трансмиссионная жидкость для электромобилей."},
    specs: [["cat.labelMarking","EV Transmission Fluid"]]
  },
  {
    id: "zoon-mt-gl-5-75w-90",
    name: "ZOON MT GL-5",
    visc: "75W-90",
    oilType: "atf",
    carType: ["passenger","commercial"],
    liters: ["4 L"],
    images: ["/assets/img/packs/mt-gl-5-75w-90-4l.webp"],
    hero: "/assets/img/packs/mt-gl-5-75w-90-4l.webp",
    desc: {"en":"Premium manual transmission oil labelled GL-5 75W-90.","ko":"라벨에 GL-5 75W-90이 표시된 수동 변속기 오일입니다.","ru":"Масло для механических коробок передач с маркировкой GL-5 75W-90."},
    specs: [["cat.labelMarking","API GL-5"]]
  },
  {
    id: "zoon-hp-gl-5-80w-90",
    name: "ZOON HP GL-5",
    visc: "80W-90",
    oilType: "atf",
    carType: ["passenger","commercial"],
    liters: ["4 L"],
    images: ["/assets/img/packs/hp-gl-5-80w-90-4l.webp"],
    hero: "/assets/img/packs/hp-gl-5-80w-90-4l.webp",
    desc: {"en":"Transmission oil labelled GL-5 80W-90.","ko":"라벨에 GL-5 80W-90이 표시된 변속기 오일입니다.","ru":"Трансмиссионное масло с маркировкой GL-5 80W-90."},
    specs: [["cat.labelMarking","GL-5"]]
  },
  {
    id: "zoon-hp-gl-5-85w-140",
    name: "ZOON HP GL-5",
    visc: "85W-140",
    oilType: "atf",
    carType: ["passenger","commercial"],
    liters: ["4 L"],
    images: ["/assets/img/packs/hp-gl-5-85w-140-4l.webp"],
    hero: "/assets/img/packs/hp-gl-5-85w-140-4l.webp",
    desc: {"en":"Transmission oil labelled GL-5 85W-140.","ko":"라벨에 GL-5 85W-140이 표시된 변속기 오일입니다.","ru":"Трансмиссионное масло с маркировкой GL-5 85W-140."},
    specs: [["cat.labelMarking","GL-5"]]
  }
];
PRODUCTS.push(...LABEL_CATALOGUE_PRODUCTS);
