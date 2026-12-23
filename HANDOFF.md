# 引き継ぎ資料: 中学校行事予定管理アプリ

Claude(claude.aiおよびClaude Code)での対話を通じて開発してきた、中学校の行事予定管理アプリの引き継ぎ資料です。
このアプリは、元々Excelマクロで運用されていた行事予定管理を、ブラウザだけで完結するツールに置き換えるために作られました。

Claude Code を使えないときに手で直す手順は [自分で直すとき.md](自分で直すとき.md)(共通の手順は `../自分で直すとき.md`)。機能を変えて手順と合わなくなったら、そちらも直すこと。

**この資料は、有料プランの期限切れなど何らかの理由でこれまでの会話履歴が引き継げなくなった場合でも、
新しいClaudeセッションがこのファイルとGitHubリポジトリだけを見て作業を再開できるように書かれています。**

使う先生向けの説明は [README.md](README.md)、変更の記録は [CHANGELOG.md](CHANGELOG.md)、全アプリ共通のルールは `../CLAUDE.md` にある。
このファイルは 2026-09-27 に `chatからの引継ぎ資料/files/HANDOFF.md` からアプリフォルダ直下へ移した。最初に受け取った資料のフォルダ `chatからの引継ぎ資料/`(最初の版のアプリ本体・サンプルデータ・資料のzip)は、同じ日にユーザーの指示で削除した。必要なときは Git の履歴から取り出せる(例: `git show 004883d:"chatからの引継ぎ資料/files.zip" > files.zip`)。

**使う場所(2026-09-27 決定)**: 先生方は校務共有サーバーに置いた `index.html` と データファイル(`.json`)を Chrome / Edge で開いて使う。GitHub Pages は開発・確認用。

**2026-09-27 の変更**: データファイルの拡張子を `.dat` から `.json` に変更(中身は以前と同じJSON。開くときは `.json` と `.dat` の両方を選べる。保存・新規作成・自動バックアップ・サンプル出力は `.json`)。保存時に改行と字下げを入れるようにした(`stateToText`。読み込みは以前の1行の形式もそのまま読める)。自動バックアップのファイル名は `行事予定_バックアップ_YYYY-MM-DD_HHMMSS.json`(共通ルールに合わせた。以前は `学校名_backup_YYYYMMDD_HHMMSS.dat`)。`サンプルデータ_1年分.dat` を `.json` に改名。README・CHANGELOG・CLAUDE.md・.gitignore を追加。

**2026-12-01 の変更(予定入力の使いやすさ)**: ユーザーの要望7つ。
- 日ごとの行事の並び: 日のデータに `eventOrder`(行事名の並び)を足した(`emptyDayRecord`・`migrateDayRecord`)。右のパネルの▲▼(`.ev-move`)で並べ替えたときだけ入り、基本の順(`defaultSortEventItems`: 全体・年間→全体・月間→教員のみ・年間→教員のみ・月間、同じ種類の中は入れた順)と同じなら空。`eventItemsOf` が `sortEventItems` で並べ、月間予定表(画面・Excel・翌月分)は `monthlyEventItems` でその順に出す。4つの欄(`eventsAnnual` など)の形は変えていない(時間割アプリは今までどおり読める。並びを使いたければ `eventOrder` を見る)。
- 「候補から選ぶ」の「隠す/表示する」(`evCandCollapsed`、localStorage の `eventapp_evCandCollapsed`)。
- 表の入力候補: ブラウザの datalist をやめ、自前の一覧(`showCandPop`・`hideCandPop`・`applyCandValue`、CSS `.cand-pop`)にした。マスの input は `list` ではなく `data-dl` を持つ。1マスだけ選んだとき(focusin・ドラッグ後の mouseup)に出し、ドラッグ中・スクロール・Esc で消す。以前の「押すと中身を一旦空にする」仕組み(`dlOrig`)は消した。候補の中身は今までどおり `state.presets`(設定タブ)。モーダルの中の入力欄はまだ datalist(`renderDatalists` は残す)。
- 放課後: 初めの候補を `['×','部活×','校庭×']` に(`defaultPresets`。以前の初めの値のままのデータは `normalizeState` で入れ替え)。候補の一覧の下の段で時刻(12〜19時・5分刻み)を選んで「○以降」「再○以降」→ `15:00以降`・`再15:00以降`。
- 横スクロール: 学校行事等の列を `fixed3`(sticky、left:64px)に。横にスクロールしている間は `#gridWrap.hscrolled` で `clip-path` を使い、右側を切って150pxに見せる(列の幅は変えないので、表がずれない)。
- ちらつき: `#gridWrap` に `overscroll-behavior:contain`(表の端でページが続けて動かない)と `will-change:scroll-position`。**未確認**: 先生の PC で、ちらつきが消えたか確かめてもらうこと(こちらの画面では再現できなかった)。

**2026-11-21 の変更(2) データを .js に**: 本体・バックアップ・手動の書き出しを `.js`(`window.KOMU_DATA = window.KOMU_DATA || {};` / `window.KOMU_DATA["ファイル名"] =` / JSON)にした(`toDataJsText`・`parseDataText`。文字として読み、キー名に頼らない。以前の .json・.dat も読める)。見るだけの先生はフォルダを選ばず、起動時 `openViaScripts` が `<script src="行事予定_YYYY年度.js?t=時刻">` で来年度・今年度・前年度を試して一番新しい年度を開く(1分おきに読み直し)。編集する先生は「編集する」で `prepareFolderForEdit`(フォルダを選ぶ/許可を取り直す。`chooseDataDir` は index.html があるか確かめる)。**時間割アプリは `../school-events/行事予定_YYYY年度.js` を読む**(中身の形は以前の .json と同じ。前の年度の4月以降の日付も入っているので年度で絞る)。**未確認**: 実物の共有サーバーでの `<script src>` 読み込み・フォルダ選択。2026-11-22 に、ローカルのサーバー(`.claude/launch.json` の static-server)で `_test/` に index.html と本体を置き、作りもののフォルダ(ハンドルの偽物)で通して確かめた(TODO 42)。データの `.js` と `バックアップ/`・`_test/` は `.gitignore` で除外している(本物のデータを GitHub に上げないため)。

**2026-11-21 の変更(データの置き方・共通ルール)**: `../CLAUDE.md` の「データファイルの置き方と自動バックアップ」に合わせて、ファイルの開き方を作り直した(コードは index.html の「データのフォルダと年度ごとのファイル」の節)。
- データのフォルダを IndexedDB(`eventAppBackupDB` の `handles` に `dataDirHandle`)に覚える。起動時 `startupOpenDataDir` → `openFromDataDir`: 本体 `行事予定_YYYY年度.js`(`yearOfMainName`)の年度が一番新しいものを `openMainFile`。`mainYear` が開いている本体の年度(中身の `meta.fiscalYear` がずれていたら名前に合わせる。設定タブの年度は本体を開いている間は変えられない)。
- 本体がない→ `findMigrationCandidate`(フォルダ直下の一番新しい .json/.dat。名前に「バックアップ」「backup」は除く。ここだけ更新日時で選ぶ)を見るだけで開き、「`行事予定_○年度.js` の名前で保存し直す」(=`restoreToMain`)。フォルダが空→「作って始める」(`startNewFile`)。
- 今の年度(`currentFiscalYear`、4月始まり)の本体がない→帯で「○年度のファイルを作る」(`createNewYearFile`)。もっと新しい年度の本体がある(ほかのPCで作られた)→帯で「開く」(1分おきの `checkNewerYearFile` でも確かめる)。
- **新しい年度のファイルに引き継ぐもの**: もとの本体のすべて(設定・候補・列幅・色・必要時数・学級数・基本時間割など)。ただし日付のデータ(`days`・`manualDayFlags`・`holidayOverrides`・`mealCountOverrides`・`actuals`)は前の年度の4月より前を消す(前の年度の分は「前年度の行事を候補に追加」で使うので残す)。`printCounts` は新しい年度の分だけ、`eventHourEntries`・版の表示・`editLog` は空にする。作る前にもとの本体のバックアップを取る。
- バックアップ: `writeBackupOf`(本体のファイルにある内容をそのまま `バックアップ/行事予定_YYYY年度_バックアップ_YYYY-MM-DD_HHMM.js` へ。同じ分に2つ目は `_2`)。`ensureDailyBackup` は編集開始時(`submitPasswordUnlock`)に、`バックアップ` フォルダにその日の名前があるかで決める(1日1つ)。件数は `countBackups` で設定タブに出す。アプリでは消さない。
- 手で開いたファイル(`doOpen`=「データを読み込む(復元)」)は `openViewOnly`: `viewOnly=true`・`fileHandle=null`(保存しない)・「編集する」は押せない。帯の「この内容に戻す」(`restoreToMain`)は中身の `meta.fiscalYear` の本体へ、先にバックアップを取ってから書き込む(本体が編集中なら確認)。本体そのものを選んだときは見るだけにせず普通に開く。
- 消したもの: 11/19 の「フォルダから開く」(名前の日付で選ぶ `dateKeyFromName` など)・「古いファイルの印」(`meta.supersededBy`。`normalizeState` で消す)、「名前を付けて保存」、設定の「自動バックアップ」(別フォルダ・頻度を選ぶ方式。localStorage の `eventapp_backup_*` は使わなくなった)、前回のファイルを開く `tryAutoLoadLastFile`(`lastFileHandle` はダイアログの初期位置にだけ使う)。
- 「データを書き出す(バックアップ)」(設定タブ)は「ダウンロード」へ `行事予定_YYYY年度_書き出し_日付.json`。
- **時間割アプリ(`../timetable`)への影響**: 行事予定のデータのファイル名が `行事予定_YYYY年度.js`(年度ごと)に変わる。時間割アプリは、行事予定のデータのフォルダの、この名前で年度が一番新しいファイルを読むこと(共通ルール)。中身の形は変えていない。前の年度の4月以降の日付のデータも入っている点に注意(年度で絞って読む)。
- **未確認**: 作りもののフォルダ(偽のハンドル)でしか確かめていない。実物の共有サーバーで、フォルダを選ぶ画面・起動時の許可のボタン・`バックアップ` フォルダの作成・ほかのPCでの帯の出方を確かめること。

**2026-11-19 の変更(2)「フォルダから開く」(2026-11-21 に廃止)**: エクスプローラーでコピーして新しい日付の名前にした場合にも対応するため、データのフォルダ(ディレクトリのハンドル)を IndexedDB の `dataDirHandle` に覚え、その中で **名前の日付が一番新しい** `.json`/`.dat` を開く(ユーザーと合意。更新日時はコピーで変わらないので使わない)。`dateKeyFromName`(2026-11-19 / 20261119 / 2026年11月19日、後ろの時刻も見る)、`findNewestInDir`(「バックアップ」「backup」と日付なしは除く。同じ日付なら更新日時)、`openNewestFromDataDir`、`doOpenFolder`(ヘッダーの `#btnOpenFolder`)、起動時 `tryAutoLoadFromDataDir`(`tryAutoLoadLastFile` の先に呼ぶ)、1分おき・画面に戻ったとき `checkNewerInDataDir`(閲覧中は切り替え、編集中は `#newerFileBanner`。編集を終えて5秒後にも確認)、編集開始時も新しいほうへ切り替える。「開く」でファイルを選ぶと `forgetDataDir`(わざと選んだファイルが勝手に替わらないように)。「名前を付けて保存」はフォルダ使用中なら今日の日付の名前とそのフォルダを勧める。テストは作りもののフォルダで確認(実物のフォルダ選択・共有サーバーは未確認)。

**2026-11-19 の変更(2026-11-21 に廃止。年度ごとのファイルに置き換えた)**: ほかの先生のPCで「前回のファイル」として一つ前(古い)ファイルが開く問題への対策。「前回のファイル」は PC(ブラウザ)ごとに IndexedDB の `lastFileHandle` に覚えるので、だれかが新しいファイルに保存し直しても、ほかの PC は古いほうを開き続けていた。`doSaveAs` で前に開いていたファイルと別のファイルに保存したら、前のファイルに `meta.supersededBy = {name, at, by}` を書く(`markOldFileSuperseded`。中身はそのまま、`editLock` は解除)。古いファイルを開くと `afterOpenFile` で知らせ、画面上部 `#supersededBanner`(`showSupersededNotice`、`loadStateFromText` から呼ぶ)に「〇〇を開く」ボタン(`doOpen`。ダイアログは前のファイルのフォルダから始まる)。編集を始めるときも確認を出す。新しいファイルには印を持ち込まない(`doSaveAs` で delete)。起動時の自動読み込みではボタン操作がないので、ブラウザがファイル選択の画面を出させない→ボタンで開いてもらう。エクスプローラーでファイルを直接コピー・名前変更した場合は印が付かない(README の困ったときに案内)。

