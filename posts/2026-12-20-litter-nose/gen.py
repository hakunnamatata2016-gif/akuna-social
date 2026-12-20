# builds the 7-slide carousel (slide1..7.html) from one shared style
cat=open('cat.svg').read()
HEAD='''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<link rel="stylesheet" href="../../brand/brand.css"><style>
.super{width:1500px;left:-760px;top:-380px;transform:rotate(10deg);--c:rgba(255,255,255,.035)}
.foot{position:absolute;bottom:52px;right:96px;left:96px;display:flex;justify-content:space-between;font:500 26px/1 var(--body);opacity:.8;z-index:5}
.foot .num{font-weight:700}
.light{color:var(--ink)} .dark{color:var(--cream-ink)}
%s
</style></head><body><div class="canvas grain">'''
TAIL='</div></body></html>'
def foot(i,cls): return f'<div class="foot {cls}"><span dir="ltr">@akunamatatanatanya</span><span class="num">{i}/7</span></div>'
STRIP='''<div class="strip"><img class="lockup" src="../../brand/lockup-h.png" alt="אקונה מטטה">
<div class="where"><b>ויצמן 24, נתניה</b><br><span class="phone">052-5284448</span> · a-matata.co.il</div></div>'''
S={}
S[1]=('''.canvas{background:var(--forest)}
h1{position:absolute;top:130px;right:120px;left:120px;font:700 150px/1 var(--display);color:var(--cream-ink);margin:0;letter-spacing:-1px}
h1 em{font-style:normal;color:var(--sun)}
.art{position:absolute;left:150px;top:470px;width:740px;height:518px}
.promise{position:absolute;right:120px;top:1020px;font:700 44px/1 var(--display);color:var(--sun)}
.foot{bottom:184px}''',
'''<div class="super" data-overlap-ok></div>
<h1>אתם לא מריחים.<br><em>הוא כן.</em></h1>'''+cat.replace('class="art"','class="art" data-overlap-ok')+'''
<div class="promise">3 כללים לארגז שהחתול לא יחרים ←</div>'''+foot(1,'dark')+STRIP)
S[2]=('''.canvas{background:var(--paper)}
.q{position:absolute;top:290px;right:110px;width:860px;font:700 54px/1.2 var(--display);color:var(--forest)}
.big{position:absolute;top:530px;right:104px;font:700 190px/1 var(--display);color:var(--tang);letter-spacing:-2px}
.body{position:absolute;top:820px;right:110px;width:820px;font:400 46px/1.35 var(--body);color:var(--ink)}
.body b{font-weight:700}
.src{position:absolute;top:1090px;right:110px;font:400 28px/1 var(--body);color:var(--ink);opacity:.55}''',
'''<div class="q">הסיבה הכי נפוצה שחתול מפסיק להשתמש בארגז:</div>
<div class="big"><span class="swoosh">ארגז לא נקי.</span></div>
<div class="body">מה שנשאר בחול מריח לו, <b>גם כשאתם לא מרגישים כלום.</b></div>'''+foot(2,'light'))
def rule(i,n,bg,title,body,icon,ink='var(--cream-ink)'):
  return ('''.canvas{background:%s}
.n{position:absolute;top:80px;left:90px;font:700 560px/1 var(--poster);color:var(--sun);opacity:.95}
.t{position:absolute;top:250px;right:110px;width:560px;font:700 104px/1.02 var(--display);color:%s;margin:0}
.b{position:absolute;top:640px;right:110px;width:600px;font:400 46px/1.35 var(--body);color:%s}
.icon{position:absolute;left:90px;bottom:150px;width:380px;height:380px}'''%(bg,ink,ink),
  f'<div class="super" data-overlap-ok></div><div class="n num" data-overlap-ok>{n}</div><h2 class="t">{title}</h2><div class="b">{body}</div>{icon}'+foot(i,'dark'))
