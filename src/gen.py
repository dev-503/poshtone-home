# تولید src/index.html از داده‌های محصولات
import time
def li(items): return "".join(f"<li>{{{{i:check:18:light}}}}<span>{x}</span></li>" for x in items)
SITES = {"حساب‌یار":"hesabyiar.ir","پیمان":"hesabyiar.ir","هما اس‌ام‌اس":"homasms.ir","منوتم":"menutam.ir","دیدار میت":"didar.poshtone.ir","هوش مصنوعی دیا":"deia.ir","فروشگاه اینترنتی زدست":"zedset.com"}
def demo_btn(name):
    if name in SITES:
        d = SITES[name]
        return f'<a class="k-btn k-btn--primary k-btn--sm site" href="https://{d}" target="_blank" rel="noopener" aria-label="ورود به سایت {name} (در زبانهٔ تازه)">ورود به سایت <bdi dir="ltr">{d}</bdi> {{{{i:arrow-up-left:16:light}}}}</a>'
    return f'<a class="k-btn k-btn--secondary k-btn--sm" href="#contact" data-product="{name}">درخواست دمو {{{{i:arrow-left:16:light}}}}</a>'

# ---------- تصویرهای متحرک محصولات ----------
erp = '<div class="v v-erp">' + "".join(f'<span style="--d:{i}">{{{{i:{ic}:26}}}}<b>{t}</b></span>' for i,(ic,t) in enumerate([("calculator","مالی"),("store","فروش"),("package","انبار"),("building-factory","تولید"),("users","منابع انسانی"),("chart-bar","گزارش‌ها")])) + '</div>'
hes = '<div class="v v-ledger"><div class="row head"><b>شرح سند</b><b>بدهکار</b><b>بستانکار</b></div>' + "".join(f'<div class="row" style="--d:{i}"><i style="--w:{w}%"></i><i class="a" style="--w:{a}%"></i><i class="b" style="--w:{b}%"></i></div>' for i,(w,a,b) in enumerate([(80,70,0),(65,0,70),(90,55,0),(55,0,55)])) + '<div class="stamp">{{i:check:16:light}} سند تراز است</div></div>'
pay = '<div class="v v-pay"><div class="track">' + "".join(f'<span style="--d:{i}">{n}</span>' for i,n in enumerate("۱۲۳۴۵۶")) + '</div><div class="toast">{{i:bell:20}}<div><b>یادآوری قسط</b><small>سررسید قسط شما نزدیک است</small></div></div></div>'
rav = '<div class="v v-att"><div class="finger">{{i:fingerprint:72:light}}<em></em></div><ul><li style="--d:0"><b>ورود</b><span>۰۸:۰۰</span></li><li style="--d:1"><b>مأموریت</b><span>۱۱:۳۰</span></li><li style="--d:2"><b>خروج</b><span>۱۷:۰۰</span></li></ul></div>'
crm = '<div class="v v-crm">' + "".join(f'<div class="col"><b>{t}</b><i></i>{"<i></i>" if k<2 else ""}</div>' for k,t in enumerate(["سرنخ","مذاکره","فروش"])) + '<div class="mover">{{i:user:16}}<span></span></div></div>'
men = '<div class="v v-menu"><div class="phone"><div class="title">{{i:coffee:18}} منوی کافه</div>' + "".join(f'<div class="item" style="--d:{i}"><i></i><span>{t}</span></div>' for i,t in enumerate(["اسپرسو","لاته","کیک روز"])) + '</div><div class="qr">{{i:qr-code:64:light}}<em></em></div></div>'

didar = '<div class="v v-meet"><div class="grid">' + "".join(f'<div class="tile-v" style="--d:{i}"><span class="av">{{{{i:user:22:light}}}}</span><small>{n}</small><em></em></div>' for i,n in enumerate(["سارا","امیر","نگار","رضا"])) + '</div><div class="bar"><span>{{i:mic:18:light}}</span><span>{{i:video:18:light}}</span><span class="share">{{i:screen-share:18:light}}</span><span class="end">{{i:phone-call:18:light}}</span></div><div class="enc">{{i:lock:14:light}} رمزنگاری‌شده</div></div>'

