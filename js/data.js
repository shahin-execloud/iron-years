/* Iron Years: exercise library, plan building blocks and every user-facing text, in English and Farsi.
   Rule: Farsi strings contain no Latin letters, English strings contain no Persian letters. */
'use strict';

/* id: [equipment, unit, English name, Farsi name, English cues, Farsi cues]
   equipment: bw | trx | kb | bar | barkb | band     unit: reps | each | s */
const EXD={
 trx_press:['trx','reps','Suspension chest press','پرس سینه با بند تعلیقی','Rigid plank from heels to head|Lower until your hands are beside your chest|Harder: walk your feet closer to the anchor','بدن مثل تخته‌ای سفت از پاشنه تا سر|پایین بروید تا دست‌ها کنار سینه باشند|سخت‌تر: پاها را به نقطه اتصال نزدیک‌تر کنید'],
 pushup:['bw','reps','Push-up','شنا سوئدی','Elbows about 45° from your body|Chest close to the floor every rep|Squeeze your glutes so your hips do not sag','آرنج‌ها حدود ۴۵ درجه از بدن|در هر تکرار سینه نزدیک زمین برسد|باسن را منقبض کنید تا لگن پایین نیفتد'],
 deficit_pu:['bw','reps','Deficit push-up on handles','شنا سوئدی عمیق روی دسته یا بلوک','Hands on two kettlebells or sturdy blocks|Sink your chest below your hands|Pause one second at the bottom','دست‌ها روی دو کتل‌بل یا دو بلوک محکم|سینه را پایین‌تر از دست‌ها ببرید|یک ثانیه در پایین مکث کنید'],
 trx_pushup:['trx','reps','Suspension push-up','شنا سوئدی با بند تعلیقی','Straps long, hands just above the floor|Lower slowly and control the wobble|Keep the straps from flaring out','بندها بلند، دست‌ها کمی بالاتر از زمین|آرام پایین بروید و لرزش را کنترل کنید|نگذارید بندها به بیرون باز شوند'],
 archer_pu:['bw','each','Archer push-up','شنا سوئدی کمانی','Wide hands, shift your weight to one arm|The straight arm only helps|Swap sides each rep','دست‌ها باز، وزن را روی یک دست ببرید|دست صاف فقط کمک می‌کند|در هر تکرار سمت را عوض کنید'],
 pp_pushup:['bw','reps','Pseudo-planche push-up','شنا سوئدی شبه‌پلانچ','Hands by your hips, fingers turned out|Lean forward over your hands|Keep your body hollow','دست‌ها کنار لگن، انگشتان رو به بیرون|بدن را روی دست‌ها به جلو متمایل کنید|بدن را کمی گرد و سفت نگه دارید'],
 oap_inc:['bw','each','One-arm push-up, hands raised','شنا سوئدی تک‌دست، دست روی سطح بلند','Feet wide, hand under your shoulder|Lower the surface as you improve|Brace hard and resist twisting','پاها باز، دست زیر شانه|با پیشرفت، ارتفاع را کم کنید|شکم را سفت کنید و جلوی چرخش را بگیرید'],
 wall_pu:['bw','reps','Wall push-up','شنا سوئدی دیواری','Hands on the wall at chest height|Body straight from heels to head|Step further back to make it harder','دست‌ها روی دیوار هم‌سطح سینه|بدن صاف از پاشنه تا سر|برای سخت‌تر شدن عقب‌تر بایستید'],
 inc_pu:['bw','reps','Incline push-up on a bench or table','شنا سوئدی شیب‌دار روی نیمکت یا میز','Use something sturdy that will not slide|Chest to the edge every rep|Use a lower surface as you get stronger','از وسیله‌ای محکم که سُر نخورد استفاده کنید|در هر تکرار سینه به لبه برسد|با قوی‌تر شدن، سطح پایین‌تری انتخاب کنید'],
 band_press:['band','reps','Band chest press','پرس سینه با کش','Anchor the band behind you at chest height|Press forward until your arms are straight|Return slowly, elbows about 45°','کش را پشت سر هم‌سطح سینه ببندید|به جلو فشار دهید تا دست‌ها صاف شوند|آرام برگردید، آرنج‌ها حدود ۴۵ درجه'],
 hk_press:['kb','each','Half-kneeling weight press','پرس وزنه نیم‌زانو','Squeeze the glute of the knee on the floor|Press up in a slight arc, arm by your ear|Lower slowly to the shoulder','باسنِ سمتِ زانوی روی زمین را منقبض کنید|در یک قوس ملایم بالا ببرید، بازو کنار گوش|آرام تا شانه پایین بیاورید'],
 pike_pu:['bw','reps','Pike push-up','شنا پایک','Hips high, head travels in front of your hands|Elbows track forward, not out|Touch your head down lightly','لگن بالا، سر جلوتر از دست‌ها پایین می‌آید|آرنج‌ها رو به جلو، نه به طرفین|سر را آرام به زمین برسانید'],
 dbl_press:['kb','reps','Double weight press','پرس با دو وزنه','Ribs down, glutes tight|Weights finish over your shoulders|Two seconds on the way down','دنده‌ها پایین، باسن سفت|وزنه‌ها بالای شانه‌ها تمام شوند|پایین آوردن در دو ثانیه'],
 pike_elev:['bw','reps','Feet-raised pike push-up','شنا پایک با پای بالا','Feet on a box, hips over your hands|The more upright, the harder|Full range if you can','پاها روی جعبه، لگن بالای دست‌ها|هرچه عمودی‌تر، سخت‌تر|اگر می‌توانید دامنه کامل'],
 bu_press:['kb','each','Bottoms-up kettlebell press','پرس کتل‌بل وارونه','Crush the handle, bell upside down|Wrist straight, forearm upright|Slow and controlled','دسته را محکم فشار دهید، کتل‌بل وارونه|مچ صاف، ساعد عمودی|آرام و کنترل‌شده'],
 hspu_neg:['bw','reps','Wall handstand push-up, slow lowering','شنا بالانس کنار دیوار، فقط پایین آمدن','Kick up to the wall|Lower for 4–5 seconds|Come down safely between reps','کنار دیوار بالانس بروید|در ۴ تا ۵ ثانیه پایین بیایید|بین تکرارها با احتیاط پایین بیایید'],
 hspu:['bw','reps','Wall handstand push-up','شنا بالانس کنار دیوار','Hands shoulder-width, head and hands form a triangle|Press up through your shoulders|Use a cushion under your head','دست‌ها به عرض شانه، سر و دست‌ها مثلث بسازند|با قدرت شانه‌ها بالا بروید|زیر سر بالشتک بگذارید'],
 pike_inc:['bw','reps','Incline pike push-up on a bench','شنا پایک شیب‌دار روی نیمکت','Hips high, arms and body in one line|Lower your head towards the bench edge|A gentle start for overhead strength','لگن بالا، دست‌ها و تنه در یک خط|سر را به سمت لبه نیمکت پایین ببرید|شروعی ملایم برای قدرت بالای سر'],
 band_ohp:['band','reps','Band overhead press','پرس بالای سر با کش','Stand on the band, hands at your shoulders|Press up until your arms are straight|Ribs down, do not lean back','روی کش بایستید، دست‌ها کنار شانه|به بالا فشار دهید تا دست‌ها صاف شوند|دنده‌ها پایین، به عقب خم نشوید'],
 trx_row:['trx','reps','Suspension row','زیربغل با بند تعلیقی','Body rigid, pull your chest to your hands|Lead with the elbows, shoulders down|Harder: walk your feet forward','بدن سفت، سینه را به دست‌ها برسانید|با آرنج‌ها بکشید، شانه‌ها پایین|سخت‌تر: پاها را جلوتر ببرید'],
 trx_row_p:['trx','reps','Suspension row with a 2-second squeeze','زیربغل با بند تعلیقی و ۲ ثانیه مکث','Pause with your hands by your ribs|Full stretch at the bottom|Three seconds on the way down','با دست‌ها کنار دنده‌ها مکث کنید|در پایین کشش کامل|پایین آمدن در سه ثانیه'],
 gorilla:['kb','each','Gorilla row','زیربغل گوریلا با وزنه','Hinge, weights between your feet|Row one while pressing the other into the floor|No twisting','خم شوید، وزنه‌ها بین پاها|یکی را بکشید و دیگری را به زمین فشار دهید|بدون چرخش تنه'],
 trx_archer:['trx','each','Suspension archer row','زیربغل کمانی با بند تعلیقی','One arm pulls, the other stays straight to the side|Body square to the anchor|Swap sides','یک دست می‌کشد، دست دیگر صاف به پهلو|بدن رو به نقطه اتصال|سمت‌ها را عوض کنید'],
 trx_1row:['trx','each','Suspension one-arm row','زیربغل تک‌دست با بند تعلیقی','Hold both handles in one hand|Resist twisting|Pull to your ribs','هر دو دسته را با یک دست بگیرید|جلوی چرخش را بگیرید|تا دنده‌ها بکشید'],
 trx_row_fe:['trx','reps','Feet-raised suspension row','زیربغل با بند تعلیقی و پای بالا','Feet on a box, body flat|Chest to your hands|Two-second squeeze','پاها روی جعبه، بدن افقی|سینه به دست‌ها|دو ثانیه مکث'],
 door_row:['bw','reps','Towel door row','زیربغل با حوله و در','Loop a towel round both handles of a closed, sturdy door|Lean back with straight arms, feet close to the door|Pull your chest to the door','حوله را دور هر دو دستگیره یک در محکم و بسته بیندازید|با دست‌های صاف به عقب تکیه کنید، پاها نزدیک در|سینه را به در برسانید'],
 band_row:['band','reps','Band row','زیربغل با کش','Anchor the band at chest height, or loop it round your feet while sitting|Pull your elbows back past your ribs|Squeeze your shoulder blades, return slowly','کش را هم‌سطح سینه ببندید یا نشسته دور پاها بیندازید|آرنج‌ها را از کنار دنده‌ها به عقب بکشید|کتف‌ها را به هم فشار دهید و آرام برگردید'],
 table_row:['bw','reps','Under-table row','زیربغل زیر میز','Only under a heavy, sturdy table|Grip the edge, body straight, heels down|Pull your chest up to the edge','فقط زیر میزی سنگین و محکم|لبه را بگیرید، بدن صاف، پاشنه‌ها روی زمین|سینه را تا لبه بالا بکشید'],
 kb_row:['kb','each','One-arm weight row','زیربغل تک‌دست با وزنه','Free hand on a bench or your knee, flat back|Pull the weight to your hip|Lower slowly to a full stretch','دست آزاد روی نیمکت یا زانو، کمر صاف|وزنه را به سمت لگن بکشید|آرام تا کشش کامل پایین بیاورید'],
 table_row_fe:['bw','reps','Feet-raised table row','زیربغل زیر میز با پای بالا','Feet on a chair, body flat|Chest to the edge|Pause one second at the top','پاها روی صندلی، بدن افقی|سینه تا لبه میز|یک ثانیه در بالا مکث کنید'],
 scap_neg:['bar','reps','Shoulder-blade pull-ups and slow lowering','بارفیکس کتف و پایین آمدن آهسته','From a dead hang, pull your shoulders down without bending your arms|Then jump to the top and lower for 5 seconds|Count each lowering as a rep','از آویزان کامل، بدون خم کردن آرنج شانه‌ها را پایین بکشید|سپس به بالا بپرید و در ۵ ثانیه پایین بیایید|هر پایین آمدن یک تکرار است'],
 chinup:['bar','reps','Chin-up','بارفیکس دست‌برعکس','Palms facing you, full hang at the bottom|Chest towards the bar|No swinging','کف دست‌ها رو به شما، در پایین کامل آویزان|سینه به سمت میله|بدون تاب خوردن'],
 pullup:['bar','reps','Pull-up','بارفیکس','Palms away, start from a full hang|Drive your elbows down to your ribs|Chin over the bar','کف دست‌ها رو به جلو، از آویزان کامل شروع کنید|آرنج‌ها را به سمت دنده‌ها پایین بکشید|چانه از میله بالاتر برود'],
 pullup_w:['barkb','reps','Weighted pull-up','بارفیکس با وزنه','Hold the weight between your feet or use a belt|Same strict form|Full hang every rep','وزنه را بین پاها بگیرید یا از کمربند استفاده کنید|همان فرم دقیق|هر تکرار از آویزان کامل'],
 archer_pull:['bar','each','Archer pull-up','بارفیکس کمانی','Wide grip, pull towards one hand|The other arm straightens along the bar|Swap sides','دست‌ها باز، به سمت یک دست بالا بروید|دست دیگر روی میله صاف می‌شود|سمت‌ها را عوض کنید'],
 oapu_neg:['bar','each','One-arm pull-up, slow lowering','بارفیکس تک‌دست، فقط پایین آمدن','Jump or pull to the top|Lower on one arm for 3–5 seconds|Other hand free or on your wrist','بپرید یا با دو دست بالا بروید|با یک دست در ۳ تا ۵ ثانیه پایین بیایید|دست دیگر آزاد یا روی مچ'],
 trx_ypull:['trx','reps','Suspension overhead pull','کشش بالای سر با بند تعلیقی','Arms finish overhead, a little apart|Lean back further to make it harder|Shoulders down','دست‌ها در پایان بالای سر و کمی باز از هم|برای سخت‌تر شدن بیشتر به عقب تکیه کنید|شانه‌ها پایین'],
 trx_kpull:['trx','reps','Suspension kneeling pull-up','بارفیکس زانو با بند تعلیقی','Kneel under the anchor, arms overhead|Pull up using as little leg as you can|Lower slowly','زیر نقطه اتصال زانو بزنید، دست‌ها بالای سر|با کمترین کمک پا بالا بکشید|آرام پایین بیایید'],
 trx_kpull1:['trx','each','Suspension kneeling one-arm pull-up','بارفیکس زانو تک‌دست با بند تعلیقی','One arm does the work|Resist twisting|Slow lowering','یک دست کار را انجام می‌دهد|جلوی چرخش را بگیرید|پایین آمدن آرام'],
 ytw:['bw','reps','Lying three-angle arm raise','بالا آوردن دست‌ها در سه زاویه، خوابیده','Lie face down, thumbs up|Raise your arms forward and wide, then out to the sides, then with bent elbows: that is one rep|Squeeze your shoulder blades, neck relaxed','رو به زمین دراز بکشید، شست‌ها رو به بالا|دست‌ها را اول کج رو به جلو، بعد به پهلو، بعد با آرنج خم بالا بیاورید: این یک تکرار است|کتف‌ها را به هم فشار دهید، گردن شل'],
 band_pulldown:['band','reps','Band pulldown','کشش از بالا با کش','Anchor the band high on a door or bar|Kneel or sit, pull your elbows down to your ribs|Control the return','کش را بالای در یا میله ببندید|زانو بزنید یا بنشینید و آرنج‌ها را تا دنده‌ها پایین بکشید|برگشت را کنترل کنید'],
 floor_pd:['bw','reps','Floor pulldown','کشش از بالا روی زمین','Lie face down, arms overhead, hands just off the floor|Pull your elbows to your ribs and squeeze for 2 seconds|Reach long again','رو به زمین، دست‌ها بالای سر و کمی بالاتر از زمین|آرنج‌ها را تا دنده‌ها بکشید و ۲ ثانیه منقبض کنید|دوباره دست‌ها را بلند بکشید'],
 kb_pullover:['kb','reps','Floor pullover with a weight','پول‌اوور روی زمین با وزنه','Lie on your back, weight held over your chest|Lower it behind your head with soft elbows|Pull it back over your chest','به پشت دراز بکشید، وزنه بالای سینه|با آرنج‌های کمی خم پشت سر پایین ببرید|دوباره بالای سینه برگردانید'],
 towel_iso:['bw','s','Towel pulldown hold','نگه داشتن کشش با حوله','Hold a towel overhead, hands wide|Pull it apart hard and drive your elbows down|Hold the hardest squeeze you can','حوله را بالای سر با دست‌های باز بگیرید|محکم از دو طرف بکشید و آرنج‌ها را پایین بیاورید|سخت‌ترین انقباض ممکن را نگه دارید'],
 door_row_high:['bw','reps','High towel door row','زیربغل از بالا با حوله و در','Knot a towel and shut it in the top of a sturdy door, hinge side|Lean back, pull up and towards the door|Elbows drive down to your ribs','حوله‌ای را گره بزنید و بالای یک در محکم، سمت لولا، لای در ببندید|به عقب تکیه کنید و به بالا و سمت در بکشید|آرنج‌ها به سمت دنده‌ها پایین بیایند'],
 goblet:['kb','reps','Goblet squat, 3 seconds down','اسکوات گابلت، ۳ ثانیه پایین','Weight at your chest, elbows inside your knees|Three seconds down|Knees follow your toes','وزنه جلوی سینه، آرنج‌ها داخل زانوها|سه ثانیه پایین|زانوها هم‌راستای پنجه‌ها'],
 trx_bss:['trx','each','Split squat, back foot in the strap','اسکوات بلغاری، پای عقب در بند تعلیقی','Long stride, chest slightly forward|Front knee travels forward|Hold a weight to make it harder','گام بلند، سینه کمی جلو|زانوی جلو به جلو می‌رود|برای سخت‌تر شدن وزنه بگیرید'],
 dfs:['kb','reps','Double weight front squat','اسکوات جلو با دو وزنه','Weights at your shoulders, elbows down|Sit between your hips|Drive up through the whole foot','وزنه‌ها کنار شانه، آرنج‌ها پایین|بین ران‌ها بنشینید|با تمام کف پا بلند شوید'],
 trx_pistol:['trx','each','Strap-assisted single-leg squat','اسکوات تک‌پا با کمک بند تعلیقی','Hold the handles, one leg forward|Use your arms only as needed|Less help over time','دسته‌ها را بگیرید، یک پا جلو|فقط به اندازه لازم از دست کمک بگیرید|به مرور کمک را کم کنید'],
 skater:['bw','each','Skater squat','اسکوات اسکیت‌باز','Back knee lowers to touch a cushion|Arms forward for balance|Hold a light weight to make it harder','زانوی عقب آرام به بالشتک برسد|دست‌ها برای تعادل جلو|برای سخت‌تر شدن وزنه سبک بگیرید'],
 pistol_box:['bw','each','Single-leg squat to a box','اسکوات تک‌پا تا روی جعبه','Sit to a low box on one leg|Use a lower box over time|Stand without rocking','با یک پا روی جعبه کوتاه بنشینید|به مرور جعبه کوتاه‌تر|بدون تاب برداشتن بلند شوید'],
 pistol:['bw','each','Pistol squat','پیستول اسکوات','Full depth on one leg|Arms forward, free leg straight|Control the bottom','عمق کامل روی یک پا|دست‌ها جلو، پای آزاد صاف|پایین حرکت را کنترل کنید'],
 kb_pistol:['kb','each','Weighted pistol squat','پیستول اسکوات با وزنه','Hold a weight at your chest as a counterweight|Full depth|Slow lowering','وزنه را جلوی سینه برای تعادل بگیرید|عمق کامل|پایین آمدن آرام'],
 chair_sq:['bw','reps','Sit-to-stand from a chair','نشست و برخاست از صندلی','Feet hip-width, arms crossed or forward|Lower slowly until you touch the seat|Stand up without using your hands','پاها به عرض لگن، دست‌ها ضربدری یا رو به جلو|آرام پایین بیایید تا به صندلی برسید|بدون کمک دست بلند شوید'],
 bw_sq:['bw','reps','Bodyweight squat, 3 seconds down','اسکوات با وزن بدن، ۳ ثانیه پایین','Feet shoulder-width, toes slightly out|Three seconds down to a comfortable depth|Drive up through the whole foot','پاها به عرض شانه، پنجه‌ها کمی به بیرون|سه ثانیه تا عمق راحت پایین بروید|با تمام کف پا بلند شوید'],
 band_squat:['band','reps','Band squat','اسکوات با کش','Stand on the band, hands at your shoulders|Sit back and down|Stand tall against the band','روی کش بایستید، دست‌ها کنار شانه|به عقب و پایین بنشینید|در برابر کش صاف بایستید'],
 split_sq:['bw','each','Split squat','اسکوات پای جدا','Long stance, hold a wall for balance if needed|Back knee lowers towards the floor|Push through the front foot','گام بلند؛ در صورت نیاز دیوار را بگیرید|زانوی عقب به سمت زمین پایین می‌رود|با پای جلو به بالا هل دهید'],
 bss:['bw','each','Bulgarian split squat, back foot on a chair','اسکوات بلغاری، پای عقب روی صندلی','Back foot on a chair, front foot well forward|Lower until your front thigh is level|Hold a weight to make it harder','پای عقب روی صندلی، پای جلو به اندازه کافی جلو|پایین بروید تا ران جلو موازی زمین شود|برای سخت‌تر شدن وزنه بگیرید'],
 kb_dl:['kb','reps','Weight deadlift','ددلیفت با وزنه','Push your hips back, shins nearly upright|Flat back|Stand tall and squeeze your glutes','لگن را به عقب ببرید، ساق‌ها تقریباً عمودی|کمر صاف|صاف بایستید و باسن را منقبض کنید'],
 sl_rdl:['kb','each','Single-leg deadlift with a weight','ددلیفت تک‌پا با وزنه','Hips level with the floor|Reach the weight down and feel the back of your thigh stretch|Lower slowly','لگن موازی زمین|وزنه را پایین ببرید و کشش پشت ران را حس کنید|آرام پایین بیایید'],
 dbl_rdl:['kb','reps','Two-weight Romanian deadlift','ددلیفت رومانیایی با دو وزنه','Weights by your sides|Hinge until the back of your thighs is fully stretched|Three seconds down','وزنه‌ها کنار بدن|تا کشش کامل پشت ران خم شوید|سه ثانیه پایین'],
 sl_rdl2:['kb','each','Single-leg deadlift, weight in each hand','ددلیفت تک‌پا، وزنه در هر دست','Heavier, same strict form|Stand on a small step for extra stretch|Pause at the bottom','سنگین‌تر، با همان فرم دقیق|برای کشش بیشتر روی سکوی کوتاه بایستید|در پایین مکث کنید'],
 dbl_rdl_def:['kb','reps','Romanian deadlift standing on a step','ددلیفت رومانیایی روی پله','Stand on a plate or step|Extra range at the bottom|Neutral spine throughout','روی صفحه یا پله بایستید|دامنه بیشتر در پایین|ستون فقرات در تمام حرکت صاف'],
 hip_bridge:['bw','reps','Glute bridge','پل باسن','Lie on your back, heels near your hips|Push through your heels and lift your hips|Squeeze for one second at the top','به پشت دراز بکشید، پاشنه‌ها نزدیک باسن|با فشار پاشنه‌ها لگن را بالا ببرید|یک ثانیه در بالا منقبض کنید'],
 good_am:['bw','reps','Bodyweight hip hinge','خم شدن از لگن با وزن بدن','Hands on your hips, or a broomstick along your back|Push your hips back, flat back, soft knees|Stand tall by squeezing your glutes','دست‌ها روی لگن، یا یک چوب جارو در امتداد کمر|لگن را عقب ببرید، کمر صاف، زانوها کمی خم|با انقباض باسن صاف بایستید'],
 band_gm:['band','reps','Band hip hinge','خم شدن از لگن با کش','Stand on the band, hold it at your shoulders|Push your hips back, flat back|Stand tall by squeezing your glutes','روی کش بایستید و آن را کنار شانه بگیرید|لگن را عقب ببرید، کمر صاف|با انقباض باسن صاف بایستید'],
 sl_bridge:['bw','each','Single-leg glute bridge','پل باسن تک‌پا','One foot down, other leg straight|Lift your hips level, no twisting|Pause at the top','یک پا روی زمین، پای دیگر صاف|لگن را صاف بالا ببرید، بدون چرخش|در بالا مکث کنید'],
 sl_rdl_bw:['bw','each','Single-leg hinge, bodyweight','خم شدن تک‌پا با وزن بدن','Touch a wall or chair for balance at first|Hinge until you feel the back of your thigh stretch|Hips stay level','در ابتدا برای تعادل دیوار یا صندلی را لمس کنید|خم شوید تا کشش پشت ران را حس کنید|لگن صاف بماند'],
 hip_thrust1:['bw','each','Single-leg hip thrust, back on a sofa','هیپ تراست تک‌پا، پشت روی مبل','Upper back on the sofa edge|Drive through one heel until your hips are straight|Two-second squeeze at the top','بالای کمر روی لبه مبل|با فشار یک پاشنه لگن را کامل صاف کنید|دو ثانیه انقباض در بالا'],
 trx_curl:['trx','reps','Suspension hamstring curl','پشت ران با بند تعلیقی','Heels in the straps, hips up|Curl your heels to your glutes|Keep your hips high','پاشنه‌ها در بندها، لگن بالا|پاشنه‌ها را به سمت باسن بکشید|لگن را بالا نگه دارید'],
 trx_curl1:['trx','each','Single-leg suspension hamstring curl','پشت ران تک‌پا با بند تعلیقی','One heel in both straps|Hips stay level|Slow on the way out','یک پاشنه در هر دو بند|لگن صاف بماند|باز کردن آرام'],
 nordic_neg:['bw','reps','Nordic curl, slow lowering','نوردیک، فقط پایین آمدن','Anchor your feet under something solid|Lower as slowly as you can|Catch yourself with your hands','پاها را زیر چیزی محکم قفل کنید|تا جایی که می‌توانید آهسته پایین بروید|با دست‌ها خود را بگیرید'],
 nordic:['bw','reps','Nordic curl','نوردیک کامل','Lower under control|Pull back up with the back of your thighs|Hips straight throughout','با کنترل پایین بروید|با پشت ران به بالا برگردید|لگن در تمام حرکت صاف'],
 bridge_walk:['bw','reps','Bridge walk-out','پل باسن با قدم به بیرون','Start in a glute bridge|Walk your heels out a few small steps and back|Keep your hips high','از وضعیت پل باسن شروع کنید|پاشنه‌ها را با چند قدم کوچک دور و نزدیک کنید|لگن را بالا نگه دارید'],
 slider_curl:['bw','reps','Towel slide hamstring curl','پشت ران با حوله سُرخورنده','Heels on a towel on a smooth floor, hips up|Slide your heels in, then out slowly|Hips stay high','پاشنه‌ها روی حوله در زمین صاف، لگن بالا|پاشنه‌ها را جمع کنید و آرام باز کنید|لگن بالا بماند'],
 sl_slider:['bw','each','Single-leg towel slide curl','پشت ران تک‌پا با حوله','One heel on the towel, other leg up|Slow on the way out|Hips level','یک پاشنه روی حوله، پای دیگر بالا|آرام باز کنید|لگن صاف'],
 swing2:['kb','reps','Two-hand kettlebell swing','سوئینگ دو دست کتل‌بل','Hike the bell back between your legs|Snap your hips forward so the bell floats|Stand tall at the top, no leaning back','کتل‌بل را بین پاها به عقب ببرید|لگن را با ضرب جلو بدهید تا کتل‌بل شناور شود|در بالا صاف بایستید، بدون خم شدن به عقب'],
 swing1:['kb','each','One-arm kettlebell swing','سوئینگ یک دست کتل‌بل','Same hip snap|Resist twisting|Swap hands each set','همان ضربه لگن|جلوی چرخش را بگیرید|در هر ست دست را عوض کنید'],
 clean:['kb','each','Kettlebell clean','کلین کتل‌بل','Swing path close to your body|Bell rolls softly round your wrist|Pause at your shoulder','مسیر نزدیک بدن|کتل‌بل نرم دور مچ بچرخد|کنار شانه مکث کنید'],
 clean_press:['kb','each','Kettlebell clean and press','کلین و پرس کتل‌بل','Clean, pause, press|Use your legs to start if needed|Control the lowering','کلین، مکث، پرس|در صورت نیاز با پاها شروع کنید|پایین آوردن کنترل‌شده'],
 snatch:['kb','each','Kettlebell snatch','اسنچ کتل‌بل','Punch through at the top|Bell lands softly|Lock out overhead','در بالا دست را به بالا هل دهید|کتل‌بل نرم فرود بیاید|دست بالای سر قفل شود'],
 dbl_clean:['kb','reps','Double kettlebell clean','کلین با دو کتل‌بل','Bells close together|Hips drive, arms guide|Firm finish at the shoulders','کتل‌بل‌ها نزدیک هم|لگن نیرو می‌دهد، دست‌ها هدایت می‌کنند|پایان محکم کنار شانه'],
 sq_jump:['bw','reps','Squat jump','پرش اسکوات','Quarter squat, jump as high as you can|Land softly and reset|Quality over tiredness','یک‌چهارم اسکوات، تا جای ممکن بالا بپرید|نرم فرود بیایید و آماده شوید|کیفیت مهم‌تر از خستگی'],
 broad:['bw','reps','Broad jump','پرش طول','Swing your arms, jump forward far|Hold the landing for 2 seconds|Walk back and reset','دست‌ها را تاب دهید و تا جای ممکن جلو بپرید|فرود را ۲ ثانیه نگه دارید|برگردید و آماده شوید'],
 bound:['bw','each','Side bound','پرش جانبی','Push sideways off one leg|Land on the other leg|Hold the landing','با یک پا به پهلو هل دهید|روی پای دیگر فرود بیایید|فرود را نگه دارید'],
 sl_hop:['bw','each','Single-leg box hop','پرش تک‌پا روی جعبه','Low box first|Land quietly on one leg|Step down','اول با جعبه کوتاه|بی‌صدا روی یک پا فرود بیایید|با قدم پایین بیایید'],
 exp_inc:['bw','reps','Fast incline push-up','شنا سوئدی شیب‌دار سریع','Hands on a bench or worktop|Push hard and fast|Reset between reps','دست‌ها روی نیمکت یا میز آشپزخانه|محکم و سریع هل دهید|بین تکرارها آماده شوید'],
 exp_pu:['bw','reps','Explosive push-up','شنا سوئدی انفجاری','Push so your hands leave the floor|Reset each rep|Fast, not grindy','طوری هل دهید که دست‌ها از زمین جدا شوند|هر تکرار دوباره آماده شوید|سریع، نه با زور و کندی'],
 clap_pu:['bw','reps','Clap push-up','شنا سوئدی با کف زدن','Maximum height, quick clap|Land with soft elbows|Stop when you slow down','حداکثر ارتفاع، کف زدن سریع|با آرنج نرم فرود بیایید|وقتی کند شدید متوقف شوید'],
 deadbug:['bw','each','Dead bug','حشره مرده','Lower back pressed to the floor|Move the opposite arm and leg slowly|Breathe out fully','کمر به زمین چسبیده|دست و پای مخالف را آرام حرکت دهید|بازدم کامل'],
 bird_dog:['bw','each','Bird dog','سگ و پرنده','On hands and knees, back flat|Reach the opposite arm and leg long|Pause two seconds without wobbling','چهار دست و پا، کمر صاف|دست و پای مخالف را بکشید|دو ثانیه بدون لرزش مکث کنید'],
 back_ext:['bw','reps','Lying back extension','بالا آوردن سینه روی شکم','Lie face down, hands by your sides|Lift your chest a little, eyes to the floor|Lower slowly; a small range is fine','رو به زمین دراز بکشید، دست‌ها کنار بدن|سینه را کمی بالا بیاورید، نگاه به زمین|آرام پایین بیایید؛ دامنه کم کافی است'],
 plank:['bw','s','Front plank','پلانک','Elbows under your shoulders|Squeeze glutes and thighs, ribs down|Breathe steadily','آرنج‌ها زیر شانه‌ها|باسن و ران‌ها را منقبض کنید، دنده‌ها پایین|منظم نفس بکشید'],
 bodysaw:['trx','reps','Suspension body saw','اره بدن با بند تعلیقی','Forearm plank, feet in the straps|Rock back and forth from your shoulders|Hips level','پلانک ساعد، پاها در بندها|از شانه‌ها عقب و جلو بروید|لگن صاف'],
 walkout:['bw','reps','Inchworm walk-out','راه رفتن کرمی','Bend down, walk your hands out to a long plank|Walk them back without your hips sagging|Go further as you get stronger','خم شوید و با دست‌ها تا یک پلانک بلند جلو بروید|بدون افتادن لگن برگردید|با قوی‌تر شدن، دورتر بروید'],
 trx_pike:['trx','reps','Suspension pike','پایک با بند تعلیقی','Feet in the straps, push-up position|Lift your hips high, legs straight|Lower slowly','پاها در بندها، وضعیت شنا|لگن را بالا ببرید، پاها صاف|آرام پایین بیایید'],
 fallout:['trx','reps','Suspension fall-out','افتادن کنترل‌شده با بند تعلیقی','Lean into the straps with straight arms|Arms go overhead as you lean forward|Ribs down, no arching','با دست‌های صاف به بندها تکیه کنید|با رفتن به جلو دست‌ها بالای سر بروند|دنده‌ها پایین، کمر قوس برندارد'],
 hollow:['bw','s','Hollow-body hold','نگه داشتن بدن گرد','Lower back glued down|Arms and legs long|Small rocks if you like','کمر چسبیده به زمین|دست‌ها و پاها کشیده|اگر خواستید کمی تاب بخورید'],
 dragon_neg:['bw','reps','Dragon flag, slow lowering','پرچم اژدها، فقط پایین آمدن','Hold a heavy anchor behind your head|Lower your straight body slowly|Only as low as you can control','یک تکیه‌گاه سنگین پشت سر بگیرید|بدن صاف را آهسته پایین بیاورید|فقط تا جایی که کنترل دارید'],
 lsit:['bw','s','Seated leg-raise hold on handles','نگه داشتن پاها در هوا روی دسته یا صندلی','Hands on two kettlebells or sturdy chairs|Push your shoulders down, legs straight|Bend your knees if needed','دست‌ها روی دو کتل‌بل یا دو صندلی محکم|شانه‌ها را پایین فشار دهید، پاها صاف|در صورت نیاز زانوها را خم کنید'],
 sideplank:['bw','s','Side plank','پلانک پهلو','Elbow under your shoulder|Hips high, body straight|Knees down to make it easier','آرنج زیر شانه|لگن بالا، بدن صاف|برای آسان‌تر شدن زانوها روی زمین'],
 suitcase:['kb','s','One-hand carry','حمل یک‌دستی','One weight, walk tall|No leaning|Seconds for each side','یک وزنه، صاف راه بروید|کج نشوید|ثانیه برای هر سمت'],
 rackcarry:['kb','s','Shoulder carry','حمل وزنه کنار شانه','Weight held at your shoulder, ribs down|Slow walk|Seconds for each side','وزنه کنار شانه، دنده‌ها پایین|آهسته راه بروید|ثانیه برای هر سمت'],
 ohcarry:['kb','s','Overhead carry','حمل وزنه بالای سر','Arm locked overhead|Arm by your ear|Seconds for each side','دست بالای سر قفل|بازو کنار گوش|ثانیه برای هر سمت'],
 tgu:['kb','each','Turkish get-up','بلند شدن ترکی','Eyes on the weight throughout|Slow and careful|One each side counts as one','در تمام حرکت به وزنه نگاه کنید|آهسته و با دقت|یک بار هر سمت یک تکرار است'],
 copenhagen:['bw','s','Copenhagen side plank','پلانک پهلو کپنهاگی','Top leg on a bench|Hips high|Seconds for each side','پای بالا روی نیمکت|لگن بالا|ثانیه برای هر سمت'],
 bear_hold:['bw','s','Bear hold','نگه داشتن خرسی','Hands and toes down, knees just off the floor|Back flat, keep breathing|Hold still','دست‌ها و پنجه‌ها روی زمین، زانوها کمی بالاتر از زمین|کمر صاف، نفس بکشید|بی‌حرکت بمانید'],
 bear_crawl:['bw','s','Bear crawl','راه رفتن خرسی','Knees just off the floor|Small steps, opposite hand and foot|Hips stay level','زانوها کمی بالاتر از زمین|قدم‌های کوچک، دست و پای مخالف|لگن صاف بماند'],
 trx_curl_b:['trx','reps','Suspension biceps curl','جلو بازو با بند تعلیقی','Palms up, elbows high and still|Curl your hands to your forehead|Full stretch at the bottom','کف دست‌ها رو به بالا، آرنج‌ها بالا و ثابت|دست‌ها را تا پیشانی بکشید|کشش کامل در پایین'],
 hammer:['kb','reps','Hammer curl with a weight','جلو بازو چکشی با وزنه','Palms facing in|Full stretch at the bottom|No swinging','کف دست‌ها رو به هم|کشش کامل در پایین|بدون تاب دادن'],
 trx_curl_1:['trx','each','Suspension one-arm curl','جلو بازو تک‌دست با بند تعلیقی','Body side-on|Elbow high|Lower slowly','بدن از پهلو|آرنج بالا|آرام برگردید'],
 kb_curl_bu:['kb','each','Bottoms-up kettlebell curl','جلو بازو با کتل‌بل وارونه','Bell upside down|Squeeze the handle|Slow lowering','کتل‌بل وارونه|دسته را فشار دهید|پایین آوردن آرام'],
 door_curl:['bw','reps','Door-frame biceps curl','جلو بازو با چارچوب در','Hold the door frame, lean back|Pull yourself towards the frame|Lower slowly','چارچوب در را بگیرید و به عقب تکیه کنید|خود را به سمت چارچوب بکشید|آرام برگردید'],
 band_curl:['band','reps','Band biceps curl','جلو بازو با کش','Stand on the band|Elbows by your sides|Slow on the way down','روی کش بایستید|آرنج‌ها کنار بدن|آرام پایین بیاورید'],
 towel_curl:['bw','s','Towel curl hold','نگه داشتن جلو بازو با حوله','Stand on a towel, hold both ends|Pull up hard at a right angle|Hold the hardest squeeze','روی حوله بایستید و دو سرش را بگیرید|در زاویه قائمه محکم به بالا بکشید|سخت‌ترین انقباض را نگه دارید'],
 trx_tri:['trx','reps','Suspension triceps extension','پشت بازو با بند تعلیقی','Hands overhead, lean into the straps|Bend only at your elbows|Deep stretch behind your head','دست‌ها بالای سر، به بندها تکیه کنید|فقط از آرنج خم شوید|کشش عمیق پشت سر'],
 diamond:['bw','reps','Close-grip push-up','شنا سوئدی دست جمع','Hands under your chest|Elbows close to your ribs|Full range','دست‌ها زیر سینه|آرنج‌ها کنار دنده‌ها|دامنه کامل'],
 trx_tri_fe:['trx','reps','Suspension triceps extension, feet forward','پشت بازو با بند تعلیقی، پاها جلوتر','More lean is harder|Elbows point at the anchor|Stretch at the bottom','شیب بیشتر یعنی سخت‌تر|آرنج‌ها رو به نقطه اتصال|کشش در پایین'],
 bw_skull:['bw','reps','Bodyweight skull crusher on a bench','پشت بازو با وزن بدن روی نیمکت','Hands on a low bar or bench|Head drops below your hands|Press back out with your triceps','دست‌ها روی میله کوتاه یا نیمکت|سر پایین‌تر از دست‌ها می‌رود|فقط با پشت بازو برگردید'],
 inc_cg:['bw','reps','Close-grip incline push-up','شنا سوئدی شیب‌دار دست جمع','Hands close together on a bench|Elbows brush your ribs|Full range','دست‌ها نزدیک هم روی نیمکت|آرنج‌ها کنار دنده‌ها|دامنه کامل'],
 band_pushdown:['band','reps','Band triceps push-down','پشت بازو با کش','Anchor the band high|Elbows pinned to your sides|Push down until your arms are straight','کش را بالا ببندید|آرنج‌ها چسبیده به بدن|پایین فشار دهید تا دست‌ها صاف شوند'],
 bench_dip:['bw','reps','Chair dip','دیپ روی صندلی','Hands on a sturdy chair behind you, knees bent|Lower until your elbows are at a right angle|Shoulders down, not forward','دست‌ها روی صندلی محکم پشت سر، زانوها خم|تا زاویه قائمه آرنج پایین بروید|شانه‌ها پایین، نه رو به جلو'],
 calf2:['bw','reps','Calf raise on a step','بالا رفتن روی پنجه روی پله','Both feet, heels off the step, hold the rail|Pause in the deep stretch|Rise fully','هر دو پا، پاشنه‌ها بیرون از پله، نرده را بگیرید|در کشش عمیق مکث کنید|کامل بالا بروید'],
 calf1:['bw','each','Single-leg calf raise on a step','بالا رفتن روی پنجه تک‌پا روی پله','Two-second pause in the deep stretch|Rise all the way up|Slow lowering','دو ثانیه مکث در کشش عمیق|کامل تا بالا|پایین آمدن آرام'],
 calf_kb:['kb','each','Single-leg calf raise with a weight','بالا رفتن روی پنجه تک‌پا با وزنه','Hold a weight on the working side|Pause at the bottom|Full range','وزنه را در سمت درگیر بگیرید|در پایین مکث کنید|دامنه کامل'],
 tandem_stand:['bw','s','Heel-to-toe stand','ایستادن پاشنه جلوی پنجه','Stand beside a worktop or sturdy chair|Put one heel right in front of the other foot’s toes|Hold, then swap feet','کنار میز آشپزخانه یا صندلی محکم بایستید|پاشنه یک پا را درست جلوی پنجه پای دیگر بگذارید|نگه دارید و پاها را عوض کنید'],
 sl_stand_sup:['bw','s','One-leg stand, hand on a chair','ایستادن روی یک پا با گرفتن صندلی','Light touch on a sturdy chair|Stand tall on one leg|Use less support over time','صندلی محکم را آرام لمس کنید|روی یک پا صاف بایستید|به مرور کمتر تکیه کنید'],
 step_up:['bw','each','Step-up onto a stair','بالا رفتن از پله','Use the bottom stair and hold the rail|Push through the whole front foot|Step down slowly','از پله اول استفاده کنید و نرده را بگیرید|با تمام کف پای جلو هل دهید|آرام پایین بیایید'],
 tandem_walk:['bw','reps','Heel-to-toe walk, in steps','راه رفتن پاشنه جلوی پنجه، به قدم','Walk along a wall or worktop|Heel touches toes with each step|Eyes forward, not down','در امتداد دیوار یا میز راه بروید|در هر قدم پاشنه به پنجه برسد|نگاه رو به جلو، نه پایین'],
 sl_stand:['bw','s','One-leg stand','ایستادن روی یک پا','Stand near a wall for safety|Lift one foot a little|Hold steady, then swap','برای ایمنی نزدیک دیوار بایستید|یک پا را کمی بالا بیاورید|ثابت بمانید و پا را عوض کنید'],
 floor_rise:['bw','reps','Down to the floor and back up','نشستن روی زمین و بلند شدن','Use a sturdy chair to help you kneel down|Sit, roll to hands and knees, step one foot forward and stand|Use less help over time','با کمک صندلی محکم زانو بزنید|بنشینید، چهار دست و پا شوید، یک پا را جلو بگذارید و بلند شوید|به مرور کمک کمتری بگیرید'],
 sl_reach:['bw','each','One-leg clock reach','رساندن پا به جهت‌های ساعت روی یک پا','Stand on one leg next to support|Reach the other foot forward, to the side and back|Return to the middle each time','کنار تکیه‌گاه روی یک پا بایستید|پای دیگر را به جلو، کنار و عقب ببرید|هر بار به وسط برگردید'],
 wall_sit:['bw','s','Wall sit','نشستن با تکیه به دیوار','Back flat on the wall, slide down to a comfortable angle|Breathe normally, never hold your breath|Stand up if you feel dizzy or any pain','کمر صاف روی دیوار، تا زاویه‌ای راحت پایین بروید|عادی نفس بکشید و هرگز نفس را حبس نکنید|اگر سرگیجه یا درد داشتید بلند شوید'],
 band_pullapart:['band','reps','Band pull-apart','کشیدن کش به دو طرف','Hold the band at shoulder height, arms straight|Pull it apart until it touches your chest|Return slowly','کش را هم‌سطح شانه با دست‌های صاف بگیرید|آن را باز کنید تا به سینه برسد|آرام برگردید']
};

