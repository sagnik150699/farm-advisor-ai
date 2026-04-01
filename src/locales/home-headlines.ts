type HomeHeadlineCopy = {
  badge: string;
  title: string;
  description: string;
  ctaRecommendations: string;
  ctaDiagnosePlant: string;
  panelKicker: string;
  panelTitle: string;
  highlightCropStrategy: string;
  highlightPlantDiagnosis: string;
  highlightFieldSignals: string;
  whyTitle: string;
  recommendationsKicker: string;
  recommendationsTitle: string;
  recommendationsDescription: string;
  diagnosticsKicker: string;
  diagnosticsTitle: string;
  diagnosticsDescription: string;
  insightsKicker: string;
  insightsTitle: string;
  insightsDescription: string;
};

export const homeHeadlines: Record<string, HomeHeadlineCopy> = {
  en: {
    badge: 'Agritech advisor',
    title: 'One AI workspace for smarter farming decisions.',
    description:
      'Plan crops, inspect plant issues, and track local weather and market signals from a single agronomy workspace.',
    ctaRecommendations: 'Explore recommendations',
    ctaDiagnosePlant: 'Diagnose a plant',
    panelKicker: 'Live dashboard',
    panelTitle: 'Farm intelligence in one place',
    highlightCropStrategy: 'Crop strategy',
    highlightPlantDiagnosis: 'Plant diagnosis',
    highlightFieldSignals: 'Field signals',
    whyTitle: 'Why this flow works',
    recommendationsKicker: 'Recommendations',
    recommendationsTitle: 'Plan the season with location-aware crop and soil guidance.',
    recommendationsDescription:
      'Start with local field conditions, then add soil reports for a more complete recommendation.',
    diagnosticsKicker: 'Diagnostics',
    diagnosticsTitle: 'Turn a plant image into a diagnosis and remedy workspace.',
    diagnosticsDescription:
      'Upload, crop, diagnose, then keep asking follow-up questions while organic and inorganic options stay within reach.',
    insightsKicker: 'Insights',
    insightsTitle: 'Read the environment around your farm before you commit.',
    insightsDescription:
      'As soon as a location is set, the dashboard brings weather and market context into the same view.',
  },
  es: {
    badge: 'Asesor agritech',
    title: 'Un espacio de trabajo con IA para tomar decisiones agrícolas más inteligentes.',
    description:
      'Planifica cultivos, revisa problemas en las plantas y sigue el clima local y las señales del mercado desde un solo espacio agronómico.',
    ctaRecommendations: 'Explorar recomendaciones',
    ctaDiagnosePlant: 'Diagnosticar una planta',
    panelKicker: 'Panel en vivo',
    panelTitle: 'Inteligencia agrícola en un solo lugar',
    highlightCropStrategy: 'Estrategia de cultivos',
    highlightPlantDiagnosis: 'Diagnóstico vegetal',
    highlightFieldSignals: 'Señales del campo',
    whyTitle: 'Por qué funciona este flujo',
    recommendationsKicker: 'Recomendaciones',
    recommendationsTitle: 'Planifica la temporada con orientación de cultivos y suelos según tu ubicación.',
    recommendationsDescription:
      'Empieza con las condiciones locales del campo y añade informes de suelo para obtener una recomendación más completa.',
    diagnosticsKicker: 'Diagnóstico',
    diagnosticsTitle: 'Convierte una imagen de una planta en un espacio de diagnóstico y remedios.',
    diagnosticsDescription:
      'Sube, recorta y diagnostica, y luego sigue haciendo preguntas mientras las opciones orgánicas e inorgánicas siguen a tu alcance.',
    insightsKicker: 'Información',
    insightsTitle: 'Lee el entorno de tu finca antes de decidir.',
    insightsDescription:
      'En cuanto se establece una ubicación, el panel reúne el clima y el mercado en la misma vista.',
  },
  fr: {
    badge: 'Conseiller agritech',
    title: 'Un espace de travail IA pour des décisions agricoles plus avisées.',
    description:
      'Planifiez les cultures, examinez les problèmes des plantes et suivez la météo locale et les signaux du marché depuis un seul espace agronomique.',
    ctaRecommendations: 'Voir les recommandations',
    ctaDiagnosePlant: 'Diagnostiquer une plante',
    panelKicker: 'Tableau en direct',
    panelTitle: 'L’intelligence agricole en un seul endroit',
    highlightCropStrategy: 'Stratégie culturale',
    highlightPlantDiagnosis: 'Diagnostic des plantes',
    highlightFieldSignals: 'Signaux du terrain',
    whyTitle: 'Pourquoi ce flux fonctionne',
    recommendationsKicker: 'Recommandations',
    recommendationsTitle:
      'Planifiez la saison avec des conseils cultures et sols adaptés à votre localisation.',
    recommendationsDescription:
      'Commencez par les conditions locales du terrain, puis ajoutez des analyses de sol pour une recommandation plus complète.',
    diagnosticsKicker: 'Diagnostic',
    diagnosticsTitle: 'Transformez une image de plante en espace de diagnostic et de remèdes.',
    diagnosticsDescription:
      'Téléversez, recadrez, diagnostiquez, puis continuez à poser des questions pendant que les options organiques et minérales restent à portée de main.',
    insightsKicker: 'Informations',
    insightsTitle: 'Lisez l’environnement autour de votre exploitation avant de vous engager.',
    insightsDescription:
      'Dès qu’une localisation est définie, le tableau de bord réunit la météo et le marché dans la même vue.',
  },
  de: {
    badge: 'Agritech-Berater',
    title: 'Ein KI-Arbeitsbereich für bessere landwirtschaftliche Entscheidungen.',
    description:
      'Plane Kulturen, prüfe Pflanzenprobleme und verfolge lokale Wetter- und Marktsignale in einem einzigen Agrar-Arbeitsbereich.',
    ctaRecommendations: 'Empfehlungen ansehen',
    ctaDiagnosePlant: 'Pflanze diagnostizieren',
    panelKicker: 'Live-Dashboard',
    panelTitle: 'Agrarwissen an einem Ort',
    highlightCropStrategy: 'Anbaustrategie',
    highlightPlantDiagnosis: 'Pflanzendiagnose',
    highlightFieldSignals: 'Feldsignale',
    whyTitle: 'Warum dieser Ablauf funktioniert',
    recommendationsKicker: 'Empfehlungen',
    recommendationsTitle: 'Plane die Saison mit standortbezogenen Empfehlungen für Pflanzen und Boden.',
    recommendationsDescription:
      'Starte mit den lokalen Feldbedingungen und ergänze Bodenberichte für eine vollständigere Empfehlung.',
    diagnosticsKicker: 'Diagnose',
    diagnosticsTitle:
      'Verwandle ein Pflanzenbild in einen Arbeitsbereich für Diagnose und Gegenmaßnahmen.',
    diagnosticsDescription:
      'Hochladen, zuschneiden, diagnostizieren und danach weiterfragen, während organische und anorganische Optionen griffbereit bleiben.',
    insightsKicker: 'Einblicke',
    insightsTitle: 'Lies die Umgebung deines Hofs, bevor du dich entscheidest.',
    insightsDescription:
      'Sobald ein Standort gesetzt ist, bringt das Dashboard Wetter- und Marktinformationen in dieselbe Ansicht.',
  },
  it: {
    badge: 'Consulente agritech',
    title: 'Uno spazio di lavoro IA per decisioni agricole più intelligenti.',
    description:
      'Pianifica le colture, controlla i problemi delle piante e segui meteo locale e segnali di mercato da un unico spazio agronomico.',
    ctaRecommendations: 'Esplora i consigli',
    ctaDiagnosePlant: 'Diagnostica una pianta',
    panelKicker: 'Dashboard live',
    panelTitle: 'Intelligenza agricola in un solo posto',
    highlightCropStrategy: 'Strategia colturale',
    highlightPlantDiagnosis: 'Diagnosi della pianta',
    highlightFieldSignals: 'Segnali dal campo',
    whyTitle: 'Perché questo flusso funziona',
    recommendationsKicker: 'Raccomandazioni',
    recommendationsTitle:
      'Pianifica la stagione con indicazioni su colture e suolo basate sulla posizione.',
    recommendationsDescription:
      'Parti dalle condizioni locali del campo, poi aggiungi analisi del suolo per una raccomandazione più completa.',
    diagnosticsKicker: 'Diagnostica',
    diagnosticsTitle: 'Trasforma l’immagine di una pianta in uno spazio di diagnosi e rimedi.',
    diagnosticsDescription:
      'Carica, ritaglia, diagnostica e continua a fare domande mentre le opzioni organiche e inorganiche restano a portata di mano.',
    insightsKicker: 'Approfondimenti',
    insightsTitle: 'Leggi l’ambiente intorno alla tua azienda prima di decidere.',
    insightsDescription:
      'Non appena viene impostata una posizione, la dashboard riunisce meteo e mercato nella stessa vista.',
  },
  pl: {
    badge: 'Doradca agritech',
    title: 'Jedna przestrzeń robocza AI do lepszych decyzji rolniczych.',
    description:
      'Planuj uprawy, sprawdzaj problemy roślin i śledź lokalną pogodę oraz sygnały rynkowe w jednym miejscu agronomicznym.',
    ctaRecommendations: 'Zobacz rekomendacje',
    ctaDiagnosePlant: 'Zdiagnozuj roślinę',
    panelKicker: 'Panel na żywo',
    panelTitle: 'Wiedza rolnicza w jednym miejscu',
    highlightCropStrategy: 'Strategia upraw',
    highlightPlantDiagnosis: 'Diagnoza roślin',
    highlightFieldSignals: 'Sygnały z pola',
    whyTitle: 'Dlaczego ten przepływ działa',
    recommendationsKicker: 'Rekomendacje',
    recommendationsTitle:
      'Zaplanuj sezon dzięki wskazówkom dotyczącym upraw i gleby zależnym od lokalizacji.',
    recommendationsDescription:
      'Zacznij od lokalnych warunków pola, a potem dodaj raporty glebowe, aby uzyskać pełniejszą rekomendację.',
    diagnosticsKicker: 'Diagnostyka',
    diagnosticsTitle: 'Zamień obraz rośliny w przestrzeń diagnozy i środków zaradczych.',
    diagnosticsDescription:
      'Prześlij, przytnij, zdiagnozuj, a potem zadawaj kolejne pytania, mając pod ręką opcje organiczne i nieorganiczne.',
    insightsKicker: 'Informacje',
    insightsTitle: 'Sprawdź otoczenie swojego gospodarstwa, zanim podejmiesz decyzję.',
    insightsDescription:
      'Gdy tylko ustawisz lokalizację, panel łączy pogodę i rynek w jednym widoku.',
  },
  pt: {
    badge: 'Consultor agritech',
    title: 'Um espaço de trabalho com IA para decisões agrícolas mais inteligentes.',
    description:
      'Planeje culturas, avalie problemas nas plantas e acompanhe clima local e sinais de mercado em um único espaço agronômico.',
    ctaRecommendations: 'Explorar recomendações',
    ctaDiagnosePlant: 'Diagnosticar uma planta',
    panelKicker: 'Painel ao vivo',
    panelTitle: 'Inteligência agrícola em um só lugar',
    highlightCropStrategy: 'Estratégia de culturas',
    highlightPlantDiagnosis: 'Diagnóstico da planta',
    highlightFieldSignals: 'Sinais do campo',
    whyTitle: 'Por que este fluxo funciona',
    recommendationsKicker: 'Recomendações',
    recommendationsTitle:
      'Planeje a estação com orientação de culturas e solo baseada na localização.',
    recommendationsDescription:
      'Comece pelas condições locais do campo e depois adicione relatórios de solo para uma recomendação mais completa.',
    diagnosticsKicker: 'Diagnóstico',
    diagnosticsTitle: 'Transforme a imagem de uma planta em um espaço de diagnóstico e tratamentos.',
    diagnosticsDescription:
      'Envie, recorte, diagnostique e continue a fazer perguntas enquanto as opções orgânicas e inorgânicas permanecem ao seu alcance.',
    insightsKicker: 'Informações',
    insightsTitle: 'Leia o ambiente ao redor da sua exploração antes de decidir.',
    insightsDescription:
      'Assim que uma localização é definida, o painel reúne clima e mercado na mesma vista.',
  },
  uk: {
    badge: 'Агротехнічний радник',
    title: 'Єдиний AI-простір для розумніших рішень у сільському господарстві.',
    description:
      'Плануйте культури, перевіряйте проблеми рослин і відстежуйте місцеву погоду та ринкові сигнали в одному агрономічному просторі.',
    ctaRecommendations: 'Переглянути рекомендації',
    ctaDiagnosePlant: 'Діагностувати рослину',
    panelKicker: 'Жива панель',
    panelTitle: 'Аграрна аналітика в одному місці',
    highlightCropStrategy: 'Стратегія вирощування',
    highlightPlantDiagnosis: 'Діагностика рослин',
    highlightFieldSignals: 'Польові сигнали',
    whyTitle: 'Чому цей процес працює',
    recommendationsKicker: 'Рекомендації',
    recommendationsTitle: 'Плануйте сезон із порадами щодо культур і ґрунту з урахуванням місця.',
    recommendationsDescription:
      'Почніть із місцевих умов поля, а потім додайте звіти про ґрунт для повнішої рекомендації.',
    diagnosticsKicker: 'Діагностика',
    diagnosticsTitle: 'Перетворіть зображення рослини на простір для діагностики й засобів.',
    diagnosticsDescription:
      'Завантажуйте, обрізайте, діагностуйте й ставте додаткові запитання, поки органічні та неорганічні варіанти залишаються під рукою.',
    insightsKicker: 'Аналітика',
    insightsTitle: 'Оцініть середовище навколо вашого господарства перед рішенням.',
    insightsDescription:
      'Щойно місце задано, панель об’єднує погоду й ринок в одному поданні.',
  },
  nl: {
    badge: 'Agritech-adviseur',
    title: 'Eén AI-werkruimte voor slimmere landbouwbeslissingen.',
    description:
      'Plan gewassen, bekijk plantproblemen en volg lokaal weer en marktsignalen vanuit één agronomische werkruimte.',
    ctaRecommendations: 'Aanbevelingen bekijken',
    ctaDiagnosePlant: 'Een plant diagnosticeren',
    panelKicker: 'Live-dashboard',
    panelTitle: 'Landbouwinzichten op één plek',
    highlightCropStrategy: 'Gewasstrategie',
    highlightPlantDiagnosis: 'Plantdiagnose',
    highlightFieldSignals: 'Veldsignalen',
    whyTitle: 'Waarom deze aanpak werkt',
    recommendationsKicker: 'Aanbevelingen',
    recommendationsTitle: 'Plan het seizoen met locatiegerichte gewas- en bodemadviezen.',
    recommendationsDescription:
      'Begin met lokale veldomstandigheden en voeg daarna bodemrapporten toe voor een completer advies.',
    diagnosticsKicker: 'Diagnostiek',
    diagnosticsTitle: 'Maak van een plantafbeelding een werkruimte voor diagnose en remedies.',
    diagnosticsDescription:
      'Upload, snijd bij, diagnoseer en stel daarna vervolgvragen terwijl organische en anorganische opties binnen handbereik blijven.',
    insightsKicker: 'Inzichten',
    insightsTitle: 'Lees de omgeving rond je bedrijf voordat je beslist.',
    insightsDescription:
      'Zodra een locatie is ingesteld, brengt het dashboard weer en markt samen in dezelfde weergave.',
  },
  da: {
    badge: 'Agritech-rådgiver',
    title: 'Ét AI-arbejdsrum til smartere beslutninger i landbruget.',
    description:
      'Planlæg afgrøder, undersøg planteproblemer og følg lokalt vejr og markedssignaler fra ét agronomisk arbejdsrum.',
    ctaRecommendations: 'Se anbefalinger',
    ctaDiagnosePlant: 'Diagnosticér en plante',
    panelKicker: 'Live-dashboard',
    panelTitle: 'Landbrugsindsigt samlet ét sted',
    highlightCropStrategy: 'Afgrødestrategi',
    highlightPlantDiagnosis: 'Plantediagnose',
    highlightFieldSignals: 'Marksignaler',
    whyTitle: 'Hvorfor dette flow virker',
    recommendationsKicker: 'Anbefalinger',
    recommendationsTitle: 'Planlæg sæsonen med lokationsbaseret vejledning om afgrøder og jord.',
    recommendationsDescription:
      'Start med lokale markforhold, og tilføj derefter jordrapporter for en mere komplet anbefaling.',
    diagnosticsKicker: 'Diagnostik',
    diagnosticsTitle: 'Gør et plantebillede til et arbejdsrum for diagnose og løsninger.',
    diagnosticsDescription:
      'Upload, beskær, diagnosticér og stil derefter flere spørgsmål, mens organiske og uorganiske muligheder stadig er lige ved hånden.',
    insightsKicker: 'Indsigter',
    insightsTitle: 'Læs miljøet omkring din gård, før du beslutter dig.',
    insightsDescription:
      'Så snart en placering er sat, samler dashboardet vejr og marked i den samme visning.',
  },
  sv: {
    badge: 'Agritech-rådgivare',
    title: 'En AI-arbetsyta för smartare beslut i jordbruket.',
    description:
      'Planera grödor, granska växtproblem och följ lokalt väder och marknadssignaler från en enda agronomisk arbetsyta.',
    ctaRecommendations: 'Se rekommendationer',
    ctaDiagnosePlant: 'Diagnostisera en växt',
    panelKicker: 'Livepanel',
    panelTitle: 'Jordbruksinsikter på ett ställe',
    highlightCropStrategy: 'Grödstrategi',
    highlightPlantDiagnosis: 'Växtdiagnos',
    highlightFieldSignals: 'Fältsignaler',
    whyTitle: 'Varför detta flöde fungerar',
    recommendationsKicker: 'Rekommendationer',
    recommendationsTitle: 'Planera säsongen med platsanpassad vägledning för grödor och jord.',
    recommendationsDescription:
      'Börja med lokala fältförhållanden och lägg sedan till jordrapporter för en mer komplett rekommendation.',
    diagnosticsKicker: 'Diagnostik',
    diagnosticsTitle: 'Förvandla en växtbild till en arbetsyta för diagnos och åtgärder.',
    diagnosticsDescription:
      'Ladda upp, beskär, diagnostisera och ställ sedan följdfrågor medan organiska och oorganiska alternativ finns nära till hands.',
    insightsKicker: 'Insikter',
    insightsTitle: 'Läs miljön runt din gård innan du bestämmer dig.',
    insightsDescription:
      'Så snart en plats är satt samlar instrumentpanelen väder och marknad i samma vy.',
  },
  ro: {
    badge: 'Consilier agritech',
    title: 'Un spațiu de lucru AI pentru decizii agricole mai inteligente.',
    description:
      'Planifică culturile, verifică problemele plantelor și urmărește vremea locală și semnalele pieței dintr-un singur spațiu agronomic.',
    ctaRecommendations: 'Vezi recomandările',
    ctaDiagnosePlant: 'Diagnostică o plantă',
    panelKicker: 'Panou live',
    panelTitle: 'Inteligență agricolă într-un singur loc',
    highlightCropStrategy: 'Strategia culturilor',
    highlightPlantDiagnosis: 'Diagnosticarea plantelor',
    highlightFieldSignals: 'Semnale din teren',
    whyTitle: 'De ce funcționează acest flux',
    recommendationsKicker: 'Recomandări',
    recommendationsTitle: 'Planifică sezonul cu îndrumare pentru culturi și sol în funcție de locație.',
    recommendationsDescription:
      'Începe cu condițiile locale din teren, apoi adaugă rapoarte de sol pentru o recomandare mai completă.',
    diagnosticsKicker: 'Diagnostic',
    diagnosticsTitle: 'Transformă imaginea unei plante într-un spațiu pentru diagnostic și remedii.',
    diagnosticsDescription:
      'Încarcă, decupează, diagnostichează și apoi continuă cu întrebări suplimentare, în timp ce opțiunile organice și anorganice rămân la îndemână.',
    insightsKicker: 'Perspective',
    insightsTitle: 'Citește mediul din jurul fermei înainte să decizi.',
    insightsDescription:
      'Imediat ce este setată o locație, tabloul de bord aduce vremea și piața în aceeași vedere.',
  },
  bg: {
    badge: 'Агротех съветник',
    title: 'Едно AI работно пространство за по-умни земеделски решения.',
    description:
      'Планирайте култури, проверявайте проблеми по растенията и следете местното време и пазарните сигнали в едно агрономическо пространство.',
    ctaRecommendations: 'Виж препоръките',
    ctaDiagnosePlant: 'Диагностицирай растение',
    panelKicker: 'Табло на живо',
    panelTitle: 'Земеделска информация на едно място',
    highlightCropStrategy: 'Стратегия за културите',
    highlightPlantDiagnosis: 'Диагностика на растения',
    highlightFieldSignals: 'Сигнали от полето',
    whyTitle: 'Защо този поток работи',
    recommendationsKicker: 'Препоръки',
    recommendationsTitle: 'Планирайте сезона с насоки за култури и почва според местоположението.',
    recommendationsDescription:
      'Започнете с местните условия на полето, след това добавете почвени доклади за по-пълна препоръка.',
    diagnosticsKicker: 'Диагностика',
    diagnosticsTitle: 'Превърнете изображение на растение в пространство за диагноза и решения.',
    diagnosticsDescription:
      'Качете, изрежете, диагностицирайте и продължете с допълнителни въпроси, докато органичните и неорганичните варианти остават под ръка.',
    insightsKicker: 'Прозрения',
    insightsTitle: 'Прочетете средата около вашата ферма, преди да решите.',
    insightsDescription:
      'Щом местоположението бъде зададено, таблото събира времето и пазара в един и същ изглед.',
  },
  ca: {
    badge: 'Assessor agritech',
    title: 'Un espai de treball amb IA per a decisions agrícoles més intel·ligents.',
    description:
      'Planifica cultius, revisa problemes de les plantes i segueix el temps local i els senyals del mercat des d’un únic espai agronòmic.',
    ctaRecommendations: 'Explora recomanacions',
    ctaDiagnosePlant: 'Diagnostica una planta',
    panelKicker: 'Tauler en viu',
    panelTitle: 'Intel·ligència agrícola en un sol lloc',
    highlightCropStrategy: 'Estratègia de cultius',
    highlightPlantDiagnosis: 'Diagnosi vegetal',
    highlightFieldSignals: 'Senyals del camp',
    whyTitle: 'Per què aquest flux funciona',
    recommendationsKicker: 'Recomanacions',
    recommendationsTitle: 'Planifica la temporada amb orientació de cultius i sòl segons la ubicació.',
    recommendationsDescription:
      'Comença amb les condicions locals del camp i afegeix informes de sòl per obtenir una recomanació més completa.',
    diagnosticsKicker: 'Diagnosi',
    diagnosticsTitle: 'Converteix una imatge d’una planta en un espai de diagnosi i remeis.',
    diagnosticsDescription:
      'Puja, retalla, diagnostica i continua fent preguntes mentre les opcions orgàniques i inorgàniques es mantenen a l’abast.',
    insightsKicker: 'Informació',
    insightsTitle: 'Llegeix l’entorn de la teva finca abans de decidir.',
    insightsDescription:
      'Tan aviat com es defineix una ubicació, el tauler reuneix el temps i el mercat en la mateixa vista.',
  },
  fi: {
    badge: 'Agritech-neuvoja',
    title: 'Yksi tekoälytyötila fiksumpiin maatalouspäätöksiin.',
    description:
      'Suunnittele viljelyä, tarkista kasvien ongelmia ja seuraa paikallista säätä sekä markkinasignaaleja yhdestä agronomisesta työtilasta.',
    ctaRecommendations: 'Katso suositukset',
    ctaDiagnosePlant: 'Tee kasvidiagnoosi',
    panelKicker: 'Live-koontinäyttö',
    panelTitle: 'Maatalousäly yhdessä paikassa',
    highlightCropStrategy: 'Viljelystrategia',
    highlightPlantDiagnosis: 'Kasvidiagnostiikka',
    highlightFieldSignals: 'Peltosignaalit',
    whyTitle: 'Miksi tämä työnkulku toimii',
    recommendationsKicker: 'Suositukset',
    recommendationsTitle: 'Suunnittele kausi sijaintiin perustuvilla viljely- ja maaperäohjeilla.',
    recommendationsDescription:
      'Aloita paikallisista pelto-olosuhteista ja lisää sitten maaperäraportit saadaksesi kattavamman suosituksen.',
    diagnosticsKicker: 'Diagnostiikka',
    diagnosticsTitle: 'Muuta kasvikuva diagnoosi- ja hoitotyötilaksi.',
    diagnosticsDescription:
      'Lataa, rajaa, diagnosoi ja jatka kysymyksiä samalla kun orgaaniset ja epäorgaaniset vaihtoehdot pysyvät lähellä.',
    insightsKicker: 'Havainnot',
    insightsTitle: 'Lue tilasi ympäristö ennen kuin päätät.',
    insightsDescription:
      'Heti kun sijainti on asetettu, koontinäyttö tuo sään ja markkinan samaan näkymään.',
  },
  ga: {
    badge: 'Comhairleoir agritech',
    title: 'Spás oibre AI amháin le haghaidh cinntí feirmeoireachta níos cliste.',
    description:
      'Pleanáil barra, seiceáil fadhbanna plandaí agus lean comharthaí aimsire agus margaidh áitiúla ó aon spás agranamaíochta amháin.',
    ctaRecommendations: 'Féach moltaí',
    ctaDiagnosePlant: 'Diagnóisigh planda',
    panelKicker: 'Painéal beo',
    panelTitle: 'Faisnéis fheirmeoireachta in aon áit amháin',
    highlightCropStrategy: 'Straitéis barr',
    highlightPlantDiagnosis: 'Diagnóis plandaí',
    highlightFieldSignals: 'Comharthaí páirce',
    whyTitle: 'Cén fáth a n-oibríonn an sreabhadh seo',
    recommendationsKicker: 'Moltaí',
    recommendationsTitle: 'Pleanáil an séasúr le treoir barr agus ithreach bunaithe ar shuíomh.',
    recommendationsDescription:
      'Tosaigh le coinníollacha áitiúla na páirce agus ansin cuir tuarascálacha ithreach leis chun moladh níos iomláine a fháil.',
    diagnosticsKicker: 'Diagnóisic',
    diagnosticsTitle: 'Déan spás oibre diagnóise agus leigheasanna d’íomhá planda.',
    diagnosticsDescription:
      'Uaslódáil, barr, diagnóisigh agus lean ort ag cur ceisteanna fad is atá roghanna orgánacha agus neamhorgánacha fós gar duit.',
    insightsKicker: 'Léargais',
    insightsTitle: 'Léigh an timpeallacht thart ar do fheirm sula gcinneann tú.',
    insightsDescription:
      'A luaithe a shocraítear suíomh, tugann an painéal an aimsir agus an margadh isteach sa radharc céanna.',
  },
  et: {
    badge: 'Agritechi nõustaja',
    title: 'Üks tehisaru tööruum targemate põllumajandusotsuste jaoks.',
    description:
      'Planeeri põllukultuure, kontrolli taimede probleeme ning jälgi kohalikku ilma ja turusignaale ühest agronoomilisest tööruumist.',
    ctaRecommendations: 'Vaata soovitusi',
    ctaDiagnosePlant: 'Diagnoosi taim',
    panelKicker: 'Reaalajas juhtlaud',
    panelTitle: 'Põllumajandusteadmine ühes kohas',
    highlightCropStrategy: 'Kasvatusstrateegia',
    highlightPlantDiagnosis: 'Taime diagnoos',
    highlightFieldSignals: 'Põllusignaalid',
    whyTitle: 'Miks see voog toimib',
    recommendationsKicker: 'Soovitused',
    recommendationsTitle: 'Planeeri hooaeg asukohapõhiste kultuuri- ja mullasoovitustega.',
    recommendationsDescription:
      'Alusta kohalike põllutingimustega ning lisa seejärel mullaraportid täielikuma soovituse saamiseks.',
    diagnosticsKicker: 'Diagnostika',
    diagnosticsTitle: 'Muuda taimepilt diagnoosi ja lahenduste tööruumiks.',
    diagnosticsDescription:
      'Laadi üles, kärbi, diagnoosi ja esita siis lisaküsimusi, samal ajal kui orgaanilised ja anorgaanilised valikud jäävad käeulatusse.',
    insightsKicker: 'Ülevaated',
    insightsTitle: 'Loe oma talu ümbrust enne otsuse tegemist.',
    insightsDescription:
      'Niipea kui asukoht on määratud, toob juhtlaud ilma ja turu samasse vaatesse.',
  },
  hu: {
    badge: 'Agritech tanácsadó',
    title: 'Egy AI-munkatér okosabb mezőgazdasági döntésekhez.',
    description:
      'Tervezd meg a növénytermesztést, vizsgáld meg a növényi problémákat, és kövesd a helyi időjárást és piaci jelzéseket egyetlen agronómiai munkatérből.',
    ctaRecommendations: 'Ajánlások megtekintése',
    ctaDiagnosePlant: 'Növény diagnosztizálása',
    panelKicker: 'Élő irányítópult',
    panelTitle: 'Mezőgazdasági tudás egy helyen',
    highlightCropStrategy: 'Termesztési stratégia',
    highlightPlantDiagnosis: 'Növénydiagnózis',
    highlightFieldSignals: 'Mezőjelzések',
    whyTitle: 'Miért működik ez a folyamat',
    recommendationsKicker: 'Ajánlások',
    recommendationsTitle: 'Tervezd meg a szezont helyalapú növény- és talajútmutatással.',
    recommendationsDescription:
      'Indulj ki a helyi földterületi feltételekből, majd adj hozzá talajjelentéseket a teljesebb ajánláshoz.',
    diagnosticsKicker: 'Diagnosztika',
    diagnosticsTitle: 'Alakíts egy növényképet diagnózis- és kezelési munkatérré.',
    diagnosticsDescription:
      'Tölts fel, vágj, diagnosztizálj, majd tegyél fel további kérdéseket, miközben a szerves és szervetlen lehetőségek kéznél maradnak.',
    insightsKicker: 'Elemzések',
    insightsTitle: 'Olvasd le a gazdaságod környezetét, mielőtt döntesz.',
    insightsDescription:
      'Amint egy helyszín be van állítva, az irányítópult ugyanabba a nézetbe hozza az időjárást és a piacot.',
  },
};
