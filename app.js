
"use strict";

// Kategori başlıkları; uygulamaların kendisi apps.js içindeki listededir.
const sections = {
  oyun: { title: "Oyunlar", projects: [] },
  araclar: { title: "Araçlar", projects: [] },
  egitim: { title: "Eğitim", projects: [] },
  bilim: { title: "Bilim", projects: [] }
};


const uiStrings = {
  tr: {
    skip: "İçeriğe geç",
    navGames: "Oyun", navTools: "Araçlar", navEducation: "Eğitim", navScience: "Bilim",
    footer: "Merakla geliştirildi. Paylaşmak için üretildi.",
    brandAria: "ALORAK — Ana sayfa", navAria: "Ana menü", languagesAria: "Dil seçimi",
    githubAria: "ALORAK GitHub hesabı (yeni sekme)", youtubeAria: "ALORAK YouTube kanalı (yeni sekme)", closeDialog: "Pencereyi kapat",
    menuOpen: "Menüyü aç", menuClose: "Menüyü kapat",
    homeTitle: "ALORAK — Oyna, öğren, üret",
    metaDescription: "ALORAK: oyun, araçlar, eğitim ve bilim için açık ve merak dolu projeler.",
    ogDescription: "Oyunlarla öğren, araçlarla üret, bilimle keşfet.",
    heroCuriosity: "Merak et.", heroPlay: "Oyna,", heroLearn: "öğren,", heroCreate: "üret.",
    heroArtAlt: "Lacivert, mavi ve bordo renkli geometrik bloklardan oluşan yaratıcı bir kompozisyon.",
    footnote: "Her proje küçük bir merakla başlar.",
    detailsAria: "detayları gör",
    viewGithub: "GitHub'da incele", externalNote: "Proje yeni sekmede açılır.",
    openApp: "Uygulamayı aç", appExternalNote: "Uygulama yeni sekmede açılır.",
    desktopBadge: "Masaüstü uygulaması", getDesktop: "GitHub'dan indir",
    desktopNote: p => `Web uygulaması değil: ${p} için bilgisayara kurulan masaüstü uygulaması.`,
    promoBadge: "Yakında", openPromo: "Tanıtım sayfasını aç",
    promoNote: "Oyun henüz yayınlanmadı. Tanıtım sayfası yeni sekmede açılır.",
    comingSoon: "Bu oyun henüz yayınlanmadı. Bağlantısı hazır olduğunda burada açılabilecek.",
    searchLabel: "Bu kategoride ara", searchPlaceholder: "Uygulama ara…", searchClear: "Aramayı temizle",
    noResults: "Aramana uyan uygulama yok.", resultCount: n => `${n} uygulama`
  },
  en: {
    skip: "Skip to content",
    navGames: "Games", navTools: "Tools", navEducation: "Education", navScience: "Science",
    footer: "Made with curiosity. Built to be shared.",
    brandAria: "ALORAK — Home", navAria: "Main navigation", languagesAria: "Language",
    githubAria: "ALORAK GitHub profile (opens in a new tab)", youtubeAria: "ALORAK YouTube channel (opens in a new tab)", closeDialog: "Close dialog",
    menuOpen: "Open menu", menuClose: "Close menu",
    homeTitle: "ALORAK — Play, learn, create",
    metaDescription: "ALORAK: a curious and open collection of games, tools, education and science projects.",
    ogDescription: "Learn through play, create with tools and explore through science.",
    heroCuriosity: "Stay curious.", heroPlay: "Play,", heroLearn: "learn,", heroCreate: "create.",
    heroArtAlt: "A playful composition of navy, blue and crimson geometric building blocks.",
    footnote: "Every project begins with a little curiosity.",
    detailsAria: "view details",
    viewGithub: "View on GitHub", externalNote: "The project opens in a new tab.",
    openApp: "Open app", appExternalNote: "The app opens in a new tab.",
    desktopBadge: "Desktop app", getDesktop: "Download from GitHub",
    desktopNote: p => `Not a web app: a desktop app you install on ${p}.`,
    promoBadge: "Coming soon", openPromo: "Open the info page",
    promoNote: "The game is not out yet. The info page opens in a new tab.",
    comingSoon: "This game has not been published yet. It will open here once a link is available.",
    searchLabel: "Search this category", searchPlaceholder: "Search apps…", searchClear: "Clear search",
    noResults: "No apps match your search.", resultCount: n => `${n} ${n === 1 ? "app" : "apps"}`
  }
};

const enSections = {
  oyun: { title: "Games", projects: {} },
  araclar: { title: "Tools", projects: {} },
  egitim: { title: "Education", projects: {} },
  bilim: { title: "Science", projects: {} }
};