scoop='''<svg class="icon" viewBox="0 0 380 380"><ellipse cx="190" cy="352" rx="150" ry="14" fill="rgba(0,0,0,.25)"/>
<g transform="rotate(-24 190 190)"><rect x="168" y="20" width="44" height="150" rx="20" fill="#FFF4EA"/>
<path d="M90 170 H290 L270 320 Q190 350 110 320 Z" fill="#FFF4EA"/>
<g stroke="#E8641E" stroke-width="12" stroke-linecap="round"><path d="M140 200 v90"/><path d="M190 200 v100"/><path d="M240 200 v90"/></g></g></svg>'''
boxes='''<svg class="icon" viewBox="0 0 380 380"><ellipse cx="190" cy="352" rx="170" ry="14" fill="rgba(0,0,0,.25)"/>
<g><path d="M10 250 H180 L168 340 H22 Z" fill="#1A9FD9"/><rect x="4" y="238" width="182" height="20" rx="8" fill="#1588BB"/>
<path d="M200 250 H370 L358 340 H212 Z" fill="#FFC83D"/><rect x="194" y="238" width="182" height="20" rx="8" fill="#E0A82A"/></g>
<g transform="translate(190 120)"><path d="M-60 -10 L-50 -78 L-12 -44Z M60 -10 L50 -78 L12 -44Z" fill="#E8641E"/><ellipse rx="70" ry="60" fill="#E8641E"/>
<ellipse cy="24" rx="34" ry="24" fill="#FFF4EA"/><circle cx="-26" cy="-6" r="9" fill="#16261C"/><circle cx="26" cy="-6" r="9" fill="#16261C"/><path d="M-8 12 h16 l-8 9z" fill="#E77F86"/></g></svg>'''
wash='''<svg class="icon" viewBox="0 0 380 380"><ellipse cx="190" cy="352" rx="150" ry="14" fill="rgba(0,0,0,.25)"/>
<path d="M60 220 H320 L300 340 H80 Z" fill="#1A9FD9"/><rect x="52" y="208" width="276" height="22" rx="9" fill="#1588BB"/>
<g fill="#FFF4EA"><circle cx="120" cy="170" r="34"/><circle cx="175" cy="140" r="26"/><circle cx="230" cy="168" r="38"/><circle cx="285" cy="132" r="20"/><circle cx="150" cy="90" r="14"/><circle cx="260" cy="70" r="11"/></g>
<g fill="none" stroke="#1A9FD9" stroke-width="5" opacity=".5"><circle cx="230" cy="168" r="24"/></g></svg>'''
S[3]=rule(3,'1','var(--tang)','גורפים כל יום','גוש שנשאר בחול = חתול שמחפש פינה אחרת בבית. <b>פעם ביום, דקה אחת.</b>',scoop)
S[4]=rule(4,'2','var(--forest)','חתול אחד? שני ארגזים.','הכלל: ארגז לכל חתול, <b>ועוד אחד.</b> שני חתולים, שלושה ארגזים.',boxes)
S[5]=rule(5,'3','var(--tang)','פעם בחודש: שטיפה','מים חמים וסבון כלים <b>בלי ריח.</b> בושם מרחיק חתולים, גם מהארגז.',wash)
S[6]=('''.canvas{background:var(--kraft)}
.h{position:absolute;top:170px;right:110px;font:700 120px/1 var(--display);color:var(--forest)}
ul{position:absolute;top:380px;right:110px;width:860px;list-style:none;margin:0;padding:0}
li{display:flex;gap:30px;align-items:center;font:700 62px/1.15 var(--display);color:var(--ink);padding:34px 0;border-bottom:3px solid rgba(22,38,28,.14)}
li i{flex:none;width:74px;height:74px;border-radius:50%;background:var(--tang);color:#fff;font:700 44px/74px var(--display);text-align:center;font-style:normal}
.save{position:absolute;top:1000px;right:110px;width:700px;font:700 50px/1.2 var(--body);color:var(--ember)}''',
'''<div class="super" style="--c:rgba(120,70,20,.07)" data-overlap-ok></div><div class="h">בקיצור:</div>
<ul><li><i>1</i>גורפים כל יום</li><li><i>2</i>ארגז לכל חתול, ועוד אחד</li><li><i>3</i>שטיפה פעם בחודש, בלי בושם</li></ul>
<div class="save">שמרו את הפוסט לפעם הבאה שממלאים חול.</div>'''+foot(6,'light'))
S[7]=('''.canvas{background:var(--forest)}
.k{position:absolute;top:140px;right:110px;font:700 54px/1.15 var(--display);color:var(--cream-ink);width:860px}
.k em{font-style:normal;color:var(--sun)}
.tag{position:absolute;top:380px;left:50%;width:640px;margin-left:-320px;background:var(--kraft);border-radius:18px 18px 18px 18px;padding:110px 60px 56px;transform:rotate(-3deg);
 box-shadow:0 40px 60px -30px rgba(0,0,0,.6);text-align:center}
.tag::before{content:"";position:absolute;top:36px;left:50%;margin-left:-22px;width:44px;height:44px;border-radius:50%;background:var(--forest);box-shadow:inset 0 0 0 7px #C9A97B}
.tag .brand{font:700 30px/1 var(--body);color:var(--ember);letter-spacing:1px}
.tag .name{font:700 86px/1.05 var(--display);color:var(--forest);margin:18px 0 12px}
.tag .spec{font:500 38px/1.3 var(--body);color:var(--ink)}
.tag .note{font:700 34px/1 var(--body);color:var(--leaf);margin-top:26px}
.foot{bottom:184px}
.wa{position:absolute;top:980px;left:50%;transform:translateX(-50%);display:inline-flex;gap:16px;background:var(--leaf);color:#fff;font:700 50px/1 var(--display);padding:26px 46px;border-radius:999px;white-space:nowrap;box-shadow:0 18px 36px -14px rgba(0,0,0,.5)}''',
'''<div class="super" data-overlap-ok></div>
<div class="k">החול שהכי קל לגרוף <em>הוא חול מתגבש.</em></div>
<div class="tag"><div class="brand">אצלנו על המדף</div><div class="name">ריגור מתגבש</div><div class="spec">חול לחתולים עם פחם פעיל<br><span class="num">10</span> ליטר</div><div class="note">ויצמן 24, נתניה · או במשלוח</div></div>
<div class="wa">וואטסאפ <span class="phone">052-5284448</span></div>'''+foot(7,'dark')+STRIP)
for i,(css,body) in S.items():
  open(f'slide{i}.html','w').write(HEAD%css+body+TAIL)