/* Ladders: easiest first. FULL keeps the original order so saved levels stay valid. */
const FULL={
 push_h:['trx_press','pushup','deficit_pu','trx_pushup','archer_pu','pp_pushup','oap_inc'],
 push_v:['hk_press','pike_pu','dbl_press','pike_elev','bu_press','hspu_neg','hspu'],
 pull_h:['trx_row','trx_row_p','gorilla','trx_archer','trx_1row','trx_row_fe'],
 pull_v:['scap_neg','chinup','pullup','pullup_w','archer_pull','oapu_neg'],
 squat:['goblet','trx_bss','dfs','trx_pistol','skater','pistol_box','pistol','kb_pistol'],
 hinge:['kb_dl','sl_rdl','dbl_rdl','sl_rdl2','dbl_rdl_def'],
 hams:['trx_curl','trx_curl1','nordic_neg','nordic'],
 power:['swing2','swing1','clean','clean_press','snatch','dbl_clean'],
 jump:['sq_jump','broad','bound','sl_hop'],
 plyo:['exp_inc','exp_pu','clap_pu'],
 core:['deadbug','bodysaw','trx_pike','fallout','hollow','dragon_neg','lsit'],
 carry:['sideplank','suitcase','rackcarry','ohcarry','tgu','copenhagen'],
 bi:['trx_curl_b','hammer','trx_curl_1','kb_curl_bu'],
 tri:['trx_tri','diamond','trx_tri_fe','bw_skull'],
 calves:['calf1','calf_kb'],
 balance:['tandem_stand','sl_stand_sup','step_up','tandem_walk','sl_stand','floor_rise','sl_reach']
};
const NOBAR=['trx_ypull','trx_kpull','trx_kpull1'];
const ALT={
 push_h:['wall_pu','inc_pu','band_press','trx_press','pushup','trx_pushup','deficit_pu','archer_pu','pp_pushup','oap_inc'],
 push_v:['pike_inc','band_ohp','hk_press','pike_pu','dbl_press','pike_elev','bu_press','hspu_neg','hspu'],
 pull_h:['door_row','band_row','table_row','trx_row','kb_row','trx_row_p','gorilla','table_row_fe','trx_archer','trx_1row','trx_row_fe'],
 pull_v:['ytw','band_pulldown','floor_pd','kb_pullover','towel_iso','door_row_high'],
 squat:['chair_sq','bw_sq','band_squat','goblet','split_sq','bss','trx_bss','dfs','trx_pistol','skater','pistol_box','pistol','kb_pistol'],
 hinge:['hip_bridge','good_am','band_gm','kb_dl','sl_bridge','sl_rdl_bw','sl_rdl','hip_thrust1','dbl_rdl','sl_rdl2','dbl_rdl_def'],
 hams:['bridge_walk','slider_curl','trx_curl','sl_slider','trx_curl1','nordic_neg','nordic'],
 core:['deadbug','bird_dog','back_ext','plank','bodysaw','walkout','trx_pike','fallout','hollow','dragon_neg','lsit'],
 carry:['sideplank','bear_hold','suitcase','bear_crawl','rackcarry','ohcarry','tgu','copenhagen'],
 bi:['door_curl','band_curl','towel_curl','trx_curl_b','hammer','trx_curl_1','kb_curl_bu'],
 tri:['inc_cg','band_pushdown','diamond','bench_dip','trx_tri','bw_skull','trx_tri_fe'],
 calves:['calf2','calf1','calf_kb']
};
const FALLBACK={hams:'sl_rdl_bw',hinge:'good_am',core:'bird_dog',pull_v:'door_row_high',pull_h:'door_row',push_h:'wall_pu',push_v:'pike_inc',squat:'chair_sq',carry:'sideplank',bi:'door_curl',tri:'inc_cg',calves:'calf2',balance:'tandem_stand',power:'step_up',jump:'step_up',plyo:'exp_inc'};
const PN={push_h:['Horizontal push','فشار افقی'],push_v:['Overhead push','فشار بالای سر'],pull_h:['Rowing pull','کشش افقی'],pull_v:['Overhead pull','کشش از بالا'],squat:['Squat','اسکوات'],hinge:['Hip hinge','خم شدن از لگن'],hams:['Back of thigh','پشت ران'],power:['Kettlebell power','توان با کتل‌بل'],jump:['Jump power','توان پرشی'],plyo:['Upper-body speed','سرعت بالاتنه'],core:['Core','میان‌تنه'],carry:['Carry and stability','حمل و ثبات'],bi:['Biceps','جلو بازو'],tri:['Triceps','پشت بازو'],calves:['Calves','ساق پا'],balance:['Balance','تعادل']};