let language = "en";
try {
  const storedLanguage = localStorage.getItem("alorak-language");
  if (storedLanguage === "tr" || storedLanguage === "en") language = storedLanguage;
} catch (_) {
  // Browsers with disabled storage can still change the language for this visit.
}
function t(key) { return uiStrings[language][key]; }
function localizedProject(item) {
  if (language === "tr") return item;
  const route = item.key.split(":")[0];
  const section = enSections[route];
  const [title, description, badge] = section.projects[item.repo];
  return { ...item, title, description, badge, category: section.title };
}
function localizedSection(route) {
  if (language === "tr") return sections[route];
  return {
    ...sections[route],
    ...enSections[route],
    projects: sections[route].projects.map(localizedProject)
  };
}

const projectIndex = new Map();
for (const app of apps) {
  const route = app.category;
  const section = sections[route];
  if (!section) continue;
  const [title, description, badge] = app.tr;
  const key = route + ":" + app.repo;
  const isUnpublished = Boolean(app.unpublished);
  const project = {
    key, repo: app.repo, title, description, badge, art: app.art, image: app.image || null, bg: app.bg, tag: app.tag,
    category: section.title,
    url: isUnpublished ? null : (app.url || "https://github.com/alorak/" + app.repo),
    isUnpublished,
    isLiveApp: !isUnpublished && !app.desktop && !app.promo && Boolean(app.url),
    desktop: app.desktop || null,
    promo: Boolean(app.promo)
  };
  section.projects.push(project);
  enSections[route].projects[app.repo] = app.en;
  projectIndex.set(key, project);
}

const main = document.getElementById("main");
const nav = document.getElementById("primary-nav");
const menuToggle = document.getElementById("menu-toggle");
const dialog = document.getElementById("project-dialog");
const dialogContent = document.getElementById("dialog-content");

