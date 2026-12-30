# 04 · תמונה, סאונד, טיפוגרפיה ועריכה (30.12.2026)

25 מקורות שנפתחו ונקראו (לא מתקציר בחיפוש), ועוד 11 נוספים בסוף. הסיכום במילים שלנו.

**איך נקרא:** דרך WebFetch, שמחזיר תמצית של העמוד לפי שאלות, ולא עותק מילה במילה. לפני ציטוט פומבי של מספר חוזרים למקור. בפריטים 17, 18 ו-24 נקראו כ-100,000 התווים הראשונים (הסוף, בעיקר דיון ומקורות, לא נקרא).

**סימון ראיות:** 🟢 מחקר או תיעוד טכני · 🟡 ניסיון של איש מקצוע · 🔴 חלש (מדגם קטן, בלי מקור או מסקנה עקיפה). "אצלנו" הוא היישום שלנו, לא טענה של המקור.
**נבדק** = הרצתי בפועל על המנוע (three r149, swiftshader, 1080×1920) או על הקריינות של slow-blink. שום קובץ מנוע לא שונה.

---

## א. תמונה ותלת-ממד (1–9)

1. **Wing It!: From Concept to Render** · Andy Goralczyk, Blender Studio · 2025 · https://studio.blender.org/blog/wing-it-from-concept-to-render/ · 🟡
   הצבת האורות היא כ-20% מהעבודה, והשאר איטרציות (שוט לדוגמה: 12 גרסאות). גוון הסביבה נלקח מתסריט הצבע. לכל דמות ריג עם key ושני rim שנצבעים בנפרד. רק השמש מטילה צל, ומדרג צבע לפי עומק מפריד את הדמות מהרקע.
   **אצלנו:** ריג אור שזז עם הדמות ולא עם החדר; `castShadow` רק ל-key; ו-fog בצבע הרקע (לא אפור) כמפריד עומק.

2. **GPU Gems, פרק 16: Real-Time Approximations to Subsurface Scattering** · Simon Green, NVIDIA · 2004 · https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering · 🟢
   Wrap lighting: `max(0,(N·L+w)/(1+w))` עם w=0.2, ופס גוון אדמדם (‎.15,0,0) ברוחב 0.3 סביב קו האור-צל. נותן רושם של חומר רך כמעט בלי עלות.
   **אצלנו:** תיקון shader קטן לפרווה ולקרם (מתכון 3). נבדק: ההחלפה נתפסת ב-r149, וזמן הפריים כמעט לא השתנה (כ-575–585 מול 610 אלפיות, כולל כתם מגע ואור נוסף).

3. **Outdoors lighting** · Inigo Quilez · בלי שנה בעמוד · https://iquilezles.org/articles/outdoorslighting · 🟡
   שלושה אורות מספיקים: שמש חמה בעוצמה 1–1.5, שמיים כחלחלים כ-0.2 מלמעלה, והחזר חם כ-0.3 מכיוון אופקי הפוך לשמש. הצל עצמו נצבע (חזקות 1 / 1.2 / 1.5 לכל ערוץ), ולכן שוליו חמים. בהירות מעלים באורות, לא בצבע החומר.
   **אצלנו:** key חם, hemi קריר, ואור החזר כתום חלש מהרצפה בצד הנגדי. היום ה-hemi וה-key שניהם חמים, ולכן הצללים בוציים.

4. **100 Three.js Tips** · Jocelyn Lecamus, Utsubo · עודכן 9.2026 · https://www.utsubo.com/blog/threejs-best-practices-100-tips · 🟡
   עד כ-3 אורות דינמיים, PointLight עם צל עולה פי 6, הקפאת `shadow.autoUpdate` בסצנה סטטית, פוסט בחצי רזולוציה, bloom רק מעל סף 0.8–1.
   **אצלנו, נבדק:** הטיפים נכתבו ל-GPU ואצלנו צוואר הבקבוק הוא פיקסלים. הקפאת צל חסכה רק כ-2% (575→564) ומפת צל 1024 כ-2%. רינדור ב-75% חסך 38% (355), וב-50% חסך 67% (192). יש רק 65 קריאות ציור ו-40 אלף משולשים, אז אין טעם לאחד גאומטריה.

