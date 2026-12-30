# ספריית אנימציה: 25 מקורות, 10 כללים וקוד מוכן (30.12.2026)

המטרה: אנימציה טובה יותר לחתול התלת-ממדי שלנו (three.js, 1080x1920, 30fps, כל פריים מחושב לבד מתוך `t`).

**איך נקרא:** כל 25 הדפים נפתחו בפועל דרך WebFetch, שמחזיר תמצית של הדף ולא את הטקסט המלא. המספרים כאן באים מהתמציות. במאמרים הארוכים 23 ו-24 נקרא רוב הדף ולא סופו. שנה עם * לא הופיעה בתמצית, והושלמה מידע כללי או משם הקובץ.
**"אצלנו"** = המסקנה שלנו, לא דברי המקור. פריימים "אצלנו" הם ב-30fps (פריים = 33ms).

---

## 25 המקורות

### יסודות, תזמון וריווח
1. **Creating Lifelike Characters in Toy Story** (מאת מנהל האפקטים של הסרט; השם לא הופיע בתמצית), SIGGRAPH Computer Graphics, 1997. https://people.uncw.edu/ricanekk/teaching/spring09/csc100/lectures/pattersone/CreatingLifelikeCharactersinToyStory.pdf
   דמות חיה היא דמות עם מוח, לא רק עם תנועה: המחשבה מניעה את הפעולה, והעיניים מראות אותה. רעיון אחד בכל רגע. מעיכה ומתיחה בלי לשנות נפח. מחווה קטנה עם סיבה, כמו סידור כובע, מגלה אישיות. אין בדף מספרי פריימים.
   **אצלנו:** לפני כל שוט לכתוב בהערה בקוד "מה הוא חושב עכשיו"; המבט זז אל הדבר לפני שהכף זזה אליו. `squash(s)` תמיד בשלושה צירים.

2. **The Cartoon Animation Filter**, Wang, Drucker, Agrawala, Cohen, SIGGRAPH, 2006*. https://grail.cs.washington.edu/wp-content/uploads/2015/08/wang-2006-tca.pdf
   החסרת הנגזרת השנייה (המוחלקת) מהתנועה יוצרת בבת אחת הכנה לפני ותגובת המשך אחרי. כפות הרגליים מקובעות בנפרד כדי שלא יחליקו.
   **אצלנו:** לתנועות משניות אפשר `f(t) - k*f''(t)` במקום מפתחות ידניים. הפוזה הראשית נשארת ידנית, כי המחברים עצמם מסייגים את השימוש באנימציה מלוטשת.

3. **The 12 Principles of Animation in Video Games**, Jonathan Cooper, Game Developer, 2019. https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
   אגרוף ב-2 פריימים מרגיש מהיר מאגרוף ב-5. שיא של קפיצה מוחזק יותר מהפיזיקה. בתנועת זרוע הראש והגו מובילים והזרוע נגררת.
   **אצלנו:** `hop` הוא סינוס טהור; להאריך את השיא ב-2-3 פריימים ולקצר את הנפילה.

4. **Anticipation: The 12 Basic Principles**, Animation Mentor, שנה לא צוינה. https://animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/
   גודל ומשך ההכנה צריכים להתאים לפעולה. מצמוץ הוא הכנה לסיבוב ראש. בדיקה: לנגן אחורה, והכנה חסרה נראית כמו עצירה נוקשה.
   **אצלנו:** `popKeys` לכל תנועה מעל כ-15°; ככל שהתנועה מהירה יותר, ההכנה גדלה ולא מתקצרת.

5. **Why Your Animation Needs Contrast, Part 2: Timing**, Shawn Kelly, Animation Mentor, 2018. https://animationmentor.com/?p=39163
   רצף במקצב אחיד נראה כמו מטרונום. מהר-מהר-הפסקה-מכה עובד. שיא אחד בסצנה, וכל השאר קטן ממנו. קצב אחיד רק כבדיחה מכוונת.
   **אצלנו:** לכל שוט לסמן שיא אחד; לפני הפאנץ' 8-15 פריימים כמעט בלי תנועה (המספר שלנו).