/* Areas to look after, and health conditions: exercises they remove */
const LIM={
 knees:['pistol','kb_pistol','sq_jump','broad','bound','sl_hop','skater','pistol_box','nordic'],
 hips:['pistol','kb_pistol','skater','pistol_box','broad','bound','sl_hop','copenhagen'],
 back:['dragon_neg','dbl_rdl_def','fallout','snatch','hollow'],
 shoulders:['hspu','hspu_neg','pp_pushup','clap_pu','snatch','ohcarry','oapu_neg','bench_dip','bu_press','archer_pull'],
 wrists:['pp_pushup','clap_pu','hspu','hspu_neg','lsit','oap_inc','exp_pu']
};
const COND_EX={
 osteo:['hollow','dragon_neg','trx_pike','sq_jump','broad','bound','sl_hop','clap_pu','snatch','walkout','bodysaw'],
 preg:['hollow','dragon_neg','deadbug','hip_bridge','sl_bridge','bridge_walk','slider_curl','sl_slider','kb_pullover','floor_pd','ytw','back_ext','nordic','nordic_neg','sq_jump','broad','bound','sl_hop','clap_pu','exp_pu','snatch','plank','bodysaw','trx_pike','fallout'],
 balance:['sq_jump','broad','bound','sl_hop','skater','pistol','kb_pistol'],
 heart:['clap_pu','dragon_neg'],
 lung:['clap_pu']
};