5. **three.js manual: Shadows** · three.js · תיעוד חי · https://threejs.org/manual/en/shadows.html · 🟢
   צל מזויף: מישור עם עיגול רך, 0.001 מעל הרצפה, `depthWrite:false`, בגודל פי 4 מהרדיוס. כשהגוף קופץ השקיפות יורדת מ-1 ל-0.25. תיבת מצלמת הצל צריכה להיות קטנה ככל האפשר.
   **אצלנו:** כתם מגע חום (לא שחור) מתחת לחתול **בנוסף** לצל האמיתי, שדועך לפי `hop`. נבדק: הכפות נראות "יושבות" על הרצפה.

6. **Color Harmonization** · Cohen-Or, Sorkine, Gal, Leyvand, Xu · 2006 (לפי הנתיב, לא מצוין בטקסט) · https://www.microsoft.com/en-us/research/wp-content/uploads/2006/07/harmonization.pdf · 🟢
   תבניות הרמוניה על גלגל הגוונים: מגזר רחב 93.6° ומגזר צר 18°. בתבניות I, X, Y המרכזים במרחק 180°, וב-L במרחק 90°. סטייה נמדדת לפי מרחק הגוון כפול הרוויה, כלומר צבע חיוור כמעט לא מפריע.
   **אצלנו:** מטטה בגוון 19° והרקע הקרם ב-34°, אותה משפחה, ולכן הוא נבלע. טורקיז-מנטה (גוון כ-160–200°) ברוויה נמוכה מפריד. נבדק עם `#BFDCD2`: החתול קופץ קדימה. ה-leaf שלנו (148°) הוא מבטא קטן, לא משטח.

7. **Depth of Field** · Jasper Flick, Catlike Coding · 2018 (לא מצוין בעמוד; נכתב ב-Unity 2017.3) · https://catlikecoding.com/unity/tutorials/advanced-rendering/depth-of-field/ · 🟢
   עיגול הטשטוש = (עומק − מוקד) / טווח, חתוך ל-‎±1. עובדים בחצי רזולוציה עם 22 דגימות. רקע וקדמה מטושטשים בנפרד, אחרת נוצרת הילה סביב הדמות.
   **אצלנו:** במקום shader עומק: שתי שכבות. רקע בלי דמות מרונדר פעם אחת לשוט, מטושטש ב-canvas, והדמות מעליו (מתכון 5).

8. **Video Game Blurs / Dual Kawase** · Wladislav Artsimovich · 2025 · https://blog.frost.kiwi/dual-kawase/ · 🟢
   טשטוש ריבועי יקר (7×7 = 49 דגימות לפיקסל, מופרד = 14). כל הקטנה לחצי מרחיבה את הטשטוש כמעט בחינם. Dual Kawase: 5 דגימות בירידה ו-8 בעלייה. דילוג על שלבים יוצר רשת או הבהוב.
   **אצלנו:** bloom וטשטוש רקע על canvas של 270×480 ואז מתיחה, לא `blur()` על פריים מלא. נבדק: bloom וגוון יחד 92 אלפיות לפריים.

9. **Production Friendly Microfacet Sheen BRDF** · Estevez & Kulla, Sony Imageworks · 2017 · https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_sheen.pdf · 🟢
   ברק בד: עוצמה בזוויות משיקות, חספוס r בין 0 ל-1. r נמוך שומר את הברק בקצה הצללית, r גבוה מציף את כל המשטח. שכבת הבסיס מוחלשת לפי האלבדו של הברק.
   **אצלנו:** לפרווה `sheenRoughness` ‎.35–.45 (היום ‎.6, מפוזר) ו-`sheen` ‎.5: פלומה בקצה, בלי להלבין את הכתום. לספה ולשטיח להשאיר ‎.45–.6. (לא נבדק ויזואלית.)

## ב. סאונד (10–16)