6. **Arc: The 12 Basic Principles**, Anthony Wong, Animation Mentor, 2017. https://animationmentor.com/blog/arc-the-12-basic-principles-of-animation
   תנועה אורגנית נעה בקשת חלקה, אלא אם כוח חיצוני קוטע אותה. קו ישר נראה מכני, או חזק. היסט בין העקומות יוצר קשת.
   **אצלנו:** בכל `headYaw` להוסיף שקיעה קטנה ב-`headNod` באמצע הדרך (`headTurn` עושה זאת).

7. **10 Subtle Tricks to Improve Your Character Animation** (Adrien Liv, DreamWorks), CG Channel, 2024. https://www.cgchannel.com/2024/10/10-subtle-tricks-to-improve-your-character-animation/
   במחזור של 24 פריימים, היסט של 3 פריימים בין צירים נותן אליפסה ו-6 נותן עיגול. תנועה צידית של הגבות מתעכבת 2 פריימים, וזוויות הפה 1-2. נשימה מכניסים מוקדם. עיניים של מאזין נעות במשולש.
   **אצלנו:** לתנועה מחזורית: X = `sin(p)`, Y = `sin(p + TAU/8)` לאליפסה; חיוך 1-2 פריימים אחרי הגבות.

### קפיצים, גרירה והמשך תנועה
8. **Spring-It-On: The Game Developer's Spring-Roll-Call**, Daniel Holden, 2021. https://theorangeduck.com/page/spring-roll-call
   נוסחאות סגורות לכל סוגי הקפיץ. נוח לכוון לפי זמן מחצית ותדר במקום קשיחות: `s=(2πf)²`, `d=4ln2/halflife`. ריסון קריטי = בלי חריגה.
   **אצלנו:** `springStep` מחשב ישירות מ-`t`, לכן אפשר לרנדר כל פריים בנפרד.

9. **Damped Springs**, Ryan Juckett, 2012. https://www.ryanjuckett.com/damped-springs/
   פתרון סגור לפי תדר זוויתי ויחס ריסון ζ, זהה בכל קצב פריימים. קרוב ל-ζ=1 עוברים לענף הקריטי כדי לא לחלק באפס. בזוויות משתמשים בהפרש הקצר.
   **אצלנו:** זה הבסיס ל-`springStep`; המצלמה עם ζ=1, זנב ואוזניים עם ζ=0.3-0.5.

10. **Precise Control over Numeric Springing**, Allen Chou, 2015. https://allenchou.net/2015/04/game-math-precise-control-over-numeric-springing
    בוחרים כמה תנודה תישאר אחרי כמה זמן: `ζ = ln(p)/(-ω·t)`. דוגמה: 10% אחרי חצי שנייה ב-2Hz נותן ζ≈0.367.
    **אצלנו:** `zetaFor(0.1, 0.5, 2)` במקום לנחש `Math.exp(-d*7)` כמו ב-`beat`.

11. **Tutorial: Overlap and Pendulum Motion**, Anthony Wong, Animation Mentor, 2026. https://www.animationmentor.com/blog/tutorial-overlap-pendulum-motion-animation/
    כל מפרק בשרשרת מתעכב 1-2 פריימים אחרי הקודם; המפרק הראשון מפגר כמה פריימים אחרי הבסיס ומגיע לשיא אחרי שהבסיס נעצר. שרשרת כבדה = היסט גדול יותר.
    **אצלנו:** לזנב 22 כדורים, אז 1-2 פריימים לכדור זה הרבה מדי. לפזר 8-12 פריימים על כל השרשרת (`chainFollow` בברירת המחדל: כ-10).