**2026-10-30 の変更**: 学校行事等に「保護者来校」のチェック(予定入力の右側のパネル)を追加。日ごとのデータに `parentVisit`(行事名の配列)を足した(`emptyDayRecord`・`migrateDayRecord`・`pruneIfEmpty` に追記済み。古いファイルは空の配列になる)。家庭用の年間・月間予定表で、その行事だけを太字・1.2倍にする(画面は `.pv-parent`・`parentVisitHtml`、Excel は `parentVisitRuns` でセルの中の一部だけ書式を変える `runs`)。詳しくは TODO.md の35。

**2026-10-27 の変更**: 予定入力の学校行事等を4欄から1欄＋右側のパネル(`#evPanel`)にまとめた。行事ごとに「年間」「月間」「教員のみ」のチェックで載せる先を決め、保存のときに4つの欄に読み替える(`eventItemsOf`・`writeEventItems`)。データの形とほかのタブの表示は変えていない。詳しくは TODO.md の32。

**2026-10-26 の変更**: (1) 古い内容のまま表示・編集される問題を修正。原因は、「編集する」のときにファイルを読み直していたのが「編集中の印」の確認だけで、画面の内容(`state`)は開いたときのまま編集が始まり、自動保存でほかのパソコンの新しい内容を上書きしていたこと。また、開いたままのページは新しい内容に気づかず、保存の前の確認も無かった。`lastKnownModified`(最後に読み書きしたときのファイルの更新時刻)を持ち、①編集を始めるとき(`submitPasswordUnlock`)にファイルが新しければ読み直す、②閲覧中は画面に戻ったとき・1分おきに確かめて読み直す(`refreshIfChangedOnDisk`)、③保存の前(`writeToHandle`)にほかで保存されていれば確認を出し、キャンセルなら `saveConflict` で自動保存を止める、④バックアップのファイル(名前に「バックアップ」「backup」)を開いたらお知らせ(`afterOpenFile`。「開く」で一度バックアップを選ぶと、次からそれが前回のファイルとして自動で開くため)。仕組みは `../exam-manager` の `writeFile` と同じ考え方。(2) 「時数・集計」タブに「道徳・学活・総合の一覧」(`renderHomeroomListPanel`)を追加。学年(`hrListGrade`)と期間(`hrListRange`)を選ぶと、①〜⑥に「道」「学」「総」がある日を1行ずつ、時限と、その日の行事(`buildAnnualEventParts` で教員用すべて: 年間・月間・教員のみ・教員のみ年間)を出す。数え方は「授業日課の内訳」と同じ(合計が一致することを確かめた)。

## 現在の状況と次にやること(2026-09-26時点・まずここを読む)

**現在の状態**: 作業は一区切りした状態で、途中で止まっている実装はない。最新コミットはGitHubにpush済み、appcopyにもミラー済み。個々の変更の経緯・理由は`TODO.md`(項目1〜31)に詳しく記録してある。ユーザー向けの変更内容は、アプリの「使い方 / マニュアル」→「更新履歴」にある。

**タブ構成(現在)**: 予定入力 / 月間予定表(教員用・家庭用を画面上部のボタンで切替) / 年間予定表(同) / 教育課程編成(2026-12-09 に給食と時数・集計を1つにした) / 実績 / 設定。「年間予定入力」は2026-09-26に「予定入力」へ改称した(TODO.mdの過去項目やアプリの更新履歴の過去分には旧名が残っている)。

**ユーザーの返答待ち・未解決のもの**

- **「繋がってない」の件(2026-09-25頃)**: ユーザーから「繋がってない」とだけ届き、何を指すか尋ねたが返答がないまま別の依頼に移った。候補は、前年度から作った候補が入力画面に出ない/GitHub Pagesやappcopyの版が古い/ファイルの読み書き、など。次回、話題に出たら確認する。
- **GitHubリポジトリの公開状態**: リポジトリは**PUBLIC**(作成時はPrivateのつもりだったが、`gh repo view`で公開状態と確認済み)。2026-09-25の見直しでユーザーに提示したが、「対応しない(このまま)」との判断。サンプルデータのみで実データは含まれていないことは確認済み。**実データ(実在の学校名「横川中学校」や本番の予定)は絶対にこのフォルダに置かない・コミットしないこと。**
- **実績タブの全校表示の横幅**: 全校表示は列(学級×6)がかなり横長になる。使ってみて見づらければ、教科名を略称で表示するなどの調整を提案済み。

**実物のExcelでの見た目確認が必要なもの**(この環境にはExcel/LibreOfficeが無く、画面上で見た目を確かめられない。ユーザーが実際のExcelで確認して指摘する流れになっている)

- 月間Excel: 日・曜26px/週番27px相当、掃除・給食・授業2.8、学校行事等は元の8割(48)。境目の罫線はthin・グレー(808080)。見出しの背景色なし。
- 年間Excel: ○月行事欄8pt・行事ごとに改行、存在しない日の斜線、年計等の④、見出しの揃え(日・曜は左、○月行事は中央)。

**次にやるとよいこと(候補)**

0. **【2026-09-27 共通ルールに追加された決まりへの対応】** 共通ルール(`../CLAUDE.md`「見本データと使い方の案内」)で、見本での動作確認と使い方のチュートリアルが必須になった。サンプルデータ(設定タブの「テストデータ」)と「使い方 / マニュアル」はすでにある。足りないのは次の点。
   - はじめて開いたときに目に付く場所に「はじめての方へ」を置き、画面の順に操作を案内する画面ガイドを作る(サンプルデータと組み合わせる)。
   - サンプルデータで試している間に、本番のデータファイルを上書きしないことを確認する(しないように作る)。
1. 実績タブを実際の時間割で試してもらい、使い勝手のフィードバックを受ける(全校表示の横幅、貼り付けの数字→時限の対応が学校の運用に合うか、●のコマの扱い)。
2. 特別支援学級(5組)は実績タブ・時数集計の対象外にしてある。5組にも目標時数を持たせたいか、必要に応じて確認する。
3. 授業週数(時数・集計タブ)の数え方が学校の数え方と合っているか、実データで確認してもらう(サンプルデータは長期休業が設定されていないため週数が多めに出る)。
4. `TODO.md`の「保留」の記載(項目9の他の見出しの見づらさ等)は、ユーザーから再度依頼があれば対応。

## どこに何があるか(最重要)

- **ローカル作業フォルダ**: `C:\Users\idolo\Documents\projects\apps\school-events\`
- **本体ファイル**: `index.html`(単一HTMLファイル、ビルド不要。旧ファイル名`行事予定管理アプリ_Phase1.html`から2026-09-09にリネーム。GitHub Pagesでリダイレクトなしにそのまま開けるようindex.htmlに統一した)
- **旧ファイル名の転送ページ**: `行事予定管理アプリ_Phase1.html` は 2026-10-27 に削除した(ダウンロードした中身を分かりやすくするため)。
- **GitHubリポジトリ(バックアップ・履歴管理)**: https://github.com/soichiroteacher/school-events (2026-09-27 に旧名から改名。旧名のURLも GitHub が自動で転送するが、GitHub Pages の旧URLは表示されなくなった) (**PUBLIC**。作成時はPrivateのつもりだったが実際は公開状態。GitHub Pagesでも公開されている。`origin`、ブランチ`master`)
  - アプリファイルを編集するたびに自動で`git add`→`commit`→`push`する運用(ユーザーの`C:\Users\idolo\.claude\CLAUDE.md`のグローバル指示)。force pushはしない。
  - つまり、ローカルのファイルが万一失われても、このGitHubリポジトリの最新コミットに全履歴が残っている。
- **クラウドミラー(Googleドライブ同期)**: `C:\Users\idolo\Documents\projects\appcopy\school-events\`(`.git`を除いた全ファイルを都度上書きコピー。閲覧用)
- **GitHub CLI**: このマシンには`gh`コマンドがインストール済み(`C:\Program Files\GitHub CLI\`、システムPATHにも登録済み)。GitHubアカウント`soichiroteacher`で認証済み。以前、インストール後にセッションを再起動しないまま使ったため一時的に`gh`コマンドが見つからず(PATHはプロセス起動時点のものを引き継ぐ仕様のため)フルパス指定が必要だったことがあるが、セッション再起動後は解消し、通常どおり`gh`だけで呼び出せる(2026-09-07 再起動により解消済み)。

## 概要

- **形式**: 単一のHTMLファイル(ビルド不要、ブラウザで直接開くだけで動作)
- **対応ブラウザ**: Chrome / Edge 推奨(File System Access APIを使用するため)。他ブラウザではダウンロード方式にフォールバック
- **依存ライブラリ**: なし(外部ライブラリ・CDN一切不使用。Excel生成も自前のZIP/OOXML実装)
- **データ形式**: `.json`拡張子のJSONファイル(`state`オブジェクトを `stateToText` で改行・字下げ付きにして保存。2026-09-26 までは `.dat` 拡張子・改行なしで、今もそのまま読める)。`formatVersion: 7`

## 元になったExcelファイル

`original.xlsm`という中学校の年間行事予定表マクロファイルを参照しながら開発しました。シート構成:
- 入力: 設定、DB全体、DB教のみ、DB他欄
- 出力: 4月職(教員用月間)、4月生(家庭用月間)、年(職員)、年(生徒)
- 集計: 行事一覧、時数集計、給食日数

このファイルは会話の初期段階でのみ参照し、現在の作業ディレクトリには残っていません(必要なら再アップロードが必要)。

**2026年度Excelデータのインポート変換 — 完了(2026-09-08)**: ユーザーが実際に使っている2026年度(R8)の運用Excel(`original.xlsm`と同系統、マクロ入り)を受け取り、Claude側で直接読み取って変換した。方針通り、アプリ側に汎用インポート機能は作らなかった。

- 元ファイルの構造: 月ごとのシートではなく、`DB全体`(全員向け行事)・`DB教のみ`(教員のみ向け)・`DB他欄`(会議/掃除/部活動/給食/①〜⑥時限など、日付ごとに1行)という年間分をまとめて持つマスターシートを、マクロが`4月職`/`4月生`等の表示用シートに反映する仕組みだった。`DB他欄`の列28・29に、`DB全体`/`DB教のみ`の内容が全角スペース区切りで**既に結合済みの状態**で入っていたため、そこから直接読み取れば済んだ(個別の行事欄を自分で結合する必要はなかった)。
- 変換手順: `unzip`でxlsmを展開 → PowerShellの`[xml]`でシートXML+`sharedStrings.xml`を解析しTSVへダンプ(自作スクリプト。**重要**: 日本語コメントを含む`.ps1`ファイルはUTF-8 BOM付きで保存しないと、Windows PowerShell 5.1がシステムのコードページで誤読し、コード自体が壊れて分かりにくい形で誤動作する。実際にこれで丸1回ハマった) → TSVをアプリのローカルサーバー配下に置いてブラウザ側`fetch`で読み込み → ブラウザのJSでアプリ自身の`emptyDayRecord`/`getDayStatus`/`normalizeState`等の関数を使って`state`を組み立てる(自前で型を再現するより安全) → 一時的に`static-server.ps1`へ`POST /__save_import`エンドポイントを追加し、組み立てた`state`をそのままファイルへ書き出させた(作業後は元に戻した)。
- 学年別の登校日(`schoolDay`)は元データに明示的な列が無かったため、「平日かつ祝日でないのに①〜⑥が学年別に全て空欄」→非登校日、「土日祝なのに①〜⑥に何か入っている」→登校日(土曜授業等)、という推定ロジックで補完した。実際に春季/夏季/冬季休業日や、学校公開等の特別土曜授業を正しく検出できた。境界日や校外学習日など、まれに誤判定の可能性があるため、インポート後はユーザー側で年間予定表をひと通り目視確認することが望ましい。
- 未対応のまま(元データに対応する列が見当たらなかった、または対応が難しかった)フィールド: `weeklyDuty`(週番)、`memo`(このアプリで新設した項目)、`staffMeeting`/`planningMeeting`のチェックボックス(元データでは「会議」欄に「【職員会議】」のようにテキストで注記されているのみで、別列としては存在しなかった。テキスト自体は`meeting`欄にそのまま取り込み済み)。
- **重要な注意**: 変換済みファイルは実在の学校名・行事内容を含む本番データのため、`C:\Users\idolo\Documents\projects\myapp\`直下(行事予定アプリのGitリポジトリの**外**)に保存した(2026-09-26、ユーザーの指示でごみ箱へ移動済み)。**このアプリのプロジェクトフォルダ(`apps\school-events`)の中には、実データやそれに類するファイルを絶対に置かないこと**(appcopyミラーとGitHub自動pushの対象になり、公開リポジトリに実データが漏れる恐れがあるため)。作業用に一時フォルダ(`.importwork`等)を切る場合も、作業完了後は必ずプロジェクトフォルダの外へ移すか削除すること。

## 環境上の注意(重要)

- **Python・Node.jsは実質使用不可**: `python`/`python3`/`node`はWindowsのApp Execution Alias(Microsoft Storeへの誘導スタブ)がPATH上にあるだけで、実体がインストールされていない。`xlsx`スキル(openpyxl等)はこの環境では使えないため、Excelファイルを読む場合はGit Bashの`unzip`コマンド、またはPowerShellの`System.IO.Compression.ZipFile`/`[xml]`キャスト(いずれも.NET標準機能でzip展開・XML解析が可能)を使うこと。
- ローカルサーバーは`.claude/static-server.ps1`(PowerShell製の簡易HTTPサーバー、`.claude/launch.json`の`static-server`設定でClaude Codeの`preview_start`から起動)を使う。`file://`直開きは`crypto.subtle`/`localStorage`がブロックされるため不可。
- 動作確認はClaude Codeの Browser pane (MCPツール`mcp__Claude_Browser__*`)で、実際にページを操作・`javascript_exec`でstateを検証する方式で行っている。Playwright/Node.jsは使っていない(過去の資料に記載があったが誤り、本資料で訂正)。