10. **Mixing For Mobile** · Justin Sheriff, Sound On Sound · 2026 · https://www.soundonsound.com/techniques/mixing-mobile?amp · 🟡
    הטלפון חי ב-500Hz–4kHz, ומובנות הדיבור ב-1–4kHz. בס נשמע רק דרך הרמוניות (רוויה), ובקיק הנקישה חשובה יותר מהבאם. ההשמעה כמעט מונו, אז ההפרדה באה מאוקטבות ומתזמון ולא מפאן.
    **אצלנו:** `pluck_bass` ו-`kick` כמעט נעלמים בטלפון. מתכון 7. נבדק: 5–6 dB יותר מעל 400Hz.

11. **Duck Tales** · Larry the O, Sound On Sound · 2016 · https://www.soundonsound.com/techniques/duck-tales · 🟡
    דאקינג עדין: יחס 2:1, attack כ-15–20ms, ו-release ארוך (600–700ms) כדי שהמוזיקה לא תקפוץ בכל נשימה. עדיף דאקינג לפי תדר.
    **אצלנו:** `env_follow(rel=.30)` קצר מדי ויוצר "נשימות". ‎.012→.018 ו-‎.30→.65. חיתוך 1.5–4kHz כבר קיים אצלנו ונכון.

12. **Background Ducking… for TV with Clear Speech** · Torcoli ואחרים, AES 146 · 2019 · https://salford-repository.worktribe.com/OutputFile/1489990 · 🟢 (22 מאזינים)
    קריינות מעל מוזיקה: הפרש של לפחות 10 LU ועד כ-15; מעל אמביינט 15–20. לא-מומחים רצו כ-4 LU יותר ממומחים.
    **אצלנו, נבדק:** אצלנו המוזיקה כ-18 dB מתחת לדיבור בזמן דיבור, מעבר לטווח, ולכן הסרטון נשמע "ריק". בסיס ‎-28 ודאקינג 45% נותנים 13 dB. להתחיל שם ולא לרדת מתחת ל-10.

13. **AES loudness guidelines (TD1008)** · Ian Shepherd · 2021 · https://productionadvice.co.uk/td1008/ · 🟢 (פירוש של תקן)
    המלצות לסטרימינג: דיבור ‎-18 LUFS, מוזיקה ‎-16 בממוצע, והשיר החזק ‎-14. התקן מיועד לפלטפורמות, לא ליוצרים.
    **אצלנו:** להשאיר ‎-14 LUFS ו-TP ‎-1.3 (נוהג לרשתות, לא תקן). אין טעם לדחוף חזק יותר: נרמול יחזיר, וה-tanh רק ימעך את הפופים.

14. **The world of animation sound design** · ראיון עם Jeff Shiffman, A Sound Effect · 2015 · https://www.asoundeffect.com/animation-sound-design/ · 🟡
    כמעט כל אפקט הוא שכבות. הזזה של כמה פריימים הופכת רגע סתמי למצחיק. לפעמים מורידים את המוזיקה לגמרי ונותנים לאפקטים להוביל. whoosh עוקב אחרי תנועת המצלמה.
    **אצלנו:** כל אפקט = נקישה + גוף + זנב, ופרמטר `lead` של 1–2 פריימים שמכוונים באוזן. רגע אחד בסרטון בלי מוזיקה, על הפאנץ'.

15. **The Power of You** · Adam Sheridan, Ipsos · 2020 · https://www.ipsos.com/sites/default/files/2022-03/power-of-you-ipsos.pdf · 🟢 (2,015 מודעות וידאו בארה"ב, מתאם ולא סיבתיות)
    סיכוי להיות מודעה עם קשב גבוה למותג: סימן קולי ×8.53, דמות ×6.01, לעומת לוגו ×1.17 וסלוגן ×1.19 (שני האחרונים נקראו מתרשים, פחות ודאי).
    **אצלנו:** מטטה וה-`mrrp` הם הנכסים. אותו `mrrp` בדיוק, באותו גובה, בפתיחה ובכרטיס הסיום בכל ריל, ולא עוד לוגו.