12. **Follow-through and Overlapping Action**, Drew Adams, Animation Mentor, 2017. https://www.animationmentor.com/blog/follow-through-and-overlapping-action-the-12-basic-principles-of-animation/
    הזנב לעולם לא מוביל את הגוף. עוצמת התגובה יחסית לכוח. האגן מניע, עמוד השדרה והראש נגררים. קודם מסיימים את הגוף ורק אז את החפיפה.
    **אצלנו:** הזנב יקבל את `yaw` ו-`x` של הגוף כקלט, ולא רק סינוס עצמאי כמו היום.

### עיניים, מצמוץ ופנים
13. **Modeling and Animating Eye Blinks**, Trutoiu, Carter, Matthews, Hodgins (Disney Research / CMU), ACM TAP, 2011. https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf
    סגירה מהירה ופתיחה ארוכה ומאטה. ציוני טבעיות: מודל 4.57, א-סימטרי מוחלק 4.28, סימטרי מוחלק 4.04, סימטרי לינארי 3.73. משך של 7-9 פריימים ב-30fps דורג הכי גבוה; סגירה מלאה עדיפה על חלקית.
    **אצלנו:** `blinkK` הנוכחי לינארי וכמעט סימטרי (0.12 סגירה, 0.14 פתיחה), כלומר קרוב לסוג שדורג אחרון. להחליף ב-`blinkAt`.

14. **High-speed Camera Characterization of Voluntary Eye Blinking Kinematics**, Kwon ועמיתים, J. R. Soc. Interface, 2013. https://discovery-pp.ucl.ac.uk/1396599/1/J._R._Soc._Interface-2013-Kwon-.pdf
    סגירה כ-76ms, סגור כ-58ms, פתיחה כ-438ms עם זנב ארוך; 97% מהמפתח חוזר תוך כ-299ms מההתחלה.
    **אצלנו:** 2-3 פריימים סגירה, 1-2 סגור, 5 פתיחה. מצמוץ אהבה איטי הוא פעולה אחרת: 12-20 פריימים סגירה.

15. **Eyes Alive**, Lee, Badler, Badler, SIGGRAPH, 2002*. https://www.cis.upenn.edu/~badler/papers/EyesAlive.pdf
    משך קפיצת עין: 25ms ועוד 2.4ms לכל מעלה. קפיצות קטנות נפוצות בהרבה (דעיכה מעריכית, קבוע 6.9°). בהאזנה: מבט ישיר כ-237 פריימים והסטה כ-13; בדיבור כ-94 וכ-28.
    **אצלנו:** `eyeDarts` משתמש בהתפלגות הזו. המידות הן של בני אדם, לכן יש `scale`. מאזין מביט כמעט תמיד למצלמה.

16. **4 Blinks Every Animator Should Know**, Morr Meroz, Bloop Animation, 2013. https://www.bloopanimation.com/blinking-animation/
    פריימים (סגירה/סגור/פתיחה): רגיל 2/1/3, מהיר 2/0/3, ארוך 3/2/4. קפיצת עין כ-3 פריימים כולל התחלה וסוף. ממצמצים בסיבוב ראש מהיר, ברגע הבנה ואחרי בהייה.
    **אצלנו:** מצמוץ לפי סיבה (סיבוב, הבנה) ולא רק אקראי: `blinkAt` בזמן המילה.

17. **Facial Animation 101**, Dana Boadway-Masson, Animation Mentor, 2016. https://www.animationmentor.com/blog/facial-animation-101/
    העיניים והגבות זזות ראשונות, השינוי מתפשט והגוף אחרון. מעבר בין שני רגשות צריך הבעת ביניים של עיבוד. קפיצת עין מהירה מדי נראית כתקלה, ואיטית מדי כהחלקה.
    **אצלנו:** בכל תגובה: עיניים ב-0, גבות/ראש ב-+3 פריימים, גוף ב-+6; 6-10 פריימים של פנים ניטרליות בין שאלה לתשובה.

