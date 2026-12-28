# Farsi wording

How the Farsi texts of Iron Years are written, which phrases were corrected in version 4.1, and what a native speaker still needs to read.

The 4.1 review was done by Claude, phrase by phrase against the glossary below. It was not done by a native speaker. The automated check `FR-321` in `tests/v41.js` fails if one of the replaced phrases comes back.

## Rules

- Translate the meaning, not the words. "Workout" is «تمرین», never a phrase built from «کار».
- Write for an older reader who has never been to a gym. Prefer the everyday word: «لینک», not «پیوند».
- Keep gym loanwords that Farsi speakers really use: «ست», «تکرار», «اسکوات», «پلانک», «شنا سوئدی», «بارفیکس».
- Address the person as «شما». The cheerful and the tough coach speak informally («تو») on purpose.
- Farsi screens show no Latin letters and only Persian digits. Numbers are converted when the screen is drawn.
- Use the half-space (‌) inside compound words: «می‌کند», «هدف‌ها».

## Glossary

| English | Farsi used in the app | Not used |
| --- | --- | --- |
| workout, session | تمرین، جلسه تمرین | کار کردن |
| to train a muscle; a muscle is trained | تمرین دادن؛ تمرین می‌بیند | عضله کار می‌کند |
| exercise (one move) | حرکت | |
| set, repetition, rest | ست، تکرار، استراحت | |
| warm-up, cool-down | گرم کردن، سرد کردن | |
| finisher | حرکت پایانی | پایان‌بخش |
| goal (what I want from training) | اولویت | |
| target (something to reach) | هدف | |
| reached (a target) | رسیدید | هدف رسید |
| day streak | روز پیاپی | |
| weekly streak | هفته پیاپی | |
| small win | قدم کوچک | |
| points, level, badge | امتیاز، سطح، نشان | |
| push-up, pull-up | شنا سوئدی، بارفیکس | |
| wall sit | نشستن با تکیه به دیوار | نشستن روی دیوار |
| marching on the spot | قدم زدن درجا | رژه درجا |
| effort, to push | فشار، فشار آوردن | بخش سخت |
| stop short of your limit | چند تکرار زودتر دست نگه داشتن | در ذخیره ماندن، ناتوانی |
| recovery | بازیابی بدن | ریکاوری |
| link, profile | لینک، پروفایل | پیوند، نمایه |
| Progress tab | بخش پیشرفت | زبانه پیشرفت |
| planned (a day) | در برنامه | برنامه‌ریزی‌شده |
| worktop | پیشخوان | |

## Replaced phrases

| English | Was | Now |
| --- | --- | --- |
| Today works (chest, back) | امروز کار می‌کند | عضلات امروز |
| the muscles you trained | عضلاتی که کار کرده‌اید | عضلاتی که تمرین داده‌اید |
| most work, some work, a little | بیشترین کار، کار متوسط، کمی | تمرین زیاد، تمرین متوسط، تمرین کم |
| a stronger red means more work | یعنی کار بیشتر | یعنی تمرین بیشتر |
| Dumbbells work for most moves | دمبل برای بیشتر حرکات کار می‌کند | با دمبل هم بیشتر حرکات را می‌شود انجام داد |
| Goal reached | هدف رسید | به هدف رسیدید؛ رسیدن به هدف |
| wall sit | نشستن روی دیوار | نشستن با تکیه به دیوار |
| marching on the spot | رژه درجا | قدم زدن درجا |
| Joints that feel good | مفاصلی با حس خوب | مفاصل روان و بی‌درد |
| Look and feel (settings) | ظاهر و حس | ظاهر برنامه |
| Look and feel stronger | ظاهر و حس قوی‌تر | بدنی قوی‌تر و خوش‌فرم‌تر |
| solid technique | تکنیک محکم | با تکنیک خوب |
| fast and crisp | سریع و تیز | سریع و دقیق |
| stop with 2 reps in the tank | با ۲ تکرار توان باقی‌مانده تمام کنید | وقتی هنوز ۲ تکرار دیگر می‌توانید، دست نگه دارید |
| so your body can recover | تا بدن بازیابی شود | تا بدن فرصت بازیابی داشته باشد |
| Sessions are counted, not dated | جلسه‌ها شمرده می‌شوند، نه تاریخ‌گذاری | جلسه‌ها به ترتیب شمرده می‌شوند و به تاریخ بسته نیستند |
| Leg burner | سوزاننده پا | تمرین فشرده پا |
| Finisher | پایان‌بخش | حرکت پایانی |
| the Progress tab | زبانه پیشرفت | بخش پیشرفت |
| profile | نمایه | پروفایل |
| more reps kept in reserve | تکرارهای بیشتری در ذخیره می‌ماند | در هر ست چند تکرار زودتر دست نگه می‌دارید |
| already meets the health guidelines | همین حالا رهنمودهای سلامت را پوشش می‌دهد | برای توصیه‌های سلامت کافی است |
| Skip rest | رد شدن از استراحت | رد کردن استراحت |
| short of failure; no need to go to failure | مانده به ناتوانی؛ تا ناتوانی بروید | مانده به آخر توان؛ تا آخر توان بروید |
| breathe out on the effort | در بخش سخت بازدم کنید | هنگام فشار آوردن نفس را بیرون بدهید |
| Share my win; share the link | اشتراک موفقیت؛ اشتراک پیوند | فرستادن موفقیت؛ فرستادن لینک |
| Record machine (badge) | ماشین رکورد | رکوردشکن |
| Fast, springy, athletic | سریع، فنری، ورزشکارانه | سریع، چابک و پرانرژی |
| Planned | برنامه‌ریزی‌شده | در برنامه |
| How to do it | چطور انجام دهیم | روش انجام |
| a body figure shows | یک پیکره نشان می‌دهد | تصویر بدن نشان می‌دهد |
| Now do the work; let us work | برو سر کار؛ بریم سر کار | شروع کن؛ شروع کنیم |
| Recovery: | ریکاوری: | برای بازیابی بدن: |
| Good evening (as a greeting) | شب بخیر | عصر بخیر؛ «شب بخیر» فقط از ساعت ۲۱ |
| Good afternoon | عصر بخیر | روز بخیر |

