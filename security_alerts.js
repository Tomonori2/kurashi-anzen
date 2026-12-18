// IPAの緊急対策情報・注意喚起から自動取得（fetch_ipa_alerts.py）。手動で書き換えないこと。
const SECURITY_ALERTS_UPDATED = "2026/12/19";
const SECURITY_ALERTS = [
  {
    "date": "2026/12/18",
    "title": "Cisco Secure Firewall ASAおよびCisco Secure FTDの脆弱性対策について(CVE-2026-131524)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261218_2.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/12/18",
    "title": "PHPの脆弱性対策について（2026年12月）",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261218.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/12/17",
    "title": "【再度周知】IISとASP.NETに関連する脆弱性「NemesIIS」（CVE-2026-142748）に関する対応について",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261217.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/12/11",
    "title": "更新：Microsoft 製品の脆弱性対策について(2026年12月)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/1209-ms.html",
    "who": "you",
    "todo": "Windows のパソコンを使っている人は、更新を入れてください。「スタート」→「設定」→「Windows Update」→「更新プログラムのチェック」。終わったら再起動します。"
  },
  {
    "date": "2026/12/09",
    "title": "Adobe Acrobat および Reader の脆弱性対策について(2026年12月)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/1209-adobereader.html",
    "who": "some",
    "todo": "パソコンに「Adobe Acrobat Reader」（PDFを見るソフト）を入れている人は、そのソフトを開いて「ヘルプ」→「アップデートの有無をチェック」。入れていない人は何もしなくてOK。"
  },
  {
    "date": "2026/12/09",
    "title": "Microsoft 製品の脆弱性対策について(2026年12月)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/1209-ms.html",
    "who": "you",
    "todo": "Windows のパソコンを使っている人は、更新を入れてください。「スタート」→「設定」→「Windows Update」→「更新プログラムのチェック」。終わったら再起動します。"
  },
  {
    "date": "2026/12/01",
    "title": "「Movable Type」におけるOSコマンドインジェクションの脆弱性について（JVN#73624238）",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/20261201-jvn.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/11/24",
    "title": "VMware製品の脆弱性対策について(CVE-2026-123890)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261124.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/11/20",
    "title": "PHPの脆弱性対策について（2026年11月）",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261120.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/11/19",
    "title": "【事前準備のお願い】PHPのセキュリティリリース公開予定について（11月）",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/pre-alert20261119.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  }
];