### החזקה, חיים וצורה
18. **Why All Animators Need to Master the Moving Hold**, Shawn Kelly, Animation Mentor, 2018. https://animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold
    מגזימים מעט את הפוזה וחוזרים בקשת. לא הכול נעצר באותו פריים. בזמן ההחזקה: נשימה, ראש, משקל, עיניים.
    **אצלנו:** אחרי כל תנועה להמשיך סחיפה של 1-2° באותו כיוון לאורך ההחזקה.

19. **The Deceptively Complex Art of Just Standing Around**, Edge / GamesRadar+, 2015. https://gamesradar.com/deceptively-complex-art-doing-nothing-standing-around
    לולאת עמידה צריכה להיות ניטרלית; מחווה בולטת שחוזרת שוברת אמינות. מעט מדי = קפוא, יותר מדי = מאולץ. הכמות תלויה בגודל הדמות על המסך.
    **אצלנו:** נשימה של כ-1% בתקריב וכ-2-3% בשוט רחב; ניעור אוזן פעם אחת בשוט, לא במחזור.

20. **Creating Characters for Animation**, Jacob Ovrick, 80 Level, 2018. https://80.lv/articles/creating-characters-for-animation-001agt
    עיגול = חמוד, ריבוע = יציב, משולש = חד. משלבים צורות. קודם צללית מפרימיטיבים ואז פרטים. כהה סביב העיניים מבליט אותן; בסגנון מצויר פחות זה יותר.
    **אצלנו:** לבדוק כל פוזה כצללית שחורה ב-200px; האוזניים הן המשולש היחיד, לא להסתיר אותן בכיתוב.

### סגנון, מריחה ופריימים
21. **SMEAR: Stylized Motion Exaggeration with ARt-direction**, Basset, Bénard, Barla, SIGGRAPH Blog, 2024. https://blog.siggraph.org/?p=18894
    שלושה סוגי מריחה בתלת-ממד: מתיחת הגוף בין פריימים, הכפלה וקווי תנועה. השיטה נחלשת במסלולים שחופפים את עצמם, כמו סיבוב במקום.
    **אצלנו:** `smear` מותח לפי מהירות, רק בקפיצה, מכת כף או כניסה לפריים, למשך 1-2 פריימים.

22. **The Animation Secrets of Spider-Man: Into the Spider-Verse**, Nadia Stefyn, CG Spectrum, 2019. https://www.cgspectrum.com/blog/spider-man-into-the-spider-verse-how-they-got-that-mind-blowing-look
    רוב הדמויות הוחזקו 2 פריימים, אבל שיער ובד חושבו בכל פריים. במקום טשטוש: חזרת דימוי ומריחות של 1-2 פריימים.
    **אצלנו:** ברירת מחדל: כל פריים. `onTwos` רק לרגע סגנוני, ורק לדמות; מצלמה, כיתוב וזנב תמיד בכל פריים.

### חתולים אמיתיים
23. **Frontal Plane Dynamics of the Centre of Mass During Quadrupedal Locomotion**, Latash ועמיתים, J. R. Soc. Interface, 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC7536050
    בהליכת חתול על הקרקע (0.4-1.0 מ/ש) הפרש הפאזה בין רגל אחורית לקדמית באותו צד הוא 0.25-0.30 מהמחזור. סדר רגליים צידי, ותמיד 2-3 כפות על הקרקע.
    **אצלנו:** שמאל-אחור 0, שמאל-קדימה .27, ימין-אחור .5, ימין-קדימה .77 (`catGait`).

24. **Repeatability and Reliability of Gait Parameters in Healthy Cats**, Weißig ועמיתים, Frontiers in Veterinary Science, 2025. https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2025.1707477/full
    דריכה כ-62% מהמחזור ברגל קדמית וכ-59% באחורית; צעד מלא 51.8 ס"מ; מהירות 2.4 קמ"ש.
    **אצלנו:** מכאן יוצא (חישוב שלנו) מחזור של כ-0.78 שנייה = 23 פריימים, ורגל באוויר כ-9 פריימים.