## Greetings by time of day

| Time | Farsi |
| --- | --- |
| Before 12:00 | صبح بخیر |
| 12:00 to 17:00 | روز بخیر |
| 17:00 to 21:00 | عصر بخیر |
| From 21:00 | شب بخیر |

## Still to check with a native speaker

These read as understandable but may not be what a Farsi-speaking trainer would say. They were left unchanged in 4.1.

| Where | Current Farsi | English | Doubt |
| --- | --- | --- | --- |
| Exercise name | حشره مرده | Dead bug | Often said as «ددباگ» |
| Look (4.4) | پارچه‌ای نرم | Soft fabric | New in 4.4; check it reads as a look, not a material |
| Colour names (4.4) | نارنجی آتشین، آبی برقی، قرمز آتشین، سبز لیمویی، سرخابی، زرد آفتابی | Ember orange, Electric blue, Fire red, Lime, Magenta, Sunshine | New in 4.4 |
| Exercise name | سگ و پرنده | Bird dog | Often «برد داگ» |
| Exercise name | نگه داشتن بدن گرد | Hollow-body hold | Unclear; perhaps «هالو بادی» or «حالت قایق» |
| Exercise name | اره بدن با بند تعلیقی | Suspension body saw | Literal |
| Exercise name | راه رفتن کرمی | Inchworm walk-out | Literal |
| Exercise name | بلند شدن ترکی | Turkish get-up | Often «گت‌آپ ترکی» |
| Exercise name | پرچم اژدها | Dragon flag | Often «دراگون فلگ» |
| Exercise name | نگه داشتن خرسی، راه رفتن خرسی | Bear hold, bear crawl | Literal |
| Exercise name | زیربغل (for every row) | Row | Gym word for the lats; check it suits horizontal rows |
| Section name | جفت الف، جفت ب | Pair A, Pair B | Perhaps «جفت اول»، «جفت دوم» |
| Phase name | توان | Power | Perhaps «قدرت انفجاری» |
| Coach step texts | all 134 exercises | | Written with Claude, checked only by automated rules |
| Health cautions | `js/coach.js` | | Need a qualified reader, not only a language check |
| Rest screen (4.3) | آماده‌ام، در حال استراحت، زمان‌سنج استراحت | Ready, Resting, Rest timer | Written with Claude |
| Tabs (4.3) | روش، تنظیم، سابقه | How, Adjust, History | Short words chosen to fit a narrow button |
| Active rest (4.3) | در زمان استراحت، اگر دوست داشتید؛ انجام دادم؛ آویزان شدن از میله | While you rest, if you like; Did it; Hang from the bar | Written with Claude |
| Stretches (4.3) | all 25 in `js/recover.js` | | Written with Claude, checked only by automated rules |
| Gregorian months (4.3) | ژانویه، فوریه، مارس، آوریل، مه، ژوئن، ژوئیه، اوت، سپتامبر، اکتبر، نوامبر، دسامبر | | The French-derived names used in Iran |

## Adding or changing Farsi text

1. Write the English and the Farsi side by side, as everywhere in the code: `['English','فارسی']`.
2. Check the new text against the glossary above.
3. Run `cd tests && npm test`. The checks fail on Latin letters or Western digits in Farsi, on Persian text in English, and on any replaced phrase.
