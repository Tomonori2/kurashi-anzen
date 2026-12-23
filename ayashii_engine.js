// =====================================================================
//  これ、あやしい？ 判定の部品（単体版）
//
//  ・電話番号・リンク・文章から「詐欺に共通する特徴」を見つけて、危険度と理由と対処を返します。
//  ・通信はしません。番号の大きなリストも使いません。
//  ・このファイルは ayashii-check/index.html の ENGINE-START〜ENGINE-END を取り出したものです。
//    直すときは index.html のほうを直し、もう一度このファイルを作り直してください（中身を二重に直さない）。
//
//  使い方（ほかのアプリに組み込むとき）:
//    <script src="ayashii_engine.js"></script>
//    var r = Ayashii.しらべる("+1 844 555 0199", {anshin:[], abunai:[]});
//    r.判定   … 3=危険 / 2=注意 / 0=目立った怪しさなし
//    r.理由   … [{lv, what, why, src}]   lv: 3危険 2注意 1知っておくこと 0安心材料
//    r.対処   … ["どうすればいいか", ...]
// =====================================================================
(function (root) {
// =====================================================================
//  見分けるしくみ（ここから ENGINE-END までは画面と関係のない「判定の部品」）
//  大量の番号リストは持たず、詐欺に共通する「特徴」だけで見分ける。
//  強さ（lv）： 3＝危険 ／ 2＝注意 ／ 1＝知っておくこと ／ 0＝安心材料
// =====================================================================

// ---- 国際電話の国番号（多いものだけ。長い番号から先に照らす） ----
var 国番号 = [
  ['1','アメリカ・カナダ'],['7','ロシア・カザフスタン'],['20','エジプト'],['27','南アフリカ'],['30','ギリシャ'],['31','オランダ'],['33','フランス'],
  ['34','スペイン'],['39','イタリア'],['44','イギリス'],['49','ドイツ'],['52','メキシコ'],['55','ブラジル'],['60','マレーシア'],['61','オーストラリア'],
  ['62','インドネシア'],['63','フィリピン'],['64','ニュージーランド'],['65','シンガポール'],['66','タイ'],['82','韓国'],['84','ベトナム'],['86','中国'],
  ['90','トルコ'],['91','インド'],['92','パキスタン'],['94','スリランカ'],['95','ミャンマー'],['234','ナイジェリア'],['233','ガーナ'],['254','ケニア'],
  ['371','ラトビア'],['372','エストニア'],['380','ウクライナ'],['675','パプアニューギニア'],['676','トンガ'],['677','ソロモン諸島'],['678','バヌアツ'],
  ['685','サモア'],['852','香港'],['853','マカオ'],['855','カンボジア'],['856','ラオス'],['880','バングラデシュ'],['886','台湾'],['971','アラブ首長国連邦'],['977','ネパール']
].sort(function(a,b){ return b[0].length-a[0].length; });

function 数字だけ(s){
  return String(s||'').replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);}).replace(/\D/g,'');
}
function 半角に(s){
  return String(s||'').replace(/[！-～]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);}).replace(/　/g,' ');
}

