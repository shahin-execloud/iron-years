/* Iron Years: the offline exercise coach. Text only: wording per coach style, shared advice per
   exercise family, health cautions and quick help. The steps for each exercise are in coach-steps.js.
   Everything here ships inside the app; nothing is fetched or generated on the phone.
   Rule: every pair is [English, Farsi]. Farsi strings contain no Latin letters. */
'use strict';

/* Wording per coach style. The facts (steps, breathing, mistakes, safety) are the same for all four;
   only these lines change. {0} is the exercise name. */
const COACH_STYLE={
 calm:{
  open:['Take your time. Here is {0}, one step at a time.','عجله نکنید. این هم {0}، قدم‌به‌قدم.'],
  ready:['First, get ready','اول آماده شوید'],
  breath:['Breathing','نفس کشیدن'],
  mist:['Two things to watch','دو نکته که باید مراقبش باشید'],
  fix:['Do this instead','راه درست'],
  safe:['Stay safe','ایمن بمانید'],
  easier:['If you need it easier','اگر آسان‌تر لازم دارید'],
  harder:['When you are ready for more','وقتی آماده بیشتر بودید'],
  close:['That is all. Smooth, steady repetitions.','همین. تکرارهای آرام و منظم.'],
  help:{hurt:['It is good that you listen to your body.','خوب است که به بدنتان گوش می‌دهید.'],hard:['There is no rush. Strength comes one step at a time.','عجله‌ای نیست. قدرت قدم‌به‌قدم می‌آید.'],easy:['A good sign. You are ready for the next step.','نشانه خوبی است. آماده قدم بعدی هستید.'],noeq:['No problem. We can train with what is here.','مشکلی نیست. با همین چیزی که هست تمرین می‌کنیم.']}},
 cheer:{
  open:['Let us learn {0} together. You will love it!','بیا {0} رو با هم یاد بگیریم. عاشقش می‌شی!'],
  ready:['Get set!','آماده شو!'],
  breath:['Breathe with it','نفس یادت نره'],
  mist:['Two easy slips, two easy fixes','دو اشتباه رایج، با راه‌حل ساده'],
  fix:['Easy fix','راه‌حل'],
  safe:['Look after yourself','مراقب خودت باش'],
  easier:['Want it easier? That is fine!','آسون‌تر می‌خوای؟ هیچ اشکالی نداره!'],
  harder:['Feeling strong? Try this!','حس قدرت داری؟ اینو امتحان کن!'],
  close:['That is it. You have got this!','همین! از پسش برمیای!'],
  help:{hurt:['Good call telling me!','خوب شد گفتی!'],hard:['That is fine! Everyone starts somewhere.','اشکالی نداره! همه از یه جایی شروع می‌کنن.'],easy:['Wow, look at you go!','ایول، چه پیشرفتی!'],noeq:['No kit? No worries!','وسیله نداری؟ غصه نخور!']}},
 tough:{
  open:['{0}. Learn it properly, then do it properly.','{0}. درست یاد بگیر، درست انجام بده.'],
  ready:['Set up','آماده‌سازی'],
  breath:['Breathing. Do not skip it','نفس. ازش نگذر'],
  mist:['Mistakes. Fix them','اشتباه‌ها. درستشون کن'],
  fix:['Fix','اصلاح'],
  safe:['Safety. No arguments','ایمنی. بدون چون‌وچرا'],
  easier:['Too much today? Use this','امروز زیاده؟ اینو انجام بده'],
  harder:['Earned more? Take this','حقت بیشتره؟ برو سراغ این'],
  close:['Now do the work. Clean repetitions only.','حالا شروع کن. فقط تکرار تمیز.'],
  help:{hurt:['Pain is not something to push through.','درد چیزی نیست که بخوای باهاش لج کنی.'],hard:['Then step back and do it right.','پس یه پله برگرد و درست انجامش بده.'],easy:['Good. Then it is time to move up.','خوبه. پس وقتشه بری بالاتر.'],noeq:['No equipment is no excuse.','نبودِ وسیله بهانه نیست.']}},
 science:{
  open:['{0}: the movement, broken into clear steps.','{0}: حرکت، در چند گام روشن.'],
  ready:['Starting position','وضعیت شروع'],
  breath:['Breathing pattern','الگوی تنفس'],
  mist:['Common errors and corrections','خطاهای رایج و اصلاح آن‌ها'],
  fix:['Correction','اصلاح'],
  safe:['Safety note','نکته ایمنی'],
  easier:['Option with less load','گزینه با فشار کمتر'],
  harder:['Option with more load','گزینه با فشار بیشتر'],
  close:['Consistent technique makes every set count.','تکنیک یکنواخت هر ست را مؤثر می‌کند.'],
  help:{hurt:['Pain is a signal worth respecting.','درد نشانه‌ای است که باید جدی گرفت.'],hard:['The load should match what you can do today.','فشار تمرین باید با توان امروز شما جور باشد.'],easy:['When a set feels easy, it is time to progress.','وقتی ست آسان است، زمان پیشرفت است.'],noeq:['Muscles respond to effort, not to equipment.','عضله به تلاش پاسخ می‌دهد، نه به وسیله.']}}
};

