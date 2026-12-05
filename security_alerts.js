// IPAの緊急対策情報・注意喚起から自動取得（fetch_ipa_alerts.py）。手動で書き換えないこと。
const SECURITY_ALERTS_UPDATED = "2026/12/05";
const SECURITY_ALERTS = [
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
  },
  {
    "date": "2026/11/19",
    "title": "NGINXの複数の脆弱性対策について（CVE-2026-123007、CVE-2026-123633等）",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261119.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/11/18",
    "title": "Oracle Java の脆弱性対策について(2026年11月)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/1118-jre.html",
    "who": "some",
    "todo": "パソコンに Java を入れている人だけ、更新してください。心当たりがなければ、たいてい何もしなくてOKです。"
  },
  {
    "date": "2026/11/11",
    "title": "Microsoft 製品の脆弱性対策について(2026年11月)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/1111-ms.html",
    "who": "you",
    "todo": "Windows のパソコンを使っている人は、更新を入れてください。「スタート」→「設定」→「Windows Update」→「更新プログラムのチェック」。終わったら再起動します。"
  },
  {
    "date": "2026/11/02",
    "title": "更新：PHPの脆弱性対策について(CVE-2026-109618、CVE-2026-109619：PHP2shell)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261022.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/10/27",
    "title": "更新：PHPの脆弱性対策について(CVE-2026-109618、CVE-2026-109619：PHP2shell)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261022.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  },
  {
    "date": "2026/10/22",
    "title": "PHPの脆弱性対策について(CVE-2026-109618、CVE-2026-109619：PHP2shell)",
    "url": "https://www.ipa.go.jp/security/security-alert/2026/alert20261022.html",
    "who": "company",
    "todo": "会社やお店のシステム向けのお知らせです。あなたがやることはありません。ただ、このニュースに便乗して「対策のためパスワードの再設定を」などと誘うメールやSMSが増えます。リンクは押さないでください。"
  }
];