### מצלמה
25. **10 Essential Tips to Improve Your CG Layout Work**, Arem Kim, CG Channel, 2018. https://www.cgchannel.com/2018/10/10-essential-tips-to-improve-your-cg-layout-work/
    המצלמה יוצאת כמה פריימים אחרי הדמות. התקרבות מכוונת לעיניים. בין שוטים: שינוי גודל של 20% או זווית של 30° לפחות. זווית נמוכה = חזק, גבוהה = חלש. להשאיר מרחב בכיוון המבט ולא לחתוך במפרקים.
    **אצלנו:** `look` של המצלמה על העיניים, עם `springStep` ζ=1 ועיכוב של 3 פריימים אחרי החתול.

**נפתחו גם, מחוץ ל-25 (מקור משלים):**
- [לסטר] Principles of Traditional Animation Applied to 3D, John Lasseter (Pixar), SIGGRAPH 1987: https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf . לא נספר כי כבר הופיע ברשימת הנקראו. יציאה מהירה של 3-4 פריימים עם הכנה ארוכה יותר; רגליים בהפרש של 1-2 פריימים; בלי "תאומים" בין ימין לשמאל.
- Heads and Tails, Deputte ועמיתים, Animals, 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC8469685 . ב-97.8% מההתקרבויות לאדם הזנב למעלה והאוזניים זקופות; האוזניים מנבאות מפגש חיובי טוב יותר מהזנב. **אצלנו:** חתול שמח שבא אלינו = זנב זקוף ואוזניים קדימה. לא לכופף אוזניים בחיוך.
- Whole Body Mechanics of Stealthy Walking in Cats, Bishop ועמיתים, PLoS ONE, 2008: https://pmc.ncbi.nlm.nih.gov/articles/PMC2583958 . פאזה קרובה ל-25%; מעבר לטרוט סביב 1 מ/ש; בטרוט הפאזה 50%.
- The Ins and Outs of Inside Out's Camera Structure, Patrick Lin (Pixar), 2015: https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Lin_The-Ins-and-Outs-of-Inside-Outs-Camera-Structure.pdf . לכל סצנה ציון עוצמה 0-10, והמצלמה עוקבת אחרי הקו הרגשי.
- Crafting the Enchanted Universe of Puss in Boots: The Last Wish, SIGGRAPH Blog, 2024: https://blog.siggraph.org/?p=17519 . אנימציה מדורגת רק בקטעי פעולה, ואור שוליים מוגזם לקריאות.

**לא נספרו:** דפים שנחסמו או נפתחו בלי תוכן (שקפי UW מאחורי התחברות, HAL, Pluralsight, 80.lv shape language), וההרצאה של David Rosen מ-GDC, שבדף שלה יש רק סרטון.

---

## 10 הכללים

1. **חושב ואז זז:** עיניים, 3 פריימים אחריהן ראש, ועוד 3 גוף. הבעת ביניים בין שני רגשות. [1, 16, 17]
2. **הכנה, מהלך, חריגה, התייצבות:** מהלך של 3-5 פריימים מקבל הכנה ארוכה ממנו. [3, 4, 18, לסטר]
3. **שיא אחד לשוט, עם שקט לפניו:** אין מקצב אחיד. [5]
4. **שום דבר לא נעצר יחד ולא זז כתאומים:** היסט של 1-3 פריימים בין חלקים ובין צדדים. [7, 11, 18, לסטר]
5. **הזנב והאוזניים מגיבים לגוף:** נגררים, מגיעים לשיא אחרי העצירה ודועכים; לא מובילים. [8, 9, 10, 11, 12]
6. **מצמוץ א-סימטרי של 7-9 פריימים:** סגירה מהירה, פתיחה מאטה, ועם סיבה. [13, 14, 16]
7. **קפיצות עין מהירות ואז החזקה:** 1-3 פריימים תנועה, לרוב קטנות, ומבט שחוזר למצלמה. [15, 16, 17]
8. **קשתות ונפח:** כל סיבוב עובר בשקיעה, כל מתיחה שומרת נפח, ומריחה רק 1-2 פריימים. [1, 6, 7, 21, 22]
9. **החתול הולך כמו חתול:** פאזה של כ-0.27, דריכה של כ-60%, וכף שלא מחליקה כי הפאזה נגזרת מהמרחק. [2, 23, 24]
10. **המצלמה משרתת את העיניים:** יוצאת אחרי הדמות, מתקרבת לעיניים, ומחליפה לפחות 20% גודל או 30° בין שוטים. [25, 20]