mob = '<div class="v v-mob"><div class="mph"><div class="bal"><small>موجودی صندوق</small><b>۱۲٬۴۸۰٬۰۰۰</b></div><div class="bars">' + "".join(f'<i style="--h:{h}%;--d:{k}"></i>' for k,h in enumerate([40,62,48,78,56,90,70])) + '</div>' + "".join(f'<div class="row2" style="--d:{k}"><span class="dot {c}">{{{{i:{ic}:16:light}}}}</span><b>{t}</b><em dir="ltr">{a}</em></div>' for k,(ic,t,a,c) in enumerate([("receipt","فروش","+۲٬۱۰۰٬۰۰۰","up"),("package","ورود کالا","۴۸ عدد","mid"),("wallet","هزینه","-۳۲۰٬۰۰۰","dn")])) + '<span class="fab">{{i:plus:22:light}}</span></div></div>'

zed = '<div class="v v-zed"><div class="win"><div class="url"><i></i><i></i><i></i><span dir="ltr">zedset.com</span><em>{{i:lightning:14:light}} سریع</em></div><div class="srch">{{i:search:16:light}}<span>جستجوی کالا</span></div><div class="gr">' + "".join(f'<div class="pt" style="--d:{k}"><span style="--c:{c}">{{{{i:{ic}:22}}}}</span><b></b><s></s></div>' for k,(ic,c) in enumerate([("headphones","#6185fd"),("shopping-bag","#a477e0"),("star","#5fd9d0"),("heart","#c2417a"),("store","#6185fd"),("package","#a477e0")])) + '</div></div></div>'

deia = '<div class="v v-deia"><div class="web"><svg viewBox="0 0 200 200" aria-hidden="true">' + "".join(f'<path d="M100 100Q{x2} {y2} {x} {y}"/><path class="fl" pathLength="100" style="--d:{k}" d="M100 100Q{x2} {y2} {x} {y}"/>' for k,(x,y,x2,y2) in enumerate([(100,22,130,60),(168,62,150,70),(168,138,150,130),(100,178,70,140),(32,138,52,130),(32,62,50,70)])) + '</svg><span class="orb"></span>' + "".join(f'<span class="nd" style="--x:{x}%;--y:{y}%;--d:{k}">{{{{i:{ic}:18}}}}</span>' for k,(x,y,ic) in enumerate([(50,11,"calculator"),(84,31,"calendar-check"),(84,69,"users"),(50,89,"fingerprint"),(16,69,"video"),(16,31,"chat")])) + '</div><div class="task"><p class="ask">«فاکتورهای معوق را پیگیری کن»</p><ol>' + "".join(f'<li style="--d:{i}"><i></i>{t}</li>' for i,t in enumerate(["خواندن اقساط","ثبت سند","ارسال پیامک"])) + '</ol></div></div>'