## データモデル(`state`オブジェクト、2026-09-26時点)

```js
{
  formatVersion: 7,
  meta: {
    schoolName: '',
    fiscalYear: 2026,              // 4月始まりの年度
    term2StartMonth: 8,            // 2学期開始月(既定8月)
    term3StartMonth: 1,            // 3学期開始月(既定1月)
    // editPasswordHash は 2026-11-16 に廃止(パスワードなし。normalizeState で消す)
    versionLabelMonthly: '', versionLabelAnnual: '', // 予定表タイトルに添える版表記(年間Excelでは【】付きで表示)
    supportClassEnabled: false,    // 特別支援学級(4つ目の学級=内部ではg4)を使うか
    supportClassName: '5組'        // その表示名
  },
  manualDayFlags: {},              // 廃止済み・空のまま維持(読込時に自動移行)
  holidayOverrides: {},            // "YYYY-MM-DD" -> {type:'add'|'remove', label:''} 祝日の手動例外
  eventCandidates: [],             // 行事の候補プール。{id, text, useCount, repeatable?}
  colors: { holiday:'D9D9D9', absent:'BFBFBF' }, // 土日祝の網掛け色・欠セルの色(6桁HEX)
  mealCountOverrides: {},          // "YYYY-MM-DD" -> {g1..g4:bool} 宿泊行事等の給食扱い例外
  printCounts: [],                 // 印刷部数の履歴ログ
  eventHourEntries: [],            // 授業枠に載らない行事の時数(時数・集計タブで手入力)
  editLock: { active:false, since:null },
  days: {
    "YYYY-MM-DD": {
      eventsAnnual: '', eventsMonthly: '', eventsTeacherOnly: '', eventsTeacherOnlyAnnual: '',
      meeting: '', planningMeeting: false, staffMeeting: false,
      cleaning: null, club: '',
      lunch: {g1:'', g2:'', g3:'', g4:''},     // '○' / '×' / '弁' / ''(自由入力)
      periods: {g1:[6個], g2:[...], g3:[...], g4:[...]}, // ①〜⑥。'1'〜'6'/'道'/'総'/'学'/'行'/'音'/'弁'/'欠'/'●'
      schoolDay: {g1:null, g2:null, g3:null, g4:null},   // 学年別登校日。null=自動、true/false=明示
      weeklyDuty: '', memo: '', memoInOutput: false,
      parentVisit: []   // 保護者が来校する行事の名前(学校行事等の中の行事名と同じ文字。家庭用の予定表で太字・1.2倍。2026-10-30)
    }
  },
  presets: {...}, colWidths: {},
  requiredHours: { g1:{国語:140,...,特別活動:35}, g2:{...}, g3:{...} }, // 必要時数(=実績タブの目標)。12教科
  annualSettings: { teacher:{...}, family:{...} },
  // ▼実績タブ(2026-09-26新設)
  classCounts: { g1:3, g2:3, g3:3 },   // 学年ごとの学級数(1〜12)。学級IDは "学年-組"(例 "1-2"=1年2組)
  classTimetables: { "1-2": {1:[①〜⑥の教科], ..., 5:[...]} }, // 学級ごとの基本時間割(キーは曜日 1=月〜5=金)
  actuals: { "YYYY-MM-DD": { "1-2": [①〜⑥] } } // 実績タブで書き換えたコマだけ保存。null=自動判定のまま、''=授業なし、文字列=教科
}
```

`normalizeState(obj)`が、欠けているフィールドを古いデータファイル(`.dat` を含む)読込時に自動補完する(後方互換)。**新しいフィールドを追加した際は必ずこの関数にも追記すること。** 廃止したフィールド`extraHours`(その他の手入力)・`subjectActuals`(教科別実績の手入力)は、読込時に`delete`で取り除いている。

### 「①〜⑥」欄と実績タブの関係(2026-09-26に方針変更)

以前は「①〜⑥の数字は時限の便宜番号で、教科の推定には使わない」方針だったが、実績タブの新設時にユーザーと確認して次のように決めた。
- 実績タブの各コマの初期値は、予定入力の①〜⑥から決める。「道」「総」「学」「音」→道徳・総合・特別活動・音楽として自動で数える。「1」〜「6」「●」は授業コマとして教科を入力する(未入力は「教科未入力のコマ」として数える)。「行」「欠」「弁」・空欄は授業なし。
- 実績タブではどのコマも手で書き換えられる(`state.actuals`に保存。予定入力側には反映しない)。自動の教科を消すと''(授業なし)、元の教科を入れ直すと書き換えは取り消し(null)。
- 基本時間割の「この月に貼り付け」では、①〜⑥の数字を**基本時間割の何時間目か**として扱う(例: 月曜の③に「2」→月曜の②の教科)。既に教科が入っているコマと「●」のコマは変更しない。
- 教科名は`normalizeSubject`で必要時数の12教科名にそろえる(「国」→国語、「英」→外国語、「保体」→保健体育、「学活」→特別活動 等)。
- 特別支援学級(5組、g4)は目標時数が無いため実績タブ・時数集計の対象外。
## 主要機能と対応する関数(概略)

| 機能 | 関連関数 |
|---|---|
| 祝日自動計算 | `computeNationalHolidays`, `nationalHolidaysFor`, `getDayStatus` |
| 学年別登校日判定 | `isSchoolDay`, `anySchoolDay`(いずれかの学年), `allSchoolDay`(全学年。土曜の網掛けを外す判定に使用), `activeGrades`(5組有効時は4を含む) |
| タブ切替(月間/年間は教員用・家庭用を画面内で切替) | `showView`, `viewForTab`, `monthlyAudience`/`annualAudience`変数、`.aud-switch[data-kind]` |
| 入力グリッド描画 | `renderAgenda`, `attachGridHandlers`, `COLS`定義, `getFieldValue`/`setFieldValue` |
| 複数セル選択・コピペ | `paintSelection`, `selectionBounds`, `document.addEventListener('paste'/'keydown')` |
| メモの複数行モーダル | `openMemoModal`/`closeMemoModal` |
| 学校行事等の入力パネル(予定入力の右側)・候補 | `openEventPanel`, `renderEventPanel`, `saveEventPanel`, `setEventItemFlag`, `eventItemsOf`(4欄→行事ごと), `writeEventItems`(行事ごと→4欄), `renderEventPanelCandidates`, `importPreviousYearEventsToCandidates` |
| 週番まとめて入力(週単位/月ローテーション) | `openWeeklyDutyModal`, `getWeeksForMonth`, `applyWeeklyDutyToWeek`, `renderWeeklyDutyMonthPreview` |
| 月間予定表プレビュー(教員用/家庭用) | `renderMonthlyPreview`, `PV_COLS_TEACHER`, `PV_COLS_FAMILY` |
| 年間予定表(教員用/家庭用、表示内容選択可) | `renderAnnualPreview`, `buildAnnualEventParts`, `annualEventHtml/Text` |
| 給食タブ(給食実施日数・喫食数・給食のない日) | `renderMealsTab`, `computeStatsForRange`, `computeAnnualMealSummary` |
| 時数・集計タブ(授業日数・授業週数、行事時数、日課内訳、曜日時限別) | `renderStats`, `renderHomeroomListPanel`(道徳・学活・総合の一覧), `renderTeachingDaysWeeksPanel`, `computeTeachingDaysWeeks`, `computeStatsForRange`, `getTermMonths` |
| 必要時数の編集(設定タブ) | `renderRequiredHoursEditor` |
| 実績タブ(学級ごとの時間割・教科時数) | `renderActualsTab`, `renderActualsSummary`, `createActGrid`(Excel風の表。選択・コピペ・キー操作・IME対応), `tallyActuals`, `actualEffective`/`actualOverride`/`setActualOverride`, `normalizeSubject`, `actPushUndo`/`actUndo`/`actRedo`(実績タブ専用の元に戻す), `classList`/`actScopeClasses` |
| 印刷部数の記録(履歴ログ) | `renderPrintCountList`(設定タブ) |
| 表示色の設定(土日祝網掛け・欠セル) | `applyColorSettings`, `lightenHex`, `state.colors` |
| Excel出力(自前ZIP/OOXML実装) | `buildZipStore`, `buildXlsxBytes`, `buildSheetXml`, `buildXlsxStyles`, `buildMonthlyExportGrid`, `buildAnnualExportGrid` |
| Excelの書式番号 | `XSTYLE`(名前→`cellXfs`の位置)。**`buildXlsxStyles`の`<xf>`の並び順と`XSTYLE`の番号は1対1で対応**するので、書式を追加・削除したら両方を合わせ、`cellXfs count`も直す。境目・外枠の太線は`xstyleToRight/Left/Bottom/...`で派生書式に置き換えている(`rightThickCols`) |
| PDF/印刷(自動縮小付き) | `printCurrentTab`(内容の実測幅から`zoom`スタイルを計算) |
| 編集モード(名前の入力。パスワードは 2026-11-16 に廃止) | `applyLockUI`, `openPasswordModal`, `submitPasswordUnlock`, `editUnlocked`変数 |
| 自動バックアップ(IndexedDBにフォルダハンドル保存) | `openBackupDB`, `idbSet/idbGet`, `runBackupNow`, `maybeRunBackup` |
| サンプルデータ生成/即時読込 | `generateSampleState`, `loadSampleDataInMemory`(入口は使い方の画面の一番上の「見本で試す」`#btnLoadSampleNow`。2026-12-09 に設定タブから移し、.json の書き出しは削除)(**注**: 内部で`editUnlocked`を`false`にリセットするため、呼び出し順に注意) |
| ファイル保存(File System Access API) | `doOpen`, `doSaveAs`, `doSave`, `writeToHandle`, `refreshIfChangedOnDisk`(閲覧中の読み直し), `afterOpenFile`, `lastKnownModified`・`saveConflict`(ほかの保存との確認), `supportsFSA`変数 |
| 保存/読込(内部形式) | `loadStateFromText(text)` (= `JSON.parse`→`normalizeState`)、保存は各所で`JSON.stringify(state)` |

## テスト方法

自動テストフレームワークは導入していない。Claude Codeの Browser pane(MCP: `mcp__Claude_Browser__*`)を使い、その場でJavaScriptを書いて動作検証するスタイル。典型的なパターン:

```js
// preview_start({name:'static-server'}) → navigate({url:'http://localhost:8791/'}) の後
loadSampleDataInMemory();       // サンプルデータを読み込む(内部でeditUnlockedがfalseにリセットされる)
// 編集モードにする(★サンプルデータ読込の"後"に行う)。submitPasswordUnlockは引数を取らず、
// #pwNameInput の名前を読む(パスワードはない)
document.getElementById('pwNameInput').value = '試験';
await submitPasswordUnlock();
document.querySelector('nav.tabs .tab[data-tab="stats"]').click();
// ...操作・検証...
```

- 実績タブの表(`createActGrid`)の操作は、`td.ag-cell`への`mousedown`、`.ag-editor`への`input`/`keydown`/`ClipboardEvent('paste'|'copy', {clipboardData: new DataTransfer()})`をdispatchして検証できる。
- Browser paneのスクリーンショットは縮小されて返ることがある(ページは1280px幅でも画像は800px)。座標をクリックする場合は、`getBoundingClientRect`の値をそのまま使うとずれるので注意。
- `window.confirm`を使う機能(貼り付けの確認など)は、テスト時に`window.confirm = ()=>true`で置き換える。

Excel出力の関数(`exportTeacherMonthlyXlsx`等)は内部で`downloadBytes(bytes, name)`を呼んでファイル保存ダイアログを開こうとするため、テスト時は`window.downloadBytes`を一時的に差し替えてバイト列だけ捕捉するとよい。

コンソールエラーは`read_console_messages({onlyErrors:true})`で確認。`favicon.ico`の404と、ページを離れる際の`beforeunload`ブロック警告は無害なので無視してよい。

## Git / GitHub運用ルール(ユーザーのグローバル指示、`C:\Users\idolo\.claude\CLAUDE.md`より)