function graphic(kind) {
  const box = (x,y,w,h,c,r=10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot = (x,y,r,c,stroke="none",sw=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const label = (x,y,t,size=26,color="#29466e") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}" font-weight="800" font-family="system-ui,sans-serif">${t}</text>`;
  let draw = "";
  switch (kind) {
    case "pingpong":
      draw = box(35,29,330,167,"#233d67",20) +
        box(64,64,13,88,"#66c6d0",6) + box(323,68,13,88,"#ba0918",6) +
        dot(208,107,15,"white") +
        `<path d="M200 35v155" stroke="#6985a8" stroke-width="3" stroke-dasharray="9 9"/>` +
        `<path d="M166 130q29 27 66 5" stroke="white" stroke-width="3" stroke-dasharray="5 7" fill="none"/>`;
      break;
    case "carrom":
      draw = box(99,22,202,181,"#c29262",19) + box(116,40,168,145,"#fff1d1",10) +
        [[117,41],[283,41],[117,184],[283,184]].map(([x,y])=>dot(x,y,13,"#203149")).join("") +
        `<circle cx="200" cy="112" r="46" stroke="#c59c6d" stroke-width="3" fill="none"/>` +
        [[182,103,"#203149"],[218,103,"#ba0918"],[200,131,"#203149"],[200,90,"#fff"]]
          .map(([x,y,c])=>dot(x,y,11,c,"#9e7852",2)).join("") +
        dot(252,152,12,"#fff","#ba0918",2);
      break;
    case "wordwheel":
      draw = dot(200,111,86,"#fff","white",5) +
        `<circle cx="200" cy="111" r="67" fill="none" stroke="#b5a5dd" stroke-width="9"/>` +
        [[200,57,"A"],[254,111,"E"],[200,165,"L"],[146,111,"K"]]
          .map(([x,y,l])=>label(x,y,l,34,"#624da4")).join("") +
        dot(200,111,26,"#ba0918") + label(200,123,"?",34,"white");
      break;
    case "tracing":
      draw = box(55,24,290,179,"white",16) +
        [74,119,164].map(y=>`<path d="M83 ${y}h230" stroke="#b9d7ea" stroke-width="3" stroke-dasharray="8 9"/>`).join("") +
        `<path d="M102 151Q148 55 191 119T297 90" fill="none" stroke="#397cbd" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="m252 172 47-41 13 15-44 45-20 3Z" fill="#f2c269" stroke="#bd995a" stroke-width="3"/>`;
      break;
    case "colorpairs":
      draw = [[87,55,"#e85c67"],[181,55,"#3c84d6"],[275,55,"#49b78c"],
              [87,139,"#49b78c"],[181,139,"#e85c67"],[275,139,"#3c84d6"]]
        .map(([x,y,c])=>box(x,y,51,51,c,11)).join("") +
        `<path d="M113 107C113 125 300 110 300 139M207 107V132M300 107C300 128 113 117 113 139" fill="none" stroke="#8da6b9" stroke-width="3" stroke-dasharray="5 7"/>`;
      break;
    case "hundreds":
      draw = box(61,20,278,186,"white",14) +
        Array.from({length:10},(_,r)=>Array.from({length:10},(_,c)=>
          box(80+c*24,32+r*16.4,21,14,
            r===4 && c>=2 && c<=5 ? "#ba0918" : (r%2 ? "#dce8f8" : "#eff4fc"),2)
        ).join("")).join("") +
        label(200,222,"100",18,"#315f9c");
      break;
    case "make10":
      draw = box(56,36,288,152,"white",19) +
        [0,1,2,3,4,5].map(n=>dot(90+n*40,88,15,"#408bd0")).join("") +
        [0,1,2,3].map(n=>dot(130+n*40,139,15,"#ba0918")).join("") +
        label(200,47,"6 + 4 = 10",25,"#315d8a");
      break;
    case "brick":
      draw = `<polygon points="64,90 197,29 337,94 202,158" fill="#f37769"/>` +
        `<polygon points="64,90 202,158 202,205 64,139" fill="#d65855"/>` +
        `<polygon points="202,158 337,94 337,142 202,205" fill="#be454c"/>` +
        [[147,75],[205,48],[263,79],[203,107]].map(([x,y])=>
          `<ellipse cx="${x}" cy="${y}" rx="21" ry="11" fill="#fba08b" stroke="#db685e" stroke-width="3"/>`).join("");
      break;
    case "worldtrain":
      draw = `<polygon points="29,133 183,50 371,138 216,213" fill="#a3d8a8" stroke="#6cb58f" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M71 143Q151 88 218 129T335 139" fill="none" stroke="#f5e9c9" stroke-width="28" stroke-linecap="round"/>` +
        `<path d="M71 143Q151 88 218 129T335 139" fill="none" stroke="#667e99" stroke-width="17" stroke-linecap="round" stroke-dasharray="8 7"/>` +
        box(176,111,70,37,"#ee7358",9) + box(186,102,42,15,"#ffc46f",5) +
        dot(194,150,9,"#314962") + dot(233,150,9,"#314962") +
        box(87,77,44,40,"#fff1ce",6) +
        `<path d="m81 81 27-25 29 25Z" fill="#e58b74"/>` +
        dot(300,88,24,"#4ba978") + box(294,101,12,23,"#7a9175",3);
      break;
    case "energy":
      draw = dot(200,110,82,"#fff9e8") +
        `<circle cx="200" cy="110" r="67" fill="none" stroke="#efc26b" stroke-width="5" stroke-dasharray="7 13"/>` +
        `<path d="m216 35-64 90h43l-11 63 65-94h-44Z" fill="#efaa39" stroke="#d78a27" stroke-width="4" stroke-linejoin="round"/>` +
        dot(92,81,13,"#ef8f68") + dot(310,148,14,"#65bcb0") +
        `<path d="M106 85 138 100M262 127l34 16" stroke="#e8ba76" stroke-width="5" stroke-linecap="round"/>`;
      break;
    case "mathnote":
      draw = box(55,25,290,177,"#fff",18) +
        `<path d="M94 170V55M83 151h225" stroke="#bfd0e6" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M99 151C126 146 141 67 173 76S224 193 255 139 299 89 317 101" fill="none" stroke="#4a87d3" stroke-width="7" stroke-linecap="round"/>` +
        label(195,54,"f(x)",24,"#234e7c") +
        dot(173,76,8,"#ee765e") + dot(255,139,8,"#ee765e");
      break;
    case "marknote":
      draw = box(58,27,284,172,"#fff",16) + box(58,27,284,40,"#d6caed",13) +
        label(99,57,"#",28,"#7859a7") +
        `<path d="M92 90h119M92 113h85M92 135h96M92 157h72" stroke="#b9b9d2" stroke-width="7" stroke-linecap="round"/>` +
        `<rect x="235" y="89" width="75" height="73" rx="12" fill="#f1eafb" stroke="#b7a5db" stroke-width="3"/>` +
        dot(251,110,7,"#8c70c4") + dot(294,143,7,"#8c70c4") + dot(251,143,7,"#d899c9") +
        `<path d="M251 117v19h36l-29-22" fill="none" stroke="#9f8bd1" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case "requirements":
      draw = box(61,26,278,172,"#fff",17) +
        [0,1,2].map((n)=>
          box(83,56+n*44,33,32,["#66b59c","#5c98d4","#ddb86a"][n],8) +
          `<path d="m91 ${72+n*44} 7 7 11-14" stroke="white" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
          box(133,60+n*44,160-n*20,10,"#c6d4e2",5) +
          box(133,76+n*44,112+n*10,6,"#e1e8ef",3)).join("");
      break;
    case "train":
      draw = `<path d="M26 179H374" stroke="#829ac0" stroke-width="6" stroke-linecap="round"/>` +
        box(35,78,75,79,"#ed6958",16) + box(52,51,42,39,"#ed6958") + box(49,95,47,27,"#fff1d7",7) +
        [0,1,2].map(n=>box(135+n*82,98,70,60,["#5995e8","#4884d5","#3971c6"][n],12) +
          label(170+n*82,137,String(n+1),27,"white") + dot(153+n*82,171,9,"#29466e") + dot(191+n*82,171,9,"#29466e")).join("") +
        dot(55,171,10,"#29466e") + dot(95,171,10,"#29466e");
      break;
    case "nest":
      draw = `<path d="M200 49 110 151M200 49l90 102" stroke="#cbb69d" stroke-width="7"/>` +
        [[200,50,"#80bce1"],[110,157,"#eda3b1"],[290,157,"#ff967e"]]
          .map(([x,y,c])=>dot(x,y,49,"white",c,6)).join("") +
        [[188,43],[212,43],[200,66],[101,148],[122,148],[110,171]]
          .map(([x,y])=>dot(x,y,8,"#857467")).join("") + label(290,173,"?",43,"#ee826e");
      break;
    case "catch":
      draw = box(149,27,103,73,"#ffc456",15) + label(200,80,"2",51,"white") +
        Array.from({length:10},(_,n)=>box(16+n*37,125,34,49,
          ["#f47479","#fa9a6a","#ffbc61","#eecf50","#a5dd6b","#5ad09a","#4bcbbb","#5bbcef","#7098e6","#a781df"][n],6) +
          label(33+n*37,156,String(n+1),18,"white")).join("");
      break;
    case "count":
      draw = dot(125,112,72,"#a0d7f5","white",4) + dot(275,112,72,"#a0d7f5","white",4) +
        [[98,86],[152,86],[98,139],[152,139],[275,112]].map(([x,y])=>dot(x,y,13,"#ffbd52")).join("") +
        `<path d="M28 192H372" stroke="#80c86b" stroke-width="9" stroke-linecap="round"/>`;
      break;
    case "code":
      draw = box(53,32,294,155,"white",17) + box(73,55,119,28,"#f5787e",7) +
        box(73,89,169,28,"#5ebcf1",7) + box(73,123,197,28,"#6ecc93",7) +
        box(73,157,110,19,"#f9c967",7) +
        `<path d="M100 69h55M100 103h105M100 137h134" stroke="white" stroke-width="5" stroke-linecap="round"/>`;
      break;
    case "guess":
      draw = `<path d="M42 153H358" stroke="#2c445e" stroke-width="5" stroke-linecap="round"/>` +
        Array.from({length:11},(_,n)=>`<path d="M${42+n*31.6} 144v18" stroke="#2c445e" stroke-width="3"/>`).join("") +
        dot(200,153,15,"#2aba9c") + dot(200,153,6,"white") +
        `<path d="M200 136V75" stroke="#e86e61" stroke-width="4" stroke-dasharray="6 6"/>` +
        dot(200,59,25,"#e86e61") + label(200,70,"?",37,"white") + label(44,193,"0",18) + label(356,193,"10",18);
      break;
    case "math":
      draw = box(57,29,286,165,"white",16) + label(200,99,"∫ x² dx",38,"#3470ba") +
        `<path d="M94 122H305" stroke="#d4e0ee" stroke-width="3"/>` + label(200,164,"a² + b² = c²",25,"#526e90") +
        dot(327,50,10,"#ea7368");
      break;
    case "audio":
      draw = dot(200,111,67,"white") +
        Array.from({length:19},(_,n)=>{
          const h=17+47*Math.abs(Math.sin((n+1)*.68));
          return `<path d="M${87+n*12.5} ${111-h/2}v${h}" stroke="${n%2?"#2ca58d":"#397fc5"}" stroke-width="7" stroke-linecap="round"/>`;
        }).join("");
      break;
    case "pdf":
      draw = `<path d="M130 27h100l48 48v115H130Z" fill="white" stroke="#e7d5ca" stroke-width="3"/>` +
        `<path d="M230 27v48h48" fill="#ffe1d0"/>` +
        box(97,105,206,58,"#ed735e",13) + label(200,145,"PDF",34,"white") +
        `<path d="M152 87h62M154 177h87" stroke="#e8ddd7" stroke-width="5" stroke-linecap="round"/>`;
      break;
    case "cad":
      draw = `<g fill="none" stroke="#3a7abe" stroke-width="5" stroke-linejoin="round"><path d="m200 29 106 57v88l-106 55-106-55V86Z"/><path d="m94 86 106 59 106-59M200 145v84"/></g>` +
        [[200,29],[94,86],[306,86]].map(([x,y])=>dot(x,y,8,"#ed7868")).join("");
      break;
    case "table":
      draw = box(60,34,280,162,"white",18) + box(60,34,280,44,"#4e94ca",13) +
        Array.from({length:4},(_,n)=>`<path d="M${118+n*56} 79v114" stroke="#cfe1ef" stroke-width="3"/>`).join("") +
        Array.from({length:3},(_,n)=>`<path d="M63 ${109+n*28}h274" stroke="#cfe1ef" stroke-width="3"/>`).join("") +
        box(121,111,52,25,"#80d4ad",4) + box(231,140,52,25,"#f5c48f",4);
      break;
    case "rods":
      draw = [0,1,2,3,4].map(n=>box(64,35+n*32,65+n*49,23,
          ["#ed705e","#f3b658","#5dc5ae","#5d98dc","#967dd9"][n],7) + label(44,53+n*32,String(n+1),17)).join("");
      break;
    case "operations":
      draw = [[80,91,"#ffcc62"],[137,91,"#ffcc62"],[264,91,"#62c6a6"],[320,91,"#62c6a6"]]
        .map(([x,y,c])=>dot(x,y,24,c)).join("") + label(200,108,"+",58,"#546981") +
        label(200,174,"2 + 2 = 4",34,"#304b70");
      break;
    case "writing":
      draw = box(59,36,282,160,"white",14) +
        [0,1,2].map(n=>`<path d="M83 ${91+n*36}H317" stroke="#b7d3ef" stroke-width="3" stroke-dasharray="6 7"/>`).join("") +
        `<path d="M106 145q30-76 60-1t63 0t56-8" fill="none" stroke="#e66a80" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="m266 69 50-35 18 20-52 40-25 5Z" fill="#ebbd5c"/>`;
      break;
    case "crystal":
      draw = `<g stroke="#77a3c9" stroke-width="5" fill="none"><path d="m113 74 87-45 87 45v88l-87 47-87-47Z"/><path d="m113 74 87 48 87-48M200 122v87M113 162l87-40 87 40"/></g>` +
        [[113,74],[200,29],[287,74],[113,162],[200,122],[287,162],[200,209]]
          .map(([x,y],i)=>dot(x,y,14,i%2?"#ea806b":"#3b7aca","white",2)).join("");
      break;
    case "diffraction":
      draw = [83,62,42,20].map((r,i)=>dot(200,111,r,"none",
          ["#8077c6","#73a1cf","#eb8f88","#49baac"][i],5)).join("") +
        dot(200,111,10,"#e86f65") +
        `<path d="M34 111h332M200 7v208" stroke="#6a91af" stroke-width="2" stroke-dasharray="4 8"/>`;
      break;
    case "wave":
      draw = [65,111,157].map((y,i)=>`<path d="M20 ${y}C65 ${y-72} 110 ${y+72} 155 ${y} S245 ${y-72} 290 ${y} S355 ${y+72} 380 ${y}" fill="none" stroke="${["#2389c6","#2abfa2","#ee8b71"][i]}" stroke-width="8" stroke-linecap="round"/>`).join("");
      break;
    case "frequency":
      draw = Array.from({length:19},(_,n)=>{
        const h=22+115*Math.abs(Math.sin(n*.54));
        return box(43+n*17,182-h,11,h,["#4585ce","#2cb8ac","#e6b65d","#ec7769"][Math.floor(n/5)%4],5);
      }).join("") + `<path d="M35 190H367" stroke="#5c6d84" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case "blocks":
      draw = [[150,140],[200,140],[250,140],[175,100],[225,100],[200,60]]
        .map(([x,y],i)=>box(x-24,y-20,48,40,["#f08a5d","#e3714a","#f5a073","#4e7bc6","#3d6bb3","#ba0918"][i],7)).join("") +
        label(318,92,"?",44,"#d9653b");
      break;
    case "ball3d":
      draw = `<polygon points="40,170 200,120 360,170 200,214" fill="#cfe2f7" stroke="#8fb2dc" stroke-width="3"/>` +
        `<path d="M92 150Q160 70 238 118" fill="none" stroke="#3d74c4" stroke-width="9" stroke-linecap="round"/>` +
        dot(290,150,22,"#9fd3a8","#4f9c62",3) + dot(238,96,18,"#ffb648","#d98a1f",3) +
        `<path d="M232 88a10 10 0 0 1 12 0" stroke="white" stroke-width="3" fill="none"/>`;
      break;
    case "chart":
      draw = box(58,26,284,174,"#fff",16) +
        `<path d="M92 170V52M84 162h228" stroke="#c8d4e0" stroke-width="4" stroke-linecap="round"/>` +
        [[110,120],[150,92],[190,104],[230,70],[270,82]].map(([x,y])=>box(x,y,26,162-y,"#dbe7f3",5)).join("") +
        `<path d="M123 112 163 84 203 96 243 62 283 74" fill="none" stroke="#2f9a6e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
        [[123,112],[163,84],[203,96],[243,62],[283,74]].map(([x,y])=>dot(x,y,6,"#2f9a6e")).join("");
      break;
    case "cart":
      draw = `<path d="M70 58h38l26 96h146l26-74H124" fill="none" stroke="#c9811f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
        box(146,92,40,40,"#ef8f68",7) + box(194,82,40,50,"#5c98d4",7) + box(242,98,30,34,"#66b59c",7) +
        dot(158,180,15,"#3c4f66") + dot(262,180,15,"#3c4f66");
      break;
    case "bluetooth":
      draw = dot(200,112,78,"#fff","#b9cff0",5) +
        `<path d="m168 80 64 62-32 30V52l32 30-64 62" fill="none" stroke="#3b74c9" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M296 80q18 32 0 64M318 64q30 48 0 96" fill="none" stroke="#8fb2e4" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case "gear": {
      const teeth = (cx,cy,r,n,c) => Array.from({length:n},(_,i)=>{
        const a = i*2*Math.PI/n;
        return box(cx+Math.cos(a)*r-8,cy+Math.sin(a)*r-8,16,16,c,3);
      }).join("") + dot(cx,cy,r,c) + dot(cx,cy,r*0.35,"#f3f0e8");
      draw = teeth(160,112,58,12,"#8a6d3b") + teeth(262,96,36,8,"#ba0918");
      break;
    }
    case "piano":
      draw = box(50,52,300,130,"#fff",12) +
        Array.from({length:10},(_,i)=>`<path d="M${80+i*30} 52v130" stroke="#c9c2dc" stroke-width="3"/>`).join("") +
        [0,1,3,4,5,7,8].map(i=>box(68+i*30,52,22,78,"#3e3560",4)).join("") +
        `<path d="M352 10v32M352 10q12 4 16 16" fill="none" stroke="#7b62c4" stroke-width="5" stroke-linecap="round"/>` +
        dot(345,42,9,"#7b62c4");
      break;
    case "search":
      draw = box(54,30,210,162,"#fff",16) +
        [70,96,122,148].map((y,i)=>box(78,y,150-i*22,10,"#cfe0ea",5)).join("") +
        `<circle cx="258" cy="120" r="48" fill="#e8f3f8" stroke="#2f7fa8" stroke-width="10"/>` +
        `<path d="m292 154 40 40" stroke="#2f7fa8" stroke-width="14" stroke-linecap="round"/>`;
      break;
    case "video":
      draw = box(70,28,260,164,"#fff",18) + box(86,44,228,132,"#dbe5ff",10) +
        dot(132,82,16,"#ffc24a") +
        `<path d="M160 176l64-78 90 78z" fill="#8fa9fb"/><path d="M86 176l66-58 66 58z" fill="#345ce6"/>` +
        dot(300,168,34,"#ff684a","#fff",8) +
        `<path d="M290 152v32l26-16z" fill="#fff"/>`;
      break;
    case "shapes":
      draw = `<polygon points="110,170 160,70 210,170" fill="#5c98d4"/>` +
        box(220,96,74,74,"#ba0918",6) +
        `<circle cx="318" cy="60" r="28" fill="#f2c269"/>` +
        `<path d="M70 190h270" stroke="#8fb2dc" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M220 170 294 96" stroke="white" stroke-width="4" stroke-dasharray="6 6"/>` +
        label(246,128,"√2",20,"white");
      break;
    case "logic":
      draw = box(50,40,300,146,"#fff",16) +
        `<path d="M168 70h34a43 43 0 0 1 0 86h-34Z" fill="#f6c27a" stroke="#d07a1c" stroke-width="5"/>` +
        `<path d="M86 90h82M86 136h82M245 113h40" stroke="#6b7c93" stroke-width="5" stroke-linecap="round"/>` +
        dot(86,90,10,"#66b59c") + dot(86,136,10,"#66b59c") + dot(298,113,18,"#ffd45c","#d0a02a",4) +
        label(196,121,"AND",16,"#7a4a10");
      break;
    case "atom":
      draw = [0,60,120].map(r=>`<ellipse cx="200" cy="112" rx="96" ry="34" fill="none" stroke="#2c86b8" stroke-width="5" transform="rotate(${r} 200 112)"/>`).join("") +
        dot(200,112,20,"#ba0918") + dot(296,112,9,"#2c86b8") + dot(152,29,9,"#2c86b8") + dot(152,195,9,"#2c86b8");
      break;
    case "chip":
      draw = Array.from({length:6},(_,i)=>
          `<path d="M${135+i*26} 36v24M${135+i*26} 164v24M104 ${65+i*19}h24M272 ${65+i*19}h24" stroke="#9aaabb" stroke-width="5" stroke-linecap="round"/>`).join("") +
        box(128,58,144,108,"#4a6683",12) +
        Array.from({length:3},(_,r)=>Array.from({length:4},(_,c)=>dot(160+c*27,86+r*26,6,(r+c)%2?"#ffb648":"#9fd3f0")).join("")).join("");
      break;
    default:
      draw = dot(200,110,73,"#83b4df") + label(200,120,"ALORAK",23,"white");
  }
  return `<svg viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${draw}</svg>`;
}