/* Questionnaire */
const AGES=[['u20',['Under 20','زیر ۲۰ سال'],17],['20',['20 to 29','۲۰ تا ۲۹'],25],['30',['30 to 39','۳۰ تا ۳۹'],35],['40',['40 to 49','۴۰ تا ۴۹'],45],['50',['50 to 59','۵۰ تا ۵۹'],55],['60',['60 to 69','۶۰ تا ۶۹'],65],['70',['70 to 79','۷۰ تا ۷۹'],75],['80',['80 or over','۸۰ سال و بالاتر'],83]];
/* Seven readiness questions, paraphrased from the PAR-Q+ approach, plus pregnancy.
   Each: key, question, one short help line (or null), icon. Shown one per screen (4.1). The keys and the stored answers never change. */
const HQ=[
 ['heart',['Has a doctor ever said you have a heart condition or high blood pressure?','آیا پزشک تا به حال گفته که بیماری قلبی یا فشار خون بالا دارید؟'],null,'heart'],
 ['chest',['Do you get chest pain at rest, in daily life or when you are active?','آیا در حال استراحت، در کارهای روزانه یا هنگام فعالیت درد قفسه سینه دارید؟'],null,'hurt'],
 ['dizzy',['In the last 12 months, have you lost your balance from dizziness, or fainted?','در ۱۲ ماه گذشته از سرگیجه تعادل خود را از دست داده‌اید یا بیهوش شده‌اید؟'],['Answer No if you only felt dizzy after breathing very fast, for example during hard exercise.','اگر فقط بعد از نفس‌نفس زدن شدید، مثلاً در ورزش سنگین، سرگیجه داشته‌اید، «نه» را بزنید.'],'balance'],
 ['chronic',['Do you have another long-term health condition?','آیا بیماری طولانی‌مدت دیگری دارید؟'],['Other than heart disease or high blood pressure. For example diabetes, asthma or arthritis.','غیر از بیماری قلبی یا فشار خون بالا. مثلاً دیابت، آسم یا آرتروز.'],'shield'],
 ['meds',['Do you take prescribed medicine for a long-term condition?','آیا برای یک بیماری طولانی‌مدت داروی تجویزی مصرف می‌کنید؟'],null,'pill'],
 ['joint',['Do you have a bone, joint or muscle problem that gets worse when you are active?','آیا مشکل استخوان، مفصل یا عضله‌ای دارید که با فعالیت بدتر می‌شود؟'],['Include the last 12 months. Answer No if an old problem no longer limits you.','۱۲ ماه گذشته را هم در نظر بگیرید. اگر مشکلی قدیمی است و دیگر محدودتان نمی‌کند، «نه» را بزنید.'],'bone'],
 ['super',['Has a doctor said you should only exercise with medical supervision?','آیا پزشک گفته که فقط باید زیر نظر پزشکی ورزش کنید؟'],null,'steth'],
 ['preg',['Are you pregnant, or did you give birth in the last 6 months?','آیا باردار هستید یا در ۶ ماه گذشته زایمان کرده‌اید؟'],null,'baby']
];
const CONDS=[
 ['bp',['High blood pressure','فشار خون بالا']],['heart',['Heart condition','بیماری قلبی']],['diabetes',['Diabetes','دیابت']],
 ['osteo',['Osteoporosis or low bone density','پوکی استخوان یا تراکم استخوان کم']],['arthritis',['Arthritis in knees or hips','آرتروز زانو یا لگن']],
 ['backpain',['Back pain','کمردرد']],['shoulder',['Shoulder problem','مشکل شانه']],['wrist',['Wrist or hand pain','درد مچ یا دست']],
 ['balance',['Balance problems or a fall in the last year','مشکل تعادل یا زمین خوردن در سال گذشته']],['lung',['Asthma or a lung condition','آسم یا بیماری ریوی']],
 ['surgery',['Surgery in the last 6 months','جراحی در ۶ ماه گذشته']],['preg',['Pregnant or recently gave birth','بارداری یا زایمان اخیر']]
];
const COND_AREA={arthritis:['knees','hips'],backpain:['back'],shoulder:['shoulders'],wrist:['wrists']};
const AREAS=[['knees',['Knees','زانوها']],['hips',['Hips','لگن']],['back',['Lower back','کمر']],['shoulders',['Shoulders','شانه‌ها']],['wrists',['Wrists','مچ دست']]];
const EXPS=[['new',['New to this','تازه‌کار'],['Little or no strength training yet','تمرین قدرتی نکرده‌ام یا خیلی کم'],'lv1'],['some',['A little','کمی تجربه'],['On and off, under two years','گاه‌وبیگاه، کمتر از دو سال'],'lv2'],['exp',['Experienced','باتجربه'],['Regular training for two to five years','تمرین منظم بین دو تا پنج سال'],'lv3'],['vet',['Very experienced','خیلی باتجربه'],['Five years or more, solid technique','پنج سال یا بیشتر، با تکنیک خوب'],'lv4']];
/* Goals: a person picks one to three (4.1). The first one is the main goal. Each: key, name, short line, icon. */
const GOALS=[
 ['independent',['Stay strong and independent','قوی و مستقل ماندن'],['Easier stairs, shopping and getting up','بالا رفتن راحت از پله، خرید و بلند شدن'],'home'],
 ['health',['Health and long life','سلامت و عمر طولانی'],['Heart, bones and energy','قلب، استخوان و انرژی'],'heart'],
 ['muscle',['Build muscle','عضله‌سازی'],['Look and feel stronger','بدنی قوی‌تر و خوش‌فرم‌تر'],'kb'],
 ['strength',['Get stronger','قوی‌تر شدن'],['Harder moves, heavier weights','حرکات سخت‌تر، وزنه سنگین‌تر'],'mountain'],
 ['lean',['Lose fat and get fit','چربی‌سوزی و تناسب اندام'],['Burn more, more stamina','کالری‌سوزی و استقامت بیشتر'],'flame'],
 ['power',['Sporty and powerful','ورزشکار و پرتوان'],['Fast, springy, athletic','سریع، چابک و پرانرژی'],'bolt'],
 ['mobility',['Move well without pain','حرکت راحت و بدون درد'],['Joints that feel good','مفاصل روان و بی‌درد'],'leaf']
];
const GOALMAX=3;
/* What each goal adds to the plan: [as the main goal, as an extra goal]. These lines say what pres(), layout() and needBal() in app.js really do. */
const GOAL_FX={
 independent:[['Balance practice in every session, at a comfortable effort.','تمرین تعادل در هر جلسه، با فشار ملایم.'],['Adds balance practice to every session.','به هر جلسه تمرین تعادل اضافه می‌کند.']],
 health:[['A comfortable effort on every exercise, never to your limit.','فشار ملایم در همه حرکات، هیچ‌وقت تا آخر توان.'],['Keeps the second pair of exercises and the extras comfortable.','جفت دوم حرکات و حرکات تکمیلی را ملایم نگه می‌دارد.']],
 muscle:[['Sets in the muscle-building range, about 10 hard sets per muscle a week.','ست‌ها در بازه عضله‌ساز؛ حدود ۱۰ ست سخت برای هر عضله در هفته.'],['Keeps one pair of exercises in the muscle-building range.','یک جفت حرکت را در بازه عضله‌ساز نگه می‌دارد.']],
 strength:[['Fewer repetitions and longer rests on the main exercises.','تکرار کمتر و استراحت بیشتر در حرکات اصلی.'],['Makes the first pair heavier: fewer repetitions and a little more rest.','جفت اول را سنگین‌تر می‌کند: تکرار کمتر و کمی استراحت بیشتر.']],
 lean:[['Shorter rests, and a finisher to raise your heart rate.','استراحت کوتاه‌تر و یک حرکت پایانی برای بالا بردن ضربان قلب.'],['Shortens the rests on the later exercises.','استراحت حرکات بعدی را کوتاه‌تر می‌کند.']],
 power:[['A fast, powerful move at the start of every session.','یک حرکت سریع و توانی در شروع هر جلسه.'],['Keeps a fast, powerful move in sessions of 30 minutes or more.','در جلسه‌های ۳۰ دقیقه‌ای و بیشتر یک حرکت سریع و توانی نگه می‌دارد.']],
 mobility:[['A longer warm-up and more stretching, plus balance practice.','گرم کردن و کشش طولانی‌تر، به‌همراه تمرین تعادل.'],['More stretching at the end, plus balance practice.','کشش بیشتر در پایان، به‌همراه تمرین تعادل.']]
};
const EQS=[
 ['band',['Resistance bands','کش ورزشی'],['Cheap, light and great at any age','ارزان، سبک و عالی برای هر سنی'],'band'],
 ['kb',['Kettlebells or dumbbells','کتل‌بل یا دمبل'],['Dumbbells work for most moves','با دمبل هم بیشتر حرکات را می‌شود انجام داد'],'kb'],
 ['trx',['Suspension straps','بند تعلیقی'],['Straps hung from a door or beam','بندی که به در یا تیر آویزان می‌شود'],'straps'],
 ['bar',['Pull-up bar','میله بارفیکس'],['On a door frame or wall','روی چارچوب در یا دیوار'],'bar']
];
const KB_ALL=[2,3,4,5,6,8,10,12,14,16,18,20,22,24,28,32,36,40];
const COACHES={
 calm:{n:['Calm mentor','مربی آرام'],d:['Patient, explains the why','صبور، دلیل هر کار را می‌گوید'],
  hi:[['Good to see you, {0}. One good session at a time.','Settle in, {0}. Quality first today.','Small steps add up, {0}. Let us make today count.'],['خوش آمدید، {0}. هر بار فقط یک جلسه خوب.','آرام شروع کنیم، {0}. امروز کیفیت از همه مهم‌تر است.','قدم‌های کوچک جمع می‌شوند، {0}. بیایید امروز را حساب‌شده بگذرانیم.']],
  done:[['Well done, {0}. That is how lasting strength is built.','Steady work today, {0}. Rest well and come back fresh.'],['آفرین {0}. قدرت ماندگار همین‌طور ساخته می‌شود.','کار منظم و خوبی بود، {0}. خوب استراحت کنید و سرحال برگردید.']],
  set:[['Nicely done.','Smooth and steady.','Good control.','That is the way.'],['آفرین.','آرام و منظم.','کنترل خوبی بود.','همین‌طور ادامه دهید.']]},
 cheer:{n:['Cheerful buddy','رفیق پرانرژی'],d:['Upbeat, celebrates every win','شاد، هر موفقیت را جشن می‌گیرد'],
  hi:[['Hey {0}! Ready to have some fun?','{0}, you showed up. That is already a win!','Great day to beat a record, {0}!'],['سلام {0}! آماده‌ای حسابی خوش بگذرونیم؟','{0}، اومدی! همین الانش هم بردی!','امروز روز خوبیه واسه شکستن یه رکورد، {0}!']],
  done:[['Boom! Session smashed, {0}!','You were on fire, {0}! See you next time.'],['ترکوندی {0}! جلسه تموم شد!','عالی بودی {0}! تا جلسه بعد.']],
  set:[['Yes! Great set!','Woohoo, keep it up!','You are flying!','Love it!'],['آره! ست عالی!','ایول، ادامه بده!','داری پرواز می‌کنی!','عالیه!']]},
 tough:{n:['Tough coach','مربی سخت‌گیر'],d:['Firm and direct, no excuses','قاطع و رک، بدون بهانه'],
  hi:[['No excuses today, {0}. Earn it.','Clean reps, hard sets. Let us work, {0}.','Motivation follows action, {0}. Start.'],['{0}، امروز بهانه نداریم. به دستش بیار.','تکرار تمیز، ست سخت. شروع کنیم، {0}.','انگیزه بعد از شروع میاد، {0}. شروع کن.']],
  done:[['Work done, {0}. That is how it is earned.','Good. Now eat, sleep and come back stronger, {0}.'],['کار انجام شد، {0}. همین‌طوری به دست میاد.','خوبه {0}. حالا بخور، بخواب و قوی‌تر برگرد.']],
  set:[['Good. Next.','That is one. Keep going.','Solid. Stay sharp.','Earned it.'],['خوبه. بعدی.','یکی رفت. ادامه بده.','محکم بود. هوشیار بمون.','حقت بود.']]},
 science:{n:['Science coach','مربی علمی'],d:['Evidence first, short and precise','اول شواهد، کوتاه و دقیق'],
  hi:[['{0}, today’s aim: good-quality hard sets. Let us collect data.','Steady overload starts now, {0}.','Every logged set is a data point, {0}.'],['{0}، هدف امروز: ست‌های سخت و باکیفیت. بیایید داده جمع کنیم.','اضافه‌بار تدریجی از همین الان شروع می‌شود، {0}.','هر ست ثبت‌شده یک داده است، {0}.']],
  done:[['Stimulus delivered, {0}. Recovery now drives the gains.','Data logged, {0}. Protein and sleep do the rest.'],['محرک وارد شد، {0}. حالا بازیابی بدن پیشرفت را می‌سازد.','داده‌ها ثبت شد، {0}. پروتئین و خواب بقیه کار را انجام می‌دهند.']],
  set:[['Set logged.','Good stimulus.','Effort noted.','Clean repetition quality.'],['ست ثبت شد.','محرک خوبی بود.','تلاش ثبت شد.','کیفیت تکرارها خوب بود.']]}
};
/* The three looks of version 4.0, and the look each earlier colour theme maps to. */
const LOOKS=[['navy',['Deep blue','آبی تیره'],'#050d1c','#6fd0ff'],['light',['Light','روشن'],'#edf2fa','#0a56c2'],['contrast',['High contrast','کنتراست بالا'],'#000000','#ffd60a']];
const LOOKMAP={night:'navy',ocean:'navy',forest:'navy',rose:'navy',day:'light',contrast:'contrast'};
const UIDEF={look:'navy',skin:'night',size:'m',tap:'std',gym:false,sound:true,vibe:true,beeps:true,motion:true,simple:false};
const VOICEDEF={on:false,uri:'',rate:0.95,count:true,tips:true,auto:false};