16. **Physical Audio Signal Processing: Freeverb** · Julius O. Smith, CCRMA Stanford · 2010 · https://ccrma.stanford.edu/%7Ejos/pasp/Lowpass_Feedback_Comb_Filter.html (וגם https://ccrma.stanford.edu/%7Ejos/pasp/Freeverb.html) · 🟢
    8 מסנני comb במקביל עם lowpass במשוב, ואז 4 allpass בטור. ברירות מחדל: משוב 0.84, עמעום 0.2.
    **אצלנו:** גרסה קטנה (4+2) לחדר חי. נבדק: RT60 כ-0.43 ש'. היום כל האפקטים יבשים לגמרי, וזה מה שמסגיר סינתזה.

## ג. טיפוגרפיה וכתוביות (17–21)

17. **Glance legibility: age, typeface, size, polarity** · Dobres ואחרים, MIT AgeLab / Monotype, Ergonomics · 2016 · https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401 · 🟢 (48 ו-32 נבדקים, אותיות לטיניות)
    טקסט כהה על בהיר נקלט ב-82ms לעומת 113ms לבהיר על כהה. הקטנה מ-20 ל-15 דקות קשת האטה מ-108 ל-136ms בגופן הומניסטי, ומ-121 ל-196 בגופן מרובע. בגיל 65 לעומת 20: פי 1.8.
    **אצלנו:** רצפה של 20 דקות קשת. לפי מסך ברוחב 68 מ"מ ממרחק 34 ס"מ (הנחה שלי) זה כ-54–60px ב-Fredoka/Rubik. הכתובית (86) בסדר. התג (34) והכתובת (40–50) מתחת לרצפה. Karantina רק ב-100px ומעלה.

18. **Viewers can keep up with fast subtitles** · Szarkowska & Gerber-Morón, PLoS ONE · 2018 · https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935 · 🟢 (74 צופים, מסך רגיל)
    הבנה כמעט זהה ב-12, 16 ו-20 תווים לשנייה (79–81%). בכתוביות איטיות אנשים חוזרים וקוראים שוב (0.67 לעומת 0.20).
    **אצלנו:** ארבעת הרילים האחרונים ב-11.7–12.6 תווים לשנייה, אז הקצב לא מהיר מדי. תקרה: 17, עד 20 לפרץ קצר.

19. **Effects of Text Chunking on Subtitling** · Rajendran, Duchowski ואחרים · 2011 · https://andrewd.ces.clemson.edu/research/vislab/docs/perspectives.pdf · 🔴 (24 צופים, קטע אחד של 49 ש', מובהקות גבולית)
    מילה-מילה גרמה ליותר קפיצות עין בין תמונה לטקסט לעומת חלוקה לביטויים. לא נמצא הבדל בהבנה או בהעדפה.
    **אצלנו:** `CHUNKS` של עד 2 מילים ו-11 תווים. לנסות ביטוי שלם (2–4 מילים, עד 18 תווים) והדגשת המילה שנאמרת, בעיקר כשפניו של מטטה עובדות. ניסוי A/B, לא חוק.

20. **An Introduction to Hebrew Type** · Meir Sadan · 2018 · https://medium.com/@meirsadan/an-introduction-to-hebrew-type-98933e2fcb17 · 🟡
    האותיות "תלויות" מקו הגג בגובה ם, ול-ל יש עולה מקוצר. אין נטוי אמיתי, ולכן מדגישים במשקל. המקף העברי יושב בגובה הגג.
    **אצלנו:** בלי `italic` ובלי `skew`. הדגשה = משקל וצבע. קו תחתון רחוק מ-ך ף ן ץ ק (היום `size*.52`, לבדוק מילה עם ן). מרכוז אנכי לפי מדידת ם, לא `middle`.

21. **Designing Hebrew Type** · Peter Biľak, Typotheque · 2017 · https://typotheque.com/articles/designing-hebrew-type · 🟡
    מבנה האותיות אחיד יחסית ואין אותיות גדולות, ולכן יש סכנת מונוטוניות, והבחנה בין אותיות היא העיקר. פרופורציות לטיניות (צ, ש רחבות; ד, ה צרות) נראות מוזרות לקורא עברי.
    **אצלנו:** לא מותחים עברית ב-`scaleX`. היררכיה מגודל ומשקל בלבד (יחס 1:1.6 לפחות בין כותרת לשורה משנית), ושני גופנים לכל היותר בפריים.

