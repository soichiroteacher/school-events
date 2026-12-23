// 計算の自動チェック(開発用。先生方には配らない。.gitattributes で ZIP から外している)
//
// 使い方: index.html を開くときに、アドレスの最後に「#check」を付ける(例: index.html#check)。
//   見本データで試す状態になり(データのファイルには一切触らない)、画面の右下に結果が出る。
//   ・「手で答えを決めた例」: 小さなデータを作り、答えを手で決めておいたもの。計算の決まりが変わらない限り、ずっと合うはず。
//   ・「見本データの集計の記録」: 見本データで出した数を tests/expected.js に記録しておき、同じになるかを比べる。
//     わざと計算を変えたときは、結果を確かめてから「今の結果を正しい答えとして保存」を押し、
//     書き出された expected.js で tests/expected.js を置き換える。
//
// index.html のプログラムの中の関数や変数(state、computeStatsForRange など)を、そのまま使っている。
// 関数の名前を変えたときは、ここも合わせて直すこと。
(function(){
  'use strict';
  const results = []; // {group, name, ok, detail}
  function check(group, name, actual, expected){
    const a = JSON.stringify(actual), e = JSON.stringify(expected);
    results.push({group, name, ok: a===e, detail: a===e ? '' : `答え: ${e} / 計算: ${a}`});
  }

  // 小さなデータで state を一時的に置き換えて試す(終わったら必ず元に戻す)
  function withState(build, fn){
    const saved = state, savedCache = holidayCache;
    try{
      const s = emptyState();
      s.meta.fiscalYear = 2026;
      build(s);
      state = normalizeState(s);
      holidayCache = {};
      fn();
    } finally {
      state = saved; holidayCache = savedCache;
    }
  }
  function setDay(s, key, f){
    const rec = migrateDayRecord(s.days[key]);
    f(rec);
    s.days[key] = rec;
  }
  const APR = [{year:2026, month:4}];

  // ===== 1. 手で答えを決めた例 =====
  function handCases(){
    const G = '手で答えを決めた例';

    // 授業時数: ①〜⑥に「1 道 行 欠 ● 総」→ 合計は 1・道・●・総 の4(「行」「欠」は合計に入れない)
    withState(s=>{
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['1','道','行','欠','●','総']; });
    }, ()=>{
      const st = computeStatsForRange(APR);
      check(G, '授業時数の合計(行・欠は入れない)', lessonHoursTotal(st.periodTally[1]), 4);
      check(G, '「行」の数', st.periodTally[1]['行']||0, 1);
      check(G, '「欠」の数', st.periodTally[1]['欠']||0, 1);
      check(G, 'ほかの学年は0', lessonHoursTotal(st.periodTally[2]), 0);
      const rows = listAbsentExtraDays(APR);
      check(G, '欠時のあった日の一覧', rows.map(x=>[x.m, x.d, x.g, x.absent]), [[4, 13, 1, [3]]]);
    });

    // 授業増の一覧: ユーザーが示した文(2026-12-23)と1文字も違わないこと。全角・半角も指定どおり
    {
      const X = [
        ['04-10',[1,2,3],'身体計測'], ['05-08',[1,2,3],'引き取り訓練'], ['05-29',[1,2,3],'体育祭準備'], ['06-26',[1,2,3],'TOKYO GLOBAL GATEWAY'],
        ['09-09',[2],'職場体験'], ['09-11',[2,3],'2年職場体験　⑥修学旅行(3年)'], ['09-18',[1,2,3],'生徒会役員選挙(15:00～)'], ['09-25',[1,2,3],''],
        ['10-02',[1],'自然体験教室(1)　3年生を送る会'], ['10-09',[1,2,3],'生徒総会'], ['01-29',[2],'校外学習']];
      withState(s=>{
        X.forEach(([md,gs,ev])=> setDay(s, (md<'04'?'2027-':'2026-')+md, r=>{ r.eventsAnnual = ev; gs.forEach(g=>{ r.periods['g'+g] = ['1','2','3','4','5','行']; }); }));
        s.extraReasons = {'2026-09-25':{g1:'後期　係・委員会決め', g2:'後期　係・委員会決め', g3:'後期　係・委員会決め'}};
      }, ()=> check(G, '授業増の一覧の文(ユーザーの例のとおり)', extraSentences(listExtraReasons(fiscalMonthList(2026))), [
        '・４月10日（金）は、全学年、身体計測のため１時間増。',
        '・５月８日（金）は、全学年、引き取り訓練のため１時間増。',
        '・５月29日（金）は、全学年、体育祭準備のため１時間増。',
        '・６月26日（金）は、全学年、TOKYO GLOBAL GATEWAYのため１時間増。',
        '・９月９日（水）、11日（金）は、第２学年、職場体験のため１時間増。',
        '・９月11日（金）は、第３学年、修学旅行のため１時間増。',
        '・９月18日（金）は、全学年、生徒会役員選挙のため１時間増。',
        '・９月25日（金）は、全学年、後期　係・委員会決めのため１時間増。',
        '・10月２日（金）は、第１学年、自然体験教室のため１時間増。',
        '・10月９日（金）は、全学年、生徒総会のため１時間増。',
        '・１月29日（金）は、第２学年、校外学習のため１時間増。']));
      withState(s=>{ setDay(s, '2026-04-10', r=>{ r.periods.g1 = ['1','2','3','4','5','6']; r.periods.g2 = ['1','2','3','4','5','欠']; r.periods.g3 = ['1','2','3','4','5','6']; }); },
        ()=> check(G, '授業増の一覧: 2つの学年・理由なし・「欠」は入れない', extraSentences(listExtraReasons(APR)), ['・４月10日（金）は、第１・３学年、【理由を入れてください】のため１時間増。']));
    }

    // 増加時数: 基本の時間割で水曜の⑥が空欄 → 水曜の⑥に授業を入れると1。「欠」や土曜は数えない
    withState(s=>{
      s.basePeriods = {1:['1','2','3','4','5','6'], 2:['1','2','3','4','5','6'], 3:['1','2','3','4','5',''], 4:['1','2','3','4','5','6'], 5:['1','2','3','4','5','6']};
      setDay(s, '2026-04-15', r=>{ r.periods.g2 = ['1','2','3','4','5','6']; }); // 水曜: ⑥が増加
      setDay(s, '2026-04-22', r=>{ r.periods.g2 = ['1','2','3','4','5','欠']; }); // 水曜: 「欠」は増加にしない
      setDay(s, '2026-04-18', r=>{ r.periods.g2 = ['1','2','3','4','',''];  }); // 土曜: 数えない
    }, ()=>{
      const st = computeStatsForRange(APR);
      check(G, '増加時数(水曜の⑥だけ)', [st.extraCount[1], st.extraCount[2], st.extraCount[3]], [0, 1, 0]);
      const rows = listAbsentExtraDays(APR).filter(x=>x.extra.length);
      check(G, '増加のあった日の一覧(何を入れたか)', rows.map(x=>[x.d, x.g, x.extra]), [[15, 2, [{idx:5, v:'6'}]]]);
    });

    // 授業日数: 何も入れていない4月は、土日と祝日(4/29 昭和の日)を除く平日の日数。
    // 土曜(4/11)を登校日にすると1日増え、平日(4/30)を登校日でなくすると1日減る(その学年だけ)
    withState(s=>{
      setDay(s, '2026-04-11', r=>{ r.schoolDay = {g1:true}; });
      setDay(s, '2026-04-30', r=>{ r.schoolDay = {g2:false}; });
    }, ()=>{
      const st = computeStatsForRange(APR);
      // 2026年4月: 平日22日(4/1 は水曜)− 4/29 = 21日
      check(G, '授業日数(1年は土曜を足して22、2年は1日減って20、3年は21)', [st.schoolDays[1], st.schoolDays[2], st.schoolDays[3]], [22, 20, 21]);
    });

    // 給食: ○の日だけ数える。宿泊行事などで「食べた日として数える」にチェックした日も足す
    withState(s=>{
      setDay(s, '2026-04-13', r=>{ r.lunch.g1 = '○'; });
      setDay(s, '2026-04-14', r=>{ r.lunch.g1 = '○'; });
      setDay(s, '2026-04-15', r=>{ r.lunch.g1 = '×'; });
      setDay(s, '2026-04-16', r=>{ r.lunch.g1 = '弁'; });
      s.mealCountOverrides = {'2026-04-16': {g1:true}};
    }, ()=>{
      const st = computeStatsForRange(APR);
      check(G, '給食実施日数(○の日)', st.lunchOn[1], 2);
      const ms = computeAnnualMealSummary();
      check(G, '年間の喫食数(○2日+チェックした1日)', ms.effMealCount[1], 3);
    });

    // 実績: 「道」「総」「学」「音」はその教科として数え、「1」〜「6」は教科を入れるまで「未入力」
    withState(s=>{
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['道','総','学','音','1','']; });
    }, ()=>{
      const t = tallyActuals('1-1', 1, APR);
      check(G, '実績: 記号から決まる教科', t.counts, {道徳:1, 総合:1, 特別活動:1, 音楽:1});
      check(G, '実績: 教科がまだ決まっていないコマ', t.unassigned, 1);
      check(G, '実績: 短い書き方(英→外国語、技家→技術家庭)', [normalizeSubject('英'), normalizeSubject('技家')], ['外国語', '技術家庭']);
    });

    // 教科の一覧(設定タブ「教科と標準時数」)を変えたとき(2026-12-10)
    // 教科以外の「キャリア」(記号「キ」、1年の標準時数10)を足す → 必要時数との比較に1行増え、教科の行からは「キ」の数を除く
    withState(s=>{
      s.subjects = defaultSubjects();
      s.subjects.push({name:'キャリア', kind:'その他', aliases:['キャ']});
      s.periodCodes = defaultPeriodCodes(); s.periodCodes.push({code:'キ', label:'', kind:'lesson', subject:'キャリア', style:''});
      s.requiredHours = defaultRequiredHours();
      s.requiredHours.g1['キャリア'] = 10;
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['キ','1','道','','','']; });
    }, ()=>{
      const t = computeStatsForRange(APR).periodTally[1];
      const rows = hoursComparisonRows(1).map(x=>[x.label, x.count(t), x.need]);
      check(G, '教科以外を足す: 必要時数との比較の行', rows, [
        ['道徳', 1, 35], ['総合', 0, 50], ['特別活動', 0, 35], ['キャリア', 1, 10],
        ['教科(国語〜外国語)', 1, 140+105+140+105+45+45+105+70+140]
      ]);
      check(G, '教科以外を足す: 実績で「キ」はキャリア、「キャ」もキャリア', [tallyActuals('1-1', 1, APR).counts, normalizeSubject('キャ')], [{キャリア:1, 道徳:1}, 'キャリア']);
    });
    // 「特別活動」の名前を「学活」に変える → 標準時数と、実績タブで入れた教科も新しい名前になる
    withState(s=>{
      s.actuals = {'2026-04-13': {'1-1': ['特別活動', null, null, null, null, null]}};
      s.classTimetables = {'1-1': {1: ['特別活動','','','','','']}};
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['1','学','','','','']; });
    }, ()=>{
      renameSubject('特別活動', '学活');
      check(G, '名前を変える: 標準時数', [state.requiredHours.g1['学活'], state.requiredHours.g1['特別活動']], [35, undefined]);
      check(G, '名前を変える: 実績で書き換えたコマと学級の時間割', [state.actuals['2026-04-13']['1-1'][0], state.classTimetables['1-1'][1][0]], ['学活', '学活']);
      check(G, '名前を変える: 記号「学」と短い書き方「特活」', [tallyActuals('1-1', 1, APR).counts, normalizeSubject('特活')], [{学活:2}, '学活']);
    });
    // 古いデータ(教科の一覧がない)は、学習指導要領の教科になる。数え方の決まりがある記号は、教科の記号にできない
    withState(s=>{
      delete s.subjects;
    }, ()=>{
      check(G, '古いデータは学習指導要領の教科', subjectNames(), ['国語','社会','数学','理科','音楽','美術','保健体育','技術家庭','外国語','道徳','総合','特別活動']);
    });

    // 授業の記号の表(2026-12-10)
    // 古いデータ(表がない)は、今までの「授業日課」の候補から作る。「弁」は外し、候補から消していた「行」も数え方のために入れる
    withState(s=>{
      delete s.periodCodes;
      s.presets.period = ['1','2','3','4','5','6','道','総','学','欠','●','○','音','弁','◎'];
      s.subjects = [{name:'国語', kind:'教科', code:'', aliases:[]}, {name:'道徳', kind:'その他', code:'道', aliases:[]}, {name:'キャリア', kind:'その他', code:'キ', aliases:[]}];
    }, ()=>{
      check(G, '古いデータ: 表の記号(弁を外し、行・キを足す)', state.periodCodes.map(p=>p.code), ['1','2','3','4','5','6','道','総','学','欠','●','○','音','◎','行','キ']);
      check(G, '古いデータ: 数え方', ['●','○','◎','行','欠','キ'].map(c=>periodKind(c)), ['lesson','lesson','lesson','event','absent','lesson']);
      check(G, '古いデータ: マスの候補も表と同じ', state.presets.period.join(','), state.periodCodes.map(p=>p.code).join(','));
    });
    // ○は●と同じく、実績で「教科が未入力」。「行」をふだん授業がないコマに入れると増加時数に数え、内訳にも出す
    withState(s=>{
      s.basePeriods = {1:['1','2','3','4','',''], 2:['1','2','3','4','5','6'], 3:['1','2','3','4','5','6'], 4:['1','2','3','4','5','6'], 5:['1','2','3','4','5','6']};
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['●','○','1','道','行','欠']; }); // 月曜: ⑤⑥はふだん授業がない
    }, ()=>{
      const st = computeStatsForRange(APR);
      check(G, '実績: ○も●も教科が未入力のコマ', tallyActuals('1-1', 1, APR).unassigned, 3);
      check(G, '授業時数の合計(●○1道=4。行・欠は入れない)', lessonHoursTotal(st.periodTally[1]), 4);
      check(G, '増加時数(⑤の「行」は数え、⑥の「欠」は数えない)と、うち行事', [st.extraCount[1], st.extraEventCount[1]], [1, 1]);
    });
    // 授業枠以外の行事(2026-12-10): 以前の {hours} は3学年とも同じ時数に。学年ごとの合計
    withState(s=>{ s.eventHourEntries = [{id:'x', label:'身体計測', hours:2}, {id:'y', label:'歯科検診', g1:1, g2:0, g3:3}]; }, ()=>{
      check(G, '授業枠以外の行事: 以前の時数を移す', state.eventHourEntries.map(e=>[e.g1,e.g2,e.g3]), [[2,2,2],[1,0,3]]);
      check(G, '授業枠以外の行事: 学年ごとの合計', [1,2,3].map(outsideEventHours), [3,2,5]);
    });
    // 授業枠以外の時数(2026-12-11): 種類ごと・学年ごとの合計(種類の並びは教科時数→その他の教科)
    withState(s=>{ s.extraHourEntries = [{kind:'総合', g1:2, g2:0, g3:1, note:'夏'}, {kind:'教科時数', g1:1}, {kind:'総合', g1:3}, {}]; }, ()=>{
      check(G, '授業枠以外の時数: 種類ごと', [1,2,3].map(g=>extraHoursByKind(g)), [[['教科時数',1],['総合',5]], [], [['総合',1]]]);
    });
    check(G, '過不足の書き方', [-12, 5, 0].map(overShortText), ['−12','＋5','±0']);
    // 行事の場所と時刻のかっこ書き(2026-12-10)
    check(G, '時刻・場所のかっこ書き', [
      eventNoteLabel({start:'13:30', end:'', monthly:true, annual:false}, {text:'体育館', monthly:true, annual:true}, 'monthly'),
      eventNoteLabel({start:'13:30', end:'', monthly:true, annual:false}, {text:'体育館', monthly:true, annual:true}, 'annual'),
      eventNoteLabel(null, null, 'monthly')], ['(13:30～・体育館)', '(体育館)', '']);
    // 教員のみの行事も、年間に載せるなら月間にも載る(2026-12-10)
    withState(s=>{ s.days['2026-05-01'] = {eventsTeacherOnlyAnnual:'職員研修'}; }, ()=>{
      const it = eventItemsOf(migrateDayRecord(state.days['2026-05-01']), getDayStatus(2026,5,1))[0];
      check(G, '教員のみ・年間の行事は月間にも', [it.annual, it.monthly, it.teacher], [true, true, true]);
    });
    // 年間予定表のExcel: 行の高さはどの日も同じ。入りきらない日は文字を小さくする(2026-12-23)
    withState(s=>{ s.days['2026-09-01'] = {eventsAnnual:'始業式\u3000身体計測\u3000避難訓練(引き渡し)\u3000学年保護者会\u3000部活動説明会'}; s.days['2026-09-08'] = {eventsAnnual:'研究発表会'}; }, ()=>{
      const {grid} = buildAnnualExportGrid(2026, 'teacher');
      const c = grid[2][17], rows = grid.slice(2, 33);
      check(G, '年間Excel: 行の高さは同じ・多い日だけ文字を小さく', [rows.every(r=>r.ht===ANNUAL_XLSX.ROW_H), c.runs[0].sz < 8, annualTextHeight(c.runs) <= ANNUAL_XLSX.ROW_H, c.runs.map(r=>r.text).join('').includes('部活動説明会'), !!grid[9][17].runs], [true, true, true, true, false]);
    });
    // 授業コマの変更の記録(2026-12-17)
    {
      const savedLog = [periodLogBase, periodLogSession, periodLogBy];
      withState(s=>{ const r = emptyDayRecord(); r.periods.g1 = ['1','2','3','4','5','6']; s.days['2026-09-01'] = r; }, ()=>{
        const set = (d,f,v)=> setFieldValue(d, f, v), short = ()=> state.periodLog.map(e=> e.bulk ? ['まとめて', e.bulk, e.d, e.d2] : [e.by, e.d, e.g, periodDiff(e.a, e.b)]);
        startPeriodLog('A', '見本');
        set('2026-09-01','g1p2','総'); recordPeriodChanges();
        set('2026-09-01','g1p3',''); set('2026-09-02','g2p1','行'); recordPeriodChanges(); recordPeriodChanges();
        check(G, '授業の記録: 同じ日は1件にまとまる', short(), [['見本','2026-09-01',1,[[1,'2','総'],[2,'3','']]], ['見本','2026-09-02',2,[[0,'','行']]]]);
        set('2026-09-02','g2p1',''); recordPeriodChanges();
        check(G, '授業の記録: 元に戻したら消える', short(), [['見本','2026-09-01',1,[[1,'2','総'],[2,'3','']]]]);
        startPeriodLog('B', '試験'); set('2026-09-01','g1p2','2'); recordPeriodChanges();
        check(G, '授業の記録: 別の編集は別の件・新しい順', short().map(x=>x[0]), ['試験','見本']);
        for(let d=1; d<=28; d++) [10,11].forEach(m=> [1,2,3].forEach(g=> set(dkey(2026,m,d), 'g'+g+'p1', '1')));
        recordPeriodChanges();
        check(G, '授業の記録: 大量の変更は1件', short()[0], ['まとめて', 168, '2026-10-01', '2026-11-28']);
        check(G, '授業の記録: 読み直しても残る', normalizePeriodLog(JSON.parse(JSON.stringify(state.periodLog))), state.periodLog);
      });
      [periodLogBase, periodLogSession, periodLogBy] = savedLog;
    }
    // 行事をほかの日へ動かす(2026-12-16): 時刻・場所・保護者来校も一緒に動き、先の行事の後ろに付く。Ctrl+Z 1回で両方の日が戻る
    withState(s=>{
      s.days['2026-09-01'] = {eventsAnnual:'始業式', eventsMonthly:'避難訓練', parentVisit:['避難訓練'], eventTimes:{'避難訓練':{start:'13:30', end:'', monthly:true, annual:false}}, eventPlaces:{'避難訓練':{text:'体育館', monthly:true, annual:false}}};
      s.days['2026-09-08'] = {eventsMonthly:'朝礼', eventsTeacherOnly:'研修'};
    }, ()=>{
      const items = key => eventItemsOf(migrateDayRecord(state.days[key]), getDayStatus(...key.split('-').map(Number)));
      const before = JSON.stringify(['2026-09-01','2026-09-08'].map(items)), undo = undoStack.length;
      const src = items('2026-09-01');
      const err = moveEventItem('2026-09-01', src, src.findIndex(x=>x.text==='避難訓練'), '2026-09-08');
      const it = items('2026-09-08')[2] || {};
      check(G, '行事を動かす: 元の日と先の日', [err, items('2026-09-01').map(x=>x.text), items('2026-09-08').map(x=>x.text)], ['', ['始業式'], ['朝礼','研修','避難訓練']]);
      check(G, '行事を動かす: 時刻・場所・保護者来校', [it.time && it.time.start, it.place && it.place.text, it.parent, it.annual], ['13:30', '体育館', true, false]);
      check(G, '行事を動かす: 元の日に時刻・場所が残らない', [state.days['2026-09-01'].eventTimes, state.days['2026-09-01'].eventPlaces, state.days['2026-09-01'].parentVisit], [{}, {}, []]);
      check(G, '行事を動かす: 元に戻す記録は1つ', undoStack.length - undo, 1);
      state.days = JSON.parse(undoStack.pop());
      check(G, '行事を動かす: 戻すと両方の日が元どおり', JSON.stringify(['2026-09-01','2026-09-08'].map(items)), before);
      // 動かす先に同じ名前があるとき・祝日の名前は、動かさない
      state.days['2026-09-08'].eventsMonthly = '避難訓練';
      const s2 = items('2026-09-01'), hol = items('2026-09-21');
      check(G, '行事を動かす: 同じ名前・祝日の名前は動かさない', [!!moveEventItem('2026-09-01', s2, 1, '2026-09-08'), items('2026-09-01').length, hol.length, !!moveEventItem('2026-09-21', hol, 0, '2026-09-08')], [true, 2, 1, true]);
    });
    // 前の版の数え方「教科として数える」('subject')は、「授業として数える」+ 教科 になる
    withState(s=>{ s.periodCodes = [{code:'道', kind:'subject', subject:'道徳'}, {code:'1', kind:'lesson'}]; }, ()=>{
      check(G, '前の版の「教科として数える」', state.periodCodes.map(p=>[p.code, p.kind, p.subject]), [['道','lesson','道徳'], ['1','lesson','']]);
      check(G, '教科が決まっている記号は「未入力」にしない', [isLessonCode('道'), isLessonCode('1')], [false, true]);
    });
    // 記号を足す・変える: 「◆」を「授業・小さく・説明あり」で足す。「公」を欠時に、「休」を数えないにする
    withState(s=>{
      s.periodCodes = defaultPeriodCodes();
      s.periodCodes.push({code:'◆', label:'特別日課', kind:'lesson', subject:'', style:'small'});
      s.periodCodes.push({code:'公', label:'', kind:'absent', subject:'', style:''});
      s.periodCodes.push({code:'休', label:'', kind:'none', subject:'', style:''});
      s.basePeriods = {1:['1','2','3','4','',''], 2:['1','2','3','4','5','6'], 3:['1','2','3','4','5','6'], 4:['1','2','3','4','5','6'], 5:['1','2','3','4','5','6']};
      setDay(s, '2026-04-13', r=>{ r.periods.g1 = ['◆','公','休','1','休','公']; });
    }, ()=>{
      const st = computeStatsForRange(APR);
      check(G, '足した記号: 合計(◆1=2)・欠時(公2)・増加(⑤休・⑥公は数えない)', [lessonHoursTotal(st.periodTally[1]), kindHoursTotal(st.periodTally[1],'absent'), st.extraCount[1]], [2, 2, 0]);
      check(G, '足した記号: 小さく・凡例', [isSmallCode('◆'), isSmallCode('1'), periodLegendText()], [true, false, '(●特別時間割　○学年時間割　◆特別日課)']);
      check(G, '足した記号: 欠時の一覧', listAbsentExtraDays(APR).map(x=>x.absent), [[1, 5]]);
      const n = replacePeriodCodeInData('◆', '◇');
      check(G, '記号を変える: 入力済みのマスも置き換える', [n, state.days['2026-04-13'].periods.g1[0]], [1, '◇']);
    });
  }

  // ===== 2. 見本データの集計の記録 =====
  function collectSnapshot(){
    const fy = state.meta.fiscalYear;
    const months = fiscalMonthList(fy);
    const ranges = {};
    months.forEach(m=> ranges[`${m.year}-${m.month}`] = [m]);
    ranges['1学期'] = getTermMonths(1); ranges['2学期'] = getTermMonths(2); ranges['3学期'] = getTermMonths(3);
    ranges['年間'] = months;
    const stats = {};
    Object.keys(ranges).forEach(k=>{ stats[k] = computeStatsForRange(ranges[k]); });
    const ms = computeAnnualMealSummary();
    const meals = { schoolDays: ms.schoolDays, effMealCount: ms.effMealCount, noLunchDays: ms.noLunchDays.map(x=>[x.key, x.grades]) };
    const absentExtra = listAbsentExtraDays(months).map(x=>[dkey(x.y,x.m,x.d), x.g, x.absent, x.extra.map(e=>[e.idx, e.v])]);
    const actuals = {};
    classList().forEach(c=>{ actuals[c.id] = tallyActuals(c.id, c.g, months); });
    // 教育課程編成タブの表の文字(全部の月にチェックを入れた形)。表の作りを変えたときも、数が変わっていないかを見るため
    const savedSel = statsSelMonths;
    statsSelMonths = months.map(m=>`${m.year}-${m.month}`);
    renderStats();
    const statsText = {};
    document.querySelectorAll('#statsWrap > .panel').forEach(p=>{
      const h = p.querySelector('h2'); statsText[h ? h.textContent : '?'] = p.textContent.replace(/\s+/g, ' ').trim();
    });
    statsSelMonths = savedSel;
    renderStats();
    return { stats, meals, absentExtra, actuals, statsText };
  }
  // 違うところを、場所の名前つきで並べる(多すぎると読めないので先頭だけ)
  function diffs(a, e, path, out){
    if(out.length >= 30) return out;
    if(a && e && typeof a==='object' && typeof e==='object'){
      const keys = [...new Set([...Object.keys(a), ...Object.keys(e)])];
      keys.forEach(k=> diffs(a[k], e[k], path ? `${path}.${k}` : k, out));
    } else if(typeof a==='string' && typeof e==='string' && a!==e && (a.length>80 || e.length>80)){
      // 長い文字(表の文字)は、はじめて違う所の前後だけを出す
      let i = 0; while(i<a.length && i<e.length && a[i]===e[i]) i++;
      const cut = t => (i>30?'…':'') + t.slice(Math.max(0,i-30), i+50) + '…';
      out.push(`${path}(${i}文字目から違う): 記録「${cut(e)}」 / 今「${cut(a)}」`);
    } else if(JSON.stringify(a) !== JSON.stringify(e)){
      out.push(`${path}: 記録 ${JSON.stringify(e)} / 今 ${JSON.stringify(a)}`);
    }
    return out;
  }
  function snapshotCases(snap){
    const G = '見本データの集計の記録';
    const exp = window.SCHOOL_EVENTS_EXPECTED;
    if(!exp){ results.push({group:G, name:'記録(tests/expected.js)が読めません', ok:false, detail:'「今の結果を正しい答えとして保存」で作ってください'}); return; }
    Object.keys(snap).forEach(part=>{
      const d = diffs(snap[part], exp[part], '', []);
      results.push({group:G, name:{stats:'集計(月・学期・年間)', meals:'給食', absentExtra:'欠時・増加のあった日', actuals:'実績(学級ごとの教科)', statsText:'教育課程編成タブの表の文字'}[part]||part,
        ok: d.length===0, detail: d.join('\n')});
    });
  }

  function show(snap){
    const ng = results.filter(r=>!r.ok).length;
    const box = document.createElement('div');
    box.id = 'checkResult';
    box.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:99999;width:560px;max-height:70vh;overflow:auto;background:#fff;border:3px solid '+(ng?'#c0392b':'#2e8b57')+';border-radius:10px;padding:12px 14px;font-size:13px;box-shadow:0 4px 18px rgba(0,0,0,.25);';
    let html = `<div style="font-size:16px;font-weight:bold;color:${ng?'#c0392b':'#2e8b57'}">計算の自動チェック: ${ng ? `${ng}件 合いません` : `すべて合っています(${results.length}件)`}</div>`;
    let last = '';
    results.forEach(r=>{
      if(r.group!==last){ html += `<div style="margin-top:8px;font-weight:bold;">${r.group}</div>`; last = r.group; }
      html += `<div style="color:${r.ok?'#2e8b57':'#c0392b'}">${r.ok?'○':'×'} ${escapeHtml(r.name)}</div>`;
      if(r.detail) html += `<pre style="white-space:pre-wrap;margin:2px 0 4px 16px;font-size:11.5px;color:#555;">${escapeHtml(r.detail)}</pre>`;
    });
    html += '<div style="margin-top:10px;display:flex;gap:8px;"><button id="checkSave">今の結果を正しい答えとして保存(expected.js)</button><button id="checkClose">閉じる</button></div>';
    html += '<div style="font-size:11.5px;color:#666;margin-top:4px;">保存は、わざと計算を変えて、結果を確かめたときだけ。書き出したファイルで tests/expected.js を置き換えます。</div>';
    box.innerHTML = html;
    document.body.appendChild(box);
    document.getElementById('checkClose').onclick = ()=> box.remove();
    document.getElementById('checkSave').onclick = ()=>{
      const text = '// 計算の自動チェックの答え(見本データの集計の記録)。tests/check.js の「今の結果を正しい答えとして保存」で作る。手で直さない\n'
        + 'window.SCHOOL_EVENTS_EXPECTED = ' + JSON.stringify(snap, null, 1) + ';\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], {type:'text/javascript'}));
      a.download = 'expected.js';
      document.body.appendChild(a); a.click(); a.remove();
    };
    window.CHECK_RESULTS = results; // 開発者が画面の外から見るため
  }

  window.runSchoolEventsCheck = function(){
    results.length = 0;
    try{ handCases(); } catch(e){ results.push({group:'手で答えを決めた例', name:'途中でエラー', ok:false, detail:String(e && e.stack || e)}); }
    let snap = null;
    try{ snap = collectSnapshot(); snapshotCases(snap); } catch(e){ results.push({group:'見本データの集計の記録', name:'途中でエラー', ok:false, detail:String(e && e.stack || e)}); }
    show(snap);
    return results;
  };
})();