function cover(item, eager) {
  if (!item.image) return graphic(item.art);
  return `<img class="thumb-shot" src="${item.image}" width="800" height="440" alt="" decoding="async"${eager ? "" : ' loading="lazy"'}>`;
}

let searchQuery = "";
let searchRoute = "";
function foldText(text) {
  return String(text).toLocaleLowerCase("tr")
    .replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function searchText(item) {
  return foldText([item.title, item.description, item.badge, item.repo, item.desktop ? t("desktopBadge") + " " + item.desktop : "", item.promo ? t("promoBadge") : ""].join(" "));
}
function escapeAttr(text) {
  return String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function applySearch() {
  const grid = main.querySelector(".project-grid");
  if (!grid) return;
  const terms = foldText(searchQuery).split(/\s+/).filter(Boolean);
  let shown = 0;
  grid.querySelectorAll("[data-search]").forEach(card => {
    const match = terms.every(term => card.dataset.search.includes(term));
    card.hidden = !match;
    if (match) shown++;
  });
  const empty = main.querySelector(".search-empty");
  if (empty) empty.hidden = shown !== 0;
  const status = main.querySelector(".search-status");
  if (status) status.textContent = terms.length ? (shown ? t("resultCount")(shown) : t("noResults")) : "";
  const clear = main.querySelector(".search-clear");
  if (clear) clear.hidden = !searchQuery;
}

function projectCard(item) {
  return `<button class="project-card" type="button" data-project="${item.key}" data-search="${escapeAttr(searchText(item))}" aria-label="${item.title} — ${t("detailsAria")}">
    <div class="thumb${item.image ? " has-shot" : ""}" style="--thumb-bg:${item.bg}">${cover(item)}
      ${item.desktop ? `<span class="desktop-badge">${t("desktopBadge")}</span>` : item.promo ? `<span class="desktop-badge">${t("promoBadge")}</span>` : ""}
    </div>
    <div class="project-info">
      <h2>${item.title}</h2>
      <p title="${escapeAttr(item.description)}">${item.description}</p>
    </div>
  </button>`;
}

function homePage() {
  return `<section class="home" aria-labelledby="home-title">
    <div class="hero-grid">
      <h1 class="hero-title" id="home-title">${t("heroCuriosity")}<br><span class="under-blue">${t("heroPlay")}</span> <span class="under-red">${t("heroLearn")}</span><br>${t("heroCreate")}</h1>
      <img class="hero-art" src="./sources/hero-geometric-red.png" width="1536" height="1024" loading="eager" decoding="async" alt="${t("heroArtAlt")}">
    </div>
    <div class="hero-rule" aria-hidden="true"></div>
    <div class="home-footnote">
      <span><span class="spark" aria-hidden="true">★</span> ${t("footnote")}</span>
    </div>
  </section>`;
}

function cataloguePage(route) {
  const section = localizedSection(route);
  return `<section class="catalogue-backdrop" aria-labelledby="page-title">
    <div class="catalogue-panel">
      <div class="catalogue-heading">
        <h1 id="page-title">${section.title}</h1>
        <div class="catalogue-search" role="search">
          <label class="search-field">
            <span class="visually-hidden">${t("searchLabel")}</span>
            <svg class="search-icon" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="2"/><path d="m14 14 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <input class="search-input" type="search" autocomplete="off" spellcheck="false" placeholder="${t("searchPlaceholder")}" value="${escapeAttr(searchQuery)}">
          </label>
          <button class="search-clear" type="button" aria-label="${t("searchClear")}" hidden>×</button>
          <span class="search-status visually-hidden" role="status" aria-live="polite"></span>
        </div>
      </div>
      <div class="project-grid">${section.projects.map(projectCard).join("")}</div>
      <p class="search-empty" hidden>${t("noResults")}</p>
    </div>
  </section>`;
}

function activeRoute() {
  const route = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/")[0];
  return Object.hasOwn(sections, route) ? route : "home";
}

function closeMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", t("menuOpen"));
}

function updateLanguageUi() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelector(".brand").setAttribute("aria-label", t("brandAria"));
  nav.setAttribute("aria-label", t("navAria"));
  document.querySelector(".language-switch").setAttribute("aria-label", t("languagesAria"));
  document.querySelector('.site-footer a[href="https://github.com/alorak"]').setAttribute("aria-label", t("githubAria"));
  document.querySelector('.site-footer a[href="https://www.youtube.com/@alorak"]').setAttribute("aria-label", t("youtubeAria"));
  document.getElementById("dialog-close").setAttribute("aria-label", t("closeDialog"));
  document.querySelector('meta[name="description"]').setAttribute("content", t("metaDescription"));
  document.querySelector('meta[property="og:title"]').setAttribute("content", t("homeTitle"));
  document.querySelector('meta[property="og:description"]').setAttribute("content", t("ogDescription"));
  document.querySelectorAll("[data-lang]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
}
function render() {
  updateLanguageUi();
  const route = activeRoute();
  if (route !== searchRoute) { searchQuery = ""; searchRoute = route; }
  main.innerHTML = route === "home" ? homePage() : cataloguePage(route);
  document.title = route === "home" ? t("homeTitle") : localizedSection(route).title + " — ALORAK";
  nav.querySelectorAll("a").forEach(link => {
    if (link.dataset.route === route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  applySearch();
  closeMenu();
}

function openProject(key) {
  const original = projectIndex.get(key);
  if (!original) return;
  const item = localizedProject(original);
  dialogContent.innerHTML = `<div class="dialog-art${item.image ? " has-shot" : ""}" style="--thumb-bg:${item.bg}">${cover(item, true)}</div>
    <div class="dialog-copy">
      <span class="dialog-category">${item.category} / ${item.badge}</span>
      <h2 id="dialog-title">${item.title}</h2>
      <p>${item.description}</p>
      <div class="dialog-actions">
        ${item.isUnpublished ? `<span class="dialog-note" role="status">${t("comingSoon")}</span>` : `<a class="dialog-link" href="${item.url}" target="_blank" rel="noopener noreferrer">
          ${item.desktop ? t("getDesktop") : item.promo ? t("openPromo") : item.isLiveApp ? t("openApp") : t("viewGithub")} <span aria-hidden="true">↗</span>
        </a>
        <span class="dialog-note">${item.desktop ? t("desktopNote")(item.desktop) : item.promo ? t("promoNote") : item.isLiveApp ? t("appExternalNote") : t("externalNote")}</span>`}
      </div>
    </div>`;
  dialog.showModal();
}

menuToggle.addEventListener("click", () => {
  const opened = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", opened);
  menuToggle.setAttribute("aria-expanded", String(opened));
  menuToggle.setAttribute("aria-label", opened ? t("menuClose") : t("menuOpen"));
});
document.addEventListener("click", event => {
  if (!event.target.closest(".site-header")) closeMenu();
});
main.addEventListener("click", event => {
  const card = event.target.closest("[data-project]");
  if (card) openProject(card.dataset.project);
});
main.addEventListener("input", event => {
  if (!event.target.matches(".search-input")) return;
  searchQuery = event.target.value;
  applySearch();
});
main.addEventListener("keydown", event => {
  if (event.key === "Escape" && event.target.matches(".search-input") && event.target.value) {
    event.preventDefault();
    event.target.value = "";
    searchQuery = "";
    applySearch();
  }
});
main.addEventListener("click", event => {
  if (!event.target.closest(".search-clear")) return;
  const input = main.querySelector(".search-input");
  input.value = "";
  searchQuery = "";
  applySearch();
  input.focus();
});
document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
document.querySelector(".language-switch").addEventListener("click", event => {
  const button = event.target.closest("button[data-lang]");
  if (!button || language === button.dataset.lang) return;
  language = button.dataset.lang;
  try { localStorage.setItem("alorak-language", language); } catch (_) {}
  render();
});
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0, 0);
  main.focus({preventScroll: true});
});
render();