## ד. עריכה, קצב ומוצר (22–25)

22. **Quicker, Faster, Darker** · Cutting ואחרים, i-Perception · 2011 · https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803 · 🟢 (160 סרטים, 1935–2010; קולנוע ולא רילים)
    אורך שוט ירד מכ-10 ש' לפחות מ-4. בסרטים חדשים שוטים קצרים מכילים יותר תנועה (r=‎-.46). מאז שנות ה-70 כ-99% מהמעברים הם קאט פשוט.
    **אצלנו:** ברירת מחדל קאט. קצב מגוון: תנועה = 0.8–1.5 ש', רגש = 2.5–4 ש'. לא אורך אחיד.

23. **Walter Murch: 6 rules for cutting** · V Renée, No Film School · 2016 · https://nofilmschool.com/2016/11/6-rules-good-cutting-according-oscar-winning-editor-walter-murch · 🟡
    רגש שוקל 51%, יותר מכל השאר יחד. אחריו סיפור, קצב, מסלול העין, מישור ומרחב. מוותרים מלמטה למעלה.
    **אצלנו:** בבדיקת storyboard כותבים רגש אחד לכל שוט. אם שני שוטים רצופים באותו רגש, אחד מיותר.

24. **Edit Blindness** · Smith & Henderson, J. Eye Movement Research · 2008 · https://www.mdpi.com/1995-8692/2/2/11 · 🔴 (7 צופים)
    צופים שהתבקשו לחפש קאטים פספסו 15.8% מהם. קאט באמצע תנועה: 32.4% פספוס. קאט בין סצנות: 9.4%.
    **אצלנו:** להסתיר קאט = חותכים באמצע תנועה (הכף מתחילה בשוט א' ומסיימת בשוט ב'). לעורר קשב = מחליפים מקום, אור וזווית יחד.

25. **How to Create Gradients of Light** · Joe Lenton, PetaPixel · 2023 · https://petapixel.com/how-to-create-gradients-of-light-product-photography/ · 🟡
    מוצר מבריק לא מוארים ישירות: פס אור 20–30 ס"מ מאחורי מפזר של stop אחד לפחות יוצר מדרג. קרוב = קצה חד, רחוק = קצה רך.
    **אצלנו:** ה"מפזר" הוא פאנל PMREM עם טקסטורת מדרג לבן→שחור במקום צבע אחיד (מתכון 6).

### נפתחו גם (לא נספרים ב-25)
- Prolost, *Linear Light, Gamma, and ACES*, Maschwitz 2021: ACES מכהה (אפור 50% יוצא כ-43%) ומתקנים ב-‎+0.36EV. https://prolost.com/blog/aces
- Waves, *Small Speakers*, White 2018: טלפון נחלש מתחת ל-800Hz; כל כלי צריך נוכחות ב-400Hz–6kHz. https://www.waves.com/tips-for-great-mixes-on-small-speakers
- Turchet ואחרים, DAFx 2010: צעד = כמה סינוסים דועכים + חלקיקי רעש אקראיים. https://core.ac.uk/download/60450592.pdf
- Blender Studio, *Color Scripting*, 2024: צבע אחד עובר כגשר משוט לשוט; שינוי פתאומי = קומי או דרמטי. https://studio.blender.org/blog/color-scripting/
- W3C, *Hebrew Layout Requirements*, 2024: מספרים ולטינית משמאל לימין בתוך עברית; הדגשה ב-bold. https://www.w3.org/TR/2024/DNOTE-hebr-lreq-20240709
- Creative Bloq, Griggs 2026: fill ב-60–90° מה-key; rim גדול = רך. https://www.creativebloq.com/3d/how-to-use-key-fill-and-rim-lighting-in-3d-art
- Sun ואחרים, Frontiers 2023: מוזיקה מהירה העלתה עוררות וחיפוש גיוון (לא נבדק על וידאו). https://pmc.ncbi.nlm.nih.gov/articles/PMC10497766/
- Designing Sound, Randy Thom על Ratatouille: מוזיקה ואפקטים מתחלפים בהובלה. https://designingsound.org/2009/06/randy-thom-special-ratatouille/ratatouille/
- Clevercast על הנחיות BBC, 2023: 160–180 מילים לדקה, כ-0.3 ש' למילה. https://clevercast.com/bbc-subtitling-guidelines
- 🔴 OpusClip, *Caption Design*, 2025: ניגוד 4.5:1 מינימום, 7:1 רצוי; תוכן שיווקי בלי מקורות. https://www.opus.pro/blog/video-caption-design-placement
- StudioBinder על Murch, 2024: אם העין סיימה במרכז, השוט הבא מתחיל שם. https://www.studiobinder.com/blog/walter-murch-rule-of-six/