- アプリファイルを編集・追加・削除したら、**確認を取らず自動的に**:
  1. `C:\Users\idolo\Documents\projects\appcopy\school-events\`へ`.git`を除く全体をミラーコピー(`cp -r`。誤って`.git`が混入したら`rm -rf`で除去すること)
  2. `git add` → `git commit`(変更内容が分かる日本語コミットメッセージ) → `git push origin master`
- **force pushは絶対にしない**。pushが拒否された場合は状況をユーザーに報告して指示を仰ぐ(force pushで解決しない)。
- リモート未設定やpush失敗時は黙って握りつぶさず、ユーザーに知らせる。

## 既知の未実装・今後の課題(2026-09-26時点)

- **学年数と1日の時限数は固定(2026-09-27 に確認・ユーザーと合意)**: 学年は3学年(`g1`〜`g3`)＋特別支援学級1つ(`g4`)、時限は①〜⑥の6時限で、画面・集計・Excel出力・データの形(`periods` の配列の長さなど)に組み込まれている。設定で変えられるようにするには大きな改修が必要なので、今は固定のままにしている。学級数・学校名・学期の区切り・祝日・必要時数・入力候補は「設定」タブで変えられる。

- 冒頭の「現在の状況と次にやること」を参照(返答待ちの件、Excel実物での確認事項、次の候補)。
- 2026年度Excelデータのインポート変換は完了済み(上記参照)。`weeklyDuty`(週番)と職員会議・企画会議のチェックボックスは元データに対応する列が無く未設定のまま。ユーザーが必要に応じて手動入力する想定。
- 実績タブの元に戻す履歴(Ctrl+Z)はページを開いている間だけ有効(再読み込みや別ファイル読込で消える)。
- 年間予定表の年計・学期計・月計の注記(画面下)は「①〜⑥のいずれかが入力されている日数」と書かれているが、実際の集計は登校日(`isSchoolDay`)の日数。見直す場合は注記か集計のどちらかをそろえる。
- `TODO.md`(プロジェクトルート)が詳細な作業ログ兼アイデアメモ。「保留」と書かれた項目は、ユーザーから再依頼があれば対応する。
- ユーザーは白黒印刷が前提。Excelや画面で「色だけで区別する」表現は避ける(休業日・欠の網掛けと、実績タブ等の画面上の補助色は現状維持でよいと確認済み)。
- 見た目(幅・フォント・揃え等)の判断が分かれる変更は、実装前にユーザーに確認する(ユーザーの希望)。

## 直近の変更履歴(新しい順、Claude Codeでの作業分)

詳細は`TODO.md`の各項目と`git log`を参照。2026-09-10〜09-26の主な変更:

- **09-26**: 時数・集計タブに授業日数・授業週数(登校日のある週/日数÷5)を追加(TODO 31)。「年間予定入力」→「予定入力」に改称(30)。実績タブを新設し(28)、学年・全校の一覧+Excel風操作に作り直し(29)。月間・年間予定表の教員用/家庭用タブを統合(27)。
- **09-25**: 全体見直しで見つかった不具合修正(予定入力タブの土曜網掛け、1〜3月の年度表記、未使用データ・Excel書式の削除、参考シートの色廃止など。TODO 26)。
- **09-10〜09-11**: 特別支援学級(5組)の追加、給食タブの分離、月間・年間Excelの大幅な書式調整(和暦、列幅、罫線、斜線、フォント、背景色の廃止)、土曜の網掛けを「全学年登校時のみ外す」に変更、行事候補の使用済みを既定で隠す、前年度候補の取り込み改善、登校日へまとめて入力、バージョン表示に時刻(TODO 10〜25)。

0. **2026年度Excelデータのインポート変換**(2026-09-08): 実際の運用Excel(.xlsm)を読み取り、`.dat`ファイルへ変換。詳細は上記「2026年度Excelデータのインポート変換 — 完了」参照。アプリ本体のコード変更は伴わない(データ移行のみ)。

1. **教科別実績の手入力機能**(2026-09-07): 「時数・集計」タブに、道徳・総合・特別活動・音楽を除く8教科について実際の授業コマ数を手入力できる表を追加。「必要時数との比較」表にも反映。
2. **GitHubリポジトリ新規作成・自動push運用の開始**(2026-09-07): `gyoji-yotei-app`(Private。2026-09-27 に `school-events` へ改名)を作成、`origin`に設定。以降アプリファイル変更時は自動commit+push。
3. **印刷部数記録・年間給食喫食数と給食のない日一覧・必要時数比較への自由入力行**(2026-09-07): 設定タブに印刷部数の履歴ログ、時数・集計タブに給食喫食数集計(宿泊行事の例外はチェックボックスで都度切替)、必要時数比較に「その他」手入力行を追加。年度変更ボタンのラベル更新漏れバグも修正。
4. **17項目の一括改善**(2026-09-07以前): 印刷枚数記録・給食のない日一覧・行事時間数の自由入力・年間予定の右揃え/A3縦向き調整・行事等の複数枠入力モーダル・セル色の設定化・欠セル暗色化・非登校日の網掛け・週番縦書き・入力グリッドのグループ罫線 等。詳細はGitHubのコミット履歴を参照。
5. それ以前(候補プール機能、Excel書式を原本の罫線・色分けに合わせる調整、時限・週番列のスリム化等)は`git log`参照。

## Claude Codeでの作業にあたって

- ファイルは1つのHTMLファイルにすべて収まっているため、`Grep`/`Read`/`Edit`ツールで該当箇所を探しながらの編集が基本。
- **Editツールの既知の罠**: ソース中には全角空白を`\u3000`という6文字のエスケープで書いた箇所がある。これを`old_string`に含めるとツール側で実際の全角空白に変換されてしまい、一致しない。その場合は、PowerShellで`[System.IO.File]::ReadAllText`→`IndexOf`で位置を特定→文字列を差し替え→`UTF8Encoding($false)`(BOMなし)で書き戻す方法で編集する。
- **環境**: Node.js・Pythonは使えない(Git BashやPowerShellで代用)。
- **バージョン表示**: 変更のたびに`APP_VERSION`(index.html冒頭付近、`'YYYY-MM-DD HH:MM'`形式)を現在時刻に更新する。Git Bashで`sed -i "s/const APP_VERSION = '[^']*';/const APP_VERSION = '$(date '+%Y-%m-%d %H:%M')';/" index.html`
- 変更後は必ずBrowser paneで実際にアプリを動かして確認する(コンソールエラーの有無、対象機能の動作、既存機能への影響)。見た目だけでなく`javascript_exec`で`state`の中身も検証すること。
- 変更のたびに、appcopyへのミラーコピーとGitHubへのcommit+pushを行う(上記「Git / GitHub運用ルール」参照)。
- **アプリ内の更新履歴を必ず更新する**: 「使い方 / マニュアル」モーダル(`helpBody`のinnerHTML、`<h4>更新履歴</h4>`の直後にある`<ul class="changelog">`)に、ユーザー向けの平易な言葉で1行追記する(実装の詳細ではなく「何ができるようになったか」を書く)。日付は`YYYY-MM-DD`形式。ユーザーがGitHubのコミット履歴を見なくても、アプリを開くだけで変更内容を確認できるようにするための機能なので、機能追加・不具合修正のたびに欠かさず追記すること。

## 編集中の表示と編集の記録(2026-10-30)

- 共通ルール ../CLAUDE.md の節に沿う。`editLock` は `{active, since, by, session}`、`editLog` は `[{by,start,end}]`(新しい順・200件)。`normalizeState` で古いファイルを補う。
- 名前は localStorage `schoolEvents.editorName`。`submitPasswordUnlock` で記録を足し、`writeToHandle` で `end` を更新。見本中(`sampleMode`)は記録しない。失効は `EDIT_LOCK_STALE_MS`=15分。
- このアプリには画面ガイド(順に囲む案内)がまだない。説明はアプリ内マニュアルの更新履歴と README のみ。画面ガイドを作るときに名前入力と「編集の記録」を入れること。

## Googleカレンダー用の書き出し(.ics、2026-11-03)

- 年間予定表タブの「📅 Googleカレンダー用に書き出す」→ `openIcsModal` → `buildIcsEvents` / `buildIcsText`。外部ライブラリなし。
- 行事の振り分けは `eventItemsOf` を使う。年間(annual)は1件ずつ、それ以外は日ごとに1件にまとめる(ユーザーと合意)。家庭用は教員のみを除く。祝日名の自動表示は入れない。
- UID は `se-{教員用/家庭用}-{日付}-{行事名のハッシュ}`(まとめた予定は `-other`)。書き出し直しても同じ予定は上書きされる。行事名を変えると別の予定になる。
- 1行75バイトで折り返し(`icsFold`)、改行は CRLF。`*.ics` は .gitignore で除外。

## 横スクロールと見出しの固定(2026-11-16)

- 共通ルール「UI のルール」に合わせた。予定入力の表は以前から上の横スクロールバーと見出しの固定がある(`syncTopScroll`)。
- 月間・年間予定表の画面: `.preview-scroll` に高さ(`max-height: calc(100vh - 200px)`)を付け、枠の中でスクロールさせて、月間は `thead` と日・曜の列、年間は各月の見出しを sticky にした。年間の `.annual-month` は `overflow:clip`(hidden だと sticky が効かない)。曜の列の左の位置は `--pv-dow-left` で実測。印刷では sticky と高さを外す。
- そのほかの横に長い一覧は `class="hscroll"` を付けるだけで、`attachTopScrolls`(MutationObserver で見張る)が上に横スクロールバーを付ける。今は実績の表(`.ag-scroll`)、実績の一覧、授業日数・授業週数。はみ出さないときはバーを隠す。
- 注意: Browser pane が裏にあるとスクロールの合図が届かず、連動しないように見える。確かめるときは `dispatchEvent(new Event('scroll'))` を使う。

## 月間予定表Excelの列幅とExcelボタン(2026-12-02)

- ユーザーの要望: 「年間や月間のexcel出力を主に他の利用者は使うため、目立つように」「月間の〇年度〇月の、年度の部分はいりません。〇月　行事予定〜としてください」「月間の学校行事などの横枠をもっと広く取りたいです。会議、〇年授業、給食あたりをもっと狭くする」。
- Excelボタン: 4つの「Excelに出力」に `class="primary xlsx-btn"` を付け、「📊 Excelに出力(月間予定表/年間予定表)」にした(CSS は `button.xlsx-btn`)。
- 月間Excelの2行目の見出し: `buildMonthlyExportGrid` の `subtitleRow` を `${month}月　行事予定(…)` に(以前は「令和○年○月」付き)。1行目の「令和○年度　学校名」はそのまま。画面のプレビューは元から「○月　…」。
- 列幅は `function monthlyXlsxColWidths(cols)` にまとめた(日・曜より右の列)。会議 9(元14)、掃除・給食・授業 2.4(元2.8)、放課後 6 はユーザーの指定でそのまま。狭めた分を学校行事等(元48)に足すので、表全体の幅は変わらずA4横1枚に収まる(教員用で約62、家庭用で約57)。「弁」「欠」などは縮小で少し小さい文字になることがある。
- 画面の月間予定表の列幅も、同じ関数の幅 × 7px(`MONTHLY_PREVIEW_PX_PER_W`)にした(`rebuildPVCols` の終わりで `w` を置き換える。ユーザーの指定「画面の見え方もexcelにできるだけ揃えて」)。列幅を変えるときは `monthlyXlsxColWidths` だけ直せば、画面と Excel の両方が変わる。

## 横スクロールバーのドラッグでのちらつき(2026-12-03)

- ユーザー: 「横スクロールによる画面のちらつきは、スクロールバーをドラッグして横に動かしたときにはまだ起きています」。
- 原因: 上のバーと表の横スクロールを、`syncing` の印で行き来を止めて連動させていたが、scroll の知らせは非同期で届くため印が効かなかった。ドラッグ中に相手から遅れて戻った知らせが、ドラッグしている側を一つ前の位置へ引き戻し、行ったり来たりしていた。
- 直し方: `function linkHScroll(a, b, onB)` に連動をまとめた(予定入力の表・月間予定表・`.hscroll` の一覧の3か所)。相手を動かしたら相手に `_hsExpect`(止まった位置)を覚えさせ、その位置の知らせは無視する。上のバーの中身の幅は `fitTopScrollInner` で「表の動ける幅」と同じにする(違うと端で引っ張り合う)。タブが隠れている間は幅を測れないので、ResizeObserver で表示されたときに合わせ直す。
- 確かめ方: ブラウザの画面が隠れていると scroll の知らせが間引かれるので、ハンドラーを手で呼んで「ドラッグ → 相手を動かす → さらにドラッグ → 遅れた知らせ」の順を再現し、引き戻されないことを確かめた。実物のドラッグは先生の PC で確認待ち。

## 上の帯を2段に(2026-12-03)

- ユーザー: 「上のメニュー部分が広いので、3段→２段に変える。1段目がタイトルや編集ボタン、2段目に予定入力などのタブ(上下スクロールしても隠れないように)」。
- `<div class="topbar">` で `header.appbar` と `nav.tabs` を囲み、その div を `position:sticky;top:0` にした(以前は header と nav を別々に固定し、nav は `top:49px` 決め打ちだったので、header が折り返すとずれていた)。
- header は `flex-wrap:nowrap`。学校名・ファイル名・保存の状態・編集中の表示は `min-width:0` + 「…」で縮め、全文は `title` で出す。ボタンは少し小さめ(13px)。幅1100px以下のときだけ折り返す。1366px幅で1段に収まることを確かめた。

## 月間予定表Excelのメモの改行(2026-12-03)

- ユーザー: 「メモにいれた内容をexcel出力したときに、改行が消え、全て一行になり縮小されすぎてみづらい」。
- メモのマスの書式を `XSTYLE.LEFT`(縮小して1行)から、新しい `XSTYLE.MEMO_WRAP`(=59。10pt・左上・折り返し)に変えた。`cellXfs` の数を 60 にした。
- `buildSheetXml` は、行の配列に `ht` があればその高さを使う。メモの行は、結合したメモ欄の幅(`monthlyXlsxColWidths` から計算)と文字数から行数を見積もり、1行≒16pt で高さを決める(全角は半角2.3文字分と多めに見積もる)。
- 結合したマスの残りのマスにも同じ書式を入れた(以前は罫線が途切れていた)。
- Excel(このPCの Excel を COM で動かし PDF にして)で、改行・折り返し・行の高さ・罫線を確かめた。
- 画面の月間予定表の下のメモ一覧も `white-space:pre-wrap` で改行を出す。

## 「欠」の色と週番の縦書き(2026-12-03)

- ユーザー: 「excel出力したときの欠の網掛けが濃すぎる。　週番は縦に広いセルになるので縦書きで」。
- 「欠」の色: 初めの値を `ABSENT_DEFAULT_COLOR`(E6E6E6)に。`normalizeState` で、以前の初めの値(BFBFBF、壊れたとき用の 808080)のままなら E6E6E6 に変える(設定タブで自分で選んだ色はそのまま)。画面の `--absent-color` も同じ。
- 週番の縦書き: `buildXlsxStyles` の最後で、`WEEKLY_VERT_SOURCES` に並べた書式(中央・休日・登校日でない日 × ふつう・右太線・右下太線)を写し、`textRotation="255"`(縦書き)を足して 60番から付け足す(`cellXfs` の数も自動で合わせる)。`xstyleToWeeklyVert(s)` で番号を変える。2日以上続いて結合した週番のマスだけ縦書き(1日だけのマスは横のまま)。
- 注意: `cellXfs` の0番は `<xf .../>`(閉じタグなし)。書式を数えるときは両方の形を数える。
- このPCの Excel で開いて PDF にし、縦書き・罫線・網掛けを確かめた。

## 基本の時間割・授業増・増加時数(2026-12-03)

- ユーザー: 「基本の時間割以外の時間に授業が入った場合に「予定入力」のセルについては明るめの色をつけてわかるようにしたい。欠と同様に、そこについてもいくつ追加時間コマがあるのか集計したい。(欠→欠時数、授業増→増加時数)」。
- ユーザーと決めたこと: 基本の時間割は設定タブで曜日ごとのコマを決める(初めの形は以前の「登校日へまとめて入力」の形)。土日の授業は数えない。
- データ: `state.basePeriods = {1:[①〜⑥],...,5:[...]}`(1=月〜5=金、空文字=ふだん授業がないコマ)。`defaultBasePeriods()`、`normalizeState` で古いファイルに足す。
- 判定: `isExtraPeriod(dow, idx, val)` = 月〜金・基本が空欄・値が空でも「欠」でもない。予定入力のマスに `period-extra`(色は `state.colors.extra`、初めは `EXTRA_DEFAULT_COLOR`=FFE680。設定タブで変更可)。入力したら `updatePeriodCellClass` で表を描き直さずに色を付け直す。
- 集計: `computeStatsForRange` の `extraCount`(学年別)。時数・集計タブの「欠時数と増加時数」(欠時数は `periodTally[g]['欠']`)。Excel には色を出さない(画面だけ)。
- 「登校日へまとめて入力」(`renderBafPeriodsTable`)は、月〜金の初めの形を `state.basePeriods` から取る(土日は今までどおり空)。
- 見本データ: 基本の時間割を月〜金6時間・水曜5時間にした(水曜の⑥が授業増になり、試せる)。
- ついでに: 「欠」の色を薄くしたので白い文字が読めなかった。`inkForBg` で背景の明るさから文字色(`--absent-ink`)を決める。

## あとで入れることのメモ(2026-12-03)

- ユーザー: 「予定入力タブ内に、今は入れられないけど、後々入れなくてはいけない内容などをメモしておく機能が欲しい(例えば、検診などは年度初めに近づかないと入れられない、校内委員会などは他の予定を全て決めてから間に入れていきたいなど)」。
- 「候補から選ぶ」(行事の名前を貯めて日に入れるもの)とは別の、やることの覚え書き。予定入力の月の行の「📝 あとで入れること」ボタンで、表の上にパネルを開け閉めする(開いているかはパソコンごとに localStorage `eventapp_laterNotesOpen`)。画面をごちゃつかせないよう、ふだんは閉じておける。
- データ: `state.laterNotes = [{id, text, month(1〜12、0=時期未定), done}]`。`normalizeState` で古いファイルに足す。新しい年度のファイルを作るときは `done` でないものだけ引き継ぐ。
- (追加 2026-12-16)時期に「来年度の4月以降」(month=`LATER_NEXT_YEAR`=13)を足した。新しい年度のファイルでは `carryLaterNotes` で 4月ごろ(4)に変える(そのままだと、さらに次の年度の意味になるため)。
- (追加 2026-12-16)時期に「すぐ」(month=`LATER_SOON`=14)を足した。表示中の月に関係なく、並びの一番上・赤い数字・行の色で目立たせる(`isNow`)。新しい年度へもそのまま引き継ぐ。
- `renderLaterNotes()` は `renderAgenda()` の最初で呼ぶ(月を変えたら「この月」を付け直すため)。ボタンの数字=済んでいない件数、この月の分があれば赤。並びは済んでいない→時期(4月→3月、未定は最後)→入れた順。
- 編集するときだけ書ける(見るだけのときは入力欄を無効に)。消すときは確認を出す。Ctrl+Z の元に戻すは日ごとの予定(`state.days`)だけなので、メモは対象外。
- 見本データに4件(架空)。

## 予定入力の上下スクロールを1つに(2026-12-03)

- ユーザー: 「ブラウザの上下スクロールと、予定入力内部の上下スクロールが2重になっているため、とても操作しづらい」。
- `fitGridHeight()`: `#gridWrap` の `max-height` を「画面の高さ − 表の枠の上端の位置 − 下の余白」にする。合わせたあと、まだページがはみ出していればその分だけ縮める。最低260px(画面がとても低いときだけページも少し動く)。
- 呼ぶところ: `renderAgenda`・`renderLaterNotes`(メモ欄の開け閉め)・予定入力タブを表示したとき(`showView`)・画面の大きさが変わったとき。上の帯・知らせの帯・メモ欄・月の行の大きさの変化は ResizeObserver で見張る。隠れているタブでは測れないので、表示してから `setTimeout(…,0)` で合わせる(requestAnimationFrame は画面が隠れていると動かないことがあったため)。
- 1366×768 の画面で、ページの高さが画面と同じ(=ページは動かない)になることを確かめた。
- 続けて「他のところも直してください」: `FIT_BOX_SELECTOR`(`#gridWrap, .preview-scroll, .ag-scroll, .next-month-box`)の見えている枠を全部合わせるようにした。
  - 表の下にあるもの(`below`)は、main の下端ではなく main の子の一番下+下の余白で測る(main は画面の下まで伸びるので、main の下端で測ると合わせるたびに縮んでいった)。
  - `below` が130px未満(余白や短い説明文)なら、それも含めて画面に収める。それ以上(月間予定表の下のメモ一覧、実績タブの下の表など)なら、表を画面の下端までにし、続きはページを動かして見る。
  - 最後に、まだページが40px以内ではみ出していれば、その分だけ縮める(はみ出していなければ何もしない)。
  - 画面が描き直されたら(`attachTopScrolls` と同じ MutationObserver)合わせ直す。
  - 1366×768 で、予定入力・月間(教員用/家庭用)・年間予定表のページの高さが画面と同じになることを確かめた。実績タブは下に表が続くので、ページも動く。
  - 印刷では `max-height` と `overflow` を外す(`@media print`)。

