// Todo lo que cambia en la web está aquí.
// Para publicar una capa: añade un bloque al final de CAPAS y su portada en img/NNN.jpg.
// "instagram" es el enlace al reel de esa capa (opcional).
// "tiktok" es el número que cierra la dirección del vídeo: tiktok.com/@arqueologia_sonora/video/NÚMERO.
// Si la capa está también en YouTube, añade youtube:'CÓDIGO' y se usará ese reproductor.

const REDES=[
  {nombre:'TikTok',url:'https://www.tiktok.com/@arqueologia_sonora',nota:'@arqueologia_sonora'},
  {nombre:'Instagram',url:'https://www.instagram.com/arqueologia.sonora/',nota:'@arqueologia.sonora'},
  {nombre:'YouTube',url:'https://www.youtube.com/@arqueologia.sonora',nota:'@arqueologia.sonora'},
];

const CAPAS=[
{id:'001',artista:'Tricky',cancion:'Sex Drive',anio:1996,genero:'Trip-hop',tiktok:'7717748312673094935',youtube:'gdf6VCaC-KQ',
 instagram:'https://www.instagram.com/reel/DhGaBZ3IMcK/',
 hallazgo:'Hallazgo · 11/11/1996 · Island',
 fondo:'#120E14',texto:'#E9E1DA',acento:'#C23A60',secundario:'#4E6E78',
 historia:[
  '«Sex Drive» suena incómoda. Y esa era la idea.',
  'Tricky es Adrian Thaws, de Knowle West, un barrio obrero de Bristol. Le llamaron padre del trip-hop y lo odió, así que grabó en Jamaica un disco áspero, casi punk.',
  'Lo que más me fascina: decía que escribía como una mujer, que era el talento de su madre, Maxine Quaye, que murió cuando él tenía cuatro años. Por eso necesitaba una voz femenina: Martina Topley-Bird.',
  'A veces la canción incómoda es la mejor puerta. Escúchala entera.'],
 fuentes:[
  ['MTV News, reportaje sobre Tricky, 1997','https://archive.org/details/MTV-1-21-97-WOC'],
  ['«Makes Me Wanna Die», videoclip','https://archive.org/details/amp-redux-122-126'],
  ['«Hell Is Round the Corner», videoclip, 1995','https://archive.org/details/trickyvideo_201912'],
  ['«Black Steel», emisión de MTV','https://archive.org/details/in-shot-20250607-134139057']]},

{id:'002',artista:'Midland',cancion:'Final Credits',anio:2016,genero:'House',tiktok:'7717761945000004886',
 hallazgo:'Hallazgo · 2016 · Regraded',
 fondo:'#14111E',texto:'#F3ECE4',acento:'#FF9E6B',secundario:'#5B63B7',
 historia:[
  '«Final Credits» suena a final de noche, pero no se apaga.',
  'Debajo hay dos capas. La base sale de la intro de «Rockin-Poppin Full Tilting», un single casi olvidado de Lee Alfred, de 1980. La voz es de Gladys Knight & the Pips en «Neither One of Us», de 1972.',
  'Una canción sobre no saber despedirse, convertida en himno de cierre de pista.'],
 fuentes:[
  ['Attack Magazine, análisis de «Final Credits»','https://www.attackmagazine.com/technique/the-breakdown/midland-final-credits/'],
  ['Mixmag, entrevista a Midland, 2016','https://mixmag.net/feature/midland-make-your-transition'],
  ['Wunderground, Midland habla del sample','https://wundergroundmusic.com/basically-just-left-way-midland-discusses-final-credits-sample/'],
  ['Midland, Essential Mix, BBC Radio 1, 20/02/2016','https://archive.org/details/2016-02-20-midland-essential-mix'],
  ['Soul Train, 1971','https://archive.org/details/soul-train-season-1-episodes-1-7-and-10-nhk-airing']]},

{id:'003',artista:'Liaisons Dangereuses',cancion:'Los Niños del Parque',anio:1981,genero:'Electro / EBM',tiktok:'7718047749228203286',
 hallazgo:'Hallazgo · 1981 · Düsseldorf',
 fondo:'#0E0E0E',texto:'#ECEBE4',acento:'#FF3B1F',secundario:'#8E9399',
 historia:[
  '¿Hortera? ¿Joya? ¿Culto? «Los Niños del Parque» sigue sin dejarse clasificar.',
  'Eran tres: Beate Bartel, de Mania D., Chrislo Haas, de D.A.F., y la voz de Krishna Goineau, un chaval de dieciséis años que Beate conocía de España. Lo mezclaron en el estudio de Conny Plank.',
  'El truco está en el secuenciador: 24 pasos. Por eso el ritmo cojea, y engancha.'],
 fuentes:[
  ['Sound On Sound, la serie MS de Korg y el SQ-10','https://www.soundonsound.com/music-business/korg-ms-series'],
  ['Electronic Beats, Gudrun Gut y Beate Bartel sobre Mania D.','https://www.electronicbeats.net/gudrun-gut-beate-bartel-on-mania-d-berlin-experiment-vol-5'],
  ['3sat, documental sobre la Neue Deutsche Welle','https://archive.org/details/3sat-230828_neue_deutsche_welle_die_pioniere_sbpug'],
  ['ARTE, documental sobre Conny Plank, 2017','https://archive.org/details/Conny-Plank_Mein-Vater-der-Klangvisionaer_ARTE_2017'],
  ['Liaisons Dangereuses en Bandcamp','https://liaisonsdangereuses.bandcamp.com/album/liaisons-dangereuses']]},

{id:'004',artista:'The Starseeds',cancion:'Parallel Life',anio:1997,genero:'Downtempo',tiktok:'7718842599330647318',
 hallazgo:'Hallazgo · 1997 · Millennium Records',
 fondo:'#0D1424',texto:'#E8ECF4',acento:'#B9A6FF',secundario:'#2F6F8F',
 historia:[
  'Hay discos que se apagan y casi treinta años después vuelven a sonar.',
  'The Starseeds eran Regina Dannhof y Alex McGowan, una pareja en Londres. En 1995, el sello Waveform abrió su recopilatorio «Two A.D.» con un tema suyo. En 1997 llegó el disco, en un sello pequeño.',
  'No se quedó ahí: en 2013 entró en un recopilatorio de Café del Mar, en 2025 sonaba en la radio londinense NTS y en 2026 Regina lo ha reeditado.'],
 fuentes:[
  ['Web oficial de The Starseeds','https://thestarseeds.net'],
  ['Imagen de la luna: Johann Mynhardt, CC0','https://archive.org/details/moonlapse']]},

{id:'005',artista:'Los Lachos',cancion:'Yeke Yeke',anio:1989,genero:'Rumba',tiktok:'7719639814986927382',
 hallazgo:'Hallazgo · 1989 · Divucsa',
 fondo:'#2A1A12',texto:'#F1E4CC',acento:'#B5452A',secundario:'#D9B26F',
 historia:[
  '¿Rumba gitana o música de Guinea? Las dos cosas.',
  'Los Lachos eran los hermanos Antonio y Paco Gabarre. En 1989 grabaron «Yeke Yeke» con palmas, guitarra rumbera y una letra nueva en castellano: «libre como el viento… como la marea».',
  'El estribillo venía de Mory Kanté, hijo de griots. Su «Yé ké yé ké», de 1987, fue número uno en media Europa y se considera el primer single africano en pasar del millón de copias.'],
 fuentes:[
  ['Mory Kanté, videoclip de «Yé ké yé ké»','https://archive.org/details/mv_Mory_Kante_Yeke_Yeke'],
  ['Mory Kanté, entrevista en TV5Monde, Argel, 2009','https://archive.org/details/youtube-oGwuFdiDGiA'],
  ['Mory Kanté, entrevista en TV5Monde, París, 2012','https://archive.org/details/youtube-p99b5_ptyBg'],
  ['Portadas de Los Lachos: Deezer','']]},

{id:'006',artista:'Björk',cancion:'Declare Independence',anio:2007,genero:'Art pop',tiktok:'7720713193386937622',
 hallazgo:'Hallazgo · 2007 · One Little Indian',
 fondo:'#0B1413',texto:'#EEF0EA',acento:'#FF3E78',secundario:'#40C4AA',
 historia:[
  'Esta canción enfadó a un gobierno entero.',
  'Es una base de Mark Bell, metales y una orden. Björk es de Islandia, que se independizó de Dinamarca en 1944, y la dedicó a las islas Feroe y a Groenlandia, que siguen en el reino danés.',
  'En Shanghái, en 2008, la terminó gritando «¡Tíbet!». El Ministerio de Cultura chino la criticó y endureció las normas para artistas extranjeros.'],
 fuentes:[
  ['Wikipedia, «Declare Independence»','https://en.wikipedia.org/wiki/Declare_Independence'],
  ['Voltaïc, videoclip de Michel Gondry y cómo se hizo','https://archive.org/details/vts-02-2_202601'],
  ['«Inside Björk», documental, 2003','https://archive.org/details/insidebjork'],
  ['Björk en la televisión islandesa, 1976','https://archive.org/details/bjorkreadsnativitystoryonruvtelevision1976'],
  ['Björk habla de su tele','https://archive.org/details/bjorktalkingabouthertv']]},
];