**לא נפתחו או נפסלו:** The Rookies (stylised shot) ומדריך הכתוביות של Netflix (הפניה שדרשה אישור); Pixel Cinematography 1996 (רק עמודי פתיחה); Unity character lighting (סרטון בלבד).

---

## 10 הכללים

1. **אור אחד מוביל, והצל בצבע אחר ממנו.** key חם, מילוי קריר וחלש, החזר חם מלמטה. [1, 3]
2. **הדמות והרקע לא באותו גוון.** מטטה כתום, ולכן רקע מנטה-אפור חיוור. [6, 1]
3. **כל דמות נוגעת ברצפה:** צל אמיתי וגם כתם מגע חום. [5]
4. **רכות בקצוות:** wrap אדמדם וברק פלומה בצללית, לא עוד אור. [2, 9]
5. **אפקטים בקטן:** bloom וטשטוש ב-270×480, ולטיוטות רינדור ב-50%. [4, 7, 8]
6. **מערבבים לרמקול של טלפון:** כל צליל חשוב חי ב-500Hz–4kHz ובמונו. [10]
7. **המוזיקה 10–15 dB מתחת לקריינית, וחוזרת לאט** (release כ-650ms). [11, 12]
8. **כל אפקט הוא שכבות בחדר אחד, ו-`mrrp` קבוע הוא הלוגו הקולי.** [14, 15, 16]
9. **טקסט שחייבים לקרוא: 60px ומעלה, ניגוד 4.5:1 לפחות, ביטוי שלם ולא מילה בודדת.** [17, 18, 19]
10. **חותכים לפי רגש ובאמצע תנועה, בקאט פשוט ובאורכים משתנים.** [22, 23, 24]

---

## מתכונים

### 0. תקלות שמצאתי במנוע (לא תוקנו, מחכות להחלטה)
- **`key.shadow.radius` לא עושה כלום.** `three3d.js` מגדיר `PCFSoftShadowMap`, שמתעלם מ-radius. נבדק: רדיוס 1 ו-6 נתנו תמונה זהה לפיקסל. תיקון: `renderer.shadowMap.type = T.PCFShadowMap` עם radius 5–6 (אותו זמן, צל רך יותר).
- **פס לבן באופק** בין הקיר לרצפה: תחתית הקיר מקבלת את הפאנל העליון ונשרפת. הורדת `wall.envMapIntensity` ל-‎.8 שיפרה אך לא פתרה. להמשיך: פאנל עליון 3.2→2, או `wall.color` כהה יותר.
- **ברירת המחדל עם ACES** מוציאה את מטטה קרם ולא כתום. תמיד `noTone:true`.

### 1. אור לדמות (נבדק, עם `noTone:true`)
| אור | צבע | עוצמה | מיקום |
|---|---|---|---|
| key | `#FFE9C8` | .78 | ‎(-2.4, 4.2, 3.4), כ-45° מעלה ו-35° לצד |
| hemi | שמיים `#DCE9F2`, קרקע `#9C6B43` | .16 | |
| rim | `#FFD39C` | .9 | ‎(2.6, 2.4, -3) |
| החזר | `#FFB47A` | .14 | Directional ב-(2.4, .05, 1.2), בלי צל |
| PointLight | | .06 | |