/* Quick help: the facts, the same for every style. "hurt" always tells the person to stop. */
const COACH_HELP={
 hurt:{n:['It hurts','درد دارد'],t:['Stop this exercise now. Sharp pain, chest pain or dizziness means stop and get medical advice. For a mild ache, try the easier version or swap the exercise.','همین حالا این حرکت را متوقف کنید. درد تیز، درد قفسه سینه یا سرگیجه یعنی دست نگه دارید و با پزشک مشورت کنید. اگر فقط کمی ناراحتی دارید، نسخه آسان‌تر را امتحان کنید یا حرکت را عوض کنید.']},
 hard:{n:['Too hard','خیلی سخت است'],t:['Do fewer repetitions, rest longer, or switch to the easier version.','تکرار کمتری انجام دهید، بیشتر استراحت کنید، یا نسخه آسان‌تر را انتخاب کنید.']},
 easy:{n:['Too easy','خیلی آسان است'],t:['If you finish every set with repetitions to spare, move to the harder version.','اگر همه ست‌ها را با توان اضافه تمام می‌کنید، به نسخه سخت‌تر بروید.']},
 noeq:{n:['No equipment','وسیله ندارم'],t:['Swap this for a version that needs no equipment.','این حرکت را با نسخه‌ای بدون وسیله عوض کنید.']}
};

/* Lines used when the ladder has no easier or harder exercise, and fixed safety lines. */
const COACH_GEN={
 easier:['Do fewer repetitions and take longer rests.','تکرار کمتری انجام دهید و بیشتر استراحت کنید.'],
 harder:['Slow each repetition down, or add one more set.','هر تکرار را آهسته‌تر انجام دهید یا یک ست اضافه کنید.'],
 stop:['Stop if you feel pain, dizziness or chest discomfort, and get medical advice.','اگر درد، سرگیجه یا ناراحتی در قفسه سینه حس کردید، متوقف شوید و با پزشک مشورت کنید.'],
 gentle:['You are on the gentle plan until a doctor clears you. Keep the effort light.','تا وقتی پزشک اجازه نداده، برنامه شما ملایم است. فشار را سبک نگه دارید.'],
 stay:['Stay at this level until your doctor has cleared you.','تا وقتی پزشک اجازه نداده، در همین سطح بمانید.']
};

/* Exercise families. g = body group used for health cautions.
   t = [English, Farsi], each: breathing | mistake 1 | its fix | mistake 2 | its fix | safety note */