## 月間予定表の2重スクロールの続き(2026-12-03)

- ユーザー: 「月間が二重のままです」。教員用は、表の下のメモ一覧が枠の外にあり、ページも動いていた。
- メモ一覧(`.preview-memolist`)を `.preview-scroll` の中(表のすぐ下)に移した。横にスクロールしても左に残るよう `position:sticky; left:0`(幅は枠の見えている幅)。
- `fitGridHeight` は `fitScrollBoxesOnce` を2回呼ぶ(家庭用は表と翌月の予定が横に並ぶので、1回目は隣がまだ長く「下に続きがある」と見えてしまう)。子の下の margin も数える。
- 高さ合わせを MutationObserver の `requestAnimationFrame`(画面が隠れていると止まる)から切り離し、`setTimeout` で動かす。
- 1366×768 で、月間(教員用・家庭用)の12か月すべて・年間予定表・予定入力で、ページの高さが画面と同じになることを確かめた。

## 再起動のたびにフォルダを選ぶ画面になる件(2026-12-09・調べている途中)

- ユーザー: 「パソコンを再起動すると、毎回、編集時にフォルダの指定を求められます」。出るのは許可の小さな窓ではなく、フォルダを選ぶ画面。アプリは共有サーバーから開いている。
- 本来は、IndexedDB に覚えたフォルダ(`dataDirHandle`)に対して `requestPermission` で許可の窓を出すだけのはず。それが失敗して `chooseDataDir` に落ちている。原因はまだ分からない(ブラウザがフォルダを覚えていない/許可の確認で例外が出る/共有サーバーにすぐつながらない、など)。
- 手当て: `prepareFolderForEdit` で、使えなかった理由を確認メッセージに出し、localStorage `eventapp_dirProblem` に残して設定タブの「データのフォルダ」の横にも出す(`setDirProblem`)。開くのに例外が出たら1.5秒待って1回だけやり直す。フォルダを一度選んだことは `eventapp_dirChosenOnce` に残し、IndexedDB から消えていたら「覚えていなかった」と分かるようにした。
- 次にやること: ユーザーから理由の文を聞いて、本当の原因を直す。

## 行事名の時刻を年間予定表で出さない(2026-12-09)

- ユーザー: 「漢字検定(15:00～)などのようにしたときに、時間の部分は年間には出したくありません」。
- 時刻は欄を分けず、行事名に書いてもらう。`stripTimeNotes(text)` が、行事(全角スペース区切り)ごとに、時刻の入ったかっこ書き(半角・全角のかっこ、`15:00`・`15：00`・`15時`・`15時半`・全角数字)と、かっこのない時刻(`数検 15:00～`)を消す。時刻のないかっこ書き(`期末テスト(1日目)`)と `5時間授業` は残す。
- 使う場所は `buildAnnualEventParts`(`keepPeriods` のないとき = 年間予定表の画面・Excel)。頭の①②を消す `stripPeriodPrefixes` と同じ所。`isParentVisitItem` も消したあとの名前と比べる(家庭用で太字が外れないように)。
- 月間予定表・予定入力・時数の一覧(`keepPeriods:true`)には時刻が残る。

## 行事の時刻を選ぶ(2026-12-09)

- ユーザー: 「時間を選択して、どこまで表示するか選べるようにしてほしい」「選択できる形にしてほしい」。始まりと終わり、出す先は「月間」「年間」のチェック、とユーザーと決めた。
- データ: 日ごとの `eventTimes`(行事名 -> `{start:'15:00', end:'', monthly:true, annual:false}`)。`emptyDayRecord`・`migrateDayRecord`(`normalizeEventTimes`)・空の日の判定に足した。行事名で持つのは `parentVisit` と同じ考え(名前を変えたときは、パネルの `evPanelItems` の `it.time` がついていき、`writeEventItems` で新しい名前で書き直す)。
- 画面: 右のパネルの各行事に「時刻:」(時 `EVENT_TIME_HOURS` 6〜21・分 `EVENT_TIME_MINS` 5分ごと の選択。`eventTimeSelectHtml`)。始まりを選ぶと「時刻を出す: 月間・年間」と「時刻を消す」が出る。初めは月間だけ。
- 出し方: 月間予定表(画面・Excel・家庭用の翌月の予定)は `eventTextFor(it,'monthly')`。年間予定表は `buildAnnualEventParts` で、行事ごとに `stripTimeNotes(stripPeriodPrefixes(t)) + annualTimeSuffix(rec, t)`(元の名前で探す)。予定入力の表のマスにも小さく出す(`.ev-time`)。`isParentVisitItem` は時刻を消した名前とも比べる。
- 見本データ: 9/1 の避難訓練に 13:30〜14:30(月間だけ)。