`wall.envMapIntensity .8`, `floor .7`, רקע `#BFDCD2`. ערב: key ‎.5 `#FFC98A`, hemi ‎.12 `#A9BFD8`, rim 1.1 (הצעה, לא נבדק).

### 2. כתם מגע (נבדק)
```js
// טקסטורה 256: מדרג רדיאלי rgba(58,28,14) בשקיפות .62 במרכז, .34 ב-45%, ו-0 בקצה
const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false });
blob.rotation.x = -Math.PI / 2; blob.position.set(cat.x, .004, cat.z + .05); blob.scale.set(1.15, .95, 1);
m.opacity = lerp(1, .25, hop); blob.scale.multiplyScalar(1 + .25 * hop);   // בקפיצה: חיוור ורחב (לאפס scale בכל פריים)
```

### 3. פרווה רכה, wrap (נבדק ב-r149)
```js
mat.onBeforeCompile = s => { const ch = T.ShaderChunk.lights_physical_pars_fragment
  .replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;',
    `float rawNL = dot( geometry.normal, directLight.direction ); float dotNL = saturate( rawNL );
     float wr = saturate( ( rawNL + .25 ) / 1.25 ); vec3 irradiance = dotNL * directLight.color;
     vec3 soft = ( wr - dotNL ) * directLight.color * vec3( 1., .55, .35 );`)
  .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    'reflectedLight.directDiffuse += ( irradiance + soft ) * BRDF_Lambert( material.diffuseColor );');
  s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', ch); };
mat.customProgramCacheKey = () => 'wrap';
```
רק על `fur`, `furHead`, `furPlain`, `cream`.

### 4. bloom וגוון ב-canvas (נבדק, 92ms לפריים)
1. canvas קטן 270×480, `filter = 'brightness(.75) contrast(2.6) blur(7px)'`, מציירים לתוכו את הפריים.
2. מעל הפריים: `screen`, alpha ‎.10. ב-‎.16 התמונה כבר חלבית.
3. `soft-light`, alpha ‎.14, מדרג אלכסוני `#FFE2B0` → `#1F4A4A` (אור חם, צל טורקיז). ב-‎.22 הכול מצהיב.
4. ואז הוויניטה והגרעין הסטטי הקיימים. טקסט תמיד **אחרי** הגוון.

עקומה (במקום contrast גלובלי, לא נבדק): נקודות 0→.02, ‎.25→.22, ‎.5→.51, ‎.75→.79, ‎1→.985.

### 5. עומק שדה זול (לא נבדק)
מצלמה נעולה: מרנדרים רקע בלי דמות פעם אחת לשוט, מקטינים ל-270×480, `blur(4px)`, מותחים. הדמות ב-renderer שקוף (`alpha:true`, `scene.background=null`) מעל. הרצפה ליד הכפות נשארת חדה: מסכת מדרג אנכית שמתחילה 150px מעל הכפות. מצלמה זזה: מוותרים, או מרנדרים רקע ב-25%. מצריך renderer שני או מעבר שני.

### 6. מוצר (לא נבדק)
- שני פאנלים אנכיים ב-PMREM משני צדי המוצר, ‎.35×2.4, עם טקסטורת מדרג לבן→שחור לרוחב, עוצמה 2.2 ו-1.2. מקדימה פאנל חלש ‎.5 בלבד, כדי שהתווית לא תישטף.
- שקית: roughness ‎.35, clearcoat ‎.4, clearcoatRoughness ‎.25. קופסה: ‎.6 בלי clearcoat.
- תנועת גיבור: הפאנל זז ‎.6 יחידה ב-1.2 ש' והמוצר עומד (הברק "עובר"). PMREM מחושב מחדש בכל פריים, ולכן זול יותר לסובב את המוצר ב-6–8°.