---

## קוד

בלי תלויות ובלי מצב: כל פונקציה תלויה רק ב-`t` (שניות) ובפרמטרים, לכן אפשר לרנדר פריימים בכל סדר. ערכי ברירת המחדל שלא מופיעים במקורות הם בחירה שלנו, לכוונון בעין.
המפתחות של `popKeys` מתאימים ל-`kf` הקיים ב-`story/engine/web/lib.js`. הקוד עדיין לא חובר למנוע.

```js
const Anim = (() => {
  const TAU = Math.PI * 2, F = 1 / 30;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const eOut = u => 1 - Math.pow(1 - u, 3), eIn = u => u * u * u;
  const eIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const smooth = u => u * u * (3 - 2 * u);
  const rnd = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

  // ---- קפיצים ----
  // יחס ריסון כך שאחרי sec שניות נשאר left מהתנודה (freq ב-Hz)
  const zetaFor = (left, sec, freq) => -Math.log(left) / (TAU * freq * sec);
  // קפיצה מ-from ל-to שמתחילה בזמן a. zeta<1 חורג, 1 קריטי, >1 איטי
  function springStep(t, a, { from = 0, to = 1, freq = 2.5, zeta = .45, v0 = 0 } = {}) {
    const d = t - a; if (d <= 0) return from;
    const w = TAU * freq, x0 = from - to;
    if (Math.abs(zeta - 1) < 1e-4) return to + Math.exp(-w * d) * (x0 + (v0 + w * x0) * d);
    if (zeta < 1) { const al = w * Math.sqrt(1 - zeta * zeta); return to + Math.exp(-zeta * w * d) * (x0 * Math.cos(al * d) + (v0 + zeta * w * x0) / al * Math.sin(al * d)); }
    const r = w * Math.sqrt(zeta * zeta - 1), z1 = -w * zeta - r, z2 = -w * zeta + r, c1 = (v0 - x0 * z2) / (z1 - z2);
    return to + c1 * Math.exp(z1 * d) + (x0 - c1) * Math.exp(z2 * d);
  }
  // כמה יעדים ברצף, גם אם הקודם עוד לא נרגע: steps = [[time, target], ...]
  function springTrack(t, start, steps, o = {}) {
    let v = start, prev = start;
    for (const [a, to] of steps) { v += (to - prev) * springStep(t, a, { freq: o.freq, zeta: o.zeta }); prev = to; }
    return v;
  }
  // קפיץ שעוקב אחרי כל פונקציה f(t). f חייבת לעבוד גם בזמן שלילי (kf עובד)
  function springFollow(f, t, { freq = 2.2, zeta = .4, n = 96 } = {}) {
    const w = TAU * freq, T = 8 / (Math.min(zeta, 1) * w), dt = T / n, under = zeta < .999, al = under ? w * Math.sqrt(1 - zeta * zeta) : 0;
    let sum = 0, tot = 0;
    for (let i = 0; i < n; i++) { const s = (i + .5) * dt, h = under ? Math.exp(-zeta * w * s) * Math.sin(al * s) : s * Math.exp(-w * s); sum += h * f(t - s); tot += h; }
    return sum / tot;
  }
  // שרשרת (זנב): n ערכים מהבסיס לקצה. lag = עיכוב נוסף בשניות עד הקצה (הקפיץ עצמו מוסיף עוד כ-4 פריימים)
  function chainFollow(f, t, n, { lag = .2, freq = 2.4, tipFreq = 1.5, zeta = .4, gain = 1.25 } = {}) {
    return Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0; return springFollow(f, t - lag * k, { freq: freq + (tipFreq - freq) * k, zeta }) * (1 + (gain - 1) * k); });
  }

  // ---- הכנה, מהלך, חריגה, התייצבות (פריימים). מחזיר מפתחות ל-kf ----
  function popKeys(a, from, to, { antic = .15, anticF = 6, moveF = 4, over = .08, settleF = 7 } = {}) {
    const d = to - from, t1 = a + anticF * F, t2 = t1 + moveF * F, t3 = t2 + settleF * F;
    return [[a, from], [t1, from - d * antic, eOut], [t2, to + d * over, eIO], [t3, to, eIO]];
  }

  // ---- עיניים ----
  // סגירת עפעף 0..1. ברירת מחדל 9 פריימים: 2.5 סגירה, 1.5 סגור, 5 פתיחה מאטה
  function blinkAt(t, a, { closeF = 2.5, holdF = 1.5, openF = 5, amount = 1 } = {}) {
    const f = (t - a) / F; if (f <= 0 || f >= closeF + holdF + openF) return 0;
    if (f < closeF) return amount * smooth(f / closeF);
    if (f < closeF + holdF) return amount;
    return amount * (1 - eOut((f - closeF - holdF) / openF));
  }
  const DIRS = [[0, 15.54], [45, 6.46], [90, 17.69], [135, 7.44], [180, 16.8], [225, 7.89], [270, 20.38], [315, 7.79]];
  const MODES = { listen: [7.9, .43], talk: [3.1, .93], think: [.5, .7] }; // [מבט למצלמה, מבט הצידה] בשניות; think שלנו
  // [x, y] במעלות כפול scale, y חיובי = למעלה. seed קבוע = אותה תנועה בכל רינדור
  function eyeDarts(t, { seed = 1, mode = 'talk', scale = 1, max = 22, start = 0, home = null, away = null } = {}) {
    const R = rnd(seed), [h0, a0] = MODES[mode]; let T = start, p = [0, 0], out = false;
    for (let i = 0; i < 4000; i++) {
      T += Math.max(.2, (out ? (away ?? a0) : (home ?? h0)) * (.5 + R()));
      let q = [0, 0];
      if (!out) { let r = R() * 99.99, ang = 0; for (const [g, w] of DIRS) { ang = g; if ((r -= w) <= 0) break; } const m = Math.min(max, Math.max(2, -6.9 * Math.log(1 - R()))); q = [m * Math.cos(ang * TAU / 360), m * Math.sin(ang * TAU / 360)]; }
      if (t <= T) break;
      const D = .025 + .0024 * Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (t < T + D) { const u = smooth((t - T) / D); p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; break; }
      p = q; T += D; out = !out;
    }
    return [p[0] * scale, p[1] * scale];
  }
  // "חושב ואז זז": עיניים, ראש, גוף, שקיעה באמצע ומצמוץ. eyes/head/body = 0..1 מהדרך ליעד
  function headTurn(t, a, { eyeLeadF = 3, bodyLagF = 3, dip = .06, freq = 2.6, zeta = .7 } = {}) {
    const h = a + eyeLeadF * F, head = springStep(t, h, { freq, zeta });
    return { eyes: eOut(cl((t - a) / (2 * F))), head, body: springStep(t, h + bodyLagF * F, { freq: freq * .7, zeta: .9 }), nod: dip * Math.sin(Math.PI * cl(head)), blink: blinkAt(t, h) };
  }

  // ---- הליכה ----
  const GAITS = { walk: { ipsi: .27, fore: .62, hind: .59 }, sneak: { ipsi: .25, fore: .7, hind: .68 }, trot: { ipsi: .5, fore: .48, hind: .48 } }; // duty של sneak ו-trot: הערכה שלנו
  // dist = המרחק שהגוף עבר, stride = אורך מחזור באותן יחידות. x = מיקום הכף מול המפרק, y = גובה
  function catGait(dist, { stride = .52, lift = .05, gait = 'walk' } = {}) {
    const g = GAITS[gait], ph = dist / stride, out = {};
    for (const [k, off, duty] of [['LH', 0, g.hind], ['LF', g.ipsi, g.fore], ['RH', .5, g.hind], ['RF', .5 + g.ipsi, g.fore]]) {
      const p = (((ph - off) % 1) + 1) % 1, half = duty * stride / 2, st = p < duty, u = st ? p / duty : (p - duty) / (1 - duty);
      out[k] = { phase: p, stance: st, x: st ? half - 2 * half * u : -half + 2 * half * smooth(u), y: st ? 0 : lift * Math.sin(Math.PI * Math.pow(u, .8)) };
    }
    out.body = { bob: Math.cos(2 * TAU * ph) * lift * .15, roll: Math.sin(TAU * ph) * .03, yaw: Math.sin(TAU * ph + .6) * .04 };
    return out;
  }

  // ---- צורה וזמן ----
  const squash = s => { const k = 1 / Math.sqrt(s); return [k, s, k]; }; // s>1 מתיחה, s<1 מעיכה
  const onTwos = (t, n = 2, fps = 30) => Math.floor(Math.floor(t * fps + 1e-6) / n) * n / fps; // להעביר לדמות בלבד
  // מתיחה לאורך כיוון התנועה לפי המרחק שנעבר בפריים, ביחס לגודל האובייקט
  function smear(pos, t, { size = 1, k = .6, max = 1.6 } = {}) {
    const a = pos(t - F / 2), b = pos(t + F / 2), d = b.map((v, i) => v - a[i]), L = Math.hypot(...d);
    return { s: Math.min(max, 1 + k * L / size), dir: L ? d.map(v => v / L) : d.map(() => 0) };
  }
  const breathe = (t, { sec = 2.6, amp = .015 } = {}) => { const p = ((t / sec) % 1 + 1) % 1; return 1 + amp * (p < .4 ? smooth(p / .4) : 1 - smooth((p - .4) / .6)); };

  return { zetaFor, springStep, springTrack, springFollow, chainFollow, popKeys, blinkAt, eyeDarts, headTurn, catGait, squash, onTwos, smear, breathe };
})();
```