## 時数・集計の見直し・Excel の空欄・縦に並べる・●の大きさ(2026-12-09)

- 学校行事の回数: 「行」を学年ごと(1〜3年)の行と、3学年の合計の行に分けた(合計の年間計には自由記述の時数も足す。以前と同じ)。
- 「授業日課の内訳」→「授業時数の内訳」。`lessonHoursTotal(tally)` = 「行」「欠」(`LESSON_EXCLUDE_CODES`)以外の記号の数の合計。表は 記号… | 合計 | (間) | 行 | 欠。
- 「必要時数との比較」(ユーザーと決めた数え方): 道徳=「道」、総合=「総」、学活=「学」(必要時数の「特別活動」)はそのまま。教科=授業時数の合計−「道」「総」「学」を、必要時数の国語〜外国語(`REQUIRED_HOURS_SUBJECTS` の「外国語」まで)の合計と比べる。「あと」=必要時数−年間計(足りなければ赤字)。「音」「弁」「●」などは教科に入る(ユーザーの言うとおり「行」「欠」だけ除いた)。
- Excel の空欄: `buildSheetXml` で、空の文字のマスは `<c r="" s=""/>` にする(書式だけ残す)。以前は空の文字を書いていて、COUNTA で数えられていた。ほかの Excel(年間予定表)にも同じく効く。
- 縦に並べる: 月を選ぶ画面に「月ごとにシートを分ける/1つのシートに縦に並べる」(localStorage `eventapp_monthXlsxLayout` で覚える)。`exportStackedMonthsXlsx` は `buildMonthlyExportGrid` を月ごとに作ってつなぐ。結合(`merges`)・改ページの行番号をずらし、行の高さ(タイトル22・見出し20・本文15)は `row.ht` に付ける(`buildSheetXml` は先頭からの行番号で高さを決めるため)。改ページは月の間、`fitToHeight` は月の数(メモありは0)。実物の Excel で1か月1ページになることを確かめた。
- ●の大きさ: 表を描くときは `period-special`(8px)を付けていたが、`updatePeriodCellClass` では付け直していなかった。打っている途中(input)からも呼ぶ。

## 時数・集計タブと給食タブを1つずつ見せる(2026-12-09)

- ユーザー: 「時数集計タブや給食タブの内容が長くなりすぎているので、もう少し見やすくできませんか。月を変えるときに一番上までいかないと変えられないのも不便です」。切り替えボタンで1つずつ、とユーザーと決めた。
- `applySectionSwitch(wrap, barId, storeKey, labels)`: `#statsWrap`・`#mealsWrap` の直下の `.panel` ごとにボタンを作り、押した表だけ出す。ボタンの文字は `STATS_SECTION_LABELS`・`MEALS_SECTION_LABELS`(見出し h2 の頭の言葉 → ボタンの文字)。**表を足す・見出しを変えるときはここも直す**(合わなければ見出しがそのままボタンになる)。見ていた表は localStorage に覚える。`renderStats`・`renderMealsTab` の `wrap.innerHTML = html` の直後に呼ぶ。
- 上に固定: `.section-head`(月を選ぶ欄)・`.section-bar`(ボタン)・表の見出し(`thead th`)を `position:sticky`。高さは ResizeObserver で `--topbar-h`・`--sechead-h`・`--secbar-h` に入れる。印刷では固定を外し、ボタンは出さない。

## 教育課程編成タブ(給食と時数・集計を1つに。2026-12-09)

- ユーザー: 「給食、時数集計の２つのタブを一つに合体しあたらしい名前をつけたい。主に教育課程の編成時に使うタブ」。名前は「教育課程編成」(ユーザーと決めた)。
- タブは `data-tab="stats"`・`#mainStats`・`renderStats` のまま(名前だけ変えた)。給食タブ(`#mainMeals`・`renderMealsTab`)は消し、給食は `renderMealsPanel(cols)`(+ `attachMealsPanelHandlers`)で同じタブの1つの表にした。給食のない日の一覧は `<details>`(開いたかは `mealListOpen`)。以前の「先頭20件だけ表示」はやめた。
- 列: `statsSelMonths`(チェックした月 "YYYY-M"。初めは空。保存しない)→ 1学期・2学期・3学期・年間計。上の `#statsMonthChecks`(`renderStatsMonthChecks`)と「すべての月」「月を出さない」。給食実施日数も同じ列(以前は12か月すべて)。
- 授業日数: 週数の2行を削除(`renderTeachingDaysPanel`。`computeTeachingDaysWeeks` の weeks は残してある)。学校行事: 「教員のみの内容がある日数」を削除。
- 欠時数・増加時数: 表の中を「欠時数」「増加時数」の区切りの行(`tr.stats-group`)で分け、その下に1〜3年。あった日の一覧は `listAbsentExtraDays(monthList)`(数え方は `computeStatsForRange` と同じ。欠=「欠」、増加=`isExtraPeriod`)。チェックした月があればその月、なければ年間。
- 授業時数: 学年ごとに「内訳(コマ数)」(合計と、離して「行」。「欠」の列はなくした)と「必要時数との比較」。
- 道徳・学活・総合の一覧の期間: 「(上で選んだ)月」をやめ、月にチェックがあるときだけ「チェックした月」を出す(`hrListRange='sel'`)。
- 切り替えボタンは `STATS_SECTION_LABELS`。**ボタンと表はこの並びの順に出す**(`applySectionSwitch` が表を並べ直す。`renderStats` の中で作る順は関係ない)。今の順(ユーザー指定): 授業日数・給食・授業時数・学校行事・欠時数・増加時数・道徳・学活・総合の一覧・曜日・時限別。

## 設定タブもボタンで切り替え(2026-12-09)

- ユーザー: 「設定タブの名前も長いので、設定だけで。設定タブの内容も長くなってるので、先ほどと同様に見やすく変える」。
- `#tab-settings` の直下の `.panel` を `applySectionSwitch` で切り替える(`renderSettingsTab` の最初の1回だけ。表は HTML に書いてあるので、作り直さない)。ボタンは `SETTINGS_SECTION_LABELS`。表を6つのボタンにまとめた(ユーザー指定の順: 学校情報・基本時間割・標準時数(基本の時間割と必要時数)・祝日・休業日(2つ)・入力候補・表示の色・データ・バックアップ・見本(データのフォルダ・データファイル・テストデータ))。「印刷部数の記録」の画面は消した(2026-12-09。データ `printCounts` は `normalizeState` と新年度の引き継ぎに残っているが、画面では見られない。必要なら git の履歴から戻す)。
- `applySectionSwitch` は、表のキーを「ボタンの文字」にした(同じ文字の表は1つのボタンでまとめて出す)。並びは labels の順(見出しの頭の言葉で探す)。ボタンの帯は `.section-bar.no-head`(月の選択がないので、上の帯のすぐ下に固定)。
- 注意: 設定の表の見出し(h2)を変える・表を足すときは、`SETTINGS_SECTION_LABELS` も直す。ほかの画面から「設定タブの○○」へ案内している文は、ボタンの名前で探せるようにしてある(ボタンの名前を変えたら、使い方の文も見直す)。

## 版・状態表示の自動(2026-12-09)

- ユーザー: 「版数の入力欄が使いづらい。手入力とは別に、最新の更新日をもとに版数をつける方法も用意して選べるように」。形は「12月9日版」、月間・年間で別々に選ぶ(ユーザーと決めた)。
- データ: `meta.versionModeMonthly`・`meta.versionModeAnnual`('manual' | 'auto'。ないときは 'manual')。手入力の文字(`versionLabelMonthly`/`Annual`)は自動にしても消さない(手入力に戻すと元の文字が出る)。
- 表記は `versionLabelFor(kind)` で作る(`schoolNameWithVersion` と年間の Excel のタイトルが使う)。日付は `meta.savedAt`(最後に保存した日)。保存していない変更があるとき(`dirty`)と、まだ一度も保存していないときは今日。
- 新しい年度のファイルを作るときは、手入力の文字は消し、選び方(自動/手入力)は引き継ぐ。

## 「見本で試す」を使い方の画面へ(2026-12-09)

- ユーザー: 「見本データは既に内部にお試しデータがあるので削除」→ ほかのアプリの置き場所を見て「ほかのアプリに揃えて使い方の中だけでよさそう」。
- 設定タブの「テストデータ」の表(見本の .json 書き出し・すぐに試す)を消し、「見本で試す」(`#btnLoadSampleNow`)を「使い方 / マニュアル」の `#helpBody` の上(`.help-sample`)に置いた。押すと使い方の画面を閉じて、いつもの確認(`openSampleConfirmModal`)を出す。設定タブのボタンは「データ・バックアップ」に戻した。

## 月間予定表の表示の速さ(2026-12-09)

- ユーザー: 「全体的に動作が重くなっている印象」。見本で測ると、タブの切り替えはどれも0.1秒前後で、月間予定表だけ約0.87秒かかっていた。
- 原因は `fitPreviewCells`(はみ出す文字を小さくする)。約900マスで、マスごとに「文字の大きさを書く→はみ出しを測る」をしていたため、そのたびに表全体の配置を計算し直していた。全部のマスをまとめて書く→まとめて測る形にした(0.5pxずつ下げるのは同じなので、仕上がりは前と同じ。全マス一致を確かめた)。約0.065秒。
- 注意: 表のマスを1つずつ測る処理を足すときは、「書く」と「測る」を交互にしないこと(まとめて書いてから、まとめて測る)。

## 計算の自動チェック(開発用。2026-12-10)

- ユーザー: 拡張性の検討のうち「5(計算が合っているかを自動で確かめる仕組み)」を対応。**計算にかかわる所を直したら、必ず動かす。**
- 動かし方: `index.html#check` で開く(ローカルのサーバーでも、ファイルをダブルクリックして最後に `#check` を付けても動く)。見本データの状態になり(データのファイルには触らない。`startupOpenDataDir` を呼ばない)、右下に結果が出る。開発者が画面の外から見るときは `window.CHECK_RESULTS`。
- 中身は `tests/check.js`(`.gitattributes` で ZIP から外してある):
  - 「手で答えを決めた例」: 小さなデータを作り(`withState` で state を一時的に置き換え、終わったら戻す)、答えを手で決めたもの。授業時数の合計(行・欠を除く)、増加時数(基本の時間割の空欄・欠と土曜は数えない)、授業日数(土曜を登校日・平日を登校日でなく)、給食(○と例外のチェック)、実績(記号から決まる教科・未入力・短い書き方)。
  - 「見本データの集計の記録」: `computeStatsForRange`(各月・学期・年間)・`computeAnnualMealSummary`・`listAbsentExtraDays`・`tallyActuals`(全学級)・教育課程編成タブの表の文字(全部の月にチェック)を、`tests/expected.js` と比べる。
- わざと計算や見本データを変えたとき: 結果を確かめてから「今の結果を正しい答えとして保存」→ 書き出された expected.js で `tests/expected.js` を置き換える。**見本データ(`generateSampleState`)を変えると、記録も作り直しになる。**
- index.html の関数・変数をそのまま使っているので、名前を変えたら check.js も直す。

## 教科と標準時数を設定で(2026-12-10)

- ユーザー: 拡張性の検討の「3(教科名と記号がプログラムに直接書いてある。学習指導要領の改訂で教科や時数の区分が変わると直すことになる)」に対応。表の形はユーザーと決めた(教科名・区分・記号・短い書き方・1〜3年・↑↓・削除、「＋ 教科を足す」「初めの値に戻す」)。
- **「1」〜「6」「行」「欠」「●」「○」は、今のまま決めておく**(ユーザーと決めた。合計から除く・欠時に数える・教科をあとで入れる などアプリの仕組みと結び付いているため)。`RESERVED_PERIOD_CODES` は教科の記号にできない。
- データ: `state.subjects = [{name, kind:'教科'|'その他', code, aliases:[]}]`(初めは `DEFAULT_SUBJECTS`=学習指導要領)。古いデータは `normalizeState` で `DEFAULT_SUBJECTS` にする(`normalizeSubjects`: 名前の重複・記号の重複・決まりのある記号を外す)。**必要時数 `requiredHours` の形(`{g1:{教科名:数}}`)は変えていない**(時間割アプリ `apps/timetable` の `js/events.js` が、自分の `CONFIG.requiredSubjects` の教科名で読むため。**教科名を変えると、時間割アプリの側ではその教科の必要時数が読めなくなる**。時間割アプリを教科の一覧に合わせるのは今後の課題)。
- 使うところ: `subjectList()`・`subjectNames()`・`codeSubjectMap()`(記号→教科。実績の自動の教科)・`otherSubjectCodes()`(区分「その他」で記号のあるもの。道徳・学活・総合の一覧の列)・`normalizeSubject`(短い書き方)・`hoursComparisonRows(g)`(必要時数との比較の行。「その他」は1行ずつ、「教科」はまとめて合計−「その他」の記号)・`hoursComparisonHint()`。
- 設定の表は `renderRequiredHoursEditor`。名前を変えると `renameSubject` で、標準時数・実績の書き換えたコマ(`state.actuals`)・学級の時間割(`state.classTimetables`)も新しい名前にする。記号を入れると、予定入力のマスの候補(`state.presets.period`)にも足す。消しても、実績で入れたその教科のコマは「(目標なし)」として残る。
- 見た目の変化: 必要時数との比較の行「学活(特別活動)」→「特別活動」、道徳・学活・総合の一覧の列が「道徳・総合・特別活動」の順・名前に(教科の一覧の名前と並び)。タブの中のボタン名「道徳・学活・総合の一覧」はそのまま。