/* Programme */
const PHASES=[
 {n:['Build','پایه‌سازی'],main:{s:3,r:[8,12],rir:'1–3',rest:120},sec:{s:3,r:[10,15],rir:'1–3',rest:90},acc:{s:2,r:[12,20],rir:'1–2',rest:60},pow:{s:3,r:[6,10],rir:'crisp',rest:60}},
 {n:['Strength','قدرت'],main:{s:3,r:[5,8],rir:'2–3',rest:150},sec:{s:3,r:[6,10],rir:'1–3',rest:120},acc:{s:2,r:[10,15],rir:'1–2',rest:60},pow:{s:4,r:[4,6],rir:'crisp',rest:75}},
 {n:['Power','توان'],main:{s:3,r:[6,10],rir:'2–3',rest:120},sec:{s:3,r:[8,12],rir:'1–3',rest:90},acc:{s:2,r:[12,20],rir:'1–2',rest:45},pow:{s:5,r:[4,8],rir:'crisp',rest:60}}
];
const TPL={
 2:[{n:['Full body A','تمام بدن الف'],k:'F',pow:'power',A:['squat','pull_h'],B:['push_h','hinge'],C:['core','pull_v'],fin:0},
    {n:['Full body B','تمام بدن ب'],k:'F',pow:'jump',A:['hinge','push_v'],B:['pull_v','squat'],C:['carry','push_h'],fin:1}],
 3:[{n:['Full body A','تمام بدن الف'],k:'F',pow:'power',A:['squat','pull_v'],B:['push_h','hams'],C:['core','tri'],fin:0},
    {n:['Full body B','تمام بدن ب'],k:'F',pow:'jump',A:['hinge','push_v'],B:['pull_h','squat'],C:['carry','bi'],fin:1},
    {n:['Full body C','تمام بدن ج'],k:'F',pow:'plyo',A:['push_h','pull_h'],B:['hinge','pull_v'],C:['core','calves'],fin:3}],
 4:[{n:['Upper body · push','بالاتنه · فشار'],k:'U',pow:'plyo',A:['push_h','pull_h'],B:['push_v','pull_v'],C:['tri','bi'],fin:0},
    {n:['Lower body · squat','پایین‌تنه · اسکوات'],k:'L',pow:'jump',A:['squat','core'],B:['hinge','carry'],C:['hams','calves'],fin:1},
    {n:['Upper body · pull','بالاتنه · کشش'],k:'U',pow:'plyo',A:['pull_v','push_v'],B:['pull_h','push_h'],C:['bi','tri'],fin:2},
    {n:['Lower body · hinge','پایین‌تنه · خم شدن از لگن'],k:'L',pow:'power',A:['hinge','core'],B:['squat','carry'],C:['hams','calves'],fin:3}]
};
TPL[5]=TPL[4].concat([{n:['Full body · stamina','تمام بدن · استقامت'],k:'F',pow:'power',A:['push_h','pull_v'],B:['squat','pull_h'],C:['core','carry'],fin:0}]);
const FIN=[
 [{n:['Every-minute challenge','چالش سر هر دقیقه'],t:['Every minute for 8 minutes: 15 swings or 10 squats. Rest for the rest of each minute.','سر هر دقیقه، به مدت ۸ دقیقه: ۱۵ سوئینگ یا ۱۰ اسکوات. باقی هر دقیقه استراحت.'],sw:120},{n:['Push and pull ladder','نردبان فشار و کشش'],t:['8 minutes: row and push-up, 1 rep each, then 2, then 3… Climb as high as you can with clean reps.','۸ دقیقه: زیربغل و شنا، یکی یکی، بعد دو تا، بعد سه تا… با تکرارهای تمیز تا جای ممکن بالا بروید.']},{n:['Busy rounds','دورهای پیاپی'],t:['8 minutes, as many rounds as you can: 10 rows, 10 push-ups, 10 swings or squats.','۸ دقیقه، تا جای ممکن دور بزنید: ۱۰ زیربغل، ۱۰ شنا، ۱۰ سوئینگ یا اسکوات.'],sw:30}],
 [{n:['Leg burner','تمرین فشرده پا'],t:['3 rounds: 15 squats, 30 seconds wall sit, rest 60 seconds.','۳ دور: ۱۵ اسکوات، ۳۰ ثانیه نشستن با تکیه به دیوار، ۶۰ ثانیه استراحت.']},{n:['Intervals','تناوبی'],t:['5 rounds: 1 minute brisk (swings, fast marching or stairs), 1 minute easy walking.','۵ دور: ۱ دقیقه تند (سوئینگ، قدم زدن سریع درجا یا پله)، ۱ دقیقه راه رفتن آرام.'],sw:60},{n:['Carry walk','پیاده‌روی با بار'],t:['3 rounds: 40 metres carrying shopping bags or weights, rest 60 seconds.','۳ دور: ۴۰ متر حمل کیسه خرید یا وزنه، ۶۰ ثانیه استراحت.']}],
 [{n:['Core and grip','میان‌تنه و قدرت دست'],t:['3 rounds: 30 seconds hang or plank, 10 bird dogs, 20 seconds side plank each side.','۳ دور: ۳۰ ثانیه آویزان ماندن یا پلانک، ۱۰ حرکت سگ و پرنده، ۲۰ ثانیه پلانک پهلو هر سمت.']},{n:['Upper body rounds','دورهای بالاتنه'],t:['8 minutes, as many rounds as you can: 5 pulls of any kind, 8 pike push-ups, 15 squats.','۸ دقیقه، تا جای ممکن: ۵ کشش از هر نوع، ۸ شنا پایک، ۱۵ اسکوات.']},{n:['Step and row','پله و زیربغل'],t:['6 minutes: alternate 10 step-ups and 10 rows, as many rounds as you can.','۶ دقیقه: به نوبت ۱۰ بار بالا رفتن از پله و ۱۰ زیربغل، تا جای ممکن.']}],
 [{n:['Intervals','تناوبی'],t:['5 rounds: 1 minute brisk (swings, snatches or step-ups), 1 minute easy walking.','۵ دور: ۱ دقیقه تند (سوئینگ، اسنچ یا بالا رفتن از پله)، ۱ دقیقه راه رفتن آرام.'],sw:75},{n:['Swing ladder','نردبان سوئینگ'],t:['10, 20, 30, 20, 10 swings or squats, 30 seconds rest between.','۱۰، ۲۰، ۳۰، ۲۰، ۱۰ سوئینگ یا اسکوات، با ۳۰ ثانیه استراحت بین آن‌ها.'],sw:90},{n:['Stamina builder','استقامت‌ساز'],t:['4 rounds: 2 minutes brisk walking or stairs, then 10 swings or squats, rest 60 seconds.','۴ دور: ۲ دقیقه پیاده‌روی تند یا پله، بعد ۱۰ سوئینگ یا اسکوات، ۶۰ ثانیه استراحت.'],sw:40}]
];
const FIN_BP={n:['Blood-pressure wall sits','نشستن با تکیه به دیوار برای فشار خون'],t:['3 rounds: 90 seconds wall sit at a moderate effort, 60 seconds rest. Breathe normally the whole time.','۳ دور: ۹۰ ثانیه نشستن با تکیه به دیوار با شدت متوسط، ۶۰ ثانیه استراحت. در تمام مدت عادی نفس بکشید.']};
const FIN_LIFE={n:['Daily-life circuit','مدار زندگی روزمره'],t:['3 rounds: 10 sit-to-stands, 10 step-ups each leg holding the rail, 30 seconds carrying bags or marching on the spot.','۳ دور: ۱۰ نشست و برخاست، ۱۰ بار بالا رفتن از پله با هر پا با گرفتن نرده، ۳۰ ثانیه حمل کیسه یا قدم زدن درجا.']};
const WARM={
 U:[['2 minutes marching on the spot','۲ دقیقه قدم زدن درجا'],['Arm circles, 10 each way','چرخش دست‌ها، ۱۰ بار هر جهت'],['Chest opener against a door frame, 20 seconds each side','باز کردن سینه با چارچوب در، ۲۰ ثانیه هر سمت'],['Band or towel pull-aparts × 15','کشیدن کش یا حوله به دو طرف × ۱۵'],['One light set of the first exercise','یک ست سبک از اولین حرکت']],
 L:[['2 minutes marching on the spot','۲ دقیقه قدم زدن درجا'],['Leg swings holding a chair, 10 each leg','تاب دادن پا با گرفتن صندلی، ۱۰ بار هر پا'],['Slow squats to a chair × 8','اسکوات آهسته تا صندلی × ۸'],['Glute bridge × 10','پل باسن × ۱۰'],['One light set of the first exercise','یک ست سبک از اولین حرکت']],
 F:[['2 minutes marching on the spot','۲ دقیقه قدم زدن درجا'],['Arm circles, 10 each way','چرخش دست‌ها، ۱۰ بار هر جهت'],['Slow squats to a chair × 8','اسکوات آهسته تا صندلی × ۸'],['Hip hinges × 8','خم شدن از لگن × ۸'],['One light set of the first exercise','یک ست سبک از اولین حرکت']]
};
const COOL={
 U:[['1 minute slow breathing: in for 4, out for 6','۱ دقیقه تنفس آرام: دم ۴ شماره، بازدم ۶ شماره'],['Chest stretch in a door frame, 30 seconds each side','کشش سینه در چارچوب در، ۳۰ ثانیه هر سمت'],['Upper back stretch, hugging yourself, 30 seconds','کشش بالای کمر با بغل کردن خود، ۳۰ ثانیه'],['Neck side stretch, 20 seconds each side','کشش کناری گردن، ۲۰ ثانیه هر سمت']],
 L:[['1 minute slow breathing: in for 4, out for 6','۱ دقیقه تنفس آرام: دم ۴ شماره، بازدم ۶ شماره'],['Front of thigh stretch holding a chair, 30 seconds each side','کشش جلوی ران با گرفتن صندلی، ۳۰ ثانیه هر سمت'],['Back of thigh stretch with a heel on a step, 30 seconds each side','کشش پشت ران با پاشنه روی پله، ۳۰ ثانیه هر سمت'],['Calf stretch against a wall, 30 seconds each side','کشش ساق کنار دیوار، ۳۰ ثانیه هر سمت']],
 F:[['1 minute slow breathing: in for 4, out for 6','۱ دقیقه تنفس آرام: دم ۴ شماره، بازدم ۶ شماره'],['Front of thigh stretch holding a chair, 30 seconds each side','کشش جلوی ران با گرفتن صندلی، ۳۰ ثانیه هر سمت'],['Chest stretch in a door frame, 30 seconds each side','کشش سینه در چارچوب در، ۳۰ ثانیه هر سمت'],['Calf stretch against a wall, 30 seconds each side','کشش ساق کنار دیوار، ۳۰ ثانیه هر سمت']]
};
const SN={warm:['Warm-up','گرم کردن'],pow:['Power','توان'],A:['Pair A','جفت الف'],B:['Pair B','جفت ب'],C:['Extras','حرکات تکمیلی'],bal:['Balance','تعادل'],fin:['Finisher','حرکت پایانی'],cool:['Cool-down','سرد کردن']};
const LAY={20:{warm:4,pow:0,A:8,B:6,C:0,fin:0,cool:2},30:{warm:5,pow:0,A:12,B:9,C:0,fin:0,cool:4},45:{warm:6,pow:5,A:13,B:10,C:0,fin:6,cool:5},60:{warm:8,pow:6,A:15,B:11,C:7,fin:8,cool:5},75:{warm:10,pow:8,A:18,B:14,C:10,fin:10,cool:5}};