products = [
 ("deia","wide","sparkles","هوش مصنوعی دیا","هوش مصنوعی جامع پشتوان",
  "دیا همهٔ نرم‌افزارهای پشتوان را به هم وصل می‌کند و کارها را از اول تا آخر خودکار انجام می‌دهد. در حالت ایجنتیک، کار را می‌گیرد، مرحله‌ها را خودش پیش می‌برد و نتیجه را گزارش می‌دهد.",
  ["اتصال به همهٔ نرم‌افزارها","اتوماسیون کامل فرایندها","حالت ایجنتیک برای کارهای چندمرحله‌ای"], deia),
 ("erp","wide","buildings","ERP سازمانی پشتوان","سامانهٔ یکپارچه برای شرکت‌های بزرگ",
  "مالی، فروش، انبار، تولید و منابع انسانی روی یک پایگاه داده کار می‌کنند. اطلاعات یک بار ثبت می‌شود و همهٔ واحدها همان را می‌بینند.",
  ["ماژول‌های هماهنگ با گردش کار سازمان","سطح دسترسی جدا برای هر نقش","داشبورد و گزارش مدیریتی از کل مجموعه"], erp),
 ("hesabyar","","calculator","حساب‌یار","نرم‌افزار حسابداری بازرگانی و تولیدی",
  "حسابداری ویندوز با رابط فارسی و راست‌چین، ساخته‌شده برای کسب‌وکارهای بازرگانی و تولیدی.",
  ["اسناد حسابداری، خرید، فروش و انبار","پایگاه دادهٔ محلی SQLite","سبک و سریع، نوشته‌شده با Rust"], hes),
 ("payman","","calendar-check","پیمان","مدیریت فروش اقساطی",
  "فروش اقساطی را از فاکتور تا تسویه دنبال کنید و سررسیدها را پیش از دیر شدن ببینید.",
  ["فهرست اقساط سررسیدشده و پیش‌رو","مدیریت چک اقساط و چک ضمانت","یادآوری پیامکی و پروندهٔ کامل مشتری"], pay),
 ("paymobile","wide","smartphone","پیمان موبایل","حسابداری موبایل، ساده و کاربردی",
  "همان حساب‌یار، این بار در جیب شما. فاکتور بزنید، موجودی انبار و صندوق را ببینید و گزارش‌ها را هر جا که هستید باز کنید. ساده است و فقط کارهایی را دارد که هر روز لازم دارید.",
  ["ثبت سریع فاکتور خرید و فروش","موجودی انبار و صندوق روی گوشی","گزارش فروش و سود با چند لمس"], mob),
 ("ravand","","fingerprint","روند","نرم‌افزار حضور و غیاب",
  "ورود و خروج کارکنان را منظم ثبت کنید و کارکرد ماهانه را بدون محاسبهٔ دستی تحویل حسابداری بدهید.",
  ["تعریف شیفت و تقویم کاری","درخواست مرخصی و مأموریت","گزارش کارکرد، تأخیر و اضافه‌کار"], rav),
 ("crm","","users","CRM پشتوان","مدیریت ارتباط با مشتریان",
  "هیچ تماس و پیگیری‌ای گم نمی‌شود. تیم فروش می‌داند هر مشتری در کدام مرحله است و قدم بعدی چیست.",
  ["قیف فروش و مراحل پیگیری","تاریخچهٔ تماس‌ها و یادداشت‌ها","یادآور کارها و گزارش عملکرد تیم"], crm),
 ("didar","wide","video","دیدار میت","جلسهٔ آنلاین امن، مثل گوگل میت",
  "تماس تصویری و جلسهٔ گروهی با تجربه‌ای شبیه گوگل میت، روی میزبانی داخل کشور. سبک و سریع است و ارتباط‌ها با رمزنگاری قوی محافظت می‌شوند.",
  ["میزبانی داخل کشور و اتصال سریع","سبک و سریع در استفاده","رمزنگاری قوی برای حفظ حریم جلسه"], didar),
 ("menutam","wide","coffee","منوتم","منوساز دیجیتال کافه",
  "منوی کافه را خودتان بسازید و هر وقت خواستید تغییر دهید. مشتری با اسکن کد QR منوی به‌روز را روی گوشی می‌بیند.",
  ["دسته‌بندی، عکس، توضیح و قیمت هر محصول","تغییر قیمت بدون چاپ دوباره","اطلاعات کافه و شبکه‌های اجتماعی در یک صفحه"], men),
 ("zedset","wide","store","فروشگاه اینترنتی زدست","فروشگاه اینترنتی و مارکت‌پلیس",
  "فروشگاه اینترنتی با طراحی و کدنویسی اختصاصی، ساخته‌شده برای سرعت. فروشندگان مختلف در یک بازار آنلاین کالا عرضه می‌کنند و مشتری سریع جستجو و خرید می‌کند.",
  ["مارکت‌پلیس با چند فروشنده","کدنویسی اختصاصی بدون قالب آماده","بارگذاری سریع صفحه‌ها"], zed),
]
cards = ""
for pid,cls,ic,name,sub,desc,feats,vis in products:
    cards += f'''<article class="k-card product reveal {cls}" id="p-{pid}">
<div class="text"><div class="phead"><span class="tile">{{{{i:{ic}:28}}}}</span><div><h3>{name}</h3><p class="sub">{sub}</p></div></div>
<p>{desc}</p><ul class="checks">{li(feats)}</ul>{demo_btn(name)}</div>
<div class="visual" aria-hidden="true">{vis}</div></article>'''