## 授業の記号の表(2026-12-10)

- ユーザー: 「授業日課の選択肢と、時数の数え方、どこに含めるかがうまく連携されていない。●○を別の記号に変えたり、新しいのを追加したときに、時数との連携がうまくいく方法」。案を出し、ユーザーと決めた: ○は●と同じく実績で「教科が未入力」/ ふだん授業がないコマの「行」は増加時数に数え、内訳を出す / 授業の候補から「弁」を外す。
- **予定入力の①〜⑥の記号の決まりは、すべて `state.periodCodes` の表から決める**(プログラムに記号を直接書かない)。1行 = `{code, label, kind, subject, style}`。kind: `lesson`(授業として数える。subject=教科名、空なら教科は実績タブで入れる)・`event`(行事)・`absent`(欠時)・`none`(数えない)・`''`(まだ選んでいない=数えない)。初めは `DEFAULT_PERIOD_CODES`。
- 関数: `periodKind(v)`(表にない記号は 'lesson'=以前と同じ)、`countsAsLesson`(合計に入れる)、`isAbsentCode`、`isSmallCode`、`codesOfKind`、`kindHoursTotal(tally, kind)`、`lessonHoursTotal`、`periodLegendText`、`codeSubjectMap`・`otherSubjectCodes`(教科との結び付き)。`periodCodeMap()` は速さのため覚えておくので、**表を直したら `periodCodesVer++`**(しないと古い表のまま数える)。
- 増加時数: `isExtraPeriod` は absent・none 以外。`computeStatsForRange` の `extraEventCount` が、そのうち event のもの(教育課程編成タブの「増加時数のうち、行事のコマ」)。
- `state.presets.period`(マスの候補)は、いつも表の並びと同じにする(`normalizeState` と表の編集で作る)。入力候補の画面からは「授業日課」の欄を消した。
- 古いデータ(表がない): `presets.period` の並びから作る(「弁」は外す。道・総・学・音・行・欠は候補から消していても足す。2026-12-10 の一つ前の版の `subjects[].code` も結び付けに移す)。
- 表の編集は `renderPeriodCodesEditor`(記号・説明・数え方・教科・見た目・使っているマス数・↑↓・削除、「＋ 記号を足す」「初めの値に戻す」、表にない記号の「表に足す」)。記号を変えたときは `replacePeriodCodeInData` で入力済みのマス(`days[].periods` の g1〜g4 と `basePeriods`)を置き換えるか聞く。教科の名前を変える・消すときは、表の `subject` も直す。
- 2026-12-10 ユーザー「授業、教科は実績タブで入れる と 教科として数える の違いが分かりづらい。教科として数えるだけあればいい」→ 数え方を「授業として数える」1つにし、教科の欄(「(実績タブで入れる)」か教科名)で分けるようにした。古い `kind:'subject'` は `normalizePeriodCodes` で lesson にする。`isLessonCode` は「lesson で教科が決まっていない」記号。
- 見た目の変化: 教育課程編成タブの「内訳(コマ数)」の列の並びが、表の並び(1〜6・道・総・学・●・○・音)になった(以前は 総・道・学・1〜6…)。

## 教育課程編成の見直し・行事の場所など(2026-12-10)

ユーザーの依頼(まとめて): 必要時数との比較に合計 / 過不足を分かりやすく / 道徳・総合の一覧に行事、種類ごとに / 「教科時数として数える」に改名 / 月間 Excel の会議の欄の文字が大きすぎる / 行事の場所(予定表ごとに出す・出さない) / 年間に出して月間に出さないのはおかしい(教員のみ) / 増加時数を Excel でも目立たせる / 教育課程編成を Excel に(表を選ぶ) / 学校行事は 1学期・2・3・授業枠以外の行事・年間計(3学年の合計はいらない) / 授業枠以外の行事は内訳と比較に並べて、その分を引く(授業中の身体計測などのため) / 年間予定表の授業日数は月・学期・年の順。
決めたこと(ユーザーに確認): 過不足は「−12 / ＋5(色つき)」/ 授業枠以外の行事は学年ごとに時数を入れる / 場所は「避難訓練(13:30～・体育館)」/ Excel は1枚のシートに縦に並べる。