const COACH_FAM={
 pushup:{g:'push',t:['Breathe in as you lower. Breathe out as you push.|Hips sagging towards the floor.|Squeeze your bottom and tighten your belly.|Elbows flaring straight out to the sides.|Keep your elbows halfway between your ribs and shoulders.|Stop if you feel sharp pain in a shoulder or wrist.',
  'هنگام پایین رفتن دم بگیرید. هنگام فشار دادن بازدم کنید.|لگن به سمت زمین می‌افتد.|باسن را منقبض و شکم را سفت کنید.|آرنج‌ها کاملاً به طرفین باز می‌شوند.|آرنج‌ها را بین دنده‌ها و شانه‌ها نگه دارید.|اگر در شانه یا مچ درد تیز حس کردید، متوقف شوید.']},
 press:{g:'push',t:['Breathe out as you push up. Breathe in as you lower.|Leaning back as you push.|Tighten your belly and bottom, and keep your ribs down.|Rushing the way down.|Lower for a slow count of two.|Never lift a weight you cannot control. Keep the space around you clear.',
  'هنگام بالا بردن بازدم کنید. هنگام پایین آوردن دم بگیرید.|هنگام فشار دادن به عقب خم می‌شوید.|شکم و باسن را سفت کنید و دنده‌ها را پایین نگه دارید.|پایین آوردن با عجله.|با دو شماره آرام پایین بیاورید.|وزنه‌ای را که کنترلش ندارید بالا نبرید. دور و برتان خالی باشد.']},
 pike:{g:'push',t:['Breathe in on the way down. Breathe out as you push up.|Elbows flaring wide.|Point your elbows back towards your knees.|Dropping onto your head.|Lower slowly and touch down lightly.|Stop if your neck, shoulders or wrists hurt. Come up slowly, as being head-down can make you dizzy.',
  'هنگام پایین رفتن دم بگیرید. هنگام بالا آمدن بازدم کنید.|آرنج‌ها به طرفین باز می‌شوند.|آرنج‌ها را رو به عقب، به سمت زانوها بگیرید.|افتادن روی سر.|آرام پایین بروید و سر را نرم به زمین برسانید.|اگر گردن، شانه یا مچ درد گرفت متوقف شوید. آرام بلند شوید، چون سرِ پایین می‌تواند سرگیجه بیاورد.']},
 row:{g:'pull',t:['Breathe out as you pull. Breathe in as you return.|Shoulders creeping up to your ears.|Pull your shoulders down and back first.|Jerking with your hips or lower back.|Keep your body still, and let your arms and back do the work.|Check that the anchor, door or table is solid before every set.',
  'هنگام کشیدن بازدم کنید. هنگام برگشت دم بگیرید.|شانه‌ها به سمت گوش‌ها بالا می‌آیند.|اول شانه‌ها را پایین و عقب بکشید.|تکان دادن ناگهانی لگن یا کمر.|بدن را ثابت نگه دارید تا فشار روی دست‌ها و پشت بیفتد.|پیش از هر ست مطمئن شوید نقطه اتصال، در یا میز محکم است.']},
 hang:{g:'pull',t:['Breathe out as you pull up. Breathe in as you lower.|Swinging or kicking to get up.|Start every pull from a still hang.|Dropping fast from the top.|Lower slowly until your arms are straight.|Check that the bar or anchor holds your full weight. Step down, do not drop.',
  'هنگام بالا کشیدن بازدم کنید. هنگام پایین آمدن دم بگیرید.|تاب خوردن یا لگد زدن برای بالا رفتن.|هر کشش را از آویزانِ بی‌حرکت شروع کنید.|افتادن سریع از بالا.|آرام پایین بیایید تا دست‌ها صاف شوند.|مطمئن شوید میله یا نقطه اتصال همه وزن شما را تحمل می‌کند. با پا پایین بیایید، نپرید.']},
 pulldown:{g:'pull',t:['Breathe out as you pull. Breathe in as you reach back.|Arching your lower back.|Keep your ribs down and your belly gently tight.|Tensing your neck.|Keep your neck long and your shoulders away from your ears.|Stay in a range that feels comfortable for your shoulders.',
  'هنگام کشیدن بازدم کنید. هنگام برگشت دم بگیرید.|قوس دادن به کمر.|دنده‌ها را پایین و شکم را کمی سفت نگه دارید.|سفت کردن گردن.|گردن را کشیده و شانه‌ها را دور از گوش‌ها نگه دارید.|در دامنه‌ای حرکت کنید که برای شانه‌هایتان راحت است.']},
 squat:{g:'legs',t:['Breathe in as you go down. Breathe out as you stand up.|Knees falling inwards.|Push your knees out, in line with your toes.|Heels lifting off the floor.|Keep your weight over the middle of your feet.|Go only as low as feels comfortable. Stop if a knee hurts sharply.',
  'هنگام پایین رفتن دم بگیرید. هنگام بلند شدن بازدم کنید.|زانوها به داخل می‌افتند.|زانوها را به بیرون، هم‌جهت با پنجه پا فشار دهید.|پاشنه‌ها از زمین بلند می‌شوند.|وزن را روی وسط کف پا نگه دارید.|فقط تا جایی پایین بروید که راحت است. اگر زانو درد تیز گرفت، متوقف شوید.']},
 wallsit:{g:'legs',t:['Breathe normally the whole time. Never hold your breath.|Pushing your hands on your thighs.|Rest your hands by your sides or on the wall.|Knees far in front of your toes.|Walk your feet forward until your knees are above your ankles.|Stand up if you feel dizzy or any pain.',
  'در تمام مدت عادی نفس بکشید. هرگز نفس را حبس نکنید.|فشار دادن دست‌ها روی ران‌ها.|دست‌ها را کنار بدن یا روی دیوار بگذارید.|زانوها خیلی جلوتر از پنجه پا.|پاها را جلو ببرید تا زانوها بالای مچ پا باشند.|اگر سرگیجه یا درد داشتید بلند شوید.']},
 single:{g:'legs',t:['Breathe in as you go down. Breathe out as you come up.|Front knee falling inwards.|Keep your knee pointing the same way as your toes.|Rushing and losing balance.|Move slowly, and touch a wall or chair if you need to.|Train next to a support until your balance is steady.',
  'هنگام پایین رفتن دم بگیرید. هنگام بالا آمدن بازدم کنید.|زانوی جلو به داخل می‌افتد.|زانو را هم‌جهت با پنجه پا نگه دارید.|عجله کردن و از دست دادن تعادل.|آرام حرکت کنید و اگر لازم شد دیوار یا صندلی را بگیرید.|تا وقتی تعادلتان خوب نشده، کنار یک تکیه‌گاه تمرین کنید.']},
 hinge:{g:'hinge',t:['Breathe in as you bend. Breathe out as you stand tall.|Rounding your back.|Keep your chest proud and your back long.|Bending your knees as in a squat.|Push your bottom back, with your knees only slightly bent.|Stop if you feel pain in your lower back. A stretch in the thighs is normal.',
  'هنگام خم شدن دم بگیرید. هنگام صاف ایستادن بازدم کنید.|گرد شدن کمر.|سینه را جلو و پشت را کشیده نگه دارید.|خم کردن زانوها مثل اسکوات.|باسن را به عقب ببرید و زانوها را فقط کمی خم کنید.|اگر در کمر درد حس کردید متوقف شوید. کشش در پشت ران طبیعی است.']},
 bridge:{g:'hinge',t:['Breathe out as you lift. Breathe in as you lower.|Arching your lower back at the top.|Keep your ribs down and squeeze your bottom.|Hips dropping during the movement.|Keep your hips high and level the whole time.|If the back of your thigh cramps, rest and shake it out.',
  'هنگام بالا بردن بازدم کنید. هنگام پایین آوردن دم بگیرید.|قوس دادن به کمر در بالا.|دنده‌ها را پایین نگه دارید و باسن را منقبض کنید.|افتادن لگن در طول حرکت.|لگن را در تمام مدت بالا و هم‌سطح نگه دارید.|اگر پشت ران گرفت، استراحت کنید و پا را تکان دهید.']},
 nordic:{g:'hinge',t:['Breathe in as you lower. Breathe out as you come back.|Bending at the hips.|Keep one straight line from your knees to your shoulders.|Falling too fast.|Resist the way down for as long as you can.|Kneel on a cushion and be ready to catch yourself with your hands.',
  'هنگام پایین رفتن دم بگیرید. هنگام برگشت بازدم کنید.|خم شدن از لگن.|از زانو تا شانه یک خط صاف نگه دارید.|افتادن خیلی سریع.|تا جایی که می‌توانید در برابر پایین رفتن مقاومت کنید.|روی بالش زانو بزنید و آماده باشید با دست‌ها خود را بگیرید.']},
 swing:{g:'power',t:['Breathe out sharply as your hips snap forward. Breathe in as the weight falls.|Lifting the weight with your arms.|Let your hips throw it, and keep your arms loose.|Squatting instead of bending at the hips.|Push your bottom back, with your knees only slightly bent.|Keep people, pets and furniture well clear. Never round your back to pick the weight up.',
  'وقتی لگن به جلو می‌آید، تند بازدم کنید. وقتی وزنه پایین می‌آید دم بگیرید.|بلند کردن وزنه با دست‌ها.|بگذارید لگن وزنه را پرتاب کند و دست‌ها شل بمانند.|نشستن مثل اسکوات به‌جای خم شدن از لگن.|باسن را به عقب ببرید و زانوها را فقط کمی خم کنید.|آدم‌ها، حیوانات و وسایل را دور نگه دارید. هرگز با کمر گرد وزنه را برندارید.']},
 jump:{g:'power',t:['Breathe in before you jump. Breathe out as you land.|Landing with stiff legs.|Land softly on bent knees, as quietly as you can.|Jumping when you are tired.|End the set when your jumps get lower.|Use a floor that is not slippery, and wear good shoes. Stop if a joint hurts.',
  'پیش از پرش دم بگیرید. هنگام فرود بازدم کنید.|فرود با پاهای خشک و صاف.|نرم و بی‌صدا روی زانوهای خم فرود بیایید.|پریدن در حال خستگی.|وقتی پرش‌ها کوتاه‌تر شد، ست را تمام کنید.|روی زمینی که لیز نیست و با کفش خوب بپرید. اگر مفصلی درد گرفت، متوقف شوید.']},
 plyopush:{g:'push',t:['Breathe in as you lower. Breathe out hard as you push.|Landing on straight, locked elbows.|Catch yourself with soft, bent elbows.|Grinding out slow repetitions.|End the set as soon as you slow down.|Stop if your wrists or shoulders hurt. Use a surface that is not slippery.',
  'هنگام پایین رفتن دم بگیرید. هنگام فشار دادن محکم بازدم کنید.|فرود روی آرنج‌های صاف و قفل‌شده.|با آرنج‌های نرم و خم خود را بگیرید.|ادامه دادن با تکرارهای کُند.|همین که کُند شدید، ست را تمام کنید.|اگر مچ یا شانه درد گرفت متوقف شوید. روی سطحی که لیز نیست تمرین کنید.']},
 plank:{g:'core',t:['Keep breathing steadily. Never hold your breath.|Hips sagging.|Squeeze your bottom and pull your belly in.|Head dropping or looking up.|Look at the floor and keep your neck long.|Stop when your lower back starts to ache or sag.',
  'آرام و پیوسته نفس بکشید. هرگز نفس را حبس نکنید.|افتادن لگن.|باسن را منقبض کنید و شکم را تو بکشید.|افتادن سر یا نگاه کردن به بالا.|به زمین نگاه کنید و گردن را کشیده نگه دارید.|وقتی کمر شروع به درد یا افتادن کرد، متوقف شوید.']},
 floorcore:{g:'core',t:['Breathe out slowly as you move. Breathe in as you return.|Lower back arching.|Move less far and keep your belly tight.|Moving too fast.|Slow down. Control matters more than how far you move.|Stop if you feel pain in your lower back or neck.',
  'هنگام حرکت آرام بازدم کنید. هنگام برگشت دم بگیرید.|قوس افتادن به کمر.|دامنه حرکت را کمتر کنید و شکم را سفت نگه دارید.|حرکت خیلی سریع.|آهسته‌تر حرکت کنید. کنترل از دامنه حرکت مهم‌تر است.|اگر در کمر یا گردن درد حس کردید، متوقف شوید.']},
 carry:{g:'core',t:['Breathe normally, with short, steady breaths.|Leaning to one side.|Stand tall with your shoulders level.|Carrying on after your posture breaks.|Put the weight down before you start to lean.|Clear your path first. Bend your knees, with a straight back, to put the weight down.',
  'عادی نفس بکشید، با نفس‌های کوتاه و منظم.|خم شدن به یک طرف.|صاف بایستید و شانه‌ها را هم‌سطح نگه دارید.|ادامه دادن بعد از به هم خوردن حالت بدن.|پیش از آن‌که کج شوید، وزنه را زمین بگذارید.|اول مسیر را خالی کنید. برای زمین گذاشتن وزنه، زانوها را خم کنید و کمر را صاف نگه دارید.']},
 curl:{g:'pull',t:['Breathe out as you bend your arms. Breathe in as you straighten them.|Swinging your body to help.|Keep your body still, so only your forearms move.|Elbows drifting forward or back.|Keep your elbows in one place.|Stop if you feel sharp pain in an elbow or wrist.',
  'هنگام خم کردن دست‌ها بازدم کنید. هنگام صاف کردن دم بگیرید.|تاب دادن بدن برای کمک.|بدن را ثابت نگه دارید تا فقط ساعدها حرکت کنند.|جابه‌جا شدن آرنج‌ها به جلو یا عقب.|آرنج‌ها را در یک جا ثابت نگه دارید.|اگر در آرنج یا مچ درد تیز حس کردید، متوقف شوید.']},
 triceps:{g:'push',t:['Breathe in as you bend your arms. Breathe out as you straighten them.|Elbows flaring wide.|Keep your elbows close together.|Pushing with your shoulders or hips.|Keep your body still and bend only at the elbows.|Stop if your elbows or shoulders hurt.',
  'هنگام خم کردن دست‌ها دم بگیرید. هنگام صاف کردن بازدم کنید.|باز شدن آرنج‌ها به طرفین.|آرنج‌ها را نزدیک هم نگه دارید.|فشار دادن با شانه یا لگن.|بدن را ثابت نگه دارید و فقط از آرنج خم شوید.|اگر آرنج یا شانه درد گرفت، متوقف شوید.']},
 calf:{g:'legs',t:['Breathe out as you rise. Breathe in as you lower.|Bouncing at the bottom.|Pause for a second in the stretch.|Rolling onto the outside of your foot.|Push up through your big toe.|Hold a rail or wall so you cannot slip off the step.',
  'هنگام بالا رفتن بازدم کنید. هنگام پایین آمدن دم بگیرید.|بالا و پایین پریدن در پایین حرکت.|یک ثانیه در حالت کشش مکث کنید.|غلتیدن روی لبه بیرونی پا.|از روی انگشت شست پا بالا بروید.|نرده یا دیوار را بگیرید تا از پله سُر نخورید.']},
 balance:{g:'balance',t:['Breathe normally. Do not hold your breath.|Looking down at your feet.|Look at a point straight ahead.|Practising far from support.|Stay within reach of a worktop or sturdy chair.|If you feel dizzy or unsteady, hold on and sit down.',
  'عادی نفس بکشید. نفس را حبس نکنید.|نگاه کردن به پاها.|به نقطه‌ای روبه‌رو نگاه کنید.|تمرین کردن دور از تکیه‌گاه.|نزدیک پیشخوان یا یک صندلی محکم بمانید.|اگر سرگیجه یا بی‌تعادلی حس کردید، جایی را بگیرید و بنشینید.']}
};