/* Science notes. src points into SOURCES. */
const LESSONS=[
 ['acsm2026',['Any strength training beats none','The 2026 ACSM review of 137 systematic reviews found the biggest gains come from simply starting, and from sticking with it. Consistency beats complicated plans.'],['هر تمرین قدرتی بهتر از هیچ است','مرور ۲۰۲۶ کالج پزشکی ورزشی آمریکا روی ۱۳۷ مرور سیستماتیک نشان داد بیشترین سود از شروع کردن و ادامه دادن است. استمرار از برنامه‌های پیچیده مهم‌تر است.']],
 ['who2020',['Twice a week, every major muscle','Health guidelines recommend muscle-strengthening work for all major muscle groups on at least two days a week. Your plan does this.'],['هفته‌ای دو بار، همه عضلات اصلی','رهنمودهای سلامت توصیه می‌کنند همه عضلات اصلی دست‌کم دو روز در هفته تقویت شوند. برنامه شما همین کار را می‌کند.']],
 ['acsm2026',['No need to go to failure','Stopping a set with one to three reps left in the tank works well for most people. Hard, but not all-out.'],['لازم نیست تا آخر توان بروید','برای بیشتر افراد، تمام کردن ست وقتی یک تا سه تکرار دیگر توان دارید خوب جواب می‌دهد. سخت، اما نه تا آخرین توان.']],
 ['acsm2026',['For muscle: about 10 hard sets a week','For muscle growth, about ten hard sets per muscle each week covers most of the benefit.'],['برای عضله: حدود ۱۰ ست سخت در هفته','برای رشد عضله، حدود ده ست سخت برای هر عضله در هفته بیشترِ نتیجه را می‌دهد.']],
 ['acsm2026',['Bands and bodyweight work','Home training with bands and bodyweight builds real strength, muscle and function. You do not need a gym.'],['کش و وزن بدن کافی است','تمرین در خانه با کش و وزن بدن قدرت، عضله و توان واقعی می‌سازد. به باشگاه نیازی ندارید.']],
 ['who2020',['Balance, three days a week','From around 65, health guidelines add balance and strength work on three or more days a week to help prevent falls.'],['تعادل، سه روز در هفته','از حدود ۶۵ سالگی، رهنمودها تمرین تعادل و قدرت را سه روز یا بیشتر در هفته برای پیشگیری از زمین خوردن توصیه می‌کنند.']],
 ['who2020',['150 minutes of moving','Aim for 150 to 300 minutes of moderate activity a week, such as brisk walking. Log your walks here.'],['۱۵۰ دقیقه تحرک','هدف ۱۵۰ تا ۳۰۰ دقیقه فعالیت متوسط در هفته است، مثل پیاده‌روی تند. پیاده‌روی‌هایتان را اینجا ثبت کنید.']],
 ['paluch2022',['Steps that matter','Over 60, benefits level off at around 6,000 to 8,000 steps a day; under 60, at around 8,000 to 10,000.'],['قدم‌هایی که مهم‌اند','بالای ۶۰ سال، فایده در حدود ۶۰۰۰ تا ۸۰۰۰ قدم در روز به سقف می‌رسد؛ زیر ۶۰ سال در حدود ۸۰۰۰ تا ۱۰۰۰۰ قدم.']],
 ['edwards2023',['Wall sits for blood pressure','In a large 2023 analysis, holding exercises such as wall sits lowered resting blood pressure the most. Always breathe normally while you hold.'],['نشستن با تکیه به دیوار برای فشار خون','در یک تحلیل بزرگ در ۲۰۲۳، تمرین‌های نگه‌داشتنی مثل نشستن با تکیه به دیوار بیشترین کاهش فشار خون استراحت را داشتند. هنگام نگه داشتن همیشه عادی نفس بکشید.']],
 ['ros2022',['Strong, steady, straight','For bones: strength and impact as allowed, balance work to prevent falls, and back extensions for posture. Avoid deep rounded-back bending.'],['قوی، پایدار، صاف','برای استخوان‌ها: قدرت و ضربه در حد مجاز، تمرین تعادل برای پیشگیری از زمین خوردن و تقویت کمر برای ایستادن صاف. از خم شدن زیاد با کمر گرد پرهیز کنید.']],
 ['steadi',['The sit-to-stand test','How many times you can stand up from a chair in 30 seconds is a simple check of leg strength. Low scores mean a higher risk of falls. Try it on the Progress tab.'],['آزمون نشست و برخاست','اینکه در ۳۰ ثانیه چند بار از صندلی بلند می‌شوید، سنجش ساده قدرت پاهاست. عدد کم یعنی خطر بیشتر زمین خوردن. در بخش پیشرفت امتحانش کنید.']],
 ['morton2018',['Protein','Around 1.6 g of protein per kg of body weight a day, spread over three or four meals, supports muscle. Older adults do best with a good portion at every meal.'],['پروتئین','حدود ۱٫۶ گرم پروتئین به ازای هر کیلو وزن بدن در روز، تقسیم بر سه یا چهار وعده، از عضله پشتیبانی می‌کند. سالمندان با یک سهم خوب در هر وعده نتیجه بهتری می‌گیرند.']],
 ['who2020',['Sleep is part of training','Seven to nine hours of sleep is when your body adapts. On short-sleep days, choose the lighter session rather than skipping.'],['خواب بخشی از تمرین است','هفت تا نه ساعت خواب زمانی است که بدن سازگار می‌شود. در روزهای کم‌خوابی، به‌جای حذف جلسه، جلسه سبک‌تر را انتخاب کنید.']],
 ['singer2024',['Rest long enough','Resting at least 60 to 90 seconds between hard sets helps. Pairs of opposite muscles let one rest while the other works.'],['به اندازه کافی استراحت کنید','دست‌کم ۶۰ تا ۹۰ ثانیه استراحت بین ست‌های سخت کمک می‌کند. وقتی دو عضله مخالف را پشت سر هم تمرین می‌دهید، یکی استراحت می‌کند و دیگری تمرین می‌بیند.']],
 ['wolf2025',['Train the stretch','Muscles respond well to work in their stretched position. Use the full range and lower slowly.'],['در حالت کشش تمرین کنید','عضلات به تمرین در حالت کشیده خوب پاسخ می‌دهند. از دامنه کامل استفاده کنید و آرام پایین بیایید.']],
 ['acsm2026',['Why every fourth week is easy','Joints and tendons adapt more slowly than muscles. A lighter week lets them catch up so you can keep training for years.'],['چرا هر هفته چهارم سبک است','مفاصل و تاندون‌ها کندتر از عضلات سازگار می‌شوند. یک هفته سبک به آن‌ها فرصت می‌دهد تا سال‌ها بتوانید تمرین کنید.']],
 ['edwards2023',['Breathe out on the effort','Never hold your breath when you push or pull. Breathe out on the hard part. This matters most with high blood pressure.'],['هنگام فشار آوردن نفس را بیرون بدهید','هنگام هل دادن یا کشیدن هرگز نفس را حبس نکنید. در بخش سخت حرکت نفس را بیرون بدهید. با فشار خون بالا این نکته مهم‌تر است.']]
];
const SOURCES={
 acsm2026:[['ACSM 2026 position stand on resistance training','بیانیه ۲۰۲۶ کالج پزشکی ورزشی آمریکا درباره تمرین مقاومتی'],'https://acsm.org/resistance-training-guidelines-update-2026/'],
 who2020:[['WHO guidelines on physical activity','رهنمودهای فعالیت بدنی سازمان جهانی بهداشت'],'https://www.who.int/publications/i/item/9789240015128'],
 edwards2023:[['Edwards and colleagues 2023: exercise and resting blood pressure','ادواردز و همکاران ۲۰۲۳: ورزش و فشار خون استراحت'],'https://bjsm.bmj.com/content/57/20/1317'],
 paluch2022:[['Paluch and colleagues 2022: daily steps and mortality','پالوچ و همکاران ۲۰۲۲: قدم‌های روزانه و طول عمر'],'https://pubmed.ncbi.nlm.nih.gov/35247352/'],
 ros2022:[['Strong, steady and straight: osteoporosis exercise consensus','قوی، پایدار، صاف: توافق ورزشی برای پوکی استخوان'],'https://pubmed.ncbi.nlm.nih.gov/35577538/'],
 steadi:[['CDC STEADI: 30-second chair stand test','مرکز کنترل بیماری آمریکا: آزمون ۳۰ ثانیه‌ای نشست و برخاست'],'https://www.cdc.gov/steadi/'],
 parq:[['PAR-Q+ physical activity readiness questionnaire','پرسش‌نامه آمادگی برای فعالیت بدنی'],'https://eparmedx.com/'],
 morton2018:[['Morton and colleagues 2018: protein and muscle gains','مورتون و همکاران ۲۰۱۸: پروتئین و رشد عضله'],'https://doi.org/10.1136/bjsports-2017-097608'],
 singer2024:[['Singer and colleagues 2024: rest between sets','سینگر و همکاران ۲۰۲۴: استراحت بین ست‌ها'],'https://doi.org/10.3389/fspor.2024.1429789'],
 wolf2025:[['Wolf and colleagues 2025: training at long muscle lengths','ولف و همکاران ۲۰۲۵: تمرین در طول بلند عضله'],'https://doi.org/10.7717/peerj.18904']
};