// ---- 電話番号を見分ける ----
//   lists = { anshin:[{num,name}], abunai:[{num,name}] } （自分で登録した番号。無くてもよい）
function 番号をしらべる(raw, lists){
  var 理由=[], s=半角に(raw).trim(), n=数字だけ(s);
  var 国際 = /^\+/.test(s) || /^010/.test(n);
  var 国内 = n;
  lists = lists || {};
  function add(lv, what, why){ 理由.push({lv:lv, what:what, why:why, src:raw}); }

  if(国際){
    var body = /^\+/.test(s) ? n : n.replace(/^010/,'');
    if(/^81/.test(body)){
      国内 = '0'+body.slice(2);
      add(2,'日本の番号ですが「+81」付きで表示されています','海外を経由してかけてきた電話の可能性があります。国内の会社や役所が、この形でかけてくることはまずありません。');
    }else{
      var 国='海外';
      for(var i=0;i<国番号.length;i++){ if(body.indexOf(国番号[i][0])===0){ 国=国番号[i][1]; break; } }
      add(3,'国際電話です（'+国+'）','最近の詐欺電話は国際電話番号からが急増しています。海外に知り合いがいなければ、出ない・折り返さないのが安全です。');
      return {種類:'電話番号', 表示:s, 国内:null, 理由:理由};
    }
  }
  // 自分で登録した番号
  var hit;
  (lists.abunai||[]).forEach(function(x){ if(数字だけ(x.num)===国内) hit=x; });
  if(hit) add(3,'「あぶない番号」に自分で登録した番号です', hit.name ? 'メモ：'+hit.name : '以前、怪しいと記録した番号です。');
  hit=null;
  (lists.anshin||[]).forEach(function(x){ if(数字だけ(x.num)===国内) hit=x; });
  if(hit) add(0,'「あんしん番号」に登録してあります'+(hit.name?'（'+hit.name+'）':''),'ただし番号は偽装されることがあります。お金の話が出たら、いったん切ってこちらからかけ直してください。');

  if(/^(110|118|119|188|189|171)$/.test(国内)){
    add(1,'緊急・相談用の番号です','この番号から電話がかかってくることはありません。かかってきたように見えるなら偽装です。');
  }else if(/^0[789]0\d{8}$/.test(国内)){
    add(1,'携帯電話の番号です','知らない番号なら出ずに、留守番電話に用件が入るかを見るのが安全です。役所や銀行が、いきなり個人の携帯からかけてくることはまずありません。');
  }else if(/^050\d{8}$/.test(国内)){
    add(2,'050で始まるIP電話です','インターネットで安く、身元を明かさずに取りやすい番号で、詐欺や勧誘によく使われます。');
  }else if(/^0120\d{6}$/.test(国内) || /^0800\d{7}$/.test(国内)){
    add(1,'フリーダイヤル（通話料無料）です','会社の窓口で使われますが、SMSやメールに書かれた番号には折り返さないでください。その会社の公式サイトや、手元の書類にある番号にかけ直すのが安全です。');
  }else if(/^0570\d{6}$/.test(国内)){
    add(1,'ナビダイヤル（通話料がかかる）です','かけると通話料がかかります。折り返す前に、本当にその会社の番号かを公式サイトで確かめてください。');
  }else if(/^0990/.test(国内)){
    add(3,'情報料がかかる番号（0990）です','かけると高額な料金を請求されることがあります。折り返さないでください。');
  }else if(/^0\d{9}$/.test(国内)){
    if(/0110$/.test(国内)){
      add(2,'末尾が「0110」＝警察署の代表番号に多い形です','警察署の番号を画面に偽って表示させる手口が多発しています。警察を名乗られたら、いったん切って、自分で調べた番号にかけ直してください。警察がLINEやビデオ通話で連絡したり、お金を振り込ませたりすることは絶対にありません。');
    }else{
      add(1,'固定電話の番号です','心当たりがなければ、留守番電話で用件を確かめてから折り返してください。');
    }
  }else if(n.length>0){
    add(2,'電話番号として桁数が合いません','番号の一部が隠されているか、ふつうの電話番号ではありません。');
  }
  return {種類:'電話番号', 表示:s, 国内:国内, 理由:理由};
}