### איך משתמשים
```js
// סיבוב ראש עם מחשבה: יעד .5 רדיאן
const h = Anim.headTurn(lt, 1.2);
pose.look = [h.eyes * .6 * (1 - .7 * h.head), 0]; pose.headYaw = .5 * h.head; pose.headNod = h.nod; pose.lid = h.blink;
// זנב שנגרר אחרי הגוף, 22 כדורים; ערך = סטייה צידית
const yaw = t => kf(t, Anim.popKeys(1.4, 0, .6));
const tail = Anim.chainFollow(yaw, lt, 22).map(v => v - yaw(lt));
// הליכה: תמיד לפי מרחק, כך שהכף לא מחליקה גם כשהמהירות משתנה
const dist = kf(lt, [[0, 0], [2, 1.3]]), g = Anim.catGait(dist);
// מצלמה: בלי חריגה, 3 פריימים אחרי החתול
const camX = Anim.springStep(lt, 1.4 + 3 / 30, { from: 0, to: .3, freq: 1.2, zeta: 1 });
```
סימני הצירים (`headNod`, `look`) לבדיקה בפריים אחד לפני רינדור מלא.

| ζ | חריגה מעל היעד | למה מתאים |
|---|---|---|
| 1 | 0% | מצלמה, כיתוב |
| 0.7 | כ-5% | ראש, גוף |
| 0.45 | כ-20% | אוזניים, קופסה שנוחתת |
| 0.35 | כ-31% | קצה זנב, תגית תלויה |