/* Targets you can work towards (called goals before 4.1). A person holds up to three.
   kind: lad (reach an exercise on a ladder), ladn (reach a step), test (reach a test score), active, weeks,
         count (finish N workouts, counted from the day the target was picked), days (day streak).
   Fourth item: the goals it suits. Fifth item: th = group (life, skill, num, habit), lv = the experience levels it is suggested for
   (0 new, 1 a little, 2 experienced, 3 very experienced), num = the numbers a person can choose; {n} in the name is their number.
   In a test target, ex = the exercise it rests on (hidden when health answers rule that exercise out), eq = equipment it needs, no = sore areas that rule it out. */
const ALLGOALS=['independent','health','muscle','strength','lean','power','mobility'];
const MSMAX=3;
const MILESTONES=[
 ['floor',['Get down to the floor and back up','نشستن روی زمین و بلند شدن'],{kind:'lad',p:'balance',id:'floor_rise'},['independent','health','mobility'],{th:'life',lv:[0,1]}],
 ['chair',['Strong legs: chair stands for your age','پاهای قوی: نشست و برخاست متناسب با سن'],{kind:'test',k:'chair30',target:'chairTarget'},['independent','health','mobility'],{th:'life',lv:[0,1]}],
 ['oneleg',['Stand on one leg for {n} seconds','{n} ثانیه ایستادن روی یک پا'],{kind:'test',k:'oneleg',target:30},['independent','health','mobility'],{th:'life',lv:[0,2],num:{min:10,max:60,step:5,def:[20,30,45,60]}}],
 ['stairs',['Climb stairs with ease','بالا رفتن راحت از پله'],{kind:'lad',p:'balance',id:'step_up',plus:'active'},['independent','health'],{th:'life',lv:[0,1]}],
 ['carry',['Carry shopping with ease','حمل راحت خرید'],{kind:'ladn',p:'carry',n:3},['independent','health','strength'],{th:'life',lv:[0,1]}],
 ['active',['{n} active minutes a week','{n} دقیقه تحرک در هفته'],{kind:'active',target:150},['health','lean','independent','mobility'],{th:'habit',lv:[0,3],num:{min:60,max:300,step:30,def:[150,150,150,150]}}],
 ['pushup1',['Your first full push-up','اولین شنا سوئدی کامل'],{kind:'lad',p:'push_h',id:'pushup'},['muscle','strength','health','lean'],{th:'skill',lv:[0,1]}],
 ['pushup20',['{n} push-ups in a row','{n} شنا سوئدی پشت سر هم'],{kind:'test',k:'pushups',target:20,ex:'pushup'},['muscle','strength','lean','power'],{th:'num',lv:[1,3],num:{min:5,max:100,step:5,def:[10,20,30,50]}}],
 ['pullup1',['Your first pull-up','اولین بارفیکس'],{kind:'lad',p:'pull_v',id:'pullup'},['muscle','strength','power'],{th:'skill',lv:[0,2]}],
 ['pistol',['A single-leg squat','اسکوات تک‌پا'],{kind:'lad',p:'squat',id:'pistol'},['strength','power','muscle'],{th:'skill',lv:[1,3]}],
 ['hspu',['A handstand push-up against the wall','شنا بالانس کنار دیوار'],{kind:'lad',p:'push_v',id:'hspu'},['strength','power'],{th:'skill',lv:[2,3]}],
 ['weeks12',['Train for {n} weeks in a row','{n} هفته پشت سر هم تمرین'],{kind:'weeks',target:12},ALLGOALS,{th:'habit',lv:[0,3],num:{min:4,max:52,step:4,def:[12,12,12,12]}}],
 /* new in 4.1 */
 ['tgu',['A Turkish get-up','یک بلند شدن ترکی کامل'],{kind:'lad',p:'carry',id:'tgu'},['strength','mobility','independent','power'],{th:'skill',lv:[1,3]}],
 ['clap',['A clap push-up','شنا سوئدی با کف زدن'],{kind:'lad',p:'plyo',id:'clap_pu'},['power','strength'],{th:'skill',lv:[2,3]}],
 ['snatch',['A kettlebell snatch','اسنچ با کتل‌بل'],{kind:'lad',p:'power',id:'snatch'},['power','lean','strength'],{th:'skill',lv:[2,3]}],
 ['oap',['A one-arm push-up with the hand raised','شنا سوئدی تک‌دست روی سطح بلند'],{kind:'lad',p:'push_h',id:'oap_inc'},['strength','power','muscle'],{th:'skill',lv:[2,3]}],
 ['nordic',['A full Nordic curl','یک نوردیک کامل'],{kind:'lad',p:'hams',id:'nordic'},['strength','muscle','power'],{th:'skill',lv:[2,3]}],
 ['lsit',['A leg-raise hold on handles','نگه داشتن پاها در هوا روی دسته'],{kind:'lad',p:'core',id:'lsit'},['strength','muscle','power'],{th:'skill',lv:[2,3]}],
 ['oapull',['A one-arm pull-up, lowering slowly','بارفیکس تک‌دست با پایین آمدن آهسته'],{kind:'lad',p:'pull_v',id:'oapu_neg'},['strength','power','muscle'],{th:'skill',lv:[3,3]}],
 ['pullupsN',['{n} pull-ups in a row','{n} بارفیکس پشت سر هم'],{kind:'test',k:'pullups',target:10,ex:'pullup',eq:'bar'},['muscle','strength','power'],{th:'num',lv:[1,3],num:{min:3,max:30,step:1,def:[3,5,10,15]}}],
 ['plankN',['Hold a plank for {n} seconds','{n} ثانیه نگه داشتن پلانک'],{kind:'test',k:'plank',target:60,ex:'plank'},['health','lean','strength','muscle','mobility','independent'],{th:'num',lv:[0,3],num:{min:30,max:300,step:15,def:[30,60,120,180]}}],
 ['squatsN',['{n} squats in a row','{n} اسکوات پشت سر هم'],{kind:'test',k:'squats',target:30,ex:'bw_sq',no:['knees']},['lean','health','muscle','independent','power'],{th:'num',lv:[0,2],num:{min:10,max:100,step:5,def:[20,30,50,80]}}],
 ['hang',['Hang from a bar for {n} seconds','{n} ثانیه آویزان ماندن از میله'],{kind:'test',k:'hang',target:30,eq:'bar',no:['shoulders']},['strength','health','muscle','mobility'],{th:'num',lv:[1,3],num:{min:10,max:120,step:5,def:[15,30,60,90]}}],
 ['count',['Finish {n} workouts','تمام کردن {n} جلسه تمرین'],{kind:'count',target:12},ALLGOALS,{th:'habit',lv:[0,3],num:{min:4,max:100,step:4,def:null}}],
 ['days',['A {n}-day streak','{n} روز پیاپی'],{kind:'days',target:14},ALLGOALS,{th:'habit',lv:[0,3],num:{min:7,max:98,step:7,def:[7,14,21,28]}}]
];
const MS_TH={life:['Everyday life','زندگی روزمره'],skill:['Strength skills','مهارت‌های قدرتی'],num:['My numbers','رکوردهای من'],habit:['Habit','عادت']};
const MS_ICON={life:'home',skill:'medal',num:'chart',habit:'flame'};
const MS_LV=[['Starter','مبتدی'],['Intermediate','متوسط'],['Advanced','پیشرفته'],['Expert','حرفه‌ای']];
const TESTS=[['chair30',['Sit-to-stands in 30 seconds','نشست و برخاست در ۳۰ ثانیه'],['reps','تکرار']],['oneleg',['One-leg stand','ایستادن روی یک پا'],['seconds','ثانیه']],['pushups',['Push-ups in a row','شنا سوئدی پشت سر هم'],['reps','تکرار']],['pullups',['Pull-ups or chin-ups','بارفیکس'],['reps','تکرار']],['plank',['Plank hold','نگه داشتن پلانک'],['seconds','ثانیه']],['squats',['Squats in a row','اسکوات پشت سر هم'],['reps','تکرار']],['hang',['Hang from a bar','آویزان ماندن از میله'],['seconds','ثانیه']],['bw',['Body weight','وزن بدن'],['kg','کیلو']],['waist',['Waist at the belly button','دور کمر در سطح ناف'],['cm','سانتی‌متر']]];
/* CDC STEADI chair-stand: below these is below average (men, women) */
const CHAIR_NORM=[[60,14,12],[65,12,11],[70,12,10],[75,11,10],[80,10,9],[85,8,8],[90,7,4]];
const ACTS=[['walk',['Walk','پیاده‌روی']],['cycle',['Cycling','دوچرخه']],['swim',['Swimming','شنا']],['dance',['Dancing','رقص']],['garden',['Gardening','باغبانی']],['sport',['Sport','ورزش']],['other',['Other','سایر']]];
const BADGES=[
 ['first','star',['First session','اولین جلسه'],['Finish your first workout','اولین تمرین را تمام کنید'],s=>s.n>=1],
 ['ten','medal',['Ten down','ده‌تایی'],['10 sessions','۱۰ جلسه'],s=>s.n>=10],
 ['fifty','medal',['Fifty','پنجاه‌تایی'],['50 sessions','۵۰ جلسه'],s=>s.n>=50],
 ['hundred','trophy',['Century','صدتایی'],['100 sessions','۱۰۰ جلسه'],s=>s.n>=100],
 ['streak4','flame',['Four in a row','چهار هفته پیاپی'],['Hit your weekly target 4 weeks running','۴ هفته پشت سر هم به هدف هفتگی برسید'],s=>weekStreak()>=4],
 ['streak12','flame',['Unstoppable','توقف‌ناپذیر'],['12 weeks in a row','۱۲ هفته پشت سر هم'],s=>weekStreak()>=12],
 ['walker','walk',['Walker','اهل پیاده‌روی'],['Log 10 activities','۱۰ فعالیت ثبت کنید'],s=>(s.acts||[]).length>=10],
 ['steady','balance',['Steady feet','پاهای استوار'],['10 balance sessions','۱۰ جلسه تعادل'],s=>(s.balN||0)>=10],
 ['tested','target',['Know your numbers','وضعیت خود را بسنجید'],['Log 3 tests','۳ آزمون ثبت کنید'],s=>s.tests.length>=3],
 ['goal','mountain',['Target reached','رسیدن به هدف'],['Reach one of your targets','به یکی از هدف‌هایتان برسید'],s=>Object.keys(s.msDone||{}).length>=1],
 ['deload','leaf',['Smart recovery','استراحت هوشمندانه'],['Complete a lighter week','یک هفته سبک را کامل کنید'],s=>s.n>=s.profile.days*4],
 ['season','sparkle',['Season one','فصل اول'],['Finish a 12-week season','یک فصل ۱۲ هفته‌ای را تمام کنید'],s=>s.n>=s.profile.days*12],
 ['pr10','bolt',['Record machine','رکوردشکن'],['Set 10 personal records','۱۰ رکورد شخصی ثبت کنید'],s=>s.prs.length>=10],
 ['days7','flame',['Seven days','هفت روز پیاپی'],['A 7-day streak','۷ روز پیاپی فعال باشید'],s=>(s.bestDays||0)>=7],
 ['days30','flame',['Thirty days','سی روز پیاپی'],['A 30-day streak','۳۰ روز پیاپی فعال باشید'],s=>(s.bestDays||0)>=30],
 ['wins10','sparkle',['Small wins','قدم‌های کوچک'],['Do 10 small wins','۱۰ قدم کوچک انجام دهید'],s=>(s.wins||[]).length>=10]
];
/* Small wins (4.1): one tiny task a day, one to three minutes, no equipment. Each: key, icon, text, minutes, rules.
   no = sore areas that rule it out, cond = health conditions that rule it out, gentle = allowed while a doctor's clearance is pending,
   act = also written to the activity log as [type, minutes]. */
