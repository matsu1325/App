const T3Parts=(()=>{
 const defs={
 style:['画風',['style','styleDetail','styleLora','qualityBlocks'],[]],
 character:['人物',['charas'],['id','name','tag','position','promptAlias']],
 appearance:['外見',['appearance','characterLora'],['appearance','appearancePolicy']],
 outfit:['衣装',['outfit'],['outfit']],pose:['ポーズ',['pose'],['pose']],
 expression:['表情',['expression'],['expression']],scene:['背景',['scene'],[]],
 light:['光',['light'],[]],camera:['カメラ',['camera','layout'],[]]};
 const keys=Object.keys(defs),copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const locked=k=>(state.t3.locks||'').split(',').includes(k);
 const manga=[["僕のヒーローアカデミア", "My Hero Academia", "Kohei Horikoshi", "ヒロアカ"], ["チェンソーマン", "Chainsaw Man", "Tatsuki Fujimoto", "チェンソー", "Use wiry, uneven contours, blunt patches of black, and sparse hatching that leaves skin almost untouched.", "Set muted everyday colors against a single acidic accent, with hard daylight and a faint printed grain.", "Frame the existing subject with the stillness of a film shot. Let a small change in the eyes or mouth carry the unease."], ["呪術廻戦", "Jujutsu Kaisen", "Gege Akutami", "じゅじゅつ", "Build the figure from broken angular strokes, dry-brush blacks and quick parallel cuts across the planes of the face.", "Use bruised purples, dirty greens and sudden warm accents, leaving streaks of paper white between shadows.", "Keep shoulders, knuckles and the direction of the gaze sharply legible even where the edges break into scratchy marks."], ["鬼滅の刃", "Demon Slayer: Kimetsu no Yaiba", "Koyoharu Gotouge", "きめつ", "Draw tapering brush contours, large patterned irises and compact features with delicate lashes and expressive brows.", "Combine warm paper whites, mineral blues and vermilion with flat decorative color and soft washes.", "Organize folds and silhouettes into flowing rhythms reminiscent of woodblock prints, preserving gentle human expressions."], ["ONE PIECE", "One Piece", "Eiichiro Oda", "ワンピース", "Use springy outlines, emphatic curves, economical facial marks and crisp clusters of tiny decorative details.", "Choose saturated primary hues and sunny highlights with transparent marker-like overlaps and bright white breathing room.", "Favor expansive silhouettes, elastic gesture and lively expressions. Keep the visual hierarchy clear even in dense areas."], ["NARUTO ―ナルト―", "Naruto", "Masashi Kishimoto", "なると", "Pair economical pen contours with short tapered hatch marks, angular hair clumps and carefully drawn seams.", "Balance earthy greens and warm oranges with cool shadows and lightly streaked marker color.", "Give hands and feet convincing foreshortening. Let clean negative space separate the figure from architectural detail."], ["BLEACH", "Bleach", "Tite Kubo", "ブリーチ", "Shape the face with long controlled strokes, narrow expressive eyes and pointed strands of hair. Use decisive pools of black.", "Limit the palette to a few bold hues against stark black and paper white with crisp color boundaries.", "Treat the silhouette like a fashion illustration, giving equal weight to sweeping fabric shapes and empty space."], ["ドラゴンボール", "Dragon Ball", "Akira Toriyama", "ドラゴンボールZ", "Draw rounded forms with confident, clean ink, wedge-shaped highlights and exceptionally clear joints and folds.", "Apply bright oranges, cobalt and fresh greens in transparent layers with small opaque highlights.", "Make every shape readable at thumbnail size. Convey weight through the feet and hips, with a playful balance of curves and angles."], ["HUNTER×HUNTER", "Hunter x Hunter", "Yoshihiro Togashi", "ハンターハンター 冨樫", "Alternate simple buoyant character contours with concentrated fine hatching around eyes, hands and tense details.", "Use unconventional complementary hues, lightly pooled watercolor and isolated masses of solid black.", "Allow the face to shift between graphic simplicity and intense observation without losing the subject's identity."], ["幽☆遊☆白書", "Yu Yu Hakusho", "Yoshihiro Togashi", "幽遊白書 冨樫", "Use lean angular faces, carefully grouped hair spikes, dark brows and long, loose pen strokes through the clothing.", "Layer cool jewel tones and luminous washes over slightly grainy ink, with deep blacks concentrated around the eyes.", "Emphasize the attitude of the shoulders and the understated defiance of the gaze, evoking a 1990s color title page."], ["ジョジョの奇妙な冒険", "JoJo's Bizarre Adventure", "Hirohiko Araki", "ジョジョ 荒木", "Sculpt cheekbones, lips, joints and fabric with engraved hatch patterns, doubled contours and striking facial planes.", "Use deliberately unexpected color relationships, colored shadows and bold complementary blocks independent of local color.", "Bring a fashion editorial's sense of rhythm to the hands, torso and silhouette while respecting the specified pose."], ["鋼の錬金術師", "Fullmetal Alchemist", "Hiromu Arakawa", "ハガレン", "Use sturdy rounded contours, precise brows, cleanly separated locks of hair and tactile mechanical detailing.", "Balance warm ochre, crimson and gunmetal blue with firm graphic shadows and small reflected highlights.", "Give the figure a planted center of gravity. Keep emotion direct and physical construction convincing."], ["進撃の巨人", "Attack on Titan", "Hajime Isayama", "しんげき", "Build tense facial muscles and sinewy forms with restless overlapping pen lines, deep eye sockets and directional hatching.", "Work in desaturated earth colors, cold gray light and streaks of rusty red over rough ink texture.", "Stress the physical strain of the posture and the spatial depth of the frame, keeping expressions uncomfortably immediate."], ["東京喰種", "Tokyo Ghoul", "Sui Ishida", "東京グール", "Combine fragile facial linework with scraped edges, dense ink blooms and partially dissolved contours.", "Layer translucent crimson, violet and blue-black washes with opaque white scratches and uneven paint deposits.", "Let the eyes remain lucid within fractured color fields, balancing portrait intimacy with psychological tension."], ["寄生獣", "Parasyte", "Hitoshi Iwaaki", "きせいじゅう", "Use plain measured contours, natural facial proportions and precise descriptions of skin, tendons and underlying volume.", "Keep subdued flesh tones and cool everyday colors under even light, reserving harsh contrast for focal details.", "Hold the composition steady and observational. Let slight asymmetry in familiar forms create quiet discomfort."], ["DEATH NOTE", "Death Note", "Takeshi Obata", "デスノート 小畑健", "Render fine tapering hair, sharp eyelashes, elegant fingers and layered fabric with meticulous pen control.", "Set ivory highlights against blue-black shadow, wine red and antique gold with restrained painterly gradients.", "Use measured symmetry and intricate tonal detail to build intellectual tension around the subject's gaze."], ["ベルセルク", "Berserk", "Kentaro Miura", "三浦建太郎", "Accumulate fine engraved hatching, heavy black recesses and pinprick highlights to differentiate skin, cloth and hard surfaces.", "Glaze iron grays, weathered browns and deep crimson over a dark tonal foundation, preserving luminous edges.", "Convey physical mass and monumental depth through overlapping planes and sculptural anatomy."], ["ヴィンランド・サガ", "Vinland Saga", "Makoto Yukimura", "ヴィンランド", "Describe weathered features, loose hair and worn cloth with close, irregular hatch marks and natural anatomy.", "Use cool northern light, pale sky tones and warm weathered earth in thin, textured washes.", "Let wind, gravity and the tension of the hands give the figure historical weight and a quiet inner life."], ["ドロヘドロ", "Dorohedoro", "Q Hayashida", "林田球", "Use scuffed contours, thick black cavities, layered scratches and obsessive attention to seams and surface wear.", "Mix industrial greens, dull orange and grimy violet with rough, nearly opaque paint and accidental-looking marks.", "Give ordinary gestures a deadpan quality amid abrasive textures and chunky, heavy silhouettes."], ["亜人", "Ajin: Demi-Human", "Gamon Sakurai", "あじん", "Construct believable faces, tightly articulated fingers and clothing under tension with precise thin ink and stark black shapes.", "Use cold urban neutrals and hard white highlights, with minimal strategic color accents.", "Favor clinical cinematic clarity, a readable line of action and tightly controlled spatial relationships."], ["SLAM DUNK", "Slam Dunk", "Takehiko Inoue", "スラムダンク 井上雄彦", "Combine confident brush contours with loose hair strokes, anatomical hatch marks and convincing fabric weight.", "Use transparent red and blue washes, warm skin tones and broken white highlights over visible paper texture.", "Catch the transfer of weight through the hips, knees and ankles, keeping tiny shifts of facial expression alive."], ["バガボンド", "Vagabond", "Takehiko Inoue", "井上雄彦", "Alternate wet, sweeping sumi brushwork with dry bristles, almost invisible fine lines and expressive pools of black.", "Allow earth pigments and gray-green washes to bleed into untouched paper, with restrained warm skin color.", "Find the gesture in the spine and breathing of the figure. Leave generous silence around sharply observed eyes."], ["リアル", "Real", "Takehiko Inoue", "井上雄彦", "Describe human faces and bodies with searching fine strokes, short textural marks and softly modeled volumes.", "Use subdued natural light, low-saturation color and a visible pencil-and-ink foundation.", "Observe the distribution of weight and the smallest tension in the hands with a documentary sense of intimacy."], ["ブルーロック", "Blue Lock", "Yusuke Nomura", "ブルロ", "Use razor-edged hair shapes, sharply segmented shadows, intensely detailed irises and explosive angular contours.", "Set electric cyan or lime against dense black, with hard-edged chromatic accents tracing the flow of energy.", "Drive the composition toward the gaze and use aggressive foreshortening to amplify competitive intensity."], ["ハイキュー!!", "Haikyu!!", "Haruichi Furudate", "ハイキュー", "Combine elastic brush outlines with angular knees, long expressive fingers and lively, economical facial marks.", "Use bright orange, dark navy and airy white with fresh, transparent color transitions.", "Build an uninterrupted rhythm from fingertips to feet and retain the natural awkwardness of a candid athletic moment."], ["はじめの一歩", "Hajime no Ippo", "George Morikawa", "一歩", "Use thick rounded ink contours, compact features and dense directional strokes following muscle groups.", "Model form with warm highlights, forceful dark shadows and a tactile layer of grain.", "Emphasize balance, momentum and the compression of the body under effort, with direct and sincere facial acting."], ["アイシールド21", "Eyeshield 21", "Yusuke Murata", "村田雄介", "Use exceptionally clean elastic contours, intricate material highlights and carefully foreshortened limbs.", "Combine punchy saturated colors, deep cool shadows and bright rim highlights with polished print clarity.", "Give overlapping forms tremendous depth while keeping the action instantly readable and playful."], ["ワンパンマン", "One-Punch Man", "Yusuke Murata", "ワンパンマン 村田雄介", "Use sculptural pen rendering, exact anatomy and layered speed textures, allowing simple facial marks to punctuate intense detail.", "Paint strongly separated planes of light, saturated local colors and tiny reflective accents.", "Build cinematic depth through scale and perspective, preserving the contrast between everyday humor and spectacular force."], ["モブサイコ100", "Mob Psycho 100", "ONE", "モブサイコ", "Keep uneven hand-drawn outlines, simple geometric heads and deliberately economical facial features.", "Use vibrant clashing fields of color, rough marker textures and irregular negative shapes.", "Let expressive distortions of space surround an understated central gesture, retaining the spontaneous energy of a sketchbook."], ["ダンダダン", "Dandadan", "Yukinobu Tatsu", "龍幸伸", "Pair crisp contemporary character lines with densely drawn surfaces, dramatic black silhouettes and finely articulated hands.", "Use sharp neon accents, deep saturated shadows and brilliant highlights against carefully controlled midtones.", "Push perspective toward a wide-angle sensation while keeping comedic facial timing and the subject's silhouette clear."], ["AKIRA", "Akira", "Katsuhiro Otomo", "大友克洋", "Use extremely steady technical pen lines, restrained facial marks and exact construction of every visible object.", "Work with muted concrete tones, signal red and dusty blue, separating planes through subtle printed color shifts.", "Anchor the subject in rigorously consistent perspective with a powerful contrast between human scale and surrounding space."], ["攻殻機動隊", "The Ghost in the Shell", "Masamune Shirow", "士郎正宗", "Draw compact athletic anatomy, dense mechanical junctions and minute surface divisions with fluid technical ink.", "Layer cool metallic hues, colorful reflected light and airbrushed transitions over crisp hand-drawn boundaries.", "Keep the visual logic of every joint and material clear, balancing technical complexity with lively character acting."], ["銃夢", "Battle Angel Alita", "Yukito Kishiro", "ガンム GUNNM", "Contrast delicate large eyes and soft lips with precise curved metal contours, fine seams and crosshatched surfaces.", "Use steel blues, muted copper and pearly highlights with deep, textured shadows.", "Make the body feel both agile and substantial through exact articulation and a clear directional silhouette."], ["BLAME!", "Blame!", "Tsutomu Nihei", "ブラム 弐瓶勉", "Use scratchy architectural lines, thin elongated silhouettes, eroded edges and immense contiguous fields of black.", "Restrict color to oxidized steel, dirty gray and rare points of cold light.", "Let deep perspective and oppressive negative space suggest vast scale while keeping the requested subject readable."], ["風の谷のナウシカ", "Nausicaä of the Valley of the Wind", "Hayao Miyazaki", "ナウシカ 宮崎駿", "Draw with fine, busy pen strokes, soft rounded faces and intricate organic textures built from repeated curved marks.", "Use transparent watercolor in dusty blue, ochre and moss green, leaving the ivory paper visible.", "Follow the movement of air through hair and fabric with the warmth and observational detail of a hand-painted manga cover."], ["宝石の国", "Land of the Lustrous", "Haruko Ichikawa", "市川春子", "Build slender forms from minimal clean contours, angular hair facets and carefully balanced islands of solid black.", "Use prismatic jewel colors, milky white light and sharp transparent reflections against large unpainted areas.", "Create a spare graphic rhythm through elegant asymmetry, fragile gestures and expansive negative space."], ["メイドインアビス", "Made in Abyss", "Akihito Tsukushi", "つくしあきひと", "Combine softly rounded shapes, pencil-like edges and finely layered textures that make small objects feel tangible.", "Use hazy mineral greens, warm gold and atmospheric blue with luminous, softly mottled transitions.", "Preserve the requested proportions while giving the image a storybook sense of depth, curiosity and underlying danger."], ["葬送のフリーレン", "Frieren: Beyond Journey's End", "Tsukasa Abe", "フリーレン", "Use fine even lines, calm eyelids, delicately separated hair and understated detail along hems and folds.", "Layer pale greens, muted gold and clear sky tones in soft natural light with restrained shadows.", "Leave room for stillness around the figure, allowing a slight tilt of the head or a quiet gaze to carry the emotion."], ["ダンジョン飯", "Delicious in Dungeon", "Ryoko Kui", "九井諒子", "Draw distinctive facial structures, practical clothing and tactile objects with confident rounded lines and economical hatch marks.", "Use warm natural pigments, earthy greens and soft cream highlights with gentle variations in paint density.", "Keep anatomy, materials and weight internally consistent, making even unusual forms feel observed from life."], ["とんがり帽子のアトリエ", "Witch Hat Atelier", "Kamome Shirahama", "白浜鴎", "Weave fine parallel pen strokes, decorative curves and delicate engraved shadows into flowing hair and cloth.", "Use translucent jewel-toned washes and parchment whites with touches of luminous warm pigment.", "Organize the composition into graceful overlapping arcs with a handcrafted illustrated-book sensibility."], ["天上天下", "Tenjho Tenge", "Oh! great", "大暮維人", "Use sharp, sweeping contours, intricate hair strands, precise anatomical planes and bold calligraphic black accents.", "Combine rich jewel hues with crisp reflected light, translucent color layers and strongly modeled fabric.", "Make the tension of the torso and the rhythm of the hands drive a dramatic fashion-conscious composition."], ["エア・ギア", "Air Gear", "Oh! great", "大暮維人", "Render intricate mechanical details, sharp hair tips and winding fabric folds with flowing, high-precision linework.", "Use a street-fashion palette of clean whites, ink black and vivid synthetic accents with brilliant edge light.", "Let sweeping perspective and graphic diagonals create a sensation of speed and suspended weight."], ["化物語", "Bakemonogatari", "Oh! great", "大暮維人 物語シリーズ", "Pair exquisitely fine lashes and hair strands with forceful brush shadows, ornamental detail and sharply drawn reflections.", "Use luminous skin tones, deep blacks and concentrated surreal color accents in a layered print finish.", "Let symbolic shapes and unexpected visual intervals lend psychological weight to the smallest change in expression."], ["【推しの子】", "Oshi no Ko", "Mengo Yokoyari", "推しの子 横槍メンゴ", "Use very fine facial contours, densely patterned catchlights and softly broken hair edges with carefully drawn lashes.", "Balance candy-bright pinks and blues with cool backstage shadows and controlled points of luminous color.", "Make the eyes the emotional center, allowing public confidence and private uncertainty to coexist in a single expression."], ["かぐや様は告らせたい", "Kaguya-sama: Love Is War", "Aka Akasaka", "かぐや様", "Draw clean economical faces, sharply readable eyebrows and simple strong hair silhouettes with selective detail.", "Use elegant black, red and ivory with clean light shapes and restrained tonal transitions.", "Treat a small shift in posture or eye direction as a dramatic event, using formal balance to sharpen comic timing."], ["SPY×FAMILY", "Spy x Family", "Tatsuya Endo", "スパイファミリー", "Use tidy ink contours, expressive geometric brows, precisely tailored folds and graphic blocks of shadow.", "Combine muted mint, warm cream and restrained red with a mid-century print palette.", "Give the composition the clarity of a vintage poster while letting subtly exaggerated faces convey dry situational humor."], ["その着せ替え人形は恋をする", "My Dress-Up Darling", "Shinichi Fukuda", "着せ恋", "Draw sparkling eyes, airy flyaway hair, polished nails and carefully observed stitching with varied fine lines.", "Use warm blush tones, bright pastel accents and soft daylight with delicate reflective details.", "Make the construction and drape of the specified clothing convincing, preserving the spontaneity of a candid smile."], ["五等分の花嫁", "The Quintessential Quintuplets", "Negi Haruba", "五等分", "Use smooth rounded facial lines, large clear irises, distinctive fringe shapes and broad organized groups of hair.", "Apply bright pastel harmonies, crisp shadow shapes and light-catching bands of color across the hair.", "Use subtle changes in eyelids, mouth and gesture to make each subject feel individually expressive."], ["らんま1/2", "Ranma 1/2", "Rumiko Takahashi", "らんま 高橋留美子", "Use buoyant rounded outlines, compact noses, glossy masses of black hair and elastic gesture drawing.", "Apply cheerful reds, turquoise and peach in loose transparent watercolor with uneven edges.", "Keep silhouettes uncluttered and allow springy body language and perfectly timed expressions to carry the comedy."], ["うる星やつら", "Urusei Yatsura", "Rumiko Takahashi", "高橋留美子", "Use lively curved pen strokes, wide expressive eyes and playful graphic accents with a vintage manga rhythm.", "Layer shifting rainbow hues, bright yellow and turquoise in translucent washes with visible brush edges.", "Arrange existing shapes with the breezy asymmetry of a colorful 1980s pop illustration."], ["NANA", "Nana", "Ai Yazawa", "ナナ 矢沢あい", "Draw long elegant silhouettes, fine brows, distinctive lashes and meticulously observed fashion details with lean ink lines.", "Combine black, muted rose and warm neutrals with selective jewel-like reflections and paper grain.", "Use editorial spacing, intimate glances and the precise placement of hands to suggest complicated relationships."], ["カードキャプターさくら", "Cardcaptor Sakura", "CLAMP", "CCさくら", "Use delicate tapered lines, layered sparkling eyes and graceful sweeping curves through hair and clothing.", "Blend translucent pink, pale gold and mint washes with floating points of paper-white light.", "Let decorative rhythms frame the subject without obscuring the expression, preserving a light, buoyant sense of movement."], ["美少女戦士セーラームーン", "Pretty Guardian Sailor Moon", "Naoko Takeuchi", "セーラームーン", "Use wispy hair strands, long luminous lashes, elongated gestures and fine, almost weightless ink contours.", "Build pearlescent layers of lilac, rose and midnight blue with tiny opaque white highlights.", "Balance dreamy open space and sweeping diagonal movement like a hand-painted romantic shojo title page."], ["ベルサイユのばら", "The Rose of Versailles", "Riyoko Ikeda", "ベルばら 池田理代子", "Draw highly expressive elongated eyes, sculpted curls and ornate textures with dramatic alternation between fine lines and ink black.", "Use rich scarlet, antique gold and powder blue in romantic layered washes.", "Emphasize theatrical emotion through sweeping silhouettes and carefully staged contrasts of light and dark."], ["フルーツバスケット", "Fruits Basket", "Natsuki Takaya", "フルバ", "Use soft tapered contours, gently pointed chins, translucent eyes and loose strands of hair with sparse interior marks.", "Keep a tender palette of warm creams and pale botanical colors with diffuse highlights.", "Allow quiet spacing and slightly hesitant hand gestures to express emotional vulnerability and warmth."], ["夏目友人帳", "Natsume's Book of Friends", "Yuki Midorikawa", "夏目", "Use loose fine ink, gently angular faces, soft fabric creases and faintly uneven hand-drawn edges.", "Apply misty greens, pale blue and faded amber in thin watercolor, allowing colors to pool at the edges.", "Place the figure within calm breathing space and evoke a fleeting, slightly uncanny seasonal stillness."], ["3月のライオン", "March Comes in Like a Lion", "Chica Umino", "三月のライオン 羽海野チカ", "Build forms from soft looping pen strokes, delicate facial marks and densely observed everyday textures.", "Layer warm pools of household color against cool watercolor shadows and broken white highlights.", "Let intimate framing and changes in line density evoke the contrast between companionship and solitude."], ["よつばと！", "Yotsuba&!", "Kiyohiko Azuma", "よつば あずまきよひこ", "Contrast clear, economical character outlines with precise observational detail in everyday objects and perspective.", "Use fresh greens, sunlit whites and gentle reflected colors with a bright natural finish.", "Find humor in the timing of an ordinary gesture, preserving a candid sense of scale and place."], ["MONSTER", "Monster", "Naoki Urasawa", "モンスター 浦沢直樹", "Use measured pen contours, individual facial anatomy, subtle under-eye lines and restrained patches of hatching.", "Work with muted European street colors, warm gray and low-key amber light in a lightly weathered print texture.", "Frame each expression like a quiet suspense film, giving unusual importance to the direction of the eyes."], ["うずまき", "Uzumaki", "Junji Ito", "伊藤潤二", "Use unnervingly precise facial outlines, concentric hatch marks and dense repeated textures that gradually overwhelm clean surfaces.", "Keep a near-monochrome ink foundation with sickly green and rusty red washes and stark unpainted highlights.", "Turn visual repetition and controlled stillness into mounting unease without adding new subjects or changing the requested anatomy."]].map(([name,title,author,alias,ink,color,composition],index)=>{
  const styleDetail=index===0?"[STYLE]\nA full-color manga illustration faithful to Kohei Horikoshi's original My Hero Academia manga art style, capturing the distinctive aesthetic of a Japanese shonen manga color frontispiece.\n\nHighly expressive ink linework, dynamic and varied line weight, distinctive rounded facial features, intricately detailed hair contours, bold graphic shadows, precise cross-hatching, and richly textured hand-drawn details.\n\nVibrant yet harmonious colors, striking contrasts, dramatic lighting, and an energetic editorial composition influenced by both Japanese shonen manga and American superhero comics.\n\nExpressive facial acting, exaggerated yet anatomically convincing proportions, carefully articulated hands, and a strong sense of three-dimensional volume.\n\nPreserve the authentic sensibility of an original My Hero Academia manga color spread.\nNot anime screenshot style, not photorealistic, not overly glossy, and not generic anime art.":`[STYLE]
A full-color manga illustration faithful to the original manga art of ${title} by ${author}, capturing the distinctive aesthetic of a Japanese manga color frontispiece.

${ink}

${color}

${composition}

Preserve the character design, clothing, pose and setting specified in the prompt. Retain the hand-drawn finish of a printed ${title} color spread.
Not anime screenshot style, not photorealistic, not overly glossy, and not generic anime art.`;
  return {name,author,search:[name,title,author,alias].join(' '),key:'style',data:{values:{style:'',styleDetail,styleLora:false,qualityBlocks:[]},people:[]}}
 });
 const panel=document.createElement('div');panel.id='parts';
 panel.innerHTML=`<style>
 #parts{margin:14px 0 20px}
 #parts .ptop,.pbar,#partDialog .ptop{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 #parts .ptop b,#partDialog .ptop b{margin-right:auto}
 #parts .pgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
 #parts button,.pbar button,#partDialog button{font:inherit;font-size:13px;min-height:40px;cursor:pointer;border:1px solid var(--line,#645560);background:transparent;color:inherit;border-radius:10px;padding:6px 9px}
 #parts .pgrid button{padding:9px;text-align:left;min-width:0;background:#a790b00d}
 #parts .pgrid strong,#parts .pgrid small,#partDialog small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #parts .pgrid small{margin-top:5px;font-size:12px;opacity:.76}
 #parts .pgrid [data-on=true],.pbar [aria-pressed=true]{border-color:#b9914f;background:#b9914f16}
 #parts .pgrid [data-active=true]{outline:2px solid #df667e}
 #parts .hint,#partDialog .hint{font-size:13px;line-height:1.6;margin:6px 0}
 #parts .go,#partDialog .go{background:#ad364f;color:white;border-color:transparent}
 .pbar{margin:7px 0 16px;gap:4px}
 .pbar button[hidden]{display:none}
 .pbar button{flex:1;min-height:44px;padding:5px 3px;white-space:nowrap}
 .pbar button:disabled,#partDialog button:disabled{opacity:.42;cursor:default}
 .pbar [data-save]{color:var(--gold)}
 #partDialog{width:min(94vw,460px);max-height:82dvh;overflow:auto;margin:auto;background:var(--card,#221e27);color:inherit;border:1px solid var(--line,#625766);border-radius:16px;padding:18px}
 #partDialog::backdrop{background:#0b0712bb}
 #partDialog .item{border-top:1px solid #8884;padding:12px 0;overflow-wrap:anywhere}
 #partDialog .sample{white-space:pre-wrap;overflow:auto;max-height:24vh;overflow-wrap:anywhere;font-size:14px;padding:10px;margin:8px 0;background:#998ca518;border-radius:9px}
 #partDialog input[type=text]{width:100%;margin:8px 0;font-size:16px}
 #partDialog label.choice{display:flex;align-items:center;gap:12px;min-height:44px}
 #partDialog input[type=checkbox]{width:19px;height:19px}
 #partDialog [role=status]{font-size:13px;color:var(--gold)}
 </style>
 <div class="ptop"><b>パーツを編集</b><span id="lock-count"></span></div>
 <p class="hint">編集したいパーツをタップ。入力欄の下で固定・保存できます。</p>
 <div class="pgrid"></div>
 <div class="ptop"><button id="part-base">基本の4つを固定</button><button id="part-clear">全解除</button><button class="go" id="part-shuffle">まとめて変更</button></div>
 <p class="hint">基本の4つは画風・人物・外見・光です。</p>`;
 $('#t3-request-label').before(panel);
 const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='btn small';shortcut.textContent='パーツ一覧 ↓';
 $('#ux-make').parentElement.after(shortcut);shortcut.style.marginTop='10px';
 shortcut.onclick=()=>{if(state.mode!=='t3')switchMode('t3');panel.scrollIntoView({block:'center'})};
 const charLabel=document.createElement('div');charLabel.className='lbl';charLabel.textContent='人物・キャラクター';$('#t3-add-character').parentElement.before(charLabel);
 const dialog=document.createElement('dialog');dialog.id='partDialog';document.body.append(dialog);
 const rows={},list=()=>store.get(K.parts,[]),note=s=>{if(dialog.open)dialog.querySelector('[role=status]').textContent=s;else toast(s)};
 function read(k,t=state.t3){
  const [,fields,sub]=defs[k],pick=(o,fs)=>Object.fromEntries(fs.map(f=>[f,o[f]??'']));
  const people=sub.length?t.people.map(p=>pick(p,sub)):[];
  return copy({values:pick(t,fields),people:k==='character'||people.some(p=>Object.values(p).some(Boolean))?people:[]})
 }
 function put(t,k,data){
  const [,fields,sub]=defs[k],{values,people}=copy(data);
  for(const f of fields)t[f]=values[f];
  if(k==='character'){
   if(t.people.length!==people.length&&keys.some(x=>x!=='character'&&defs[x][2].length&&read(x,t).people.length))throw Error('人物数が異なります。人物別の指定を保護するため変更できません');
   t.people=people.map((p,i)=>({...t.people[i],...p}));
  }else if(sub.length){
   if(people.length&&people.length!==t.people.length)throw Error('人物数が違います');
   t.people.forEach((p,i)=>sub.forEach(f=>p[f]=people[i]?.[f]||''))
  }
 }
 function validate(items){
  if(!Array.isArray(items)||items.length>1000)throw Error('テンプレート件数が不正です');
  for(const a of items){
   if(!a||!keys.includes(a.key)||typeof a.name!=='string'||typeof a.id!=='string'||!Array.isArray(a.data?.people))throw Error('テンプレートが不正です');
   const t=freshT3(),[,fs,sub]=defs[a.key],v=a.data.values;
   if(!v||fs.some(f=>typeof v[f]!==typeof t[f]||Array.isArray(v[f])!==Array.isArray(t[f]))||
    a.data.people.some(p=>!p||Object.keys(p).some(f=>!sub.includes(f))||sub.some(f=>typeof p[f]!=='string'||p[f].length>4000)))throw Error('テンプレート形式が不正です');
   if(v.charas?.some(x=>typeof x!=='string'))throw Error('人物タグが不正です');
   T3V6.validate(v);
  }
  return items
 }
 let saved=list();
 function refresh(){saved=list();update()}
 const sample=data=>{
  const text=v=>typeof v==='string'?v:Array.isArray(v)?v.map(x=>x.text||x).join('、'):v===true?'LoRA':'';
  const lines=Object.values(data.values).map(text).filter(Boolean);
  data.people.forEach((p,i)=>{const parts=[...new Set(Object.entries(p).filter(([k])=>k!=='id').map(([,v])=>text(v)).filter(Boolean))];if(parts.length)lines.push('人物'+(i+1)+'　'+parts.join(' / '))});
  return lines.join('\n')
 };
 function update(){
  const locks=keys.filter(locked);
  $('#lock-count').textContent='固定 '+locks.length+' / 9';
  for(const k of keys){
   const on=locked(k),r=rows[k],count=saved.filter(a=>a.key===k).length;
   r.lock.textContent=on?'🔒 解除':'固定する';r.lock.setAttribute('aria-pressed',String(on));
   r.jump.dataset.on=on;r.jump.firstChild.textContent=(on?'🔒 ':'')+defs[k][0];
   r.jump.lastChild.textContent=sample(read(k)).replace(/\n/g,' · ')||(on?'空欄で固定':'＋ 入力');
   r.load.textContent='呼び出す '+count;r.load.hidden=!count;r.roll.hidden=on||count<2;
   r.save.disabled=!sample(read(k));r.save.textContent='保存';
   for(const f of defs[k][1]){const el=$('#t3-'+f);if(el)el.disabled=on}
   for(const f of defs[k][2])document.querySelectorAll('[data-person-field="'+f+'"]').forEach(el=>el.disabled=on)
  }
  document.querySelectorAll('[data-t3-quality]').forEach(el=>el.disabled=locked('style'));
  document.querySelectorAll('[data-person-remove],#t3-add-character,#t3-library,#t3-charaChips .x').forEach(el=>el.disabled=locked('character'));
  document.querySelectorAll('[data-person-move]').forEach(el=>el.disabled=locked('appearance'));
 }
 function setLocks(arr){
  UX.checkpoint();state.t3.locks=arr.join(',');held=null;render();note('固定設定を更新しました')
 }
 function apply(chosen){
  if(state.manualEdit)return note('自動版に切り替えてから実行してください。手動版は残ります。');
  const t=copy(state.t3);
  try{
   for(const a of chosen){
    if(locked(a.key))throw Error('固定中です');
    put(t,a.key,a.data)
   }
   for(const k of keys)if(locked(k)&&!same(read(k),read(k,t)))throw Error('固定欄に影響するため中止しました');
  }catch(e){return note(e.message)}
  UX.checkpoint();state.t3=t;syncT3UI();render();if(dialog.open)dialog.close();note('反映済み　'+chosen.map(x=>defs[x.key][0]+'「'+x.name+'」').join('、'))
 } function button(parent,label,fn,cls=''){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b
 }
 function tag(parent,kind,text,cls=''){
  const e=document.createElement(kind);e.textContent=text;e.className=cls;parent.append(e);return e
 }
 function open(title){
  dialog.replaceChildren();const top=tag(dialog,'div','','ptop');tag(top,'b',title);button(top,'閉じる',()=>dialog.close());
  const body=tag(dialog,'div','');tag(dialog,'div','').setAttribute('role','status');
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return body
 }
 function jump(k){
  const anchor=rows[k].anchor;
  for(const e of panel.querySelectorAll('[data-active]'))delete e.dataset.active;
  rows[k].jump.dataset.active=true;
  let a=anchor;while(a){if(a.tagName==='DETAILS')a.open=true;a=a.parentElement}
  requestAnimationFrame(()=>{anchor.scrollIntoView({block:'center'});anchor.animate?.([{outline:'2px solid #df667e'},{outline:'2px solid transparent'}],{duration:1300})})
 }
 function savePart(k){
  const data=read(k),name=defs[k][0],body=open(name+'を保存');
  const value=sample(data);
  if(!value){tag(body,'p','まだ入力がありません。先に'+name+'を入力してください。','hint');button(body,'入力欄へ',()=>{dialog.close();jump(k)},'go');return}
  tag(body,'div',value,'sample');
  const label=tag(body,'label','テンプレート名'),input=document.createElement('input');
  input.type='text';input.placeholder='例：'+({outfit:'白シャツとデニム',pose:'肩越しに振り返る',style:'漫画の扉絵'}[k]||name+' 01');input.maxLength=80;label.append(input);
  const b=button(body,'保存する',()=>{
   const title=input.value.trim();if(!title){note('名前を入力してください');input.focus();return}
   const all=list(),old=all.find(a=>a.key===k&&a.name===title);
   if(old&&!confirm('「'+title+'」を上書きしますか？'))return;
   if(old)old.data=data;else all.push({id:crypto.randomUUID(),key:k,name:title,data});
   try{if(!store.set(K.parts,validate(all)))return note('保存できませんでした');dialog.close();refresh();toast(name+'「'+title+'」を保存しました')}catch(e){note(e.message)}
  },'go');
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();b.click()}};
  input.focus()
 }
 function loadPart(k){
  const name=defs[k][0],body=open(name+'のテンプレート'),arr=list().filter(a=>a.key===k);
  if(!arr.length){tag(body,'p','保存済みの'+name+'はありません。入力した内容を保存すると、ここから呼び出せます。','hint');button(body,'今の'+name+'を保存',()=>savePart(k),'go');return}
  if(locked(k))tag(body,'p','固定中です。解除すると差し替えられます。','hint');
  for(const a of arr.reverse()){
   const item=tag(body,'div','','item');tag(item,'strong',a.name);tag(item,'div',sample(a.data)||'空欄','sample');
   const bar=tag(item,'div','','ptop');
   button(bar,'この内容を使う',()=>apply([a]),'go').disabled=locked(k);
   button(bar,'削除',()=>{if(confirm('「'+a.name+'」を削除しますか？')&&store.set(K.parts,list().filter(x=>x.id!==a.id))){refresh();loadPart(k)}})
  }
 }
 function choices(k){return list().filter(a=>a.key===k&&!same(a.data,read(k))&&(!a.data.people.length||k==='character'||a.data.people.length===state.t3.people.length))}
 function roll(ks){
  const chosen=[];
  for(const k of ks){
   const opts=choices(k);if(!opts.length)return note(defs[k][0]+'の別候補を保存してください');
   chosen.push(opts[Math.floor(Math.random()*opts.length)])
  }
  if(!chosen.length)return note('変更したいパーツを選んでください');
  apply(chosen)
 }
 for(const k of keys){
  const name=defs[k][0],jumpBtn=button(panel.querySelector('.pgrid'),'',()=>jump(k));
  jumpBtn.dataset.part=k;tag(jumpBtn,'strong','');tag(jumpBtn,'small','');
  const anchor=k==='character'?$('#t3-add-character'):$('#t3-'+k);
  const end=k==='character'?$('#ux-people'):k==='style'?$('#t3-styleDetail'):k==='camera'?$('#t3-layout'):anchor;
  const bar=document.createElement('div');bar.className='pbar';bar.dataset.for=k;
  end.after(bar);
  const lock=button(bar,'',()=>setLocks(keys.filter(x=>x===k?!locked(x):locked(x))));
  const save=button(bar,'保存',()=>savePart(k));save.dataset.save='';
  const load=button(bar,'',()=>loadPart(k));
  const random=button(bar,'別候補',()=>{if(choices(k).length)roll([k]);else loadPart(k)});
  button(bar,'一覧へ',()=>panel.scrollIntoView({block:'center'}));
  rows[k]={jump:jumpBtn,anchor,lock,save,load,roll:random}
 }
 const mangaButton=button($('#t3-style').parentElement,'漫画の画風を選ぶ（60作品）',()=>{
  const body=open('漫画の画風');
  const search=document.createElement('input');search.type='text';search.placeholder='作品名・略称・作画者で検索';search.setAttribute('aria-label',search.placeholder);body.append(search);
  const info=tag(body,'p','','hint'),items=tag(body,'div','');
  function drawList(){
   const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s×・☆!]/g,'');
   const terms=search.value.trim().split(/\s+/).map(norm);
   const matches=manga.filter(a=>terms.every(t=>norm(a.search).includes(t)));
   info.textContent=matches.length+' / 60作品　'+(locked('style')?'画風の固定を解除してから適用してください。':'作品名で英文を確認。適用すると画風・画風LoRA・品質指定を置き換えます。');
   items.replaceChildren();
   for(const a of matches){
    const item=tag(items,'div','','item'),detail=tag(item,'details','');
    const title=tag(detail,'summary',a.name);title.style.cursor='pointer';title.style.fontWeight='bold';
    tag(title,'small',a.author,'hint');
    tag(detail,'div',a.data.values.styleDetail,'sample');
    button(detail,'この画風を使う',()=>{apply([a]);if(!dialog.open)jump('style')},'go').disabled=locked('style')
   }
  }
  search.oninput=drawList;drawList()
 },'btn small gold');
 mangaButton.id='manga-styles';$('#t3-style').before(mangaButton);
 const shortcutManga=button(panel,'漫画の画風を選ぶ（60作品）',()=>mangaButton.click(),'go');
 shortcutManga.style.width='100%';panel.querySelector('.pgrid').after(shortcutManga);
 $('#part-base').onclick=()=>setLocks(keys.filter(k=>locked(k)||['style','character','appearance','light'].includes(k)));
 $('#part-clear').onclick=()=>setLocks([]);
 $('#part-shuffle').onclick=()=>{
  const body=open('まとめて変更'),checks=[];
  tag(body,'p','選んだパーツだけ、保存済みの別候補にランダムで差し替えます。','hint');
  keys.forEach(k=>{
   const n=choices(k).length,label=tag(body,'label','','choice'),input=document.createElement('input');
   input.type='checkbox';input.disabled=locked(k)||!n;label.append(input);
   tag(label,'span',defs[k][0]+'　'+(locked(k)?'🔒 固定中':n?n+' 候補':'別候補なし'));
   checks.push([k,input])
  });
  if(checks.some(([,el])=>!el.disabled))button(body,'選んだパーツを変更',()=>roll(checks.filter(([,el])=>el.checked).map(([k])=>k)),'go');
  else{tag(body,'p','例：衣装に「私服」と「スーツ」を保存すると、ここで衣装を選べます。','hint');button(body,'衣装の入力欄へ',()=>{dialog.close();jump('outfit')},'go')}
 };
 let held=null;
 function guard(){
  const t=state.t3;
  if(held?.target!==t){held={target:t,data:copy(t)};return false}
  let changed=false;
  for(const k of keys.filter(locked)){
   const before=read(k,held.data);
   if(!same(before,read(k))){
    if(defs[k][2].length&&t.people.length!==held.data.people.length){t.people=copy(held.data.people);t.charas=copy(held.data.charas)}
    if(k==='character'){t.charas=copy(held.data.charas);t.people=copy(held.data.people)}
    else put(t,k,before);
    changed=true
   }
  }
  if(keys.some(locked))held.data=copy(t);
  if(changed)toast('固定した部品は変更していません');
  return changed
 }
 const sync=syncT3UI,paint=render;
 syncT3UI=function(){guard();sync();update()};
 render=function(){if(guard())sync();paint();update()};
 window.addEventListener('storage',e=>{if(e.key===K.parts)refresh()});
 refresh();update();return {locked,validate,update}
})();