// ---- URL（リンク）を見分ける ----
// 会社名と「本物の住所（ドメイン）」の対応。リンク先がこの住所でなければ、なりすましを疑う。
var 本物 = [
  {名:'Amazon', 語:['amazon'], 住所:['amazon.co.jp','amazon.com','amazon.jp']},
  {名:'楽天', 語:['rakuten'], 住所:['rakuten.co.jp','rakuten.com','rakuten-card.co.jp','rakuten-sec.co.jp','rakuten-bank.co.jp','rakuten.ne.jp','fril.jp']},   // fril.jp＝楽天ラクマ（旧フリル）
  {名:'ヤマト運輸', 語:['kuroneko','yamato'], 住所:['kuronekoyamato.co.jp','yamato-hd.co.jp']},
  {名:'佐川急便', 語:['sagawa'], 住所:['sagawa-exp.co.jp']},
  {名:'日本郵便・ゆうちょ', 語:['japanpost','jppost','yubin','yucho','jp-bank'], 住所:['japanpost.jp']},
  {名:'Apple', 語:['apple','icloud'], 住所:['apple.com','icloud.com']},
  {名:'三井住友', 語:['smbc','vpass'], 住所:['smbc.co.jp','smbc-card.com','smbcnikko.co.jp','vpass.ne.jp']},
  {名:'三菱UFJ', 語:['mufg'], 住所:['mufg.jp']},
  {名:'みずほ', 語:['mizuho'], 住所:['mizuhobank.co.jp','mizuho-fg.co.jp','mizuho-sc.com']},
  {名:'PayPay', 語:['paypay'], 住所:['paypay.ne.jp','paypay-bank.co.jp','paypay-card.co.jp','paypay-sec.co.jp']},
  {名:'メルカリ', 語:['mercari'], 住所:['mercari.com','mercari.jp']},
  {名:'ETC利用照会サービス', 語:['etc-meisai','etcmeisai'], 住所:['etc-meisai.jp']},
  {名:'えきねっと・JR東日本', 語:['eki-net','ekinet','jreast'], 住所:['eki-net.com','jreast.co.jp']},
  {名:'ドコモ', 語:['docomo','d-card'], 住所:['docomo.ne.jp','nttdocomo.co.jp','d-card.jp']},
  {名:'au・KDDI', 語:['kddi','aupay'], 住所:['kddi.com','au.com']},
  {名:'ソフトバンク', 語:['softbank'], 住所:['softbank.jp','softbank.ne.jp']},
  {名:'SBI証券・SBI', 語:['sbisec','sbi-','netbk'], 住所:['sbisec.co.jp','sbi.co.jp','netbk.co.jp','sbigroup.co.jp']},
  {名:'野村證券', 語:['nomura'], 住所:['nomura.co.jp','nomuraholdings.com']},
  {名:'マネックス証券', 語:['monex'], 住所:['monex.co.jp']},
  {名:'松井証券', 語:['matsui'], 住所:['matsui.co.jp']},
  {名:'国税庁・e-Tax', 語:['e-tax','etax','kokuzei'], 住所:['nta.go.jp']},
  {名:'マイナンバー', 語:['myna','mynumber'], 住所:['myna.go.jp','soumu.go.jp','digital.go.jp','kojinbango-card.go.jp']},
  {名:'Microsoft', 語:['microsoft','office365','outlook'], 住所:['microsoft.com','live.com','office.com','outlook.com']},
  {名:'Google', 語:['google','gmail'], 住所:['google.com','google.co.jp','gmail.com','youtube.com','googleapis.com','gstatic.com','google-analytics.com','googletagmanager.com']},   // googleapis の中でも誰でも置ける場所は「置き場」で先に見る
  {名:'Netflix', 語:['netflix'], 住所:['netflix.com']},
  {名:'東京電力', 語:['tepco'], 住所:['tepco.co.jp']},
  {名:'イオン', 語:['aeon'], 住所:['aeon.co.jp','aeonbank.co.jp','aeon.com','aeon.info']},
  {名:'JCB', 語:['jcb'], 住所:['jcb.co.jp','jcb.jp']},
  {名:'セゾンカード', 語:['saison'], 住所:['saisoncard.co.jp']},
  {名:'SOMPOダイレクト・損保ジャパン', 語:['sompo'], 住所:['sompo-direct.co.jp','sompo-japan.co.jp']}
];
// 誰でもファイルを置ける場所（会社の名前が住所に入っていても、その会社のものとは限らない）
var 置き場 = ['storage.googleapis.com','firebasestorage.googleapis.com','googleusercontent.com','amazonaws.com','blob.core.windows.net'];
function 置き場か(host){
  return 置き場.some(function(d){ return host===d || host.slice(-(d.length+1))==='.'+d; });
}
var 二段の末尾 = ['co.jp','ne.jp','or.jp','go.jp','ac.jp','ad.jp','ed.jp','gr.jp','lg.jp','com.cn','net.cn','org.cn','co.uk','org.uk','com.au','com.hk','com.tw','co.kr','com.br','co.in','com.sg','co.th','com.vn','com.ph'];
var 短縮サービス = ['bit.ly','t.co','tinyurl.com','is.gd','x.gd','cutt.ly','rebrand.ly','shorturl.at','s.id','ow.ly','buff.ly','onl.sc','rb.gy','tiny.cc','lnkd.in','qr.paps.jp','00m.in','urx.nu','ux.nu','bit.do','v.gd','t.ly','goo.su','u.to'];
var 多い末尾 = ['top','xyz','icu','cyou','cfd','sbs','click','shop','vip','club','work','live','buzz','cn','ru','tk','ml','ga','cf','gq','monster','rest','lol','quest','bond','cc','pw','ws','info','online','site','store','fun','life','today','link','asia','win','loan','men','mom','skin','beauty','hair','autos'];