### 7. מיקס (לשנות ב-`audio_mix.py` / `soundtrack.py`)
| מה | היום | מוצע | |
|---|---|---|---|
| מוזיקה לפני דאקינג | ‎-30 dB | ‎-28 dB | נבדק |
| עומק דאקינג | 70% (כ-10 dB) | 45% (כ-5 dB) | נבדק: 13 dB מתחת לדיבור |
| attack / release | 12 / 300ms | 18 / 650ms | לא נבדק באוזן |
| חיתוך קול במוזיקה | 1.5–4kHz | להשאיר | |
| EQ קריינות | אין | HP ‎80Hz, ‎-2dB ב-300Hz, ‎+2dB ב-3kHz | לא נבדק |
| מאסטר | ‎-14 LUFS, TP ‎-1.3 | להשאיר | |

בס שנשמע בטלפון (נבדק, ‎+5–6 dB מעל 400Hz):
```python
s = sin(f) + .5*sin(2f) + .4*sin(3f)*exp(-t/.18) + .3*sin(4f)*exp(-t/.12) + .18*sin(6f)*exp(-t/.07)   # sin(kf) = np.sin(2*np.pi*k*f*t)
```
קיק: להוסיף נקישה `noise_burst(.012, 1500, 5000, .004) * .35`.
בדיקת טלפון: `ffmpeg -i mix.wav -af "pan=mono|c0=.5*c0+.5*c1,highpass=f=500,lowpass=f=8000" phone.wav`. מילה או אפקט שנעלמו כאן, נעלמו לצופה.

### 8. חדר קטן לאפקטים (נבדק, RT60 כ-0.43 ש')
pre-delay ‏12ms, ‏HP ‏300Hz, ארבעה comb במקביל (25.3, 26.9, 29.0, 30.7ms, משוב ‎.72, עמעום ‎.35), שני allpass בטור (12.6, 5.0ms, מקדם ‎.5). עם `scipy.signal.lfilter` זה פחות משנייה.
רמת חדר: אפקטים ‎-10 dB מתחת ליבש, קריינות ‎-24 dB, מוזיקה 0. `mrrp` באותו חדר בכל ריל.

### 9. אפקט בשלוש שכבות
נקישה (רעש 2–6kHz, 5–10ms) + גוף (סינוס יורד 600→250Hz, 60–90ms) + זנב (החדר). גובה אקראי ‎±4% ועוצמה ‎±1.5 dB בכל חזרה. צעדי כפות: גוף 180→110Hz ב-40ms, ועוד 4–6 גרגירי רעש של 3ms בפיזור אקראי.

### 10. כתוביות
| | ערך |
|---|---|
| כתובית ראשית | Fredoka 700, ‏86–96px |
| כל טקסט חובה (מחיר, כתובת, טלפון) | 60px לפחות |
| תג קישוטי | 40px, ושום מידע הכרחי בו |
| שורה | ביטוי של 2–4 מילים, עד 18 תווים, שורה אחת, עד 900px |
| קצב | עד 17 תווים לשנייה, 0.5 ש' לפחות למסך |
| פלטה כהה | `rgba(8,30,18,.78)` במקום ‎.62 |
| פלטה בהירה לניסוי | `rgba(255,246,233,.9)` עם `#16261C`, כ-13:1 |
| כניסה | 0.12 ש', קנה מידה ‎.94→1, בלי מעוף |

חישוב ניגוד על רקע לבן: בפלטה ‎.62 לבן 4.9 אך **הצהוב רק 3.2**. ב-‎.72 צהוב 4.5. ב-‎.78 לבן 8.6 וצהוב 5.6. על כתום המותג לבן 3.3 ועל הירוק 4.4: רק לטקסט גדול. צהוב על ירוק 2.8: לא.

### 11. קצב לריל של 25 ש'
פתיחה 1.2–1.8 · 0.9 · 1.3 · 2.5 (רגש) · 0.8 · 1.0 · 3.0 (תשובה, בלי מוזיקה 0.4 ש' לפני) · השאר 1.5–2.5. שני קאטים לפחות באמצע תנועה. הנקודה שבה העין מסיימת בשוט היא הנקודה שבה מתחיל הבא (עד 150px). אלה ערכי פתיחה שלנו, לא ממצא מחקרי.