- **授業枠以外の行事** `state.eventHourEntries = [{id, label, g1, g2, g3}]`(以前は `{hours}`。`normalizeState` で3学年とも同じ数に移す)。`outsideEventHours(g)`。日付がないので年間計にだけ入る: 学校行事の年間計に足し、授業時数の内訳(右の列「−n」)と必要時数との比較(行「授業枠以外の行事」と合計)で引く。
- 必要時数との比較: `overShortText` / `overShortTd`(−は stats-short 赤、＋は stats-over 青)。合計行は `stats-grand`。
- 道徳・総合・学活・行事の一覧: `renderHomeroomListPanel`。種類 = 「その他」の教科(`otherSubjectCodes`)ごと + 行事(`codesOfKind('event')`)。見出しを変えたので `STATS_SECTION_LABELS` も直した。
- **行事の場所** `rec.eventPlaces = {行事名: {text, monthly, annual}}`(`normalizeEventPlaces`)。かっこ書きは `eventNoteLabel(time, place, where)`(時刻と場所を「・」でつなぐ)。`eventTextFor`・`annualTimeSuffix` はこれを使う。場所だけのかっこは `stripTimeNotes` で消えないので、`isParentVisitItem` で「名前+(」で始まるものも保護者来校とみなす。
- 教員のみの行事も「年間」なら「月間」にも載る(`setEventItemFlag`・パネルの monthLock・`eventItemsOf`。以前の「教員のみ・年間のみ」は読むときに月間にもする)。
- Excel の書式の派生 `xstyleDerive(src, {fontId, fillId})`: もとの書式の文字・塗りだけを変えた書式を、週番の縦書きの後ろ(60+9番〜)に足す(`XLSX_DERIVED`。`buildXlsxStyles` で書き出す)。罫線を太くする変換(`xstyleToRight` など)の**後で**呼ぶこと(派生の番号は変換の表にないため)。月間 Excel の会議の欄 = fontId 6(8pt)、増加時数のコマ = 太字 + 塗り 8(設定の「授業増」の色)。
- 教育課程編成の Excel: `exportStatsXlsx` / `buildStatsExportGrid`。**画面の表(.stats-table)をそのまま読む**ので、表を足したり直したりすれば Excel も合わせて変わる(たたんだ details の中は出さない。右端に長い文字のある表は、右端まで1つのマスにまとめて折り返す)。選んだ表は localStorage `eventapp_statsXlsxSel`。
- 年間予定表の各月の下は、月計・学期計・年計の順(画面とExcel)。
- (追加)ユーザー指示で、画面の名前「授業枠以外の行事」を「教科授業内に実施する行事」に変えた(データの形 `eventHourEntries` は同じ)。
- (追加)月間予定表(画面・Excel)の増加時数のコマの色は `state.colors.extraPrint`(既定 `EXTRA_PRINT_DEFAULT_COLOR` = BFBFBF。白黒印刷で土日祝 D9D9D9・欠 E6E6E6 より濃く見えるように)。予定入力の画面の色 `colors.extra` とは別。ユーザー「excel出力の授業増加の色も変えられるように。デフォルトは、カラー印刷しない上で」。

## 授業枠以外の時数(2026-12-11)

- ユーザー: 「授業時数の中(先頭)に、授業枠以外の時数(夏休みなどの活動を時数にカウントする仕組み)を設定できるように。増やす時数の種類とコマ数、学年ごと、備考。内訳の横に離して並べ、比較にも教科授業内の行事のように入れて集計」。
- データ `state.extraHourEntries = [{id, kind, g1, g2, g3, note}]`(`normalizeState` で作る。新しい年度では空にする)。kind は `extraHourKinds()`(「教科時数」+「その他」の教科名)。
- 画面: `renderExtraHourEntries` / `attachExtraHourHandlers`(授業時数のパネルの先頭)。集計 `extraHoursByKind(g)`。内訳では行事・教科授業内の行事の列のさらに右に、すきまを空けて種類ごとの列(年間計に「＋n」)。比較では「授業枠以外の時数(総合)」の行(年間計に「＋n」)を足し、合計に入る。日付がないので学期の列には入らない。
- 種類ごとの行に足し込まず、別の行にしたのは「教科授業内の行事のように」の指示のため。
- (追加 2026-12-11)ユーザー「総合、道徳、学活の場合は、比較の表の中に入れる際には、1,2,3学期、授業外、年間計という形で。他の時数は今と同じ」→ 比較の表に「授業外」の列(`OUT`、3学期と年間計の間。その他の教科の分があるときだけ)を足し、その行の年間計と過不足に入れる。教科時数の分は別の行のまま。
- (追加 2026-12-12)ユーザー「何も入ってないと内訳で非表示だが、存在を忘れないように表示して。項目名は縮小や短縮で見やすく」→ 内訳の2つの列はいつも出す(0 は灰色 `.stats-none`)。見出しは「教科授業内の行事」「授業枠外の時数」/「授業枠外(総合)」に縮めて `.stats-mini`(正式な名前は title)。比較の表は、今までどおり入れたときだけ行・列を出す。

**2026-12-16 の変更: 「編集を始める」が押せないように見える**
- ユーザー「編集するボタンから、名前をいれて、編集を始めるを押そうとしても押せない」。手元では普通に押せた。共有サーバーの読み書き・バックアップが返ってこないときと、ブラウザが confirm を出さないときに、何も出ないまま止まることを再現した(実際の原因がどちらかは未確認)。
- `submitPasswordUnlock`: 状態を `#pwStatus` に出す。読み込みとバックアップに `UNLOCK_TIMEOUT_MS`(15秒)の時間切れ。確認は confirm ではなく `askInPwModal`(ボタンが「このまま編集を始める」に変わる)。途中で閉じたら `pwRun` の番号で続きを止める。ファイルを読めないときは、編集を始めない(以前は黙って続けていた)。
- 編集を始める入口は `startEditFlow` にまとめた(表のマスから始めると、フォルダの許可を取らず、保存先のないまま編集が始まっていた)。

**2026-12-16 の変更: 行事をほかの日へ動かす**
- ユーザーと決めたこと: 行事だけ。授業コマの移動・入れ替えは作らない(「2は、必要ありません」)。つかんで動かす形(ドラッグ)ではなく、ボタン→カレンダーで日を選ぶ。
- `moveEventItem(fromKey, items, idx, toKey)` が両方の日を書き換える(動かせないときは理由の文を返す)。先の日の最後に足す。時刻・場所・保護者来校は行事名で覚えているので、先に同じ名前があるときは動かさない。祝日名(自動で出る行事)も動かさない。
- 元に戻す(Ctrl+Z)が1回で済むよう、前後で `undoCoalesceActive=false` にして記録を1つだけ作る。
- カレンダーは `eventMoveCalendarHtml`、ボタンの動きは `attachEventMoveHandlers`。今の年度の中だけで動かせる。tests/check.js に例がある。

**2026-12-16 の変更: マスを選んだときに表が勝手に動かないようにした**
- `fitGridHeight` は、測り直す前後で表の位置(scrollTop)を保つ。選んでいるマスが、枠が低くなって隠れるときだけ、見えるところまで動かす。中身の計算は `fitGridHeightCore`。
- `pressHold`: マスを押してから放して0.2秒までの間に、ブラウザが表を動かしたら元に戻す。範囲の選択(別のマスまで引きずる)・ホイール・キー操作のときは止めない。

**2026-12-17 の変更: 年間予定表のExcelで文字が欠けないようにした**(2026-12-23 に作り直した。下の「年間予定表の行の高さを変えない」を見る)
- `fitAnnualRows` が日の行ごとの高さ(`row.ht`)と行事の列の幅を決める。ふつうの年は列の幅18のまま、1行以下の行を詰めて高さを作るので、印刷の縮小の割合は前と同じ。多い年は列の幅も広げて、文字が一番大きくなる組み合わせを選ぶ。
- 寸法は `ANNUAL_XLSX` にまとめてある(本物の Excel で測った値)。文字の大きさ・用紙・余白・日以外の行の高さ(`exportAnnualXlsx` の pageOpts)を変えたら、ここも合わせる。
- 行数は文字の幅からの見積もり(`annualCellTextHeight`)。欠けるときは `TEXT_MARGIN` を大きくする。

**2026-12-17 の変更: 授業コマの変更の記録(`state.periodLog`)**
- 共通ルールの `editLog`(だれが・いつ)とは別の項目。形は `normalizePeriodLog` の上の説明のとおり。1件=1日の1学年分。
- 入力の処理ごとではなく、保存のとき(`writeToHandle`)に `recordPeriodChanges` が前回の授業(`periodLogBase`)と比べて作る。授業を変える機能を足しても、記録の処理を書き足す必要はない。
- 同じ編集の中の同じ日・同じ学年は1件にまとめ、元に戻したら消す。一度に150件を超えたら「まとめて○コマ」の1件にする。1500件まで。
- 新しい年度のファイルには引き継がない。「この内容に戻す」で戻すと、記録もそのファイルの時点に戻る。
- `jumpToDay` は `showView('schedule')` を使う(画面の部品を1つずつ隠さない)。

## 予定表での会議の書き方(2026-12-17)
- ユーザー: 「職員会議、企画会議を月間や年間行事予定表で表示する際の表示名を編集したいです。例えば企画会議→企画、職員会議→職会など」。
- データ: `state.meta.meetingLabels = {planning, staff}`(空文字なら元の名前)。`normalizeState` で古いファイルに足す。設定(meta)なので新しい年度のファイルにも引き継ぐ。
- 名前は `meetingLabel('planning'|'staff')` で取る。使う場所は3つ: 月間予定表のExcel・月間予定表の画面(会議・出張・研修の欄)、年間予定表の `buildAnnualEventParts`(「職員会議のあった日を含める」)。
- 予定入力の列見出し・チェックボックスの名前、オプションの「職員会議のあった日を含める」の文字は変えていない(依頼は予定表の表示のため)。
- 設定タブ「学校情報」の特別支援学級の下に入力欄(`setMeetingLabelPlanning`・`setMeetingLabelStaff`)。

## 共有サーバーを重くしないための見直し(2026-12-21)
- ユーザー: 「うまく開かなかったときに、共有サーバーが重くなる現象が起きている気がします」。サーバーでは再現・計測していない。コードから考えられる原因をつぶした。
- 以前の動き: `refreshFromDisk` が 1分ごと・focus・visibilitychange のたびに、前の読み直しの終わりを待たずに始まっていた。見るだけ(`<script src>`)の画面は毎回、来年度・今年度・前年度の .js を(ファイル全体)読みに行っていた。`<script>` は返事がないと onload も onerror も来ないので、サーバーが重いと待ちが残ったまま次が重なり、さらに重くなる。起動時も、前に選んだフォルダが返事をしないと `openFromDataDir` で止まり、画面が出ないので先生が開き直す。
- 直したこと: (1) `refreshBusy` で重ねない・`withTimeout` 30秒 (2) `document.hidden` のときは読まない (3) 間は `refreshGapMs()`: フォルダから開いているとき1分(`getFile` の更新日時だけ)、見るだけ3分。失敗したら 2→4→8→15分、成功で戻す (4) `openViaScripts(true)` は開いている年度だけ。新しい年度は10分に1回(`lastYearProbe`) (5) `loadDataScript` に20秒の時間切れ (6) 起動時の `openFromDataDir` に15秒の時間切れ。過ぎたら `<script src>` で開き、理由を `setDirProblem` に残す(設定タブに出る)。
- 間隔などの数は index.html の上の方の `FILE_REFRESH_GAP_MS` などにまとめた。
- まだ残る負担: 編集中の自動保存(変更のたび2.5秒後にファイル全体を書く。Chrome は書くときに `.crswap` に全体を写してから置き換える)と、編集を始めるときの「バックアップ」フォルダの一覧(件数が多いと遅い)。

## 「編集する」→許可のあとに固まる・共有サーバー全体が重くなる(2026-12-21)
- ユーザー: 「編集するを押してから、許可するを押した後に固まったてます。共有サーバーに全体に影響が出ているようなので、絶対に起きないようにしてほしい」。固まったのは名前の入力が出る前。
- 前の作り: 許可のあと `openFromDataDir` でフォルダの一覧を2回見て本体を丸ごと読む(時間切れなし。失敗したら1.5秒後に自動でもう一度)。許可の窓が閉じると focus で自動の読み直しも同時に動く。名前を入れたあとは本体をもう一度読み、「バックアップ」フォルダを全部見て、バックアップのためにさらに本体を読む。設定タブを開いていると、`refreshAll` のたび(入力の1文字ごとにも)`refreshDataDirUI` がバックアップフォルダとデータのフォルダの一覧を見ていた。`withTimeout` は待つのをやめるだけで、ブラウザが出した読み書きは取り消せないので、押し直し・開き直しのたびに積み重なる。
- 直したこと:
  - **窓口 `runServerTask(label, fn, ms)`**: 編集の準備・ファイルの確認・今日のバックアップ・自動の読み直し・起動時の読み込み・設定タブのフォルダの確認は必ずここを通す。動いているもの(`serverTask`)か書き込み中(`writeInFlight`)があれば始めない(`serverIsBusy()`)。時間切れのあとも、本当に返事が来るまでは窓口をふさいだまま。押し直しには `serverBusyMessage()` を出す。自動ではやり直さない。
  - **許可のあと**(`openFolderForEdit`): 見るだけで開いている年度(`scriptYear`)のファイルを `getFileHandle` で1回確かめるだけ。中身は読まない(`lastKnownModified = 0` にして、「編集を始める」で必ず読み直す)。年度が分からないときだけ従来の `openFromDataDir`。20秒(`EDIT_PREP_TIMEOUT_MS`)で止めて知らせる。
  - **毎日のバックアップ**: 「バックアップ」フォルダの一覧を見るのをやめ、本体の `meta.lastDailyBackup`(最後に毎日のバックアップを取った日)で決める。中身は「編集を始める」で読んだばかりの文字(`writeBackupText`)を使い、読み直さない。取ったら `state.meta.lastDailyBackup` を今日にし、すぐの自動保存で本体に書く。※共通ルール(apps/CLAUDE.md)は「バックアップフォルダの中を見て決める」だが、サーバーの負担のためこうした。1日1つになる点は同じ(古い版で編集した日は2つになることがある)。
  - **設定タブ**: `refreshDataDirUI(force)` は、結果(`dataDirInfo`)を5分(`DATA_DIR_INFO_GAP_MS`)使い回す。バックアップを書いたら `dataDirInfo.at = 0` で次に調べ直す。
  - **自動保存**: `runAutosave` は窓口がふさがっていれば5秒後にやり直す(重ねて書かない)。`writeToHandle` は `writeInFlight` を数える(中身は `writeToHandleCore`)。
  - **新しい年度の確かめ**(フォルダの一覧)は、フォルダから開いているときも10分に1回(以前は1分ごと)。
  - **起動時**: フォルダの返事を待っているうちは `<script src>` も読まず、「混み合っている」と帯で知らせる。
- 確かめ方: 本物の Chrome(ヘッドレス)で、OPFS に「アプリのフォルダ」を作り、読み書きを数えた。許可のあとは `getFileHandle` 1回だけ。返事をしない状態では、押し直し・自動の読み直し・時間切れ後の押し直しのどれも、新しい読み書きを出さなかった。同じ日の2回目の編集でバックアップは増えなかった。共有サーバーでは試していない。

## 授業増の一覧(2026-12-23)
- 教育課程編成タブ。`listAbsentExtraDays` の増加の日を、ユーザー指定の文「・９月９日（水）、11日（金）は、第２学年、職場体験のため１時間増。」にする(`listExtraReasons` → `groupExtraByDay` → `extraSentences`)。
- **1けたの数字は全角、2けたは半角**(`docNum`)。ユーザーが意図した使い分けなので、そろえないこと。ユーザーの例の11行を `tests/check.js` で1文字ずつ比べている。
- 同じ月で、学年・理由・時間数が同じ日は1文にまとめる。2つの学年の「第１・２学年」と、理由がない日の「【理由を入れてください】」は、例になかったのでこちらで決めた。
- 理由は `autoExtraReason` がその日の行事から決める(その学年の付いた行事 → 増えた時限の付いた行事 の順にしぼり、残りの1つ目)。行事名の時限・時刻・学年は取る。直した理由は `state.extraReasons['YYYY-MM-DD'].g1〜g3`。空にすると自動に戻る。新しい年度のファイルには、`days` と同じく前の年度の分だけ残る。
- 理由を直す表は `.no-xlsx` で、Excel に出さない(`buildStatsExportGrid`)。

## まだサーバーが重い気がする、への対応(2026-12-23)
- ユーザー: 「編集する→許可しないという流れをとったあと、再度編集する→許可する→教育課程編成の表示付きを全てONにしたり外したりという操作をしました」。
- 本物の Chrome(ヘッドレス)+ OPFS で同じ操作をし、読み書きを数えた(1年分をびっしり入れた 423KB のファイル)。**月のチェックの付け外しは、サーバーへの読み書き 0回**(画面の計算だけ。CPU を 1/4 にして1回 0.2〜0.4秒)。流れ全体で、全体の読み込み1回・書き込み2回(今日のバックアップと本体)。**この量だけではサーバー全体が重くなる説明がつかず、原因は特定できていない。**
- 見つけて直したこと: (1)「許可しない」のあと、フォルダを選び直す画面(共有サーバーのフォルダを開く)に進んでいた → 知らせて終わる(`permissionDenied`)。(2) 許可の窓を開いている間も `runServerTask` の中で、20秒で「返事がない」と止まっていた → 許可は窓口の外で取る。押し直しは `preparingEdit` で防ぐ。(3) 編集開始後に設定タブ用のフォルダ一覧2つを見ていた → 設定タブを見ているときだけ。開くときの一覧も2回→1回(`updateYearBanner(known)`)。(4) 戻す・新年度・ファイルを開く・フォルダを選ぶ・起動時の .js が窓口を通っていなかった → `serverExclusive` / `runServerTask`。(5) `<script src>` が時間切れになると次の年度を続けて読みに行っていた → 止める。返事が来るまで `scriptPending` で窓口をふさぐ。
- **サーバーとのやりとりの記録**: `serverLog`(localStorage `eventapp_serverLog`・300件)。フォルダとファイルの操作を包んで、時刻・種類・ファイル名・大きさ・秒数を残す。画面の処理で1秒以上固まったときも残す。設定タブの「記録をコピー」で取り出す。次に「重い」と言われたら、まずこの記録をもらい、どの操作に何秒かかったかを見る。
- (追加 2026-12-23)ユーザーの報告: 固まるとエクスプローラーとサーバー上の別のフォルダも固まり、行事予定のタブを閉じても戻らない。タブを閉じればアプリは新しい読み書きを出せないので、量や重なりではなく、1回の操作が止まってつながりごと詰まっている(保存のときの入れ替え・ウイルス対策ソフトの検査など。推測)か、サーバー側の問題を疑う。待っている操作は `serverLogStart` で始めた時に localStorage へ書き、返事がないまま閉じても次に開いたとき記録に出る。

## 年間予定表の行の高さを変えない(2026-12-23)
- ユーザー: 「年間行事予定を出すときに、セルの高さは変えないようにしてください。今のところ情報量の多いセルの高さが変わってしまっています。」
- Excel: 日の行は全部 `ANNUAL_XLSX.ROW_H`(初めは 26pt。下の追記で 29.25pt)、行事の列の幅は `COL_W`(18)で固定。`fitAnnualCell` が、入るまでそのマスの文字だけを 0.5pt ずつ小さくする。行事ごとの改行だと 6.5pt より小さくなるときは、改行をやめて全角スペースでつないだほうも試し、大きいほうを使う。高さは文字の幅からの見積もり(`annualTextHeight`)。欠けるときは `TEXT_MARGIN` を大きくする。行の高さを1pt超えてもよいことにすると、3行の日の一番上の文字が罫線に触れたので、超えないようにしている(本物の Excel の PDF で確認)。
- 画面: `.annual-ev` の高さの上限を決め、`fitAnnualPreview` が実際にはみ出しているマスの文字を小さくする(5px まで)。`title` に全文を入れる。
- (追記 同じ日)ユーザー: 「全体的に余計な余白とかがあればそれを詰めて、セルのサイズを少しでも大きくし揃えることは多少は可能ですか」。タイトルを1行にして出力日と並べ(`HEAD` は 2→1。日の行は grid[2] から)、紙の上下の余白・見出し・集計の行を詰め、その分で `ROW_H` を 29.25pt にした。列の幅は変えていないので、縮小の割合(横幅で決まる)とふつうの文字の大きさは前と同じ。文字の幅の見積もりは、大きめに見ていた余裕(`TEXT_MARGIN` 14→6)を本物の Excel の折り返しに合わせ、代わりに行の頭に来られない文字(禁則)を計算に入れた。
- 寸法を変えるときは、`TITLE_H + HEAD_H + 31×ROW_H + 3×SUM_H` が、紙の高さ 813pt ÷ 縮小の割合 0.806 = 約1008pt を超えないようにする。超えると、全体がさらに縮む。