function 本体の住所(host){
  var p=host.split('.');
  if(p.length<=2) return host;
  var two=p.slice(-2).join('.');
  if(二段の末尾.indexOf(two)>=0) return p.slice(-3).join('.');
  return two;
}
function すり替えを戻す(h){   // 0→o、1→l のような「似た文字へのすり替え」を元に戻して比べる
  return h.replace(/0/g,'o').replace(/1/g,'l').replace(/3/g,'e').replace(/5/g,'s').replace(/rn/g,'m').replace(/vv/g,'w');
}
function URLをしらべる(raw){
  var 理由=[], s=半角に(raw).trim().replace(/[。、．，)\]）」』>]+$/,'');
  function add(lv, what, why){ 理由.push({lv:lv, what:what, why:why, src:s}); }
  var u = /^[a-z]+:\/\//i.test(s) ? s : 'http://'+s;
  var m = u.match(/^([a-z]+):\/\/([^\/?#]*)(.*)$/i);
  if(!m) return {種類:'URL', 表示:s, 理由:理由};
  var 方式=m[1].toLowerCase(), 権限=m[2], host=権限.replace(/^.*@/,'').replace(/:\d+$/,'').toLowerCase().replace(/\.$/,'');
  var 住所=本体の住所(host), 末尾=host.split('.').pop();

  if(/@/.test(権限)) add(3,'リンクの中に「@」が入っています','@ より前は見せかけで、本当の行き先は @ の後ろです。行き先をごまかす古典的な手口です。');
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add(3,'行き先が数字だけの住所（IPアドレス）です','まともな会社が、数字だけの住所を案内することはありません。');
  if(/(^|\.)xn--/.test(host)) add(3,'見た目をまねた特殊な文字の住所です','本物そっくりに見える別の文字を使ったニセの住所（なりすまし）の可能性があります。');
  if(短縮サービス.indexOf(住所)>=0 || 短縮サービス.indexOf(host)>=0) add(2,'短縮されたリンクで、本当の行き先が見えません','行き先を隠すために使われます。SMSやメールで届いた短縮リンクは開かないでください。');

  // 会社の名前が入っているのに、本物の住所ではない
  var 戻し=すり替えを戻す(host), 名乗り=null, すり替え=false, 公式=false;
  if(置き場か(host)) add(3,'誰でもファイルを置ける場所へのリンクです','行き先は「'+host+'」です。Google や Amazon などの貸し場所なので、住所に会社名があっても、その会社のページとは限りません。');
  else 本物.forEach(function(b){
    b.語.forEach(function(k){
      var 生=host.indexOf(k)>=0, 化=戻し.indexOf(k)>=0;
      if(生||化){
        if(b.住所.indexOf(住所)>=0){ 公式=b; }
        else if(!名乗り){ 名乗り=b; すり替え=!生&&化; }
      }
    });
  });
  var 役所 = /\.(go|lg)\.jp$/.test(host) || /(^|\.)pref\.[a-z]+\.jp$/.test(host) || /(^|\.)(city|town|vill)\.[a-z-]+\.[a-z]+\.jp$/.test(host);
  if(公式){
    add(0,公式.名+' の本物の住所（'+住所+'）です','ただし、SMSやメールのリンクからではなく、いつものアプリやブックマークから開くほうが安全です。');
  }else if(名乗り){
    add(3,名乗り.名+' を名乗っていますが、本物の住所ではありません','行き先は「'+住所+'」です。本物は '+名乗り.住所.slice(0,2).join('、')+' など。'+(すり替え?'数字や似た文字にすり替えて本物に見せかけています。':'会社名を住所の途中に入れて、本物に見せかけています。'));
  }else if(役所){
    add(0,'役所の住所（'+住所+'）です','go.jp や lg.jp は国や自治体しか使えない住所です。');
  }
  if(/police|keisatsu|keishicho/.test(host) && !役所 && !公式) add(3,'警察を名乗っていますが、役所の住所ではありません','警察のサイトは go.jp や lg.jp などで終わります。ニセの警察サイトへ誘導する手口が報告されています。');

  if(!公式 && !役所){
    if(多い末尾.indexOf(末尾)>=0) add(名乗り?3:2,'住所の終わりが「.'+末尾+'」です','安く大量に取れるため、ニセサイトによく使われる種類です。日本の会社や役所の案内なら、まず .jp や .com です。');
    var ラベル=host.split('.');
    if(ラベル.length>=5) add(2,'住所が不自然に長く、区切りが多すぎます','本物らしい言葉を前に並べて、最後の本当の住所から目をそらす作りです。');
    if((host.match(/-/g)||[]).length>=3 || /[a-z]\d{3,}|\d{5,}/.test(ラベル.slice(0,-1).join('.'))) add(2,'住所に記号や数字の羅列が多く含まれています','機械的に大量に作られたニセサイトに多い形です。');
  }
  if(方式==='http' && /^https?:\/\//i.test(s) && !公式) add(1,'暗号化されていない「http://」のリンクです','いまどきの会社のサイトは https:// です。');
  if(理由.length===0) add(1,'リンク先は「'+住所+'」です','この住所に心当たりがありますか。心当たりがなければ開かないでください。');
  return {種類:'URL', 表示:s, 住所:住所, 理由:理由};
}

// ---- 文章を見分ける（SMS・メール・電話で言われたこと） ----
var 文の決まり = [
  {lv:3, 名:'暗証番号・認証コードを求めています', 語:/(暗証番号|認証コード|確認コード|ワンタイムパスワード|セキュリティコード|パスワード).{0,25}(入力|教え|お知らせ|返信|送信|確認|更新|再設定)|(入力|教え|返信).{0,15}(暗証番号|認証コード|確認コード|ワンタイム)/,
   why:'本物の会社や役所が、暗証番号や認証コードを聞くことはありません。認証コードを教えると、口座やアカウントを乗っ取られます。'},
  {lv:3, 名:'警察・検察を名乗り、捜査やお金の話をしています', 語:/(警察|警視庁|県警|検察|検事|捜査[一二三]?課|刑事).{0,60}(逮捕|容疑|資金洗浄|マネーロンダリング|口座|振り?込|送金|LINE|ライン|ビデオ通話|守秘|誰にも|調査|保護|優先調査)/,
   why:'「ニセ警察詐欺」の典型です。警察がLINEやビデオ通話で取り調べをしたり、お金を振り込ませたり、「誰にも言うな」と言ったりすることは絶対にありません。'},
  {lv:3, 名:'電子マネーやギフトカードで払わせようとしています', 語:/(電子マネー|ギフトカード|プリペイドカード|アップルギフト|iTunesカード|グーグルプレイカード|Google ?Play ?カード|ビットキャッシュ|ウェブマネー).{0,30}(購入|買っ|番号|コード|写真|送っ|支払)|コンビニ.{0,20}(カード|電子マネー).{0,20}(購入|買っ)/i,
   why:'カードの番号を伝えた時点でお金を取られ、取り戻せません。料金の支払いに電子マネーを指定する会社や役所はありません。'},
  {lv:3, 名:'遠隔操作のアプリを入れさせようとしています', 語:/(遠隔操作|リモート|画面共有).{0,30}(アプリ|ソフト|インストール|許可)|AnyDesk|TeamViewer|LogMeIn|UltraViewer|Supremo/i,
   why:'入れると、相手があなたのスマホやパソコンを自由に操作でき、ネットバンキングからお金を抜かれます。'},
  {lv:3, 名:'「ウイルスに感染した」と電話をかけさせようとしています', 語:/(ウイルス|ウィルス|トロイの木馬|マルウェア|スパイウェア).{0,30}(感染|検出|発見)|(サポートセンター|Microsoft|マイクロソフト|Windows).{0,30}(電話|お電話|連絡).{0,15}(ください|して)/i,
   why:'「サポート詐欺」です。本物の警告が電話番号を表示することはありません。電話せず、画面を閉じてください（閉じられないときは電源を切る）。'},
  {lv:3, 名:'必ず儲かる・元本保証をうたっています', 語:/(必ず|確実に|絶対に?).{0,8}(儲か|もうか|利益|稼げ|増え)|元本保証|損(は|を)?(し|させ)ません|月利\s?\d+\s?[%％]|日利|(著名人|有名人|先生|アシスタント).{0,20}(投資|銘柄|グループ)|投資.{0,20}(LINE|ライン)グループ/,
   why:'「必ず儲かる」投資はありません。SNSやLINEのグループへ誘う投資話は、SNS型投資詐欺の典型です。'},
  {lv:3, 名:'未払い・法的措置で脅しています', 語:/(未納|未払い?|滞納|延滞).{0,40}(法的|訴訟|裁判|差し?押さ?え|強制執行|財産)|(法的措置|訴訟|差し?押さ?え).{0,30}(連絡|電話|期限|本日)/,
   why:'架空請求の典型です。身に覚えのない請求には連絡せず、無視してください。裁判所からの本物の通知は、SMSやメールでは届きません。'},
  {lv:3, 名:'還付金・給付金をATMや電話で受け取らせようとしています', 語:/(還付金|払い戻し|払戻|給付金|返戻金).{0,40}(ATM|エーティーエム|携帯|電話|手続|期限|本日)/i,
   why:'還付金詐欺です。ATMでお金が戻ってくることは絶対にありません。'},
  {lv:2, 名:'アカウントの停止・制限を理由に急がせています', 語:/(アカウント|口座|カード|ご利用|サービス|ID).{0,25}(停止|凍結|制限|ロック|無効|失効|解約|一時的に)|不正(な)?(アクセス|利用|ログイン).{0,25}(検知|確認|疑い|可能性)|本人確認.{0,20}(必要|お願い|完了|更新)/,
   why:'「止まる」「不正があった」と不安にさせてリンクを押させる、フィッシングの定番です。'},
  {lv:2, 名:'期限を切って急がせています', 語:/(\d+\s?時間以内|本日中|今日中|至急|大至急|直ちに|ただちに|最終(通知|警告|通告)|期限(が|は)?(迫|切れ|本日))/,
   why:'考える時間を与えないのは詐欺の共通点です。本物の手続きは、数時間で打ち切られることはありません。'},
  {lv:2, 名:'荷物の不在・再配達を装っています', 語:/(お荷物|荷物|お届け物|商品).{0,25}(不在|持ち帰|お預か|保管|再配達|配達でき|住所不明|住所(が|に)不備)/,
   why:'宅配業者をかたるSMSの定番です。宅配業者は、SMSで再配達のリンクを送りません（事前に登録した公式アプリやLINEを除く）。'},
  {lv:2, 名:'当選・プレゼント・高額報酬をうたっています', 語:/(当選|当たりました|おめでとうございます|プレゼント|無料で?(進呈|差し上げ)|高額(報酬|バイト)|簡単(な)?(作業|副業|お仕事)|スキマ時間|日給\s?\d+\s?万|即日(払い|入金))/,
   why:'応募していない当選や、楽に高収入の話は詐欺の入口です。副業名目の詐欺や、犯罪の実行役（闇バイト）の募集にも使われます。'},
  {lv:2, 名:'LINEへ誘導しています', 語:/(LINE|ライン).{0,15}(追加|登録|友だち|友達|ID|QR)|友だち追加/i,
   why:'記録が残りにくく、取り締まりにくい場所へ移すのが目的です。知らない相手のLINE追加はしないでください。'},
  {lv:2, 名:'「誰にも言わないで」と口止めしています', 語:/(誰にも|家族にも|他の人には).{0,10}(言わ|話さ|相談し|内緒|秘密)|守秘義務|口外/,
   why:'周りに相談されると詐欺だとばれるからです。口止めされたら、それだけで詐欺を疑ってください。'},
  {lv:2, 名:'家族を装い、番号が変わった・お金が要ると言っています', 語:/(携帯|スマホ|電話番号?).{0,12}(変え|変わ|壊れ|落とし|なくし)|(オレ|おれ|俺|わたし|私)だけど.{0,30}(お金|振り?込|貸し|用意)|(風邪|かぜ|のど|喉).{0,15}(声)|会社の(お金|金|小切手|カバン|かばん).{0,15}(なくし|落とし|使)/,
   why:'オレオレ詐欺の入口です。いったん切って、前から知っている番号にかけ直してください。家族の合言葉を決めておくと確かめられます。'}
];

function 文章をしらべる(text){
  var 理由=[], t=半角に(text);
  文の決まり.forEach(function(r){
    var m=t.match(r.語);
    if(m) 理由.push({lv:r.lv, what:r.名, why:r.why, src:m[0].length>32 ? m[0].slice(0,32)+'…' : m[0]});
  });
  return 理由;
}

// ---- 入力の中から、URL・メールアドレス・電話番号を拾い出す ----
function 拾い出す(text){
  var t=半角に(text), urls=[], mails=[], tels=[], 使った=[];
  var m;
  function かぶる(s,e){ return 使った.some(function(r){ return s<r[1] && e>r[0]; }); }
  // ① まず「http://」「https://」で始まるリンク。
  //    先に拾わないと、「https://本物.co.jp@ニセ.com」のような@入りのリンクをメールアドレスと取り違える。
  var reUrl1=/https?:\/\/[^\s<>"'「」『』（）]+/gi;
  while((m=reUrl1.exec(t))){ urls.push(m[0]); 使った.push([m.index, m.index+m[0].length]); }
  // ② メールアドレス
  var reMail=/[A-Za-z0-9._%+\-]+@([A-Za-z0-9\-]+\.)+[A-Za-z]{2,}/g;
  while((m=reMail.exec(t))){ if(かぶる(m.index, m.index+m[0].length)) continue; mails.push(m[0]); 使った.push([m.index, m.index+m[0].length]); }
  // ③ 「http」の付いていないリンク（example.com/abc のような形）
  var reUrl2=/(?:[A-Za-z0-9\-]+\.)+[A-Za-z]{2,}(?::\d+)?(?:\/[^\s<>"'「」『』（）]*)?/g;
  while((m=reUrl2.exec(t))){
    var s=m.index, e=s+m[0].length;
    if(かぶる(s,e)) continue;
    urls.push(m[0]); 使った.push([s,e]);
  }
  var reTel=/\+?[0-9][0-9\-\s().]{7,17}[0-9]/g;
  while((m=reTel.exec(t))){
    var s2=m.index, e2=s2+m[0].length;
    if(使った.some(function(r){ return s2<r[1] && e2>r[0]; })) continue;
    var d=数字だけ(m[0]);
    if(d.length<10 || d.length>15) continue;
    if(!/^\+/.test(m[0].trim()) && !/^0/.test(d)) continue;      // 金額や日付を電話番号と間違えない
    tels.push(m[0].trim());
  }
  return {urls:urls, mails:mails, tels:tels};
}
var フリーメール = ['gmail.com','yahoo.co.jp','yahoo.com','outlook.com','outlook.jp','hotmail.com','hotmail.co.jp','icloud.com','live.jp','aol.com','proton.me','protonmail.com','gmx.com','mail.com','qq.com','163.com','126.com'];

// ---- まとめて判定する（画面はこれを呼ぶだけ） ----
function しらべる(input, lists){
  var text=String(input||'').trim(), 理由=[], 種類=[];
  if(!text) return null;
  var 素=半角に(text);
  // 「非通知」などの言葉
  if(/^(非通知|通知不可|公衆電話|番号非通知|不明|unknown|private|no caller id)\s*$/i.test(素)){
    理由.push({lv:2, what:'番号を隠してかけてきています', why:'役所・銀行・警察・宅配業者が非通知でかけてくることは、まずありません。出なくて大丈夫です。大事な用件なら留守番電話に残ります。', src:text});
    種類.push('電話番号');
  }
  var 中身=拾い出す(text);
  var 電話だけ = /^[+＋]?[0-9０-９\-\s()（）.－ー]+$/.test(text) && 数字だけ(text).length>=3;
  if(電話だけ){
    var r=番号をしらべる(text, lists); 理由=理由.concat(r.理由); 種類.push('電話番号');
  }else{
    中身.urls.forEach(function(u){ 理由=理由.concat(URLをしらべる(u).理由); });
    if(中身.urls.length) 種類.push('リンク');
    中身.mails.forEach(function(a){
      var dom=a.split('@')[1].toLowerCase(), r2=URLをしらべる(dom).理由.filter(function(x){ return x.lv>=2 || x.lv===0; });
      r2.forEach(function(x){ x.src=a; x.what='メールアドレス：'+x.what; });
      理由=理由.concat(r2);
      if(フリーメール.indexOf(dom)>=0 && /(銀行|証券|カード|株式会社|事務局|サポート|カスタマー|お客様|警察|税務|国税|市役所|区役所|配送|宅配)/.test(素))
        理由.push({lv:2, what:'会社や役所を名乗るのに、無料のメールアドレスを使っています', why:'まともな会社や役所は、自分の組織の住所（〇〇.co.jp や 〇〇.go.jp など）から送ります。', src:a});
    });
    if(中身.mails.length) 種類.push('メールアドレス');
    中身.tels.forEach(function(n){
      var r3=番号をしらべる(n, lists).理由.filter(function(x){ return x.lv!==1; });
      理由=理由.concat(r3);
    });
    var 文=文章をしらべる(text); 理由=理由.concat(文);
    if(文.length || (!中身.urls.length && !中身.mails.length)) 種類.push('文章');
    // 組み合わせ：急がせる言葉＋リンク
    var 急ぎ=文.some(function(x){ return x.lv>=2; });
    if(急ぎ && 中身.urls.length && !理由.some(function(x){ return x.lv===0 && /本物の住所|役所の住所/.test(x.what); }))
      理由.push({lv:3, what:'不安にさせる文面と、リンクがセットになっています', why:'「不安にさせる → リンクを押させる → 情報を入力させる」がフィッシング詐欺の型です。リンクは開かず、いつものアプリや公式サイトから確かめてください。', src:''});
    if(文.some(function(x){ return x.lv>=2; }) && 中身.tels.length)
      理由.push({lv:2, what:'文面に書かれた番号へ電話させようとしています', why:'そこにかけると詐欺グループにつながります。会社の番号は、公式サイトや手元の書類で自分で調べてください。', src:中身.tels[0]});
  }
  // 重複をまとめる
  var 見た={}; 理由=理由.filter(function(x){ var k=x.what+'|'+x.src; if(見た[k]) return false; 見た[k]=1; return true; });
  理由.sort(function(a,b){ return b.lv-a.lv; });
  var 最大=理由.reduce(function(a,x){ return Math.max(a, x.lv); }, 0);
  var 注意の数=理由.filter(function(x){ return x.lv===2; }).length;
  var 判定 = 最大>=3 ? 3 : (注意の数>=3 ? 3 : (最大>=2 ? 2 : 0));
  return {判定:判定, 理由:理由, 種類:種類, 対処:対処を決める(判定, 理由, 種類, 中身)};
}
function 対処を決める(判定, 理由, 種類, 中身){
  var a=[], has=function(re){ return 理由.some(function(x){ return re.test(x.what); }); };
  if(種類.indexOf('リンク')>=0 && 判定>=2) a.push('リンクは開かない。開いてしまっても、何も入力せずに閉じる。');
  if(has(/暗証番号|認証コード/)) a.push('暗証番号・認証コードは、誰にも教えない・入力しない。');
  if(has(/警察/)) a.push('いったん電話を切り、最寄りの警察署か #9110 に自分でかけて確かめる。');
  if(has(/国際電話|\+81|非通知|隠して/)) a.push('出ない・折り返さない。固定電話なら、国際電話の着信を止める手続き（無料：0120-210-364）もできる。');
  if(has(/電子マネー|ギフトカード/)) a.push('コンビニでカードを買わない。買ってしまっても番号を伝えない。');
  if(has(/遠隔操作|ウイルス/)) a.push('表示された番号に電話しない。アプリを入れない。画面はブラウザごと閉じる。');
  if(has(/儲かる|元本保証/)) a.push('お金を振り込まない。相手の言う「利益の画面」は作り物。');
  if(has(/家族を装い/)) a.push('前から知っている番号にかけ直して、本人に確かめる。');
  if(判定>=2){
    a.push('確かめたいときは、届いた連絡からではなく、いつものアプリ・公式サイト・手元の書類の番号から自分で問い合わせる。');
    a.push('ひとりで決めない。家族か、警察相談 #9110・消費者ホットライン 188 に相談する。');
  }else{
    a.push('お金・暗証番号・個人情報の話が出たら、いったん止まって誰かに相談する。');
    if(種類.indexOf('電話番号')>=0) a.push('知らない番号は、留守番電話で用件を確かめてから折り返す。');
  }
  if(判定>=3 && (has(/認証コード|暗証番号/) || 種類.indexOf('リンク')>=0)) a.push('もう入力してしまったら：すぐにパスワードを変え、カード会社・銀行に連絡して止めてもらう。');
  return a;
}
  root.Ayashii = { しらべる: しらべる, 番号をしらべる: 番号をしらべる, URLをしらべる: URLをしらべる, 文章をしらべる: 文章をしらべる, 版: 'v1.2' };
})(typeof window !== 'undefined' ? window : globalThis);