orbit_items = [("sparkles","دیا","p-deia",1),("buildings","ERP","p-erp",1),("calculator","حساب‌یار","p-hesabyar",1),("calendar-check","پیمان","p-payman",1),("smartphone","پیمان موبایل","p-paymobile",1),("fingerprint","روند","p-ravand",1),("users","CRM","p-crm",1),("coffee","منوتم","p-menutam",1),("video","دیدار میت","p-didar",1),("store","زدست","p-zedset",1),("shield-check","مرزگارد","p-marzgard",2),("wallet","Payto","p-payto",2),("chat","هما","homa",2)]
import math
orbit = ""; lines = ""
for i,(ic,t,href,ring) in enumerate(orbit_items):
    a = math.radians(-90 + i*360/len(orbit_items)); r = 41
    x = 50 + r*math.cos(a); y = 50 + r*math.sin(a)
    orbit += f'<a class="node g{ring}" href="#{href}" style="--x:{x:.2f}%;--y:{y:.2f}%;--d:{i}"><span>{{{{i:{ic}:26}}}}</span><b>{t}</b></a>'
    lines += f'<path d="M50 50L{x:.2f} {y:.2f}"/><path class="pulse" style="--d:{i}" pathLength="100" d="M{x:.2f} {y:.2f}L50 50"/>'

logo = '<img class="logo" src="assets/logo-mark.webp" width="160" height="160" alt="">'
logo_full = '<img class="logo-full" src="assets/logo.webp" width="400" height="400" decoding="async" fetchpriority="high" alt="لوگوی پشتوان">'
logo_lazy = logo_full.replace(' fetchpriority="high"', ' loading="lazy"')

names = ["دیا","ERP سازمانی","حساب‌یار","پیمان","پیمان موبایل","روند","CRM","منوتم","دیدار میت","زدست","مرزگارد","Payto","هما اس‌ام‌اس"]
marq = "".join(f"<span>{x}</span>" for x in names)

bars = "".join(f'<span><i style="--h:{a}%;--d:{i}"></i><i class="o" style="--h:{b}%;--d:{i}"></i></span>' for i,(a,b) in enumerate([(45,30),(60,38),(52,44),(75,40),(68,50),(90,46)]))

faq = [("پشتوان چه محصولاتی دارد؟","ده نرم‌افزار (دیا، ERP سازمانی، حساب‌یار، پیمان، پیمان موبایل، روند، CRM، منوتم، دیدار میت و فروشگاه زدست)، دو افزونهٔ وردپرس (مرزگارد و Payto) و پنل پیامکی هما اس‌ام‌اس."),
 ("کدام محصول برای کسب‌وکار من مناسب است؟","برای خودکار کردن کارها بین نرم‌افزارها دیا را ببینید. برای سازمان چندواحدی ERP، برای بازرگانی و تولیدی حساب‌یار، برای فروش قسطی پیمان و برای کافه منوتم و برای جلسات آنلاین امن دیدار میت را ببینید. اگر مطمئن نیستید، در فرم تماس کارتان را توضیح دهید."),
 ("می‌توانم قبل از خرید دمو ببینم؟","دیا، حساب‌یار، پیمان، منوتم، دیدار میت و هما اس‌ام‌اس از دکمهٔ «ورود به سایت» در دسترس‌اند. برای بقیهٔ محصولات «درخواست دمو» را بزنید."),
 ("افزونه‌ها روی چه سایتی نصب می‌شوند؟","مرزگارد و Payto افزونهٔ وردپرس هستند و روی سایت وردپرسی شما نصب می‌شوند.")]
faqh = "".join(f'<details class="k-accordion__item" name="faq"{" open" if i==0 else ""}><summary class="k-accordion__trigger">{q}</summary><div class="k-accordion__content">{a}</div></details>' for i,(q,a) in enumerate(faq))
options = "".join(f"<option>{x}</option>" for x in ["مشاوره / نمی‌دانم","هوش مصنوعی دیا","ERP سازمانی پشتوان","حساب‌یار","پیمان","روند","CRM پشتوان","منوتم","دیدار میت","فروشگاه اینترنتی زدست","مرزگارد","Payto","هما اس‌ام‌اس","ساخت نرم‌افزار سفارشی"])

t = open(__file__.replace("gen.py","template.html"),encoding="utf-8").read()
for k,v in dict(V=str(int(time.time())),LOGO=logo,LOGOFULL=logo_full,LOGOLAZY=logo_lazy,CARDS=cards,ORBIT=orbit,LINES=lines,MARQ=marq,FAQ=faqh,BARS=bars,OPTIONS=options).items():
    t = t.replace("%"+k+"%", v)
t = t.replace("%HOMA_BTN%", demo_btn("هما اس‌ام‌اس")).replace("%MG_BTN%", demo_btn("مرزگارد")).replace("%PT_BTN%", demo_btn("Payto"))
open(__file__.replace("gen.py","index.html"),"w",encoding="utf-8").write(t)