const WINS=[
 ['breathe','leaf',['Slow breathing for one minute: in for 4, out for 6','یک دقیقه تنفس آرام: دم با ۴ شماره، بازدم با ۶ شماره'],1,{gentle:true}],
 ['march','walk',['Walk on the spot for 2 minutes','۲ دقیقه قدم زدن درجا'],2,{gentle:true}],
 ['walk10','walk',['Go for a 10-minute walk','۱۰ دقیقه پیاده‌روی کنید'],10,{gentle:true,act:['walk',10]}],
 ['balance','balance',['Stand on one leg with a hand on a worktop: 20 seconds each side','با یک دست روی پیشخوان، روی یک پا بایستید: هر پا ۲۰ ثانیه'],2,{gentle:true,act:['balance',2]}],
 ['sitstand','up',['Stand up from a chair and sit down slowly, 8 times','۸ بار آهسته از صندلی بلند شوید و بنشینید'],2,{no:['knees','hips']}],
 ['calf','up',['Hold a worktop and rise onto your toes, 12 times','پیشخوان را بگیرید و ۱۲ بار روی پنجه پا بلند شوید'],1,{gentle:true}],
 ['wallpush','bolt',['10 slow push-ups against a wall','۱۰ شنا سوئدی آهسته روی دیوار'],2,{no:['shoulders','wrists']}],
 ['shoulders','sun',['Roll your shoulders back 10 times, then circle your arms 10 times','۱۰ بار شانه‌ها را به عقب بچرخانید، بعد ۱۰ بار دست‌ها را بچرخانید'],1,{no:['shoulders'],gentle:true}],
 ['chest','leaf',['Stretch your chest in a doorway: 30 seconds each side','سینه را در چارچوب در بکشید: هر سمت ۳۰ ثانیه'],1,{no:['shoulders'],gentle:true}],
 ['thigh','leaf',['Stretch the back of each thigh with a heel on a step: 30 seconds each','پشت هر ران را با پاشنه روی پله بکشید: هر پا ۳۰ ثانیه'],1,{gentle:true,cond:['osteo']}],
 ['posture','shield',['Stand tall with your back against a wall for one minute','یک دقیقه صاف بایستید و پشت را به دیوار تکیه دهید'],1,{gentle:true}],
 ['neck','leaf',['Stretch your neck gently to each side: 20 seconds each','گردن را آرام به هر طرف بکشید: هر سمت ۲۰ ثانیه'],1,{gentle:true}],
 ['stairs','mountain',['Climb one flight of stairs twice, holding the rail','دو بار یک طبقه پله را با گرفتن نرده بالا بروید'],2,{no:['knees','hips'],cond:['balance','heart','lung']}],
 ['calfstretch','leaf',['Stretch each calf against a wall: 30 seconds each','ساق هر پا را کنار دیوار بکشید: هر پا ۳۰ ثانیه'],1,{gentle:true}]
];
const WINPTS=15;
const RANKS=[[0,'Rookie','تازه‌وارد'],[800,'Starter','شروع‌کننده'],[2500,'Regular','همیشگی'],[6000,'Iron','آهنین'],[12000,'Steel','پولادین'],[25000,'Titanium','تیتانیومی'],[50000,'Legend','اسطوره']];
const AVCOL=['#f0814f','#4fb3a0','#e9c46a','#7aa2ff','#ff7aa8','#9be15d','#c084fc','#38bdf8'];