/* Health cautions: reported condition -> body group -> one extra line. "all" applies when no group line matches.
   The app only reads answers already stored on the phone. It never diagnoses. */
const COACH_CAUTION={
 bp:{all:['High blood pressure: breathe out on the effort and never hold your breath.','فشار خون بالا: هنگام فشار آوردن نفس را بیرون بدهید و هرگز نفس را حبس نکنید.'],
  core:['High blood pressure: keep breathing during holds. Stop if you feel dizzy or get a headache.','فشار خون بالا: هنگام نگه داشتن، نفس بکشید. اگر سرگیجه یا سردرد گرفتید متوقف شوید.']},
 heart:{all:['Heart condition: keep the effort moderate. Stop at once for chest pain, breathlessness or dizziness.','بیماری قلبی: فشار را متوسط نگه دارید. با درد قفسه سینه، تنگی نفس یا سرگیجه فوراً متوقف شوید.']},
 diabetes:{all:['Diabetes: keep a sugary snack nearby. Stop if you feel shaky, sweaty or confused.','دیابت: یک خوراکی شیرین دمِ دست داشته باشید. اگر لرزش، عرق سرد یا گیجی حس کردید متوقف شوید.']},
 osteo:{all:['Low bone density: move smoothly. Avoid sudden jerks and rounding your back.','تراکم استخوان کم: نرم و روان حرکت کنید. از تکان ناگهانی و گرد کردن کمر دوری کنید.'],
  hinge:['Low bone density: keep your back long and straight. Do not round or twist your spine.','تراکم استخوان کم: پشت را کشیده و صاف نگه دارید. ستون فقرات را گرد نکنید و نچرخانید.'],
  core:['Low bone density: keep your back long and straight. Do not round or twist your spine.','تراکم استخوان کم: پشت را کشیده و صاف نگه دارید. ستون فقرات را گرد نکنید و نچرخانید.'],
  power:['Low bone density: leave out jumps and jolts unless your doctor has agreed to them.','تراکم استخوان کم: پرش و ضربه را کنار بگذارید، مگر این‌که پزشک اجازه داده باشد.']},
 arthritis:{legs:['Arthritis: stay in a range that is comfortable for your knees and hips. A mild ache is fine, sharp pain is not.','آرتروز: در دامنه‌ای حرکت کنید که برای زانو و لگن راحت است. کمی ناراحتی اشکال ندارد، درد تیز نه.'],
  hinge:['Arthritis: stay in a range that is comfortable for your hips. A mild ache is fine, sharp pain is not.','آرتروز: در دامنه‌ای حرکت کنید که برای لگن راحت است. کمی ناراحتی اشکال ندارد، درد تیز نه.'],
  power:['Arthritis: land softly, or choose a version without jumping.','آرتروز: نرم فرود بیایید یا نسخه‌ای بدون پرش انتخاب کنید.'],
  balance:['Arthritis: take small, comfortable steps and hold your support.','آرتروز: قدم‌های کوچک و راحت بردارید و تکیه‌گاه را بگیرید.']},
 backpain:{all:['Back pain: keep your back straight and your belly gently tight. Stop if pain travels down a leg.','کمردرد: کمر را صاف و شکم را کمی سفت نگه دارید. اگر درد به پا کشید، متوقف شوید.']},
 shoulder:{push:['Shoulder problem: stay in a range without pain. Keep your shoulders down, away from your ears.','مشکل شانه: در دامنه بدون درد حرکت کنید. شانه‌ها را پایین و دور از گوش‌ها نگه دارید.'],
  pull:['Shoulder problem: stay in a range without pain. Keep your shoulders down, away from your ears.','مشکل شانه: در دامنه بدون درد حرکت کنید. شانه‌ها را پایین و دور از گوش‌ها نگه دارید.'],
  core:['Shoulder problem: if holding your weight on your arms hurts, choose another exercise.','مشکل شانه: اگر تحمل وزن روی دست‌ها درد دارد، حرکت دیگری انتخاب کنید.']},
 wrist:{push:['Wrist pain: make fists or hold handles so your wrists stay straight.','درد مچ: دست‌ها را مشت کنید یا دسته بگیرید تا مچ صاف بماند.'],
  core:['Wrist pain: rest on your forearms or fists so your wrists stay straight.','درد مچ: روی ساعد یا مشت تکیه کنید تا مچ صاف بماند.']},
 balance:{legs:['Balance: stay within reach of a wall or sturdy chair.','تعادل: نزدیک دیوار یا یک صندلی محکم بمانید.'],
  hinge:['Balance: stay within reach of a wall or sturdy chair.','تعادل: نزدیک دیوار یا یک صندلی محکم بمانید.'],
  power:['Balance: stay within reach of a wall or sturdy chair.','تعادل: نزدیک دیوار یا یک صندلی محکم بمانید.'],
  balance:['Balance: keep one hand close to your support the whole time.','تعادل: در تمام مدت یک دست را نزدیک تکیه‌گاه نگه دارید.']},
 lung:{all:['Lung condition: keep your reliever inhaler nearby. Rest if breathing gets hard.','بیماری ریوی: اسپری تنفسی خود را دمِ دست بگذارید. اگر نفس کشیدن سخت شد، استراحت کنید.']},
 surgery:{all:['Recent surgery: follow your surgeon’s limits first. If you are unsure, leave this out until you have asked.','جراحی اخیر: اول محدودیت‌های جراح خود را رعایت کنید. اگر مطمئن نیستید، تا وقتی نپرسیده‌اید این حرکت را انجام ندهید.']},
 preg:{all:['Pregnancy: do not lie flat on your back for long. Stop if you feel dizzy, unwell or in pain.','بارداری: مدت طولانی صاف به پشت نخوابید. اگر سرگیجه، ناخوشی یا درد حس کردید متوقف شوید.']}
};
