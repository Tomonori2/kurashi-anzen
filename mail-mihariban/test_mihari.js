// メール見張り番の判定を、パソコンの上で試す（Gmail にはつながない）
//   node test_mihari.js
var fs = require('fs'), vm = require('vm');
var ctx = vm.createContext({console: console});
vm.runInContext(fs.readFileSync(__dirname + '/../ayashii_engine.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(__dirname + '/Code.gs', 'utf8'), ctx);
var しらべる = ctx.メールをしらべる, 押せなくする = ctx.押せなくする;

var 試験 = [
  // ---- 危険と出てほしいもの ----
  {名:'Amazonを名乗る別のアドレス', 期待:3, m:{from:'"Amazon.co.jp" <info@amazon-security-jp.top>', subject:'お支払い方法の確認', plain:'お客様のアカウントは一時的に停止されました。24時間以内に以下から確認してください。', html:'<a href="https://amazon-security-jp.top/login">確認する</a>', auth:'spf=pass; dmarc=pass'}},
  {名:'三井住友カードを名乗る（文字の裏に隠れたリンク）', 期待:3, m:{from:'"三井住友カード" <noreply@smbc-card-info.com>', subject:'【重要】ご利用確認のお願い', plain:'不正利用の可能性を検知しました。本人確認が必要です。', html:'<a href="https://smbc-card-info.com.verify-jp.xyz/">本人確認はこちら</a>', auth:''}},
  {名:'なりすまし（dmarc=fail）', 期待:3, m:{from:'"楽天カード" <info@mail.rakuten-card.co.jp>', subject:'カードのご利用停止について', plain:'ご確認ください。', html:'', auth:'mx.google.com; spf=fail; dkim=none; dmarc=fail (p=NONE)'}},
  {名:'ニセ警察', 期待:3, m:{from:'keishicho.sousa@gmail.com', subject:'捜査へのご協力のお願い', plain:'警視庁捜査二課です。あなたの口座が資金洗浄に使われた疑いがあります。誰にも言わないでください。LINEで連絡してください。', html:'', auth:'dmarc=pass'}},
  {名:'未払いの脅し＋短縮リンク', 期待:3, m:{from:'support@kakin-center.click', subject:'最終通告', plain:'有料サイトの未払い料金について法的措置に移ります。本日中にご連絡ください。 https://bit.ly/3abcd', html:'', auth:''}},
  {名:'荷物の不在＋怪しいリンク', 期待:3, m:{from:'"ヤマト運輸" <delivery@kuroneko-yamato-jp.shop>', subject:'お荷物のお届けについて', plain:'お荷物をお届けにあがりましたが不在のため持ち帰りました。', html:'<a href="http://kuroneko-yamato-jp.shop/re">再配達の依頼</a>', auth:''}},

  // ---- 注意（朝のまとめ）でよいもの ----
  {名:'知らない店の「本日中」セール＋リンク', 期待:2, m:{from:'"ABCショップ" <news@abc-shop.co.jp>', subject:'本日中！最大50%オフ', plain:'本日中のセールです。', html:'<a href="https://www.instagram.com/abcshop">Instagram</a>', auth:'dmarc=pass'}},

  // ---- 何もなしと出てほしいもの（誤報しないか） ----
  {名:'本物のAmazon', 期待:0, m:{from:'"Amazon.co.jp" <shipment-tracking@amazon.co.jp>', subject:'ご注文の商品を発送しました', plain:'ご注文ありがとうございます。', html:'<a href="https://www.amazon.co.jp/gp/your-account/order-details">注文を表示</a>', auth:'dmarc=pass'}},
  {名:'本物の楽天（サブドメインから）', 期待:0, m:{from:'"楽天市場" <info@emagazine.rakuten.co.jp>', subject:'今週のおすすめ', plain:'今週のおすすめ商品です。', html:'<a href="https://event.rakuten.co.jp/campaign/">見る</a><a href="https://link.rakuten.co.jp/0/123">x</a>', auth:'dmarc=pass'}},
  {名:'友だちからのメール', 期待:0, m:{from:'"山田" <yamada.taro@gmail.com>', subject:'週末どう？', plain:'週末ひま？ご飯行こう。', html:'', auth:'dmarc=pass'}},
  {名:'GitHubのお知らせ', 期待:0, m:{from:'"GitHub" <noreply@github.com>', subject:'[GitHub] A new SSH key was added', plain:'A new public key was added to your account.', html:'<a href="https://github.com/settings/keys">keys</a>', auth:'dmarc=pass'}},
  // 本人の受信箱で誤って「危険」になったもの（10/25 tryRecent）とそっくりなメール
  {名:'本物の楽天の宣伝（楽天グループの別の住所へのリンク）', 期待:0, m:{from:'"ポイントインセンティブニュース" <point-g@emagazine.rakuten.co.jp>', subject:'【クリックしてポイントGET】ソーシャルギフト！初回利用500ポイント【楽天】', plain:'抽選で当選した方にプレゼント！', html:'<a href="https://rakuten-gift.example-cdn.net/">ギフト</a><a href="https://event.rakuten.co.jp/">x</a>', auth:'dkim=pass; spf=pass; dmarc=pass (p=REJECT)'}},
  {名:'本物の楽天証券のログイン通知', 期待:0, m:{from:'"楽天証券からのお知らせ" <service@rakuten-sec.co.jp>', subject:'楽天証券のお取引画面にログインがありました', plain:'お取引画面へのログインがありました。お心当たりがない場合は、パスワードを再設定してください。不正なログインの可能性があります。', html:'<a href="https://www.rakuten-sec.co.jp/">楽天証券</a>', auth:'dmarc=pass'}},
  // 同じ楽天のアドレスでも、なりすまし確認に落ちたら信用しない
  {名:'楽天証券のアドレスを偽ったログイン通知（dmarc=fail）', 期待:3, m:{from:'"楽天証券" <service@rakuten-sec.co.jp>', subject:'ログインがありました', plain:'パスワードを再設定してください。', html:'<a href="https://rakuten-sec-login.top/">再設定</a>', auth:'spf=fail; dmarc=fail'}},
  // ---- 12/7〜12/23 に本人の受信箱で誤って「危険」になったものとそっくりなメール（12/23 見直し） ----
  {名:'マカフィーの宣伝（Googleフォントの読み込み）', 期待:2, m:{from:'McAfee <mcafee@email.mcafee.com>', subject:'返金保証を利用して更新してください。', plain:'オンライン保護の有効期限が切れました。今すぐ契約を更新する', html:'<link href="https://fonts.googleapis.com/css?family=Poppins" rel="stylesheet"><a href="https://clicks.email.mcafee.com/ss/c/u001.abc/4ws/t0/h001.xyz">更新する</a>', auth:'dkim=pass; spf=pass; dmarc=pass'}},
  {名:'ぐるなびの宣伝（メモ書きの中のGoogleフォント）', 期待:0, m:{from:'"ぐるなび" <gnavi-member@gnavi.co.jp>', subject:'年末セール！純米大吟醸 飲み比べセットが50％OFF', plain:'配信停止はこちら https://my.gnavi.co.jp/unsub/?mode=505', html:"<!-- insert web font reference, eg: <link href='https://fonts.googleapis.com/css?family=Roboto:400,700' rel='stylesheet'> --><a href=\"https://gurusuguri.com/shop/x/?sc_mid=tokutoku\">商品</a><img src=\"https://ssl.google-analytics.com/collect?v=1\">", auth:'dmarc=pass'}},
  {名:'SOMPOダイレクトの年末年始のお知らせ（よくある質問の住所に saison）', 期待:2, m:{from:'"ＳＯＭＰＯダイレクト" <auto@sompo-direct.co.jp>', subject:'年末年始の営業時間のご案内【ＳＯＭＰＯダイレクト】', plain:'▼年末年始の営業について\nhttps://news-ins-saison.dga.jp/topics/articles_detail.html?id=9003206\n※パスワードをお忘れの方は、マイページログイン画面から即日パスワードの再発行が可能です。', html:'', auth:'dmarc=pass'}},
  {名:'SOMPOダイレクトの更新のお願い（ID・パスワードの案内文）', 期待:2, m:{from:'"ＳＯＭＰＯダイレクト" <auto@sompo-direct.co.jp>', subject:'【重要・本日お手続きを】明日、保険が切れます', plain:'至急マイページから更新手続きを完了させてください。\nhttps://www.sompo-direct.co.jp/mypage_contract/base/login/login?fnc=2\nパスワードをお忘れの方は、マイページログイン画面から即日パスワードの再発行が可能です。\nなお、LINE ID連携がお済みの場合は、ユーザーID・パスワードの入力が不要なLINEでログインが便利です。\nhttps://faq-ins-saison.dga.jp/car_h/otona/faq_detail.html?id=12013', html:'', auth:'dmarc=pass'}},
  {名:'楽天ラクマのお得レター（送り主は fril.jp）', 期待:0, m:{from:'"楽天ラクマお得レター" <rakuma-otoku@newsletter.fril.jp>', subject:'楽天ポイントが貯められるお得なキャンペーン情報をご紹介！', plain:'お得なキャンペーンをピックアップ！', html:'<a href="https://r.rakuten.co.jp/7vtbm46QF3BN9193cd8xh8s2?mpe=111529">x</a>', auth:'dmarc=pass'}},
  {名:'楽天ビューティ（アプリを開くための go.link）', 期待:2, m:{from:'"楽天ビューティ・コスメニュース" <beauty@emagazine.rakuten.co.jp>', subject:'最大500ポイント🎁初アプリ予約｜楽天ビューティ', plain:'https://rakuten-beauty.go.link/9L41J', html:'', auth:'dmarc=pass'}},
  {名:'ベッセルホテルズの宣伝（パスワード再設定ができない場合は…）', 期待:2, m:{from:'"ベッセルホテルズ" <mail_vesselhotels@vessel-group.com>', subject:'ポイント2倍キャンペーン開催', plain:'クーポンをプレゼント。●会員ログイン、パスワード再設定ができない場合は、氏名・メールアドレスを本文に記載してサポートにお問い合わせください。', html:'<a href="https://mpse.jp/vessel/v.p?022d7jnm1RE3z">詳細</a>', auth:'dmarc=pass'}},
  {名:'Zennの規約改定（配信会社の長い住所）', 期待:2, m:{from:'Zenn <noreply@zenn.dev>', subject:'【Zenn】利用規約・プライバシーポリシー改定のお知らせ', plain:'スパムや不正利用の検知などについて、AIサービスを利用することがあります。', html:'<a href="https://2kvjw9n0.r.ap-northeast-1.awstrack.me/L0/https:%2F%2Fzenn.dev%2Fprivacy/1/0106/abc=258">こちら</a>', auth:'dmarc=pass'}},
  // ---- 直したあとも「危険」と出てほしいもの ----
  {名:'Googleの貸し場所に置いたニセのログイン画面', 期待:3, m:{from:'"Google" <no-reply@account-check.top>', subject:'アカウントが停止されます', plain:'24時間以内に確認してください。', html:'<a href="https://storage.googleapis.com/abc123/login.html">確認する</a>', auth:''}},
  {名:'押せるリンクの裏にニセのGoogle', 期待:3, m:{from:'"Gmail サポート" <support@mail-help.jp>', subject:'容量がいっぱいです', plain:'本日中に手続きしてください。', html:'<link href="https://fonts.googleapis.com/css" rel="stylesheet"><a href="https://google-login-check.com/">手続き</a>', auth:''}},
  {名:'パスワードを返信させる', 期待:3, m:{from:'"楽天カード" <info@rakuten-card-info.com>', subject:'ご本人確認', plain:'ご本人確認のため、パスワードを返信してください。', html:'', auth:''}},
  {名:'本物の三井住友カード（vpass）', 期待:0, m:{from:'"三井住友カード" <mail@contact.vpass.ne.jp>', subject:'ご利用明細のお知らせ', plain:'今月のご利用明細が確定しました。', html:'<a href="https://www.smbc-card.com/mem/index.jsp">Vpass</a>', auth:'dmarc=pass'}}
];

var 合格 = 0;
試験.forEach(function(t){
  var r = しらべる(t.m), ok = r.判定 === t.期待;
  if(ok) 合格++;
  console.log((ok?'○':'×')+' '+t.名+'  判定='+r.判定+'（期待 '+t.期待+'）');
  if(!ok || r.判定) r.理由.filter(function(x){ return x.lv>=2; }).slice(0,4).forEach(function(x){ console.log('     ・['+x.lv+'] '+x.what); });
});

// 通知の文に押せるリンクが残らないか
var 崩し = 押せなくする('行き先は「amazon-security-jp.top」 https://bit.ly/3abcd');
var 崩しOK = !/https?:\/\//.test(崩し) && !/amazon-security-jp\.top/.test(崩し);
console.log((崩しOK?'○':'×')+' 通知の文のリンクを押せない形に崩す → '+崩し);
if(崩しOK) 合格++;

console.log('\n'+合格+' / '+(試験.length+1)+' 合格');
process.exit(合格 === 試験.length+1 ? 0 : 1);
