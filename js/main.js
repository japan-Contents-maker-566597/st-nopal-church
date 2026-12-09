// 宗教法人 聖ノパル教会 共通スクリプト
// 1. 「更新」を7回連続で押すとブラックアウト（永井文人・吉川明聖が載った裏名簿）
// 2. さらに8回目以降の更新で「滝井祐樹」がリアルタイム追加される2段階ギミック
// 3. 50件の伏線入り掲示板（#1トップにヒント配置）＋書き込み機能

(function () {
  const CONSECUTIVE_KEY = "nopal_consecutive_reloads";
  const LAST_PATH_KEY = "nopal_last_path";
  const BBS_STORAGE_KEY = "nopal_bbs_posts_v3";
  const THRESHOLD_STAGE1 = 7;
  const THRESHOLD_STAGE2 = 8;

  const TAKII_ENTRY = {
    text: "2026/12/23 滝井祐樹　教祖の娘への不敬・冒涜により粛清",
    target: true
  };

  const APOSTATE_ENTRIES_BEFORE = [
    { text: "2025/11/28 伊藤 誠　ご神体への不敬な発言を繰り返したため粛清" },
    { text: "2025/09/07 斎藤 達也　北北東の祭壇を汚したため粛清" },
    { text: "2025/06/15 加藤 綾乃　教祖の御言葉を虚偽と断じたため粛清" },
    { text: "2025/03/22 山田 隆志　入信の誓約を破棄したため粛清" },
    { text: "2024/12/09 吉田 麻衣　巫女の舞を嘲笑したため粛清" },
    { text: "2024/09/30 松本 浩二　教団の指導に従わず背信したため粛清" },
    { text: "2024/07/18 井上 直樹　サボテンの棘を疎み侮蔑したため粛清" },
    { text: "2024/04/05 木村 真由美　無断で脱会を宣言したため粛清" },
    { text: "2023/12/14 林 雄太　御神体の眼鏡を揶揄したため粛清" },
    { text: "2023/08/21 清水 恵子　聖なる教えを冒涜したため粛清" },
    { text: "2023/04/10 山崎 大輔　背信行為を隠し通そうとしたため粛清" },
    { text: "2022/11/03 森 康平　教団への疑念を周囲に吹聴したため粛清" }
  ];

  const APOSTATE_ENTRIES_TARGETS = [
    { text: "2026/12/23 吉川明成　教義の秘密を漏洩しようとしたため粛清", target: true },
    { text: "2026/12/23 永井文人　ご神体を侮辱したため粛清", target: true }
  ];

  const APOSTATE_ENTRIES_AFTER = [
    { text: "2026/10/14 佐々木 翔太　聖樹の鉢を故意に破損したため粛清" },
    { text: "2026/08/03 中村 美咲　教典の持ち出しを図ったため粛清" },
    { text: "2026/05/19 小林 健二　集会の内容を外部へ漏洩したため粛清" },
    { text: "2026/02/11 渡辺 裕子　緑の証を捨てて離反したため粛清" },
    { text: "2022/06/27 池田 沙織　緑の戒律を破り続けたため粛清" },
    { text: "2021/10/19 橋本 徹　礼拝堂での祈りを拒絶したため粛清" }
  ];

  // 50件のリアル＆伏線入り掲示板スレッド（★#1トップに更新7回ヒント）
  const INITIAL_BBS_POSTS = [
    { name: "通りすがり", time: "2026/10/01(木) 23:41:09", body: "【注意】なんかここ、「更新」を7回連続で押すと画面が真っ黒になって裏の名簿みたいなの出ない？さっき試したら怖すぎてすぐ閉じたわ…" },
    { name: "名無しの羊", time: "2026/10/02(金) 19:12:03", body: ">>1 え、ほんとですか？今月も穏やかに過ごしましょう。" },
    { name: "都内在住・M子", time: "2026/10/03(土) 22:41:18", body: "先月から部屋の「北北東」にウチワサボテンを置き始めました。まだ小さいですが、空気が澄んだ気がします。" },
    { name: "杉並の信徒", time: "2026/10/04(日) 08:15:44", body: ">>3 おめでとうございます！最初は1体でも十分ですが、増えるとさらに安心感がありますよ。" },
    { name: "会社員・K", time: "2026/10/05(月) 21:03:29", body: "明日から出張なので、緑色のネクタイピンを買いました。身につけていると落ち着きますね。" },
    { name: "世田谷の主婦", time: "2026/10/07(水) 11:30:12", body: "先日初めて渋谷の本部へ伺いましたが、駅からは少し歩きますね。住宅街の中で静かなところでした。" },
    { name: "通りすがり", time: "2026/10/08(木) 17:52:01", body: "なんかここ、外から見ると普通の民家というか古い事務所っぽくて最初通り過ぎたｗ" },
    { name: "古参信徒", time: "2026/10/10(土) 23:18:55", body: "派手な建物にする必要はないと代表（マテオ様）も仰っていますからね。" },
    { name: "初心者です", time: "2026/10/12(月) 14:22:09", body: "質問なのですが、サボテンの種類は何でもいいのでしょうか？100円ショップのミニサボテンでも大丈夫ですか？" },
    { name: "広報管理室 ★", time: "2026/10/12(月) 16:05:31", body: ">>9 どのようなサボテンでも大切にお育ていただければ問題ございませんが、可能であれば丸みのある「ウチワサボテン（ノパル）」をおすすめしております。" },
    { name: "初心者です", time: "2026/10/12(月) 19:44:10", body: ">>10 丁寧なお返事ありがとうございます！週末に園芸店で探してみます。" },
    { name: "都内在住・M子", time: "2026/10/15(木) 20:11:37", body: "ウチワサボテン、気づいたら3体目になりました…笑 部屋の空気が全然違います。" },
    { name: "めぐみ", time: "2026/10/18(日) 09:05:12", body: "機関誌『みどりの風』第42号、郵送で届きました！今回の特集も読み応えありました。" },
    { name: "渋谷区民", time: "2026/10/20(火) 22:34:48", body: "代表の昔の日記ブログ、久々に読み返してるけど1998年のメキシコ記事から急に入り込み方がすごいよね。" },
    { name: "古参信徒", time: "2026/10/21(水) 00:19:04", body: ">>14 テピートの話ですね。2013年に再訪されてから、黒の蠟燭の話が増えて少し驚いた記憶があります。" },
    { name: "会社員・K", time: "2026/10/23(金) 18:40:22", body: "最近、職場の飲み会でもつい緑色の小物を探してしまいます。ハンカチとかスマホケースとか。" },
    { name: "名無しの羊", time: "2026/10/25(日) 13:12:59", body: "11月の月例清掃、参加される方いますか？午前9時集合ですよね。" },
    { name: "杉並の信徒", time: "2026/10/26(月) 07:50:15", body: ">>17 参加予定です！境内の落ち葉がすごい時期なので軍手持っていきます。" },
    { name: "青年部ウォッチャー", time: "2026/10/28(水) 23:02:41", body: "青年部を取り仕切ってる代表のお嬢さん、普段は普通の会社員なんだってね。すごく親身に相談に乗ってくれる綺麗な方らしい。" },
    { name: "渋谷区民", time: "2026/10/29(木) 01:14:33", body: ">>19 そうそう、すごく気さくな方ですよ。いつも緑の小物を身につけていて素敵です。" },
    { name: "通りすがり", time: "2026/10/31(土) 21:45:10", body: "ここって本当にお金取られないの？怪しい壺とか買わされない？" },
    { name: "古参信徒", time: "2026/11/01(日) 10:20:05", body: ">>21 物品販売はありませんよ。強いて言えばお供えのお酒とかをたまに持っていく人がいるくらいです。" },
    { name: "メキシコ好き", time: "2026/11/03(火) 16:33:27", body: "オフレンダ（お供え）にテキーラと煙草って、本場のサンタ・ムエルテ信仰そのままで渋いですよね。" },
    { name: "初心者です", time: "2026/11/05(木) 20:08:19", body: ">>23 えっ、テキーラをお供えするんですか！？飲んじゃダメなんですか？" },
    { name: "広報管理室 ★", time: "2026/11/06(金) 09:30:00", body: ">>24 特別な祈願の折には、祭壇にお供えしたあとで感謝とともにいただくこともございます。" },
    { name: "都内在住・M子", time: "2026/11/08(日) 23:51:12", body: "北北東のサボテン、ついに5体目になりました！インスタにも載せようかな〜笑" },
    { name: "めぐみ", time: "2026/11/10(火) 12:15:44", body: ">>26 5体すごい！私の友達も最近「北北東に置いた」ってストーリー上げてました。" },
    { name: "匿名希望", time: "2026/11/12(木) 22:05:51", body: "ちょっと相談なのですが、職場の同僚に「サボテンだけは生理的に無理、可愛くもないし意味がわからない」と公言している人がいて、話を聞くたびに少し心が痛みます。" },
    { name: "杉並の信徒", time: "2026/11/13(金) 08:44:19", body: ">>28 わあ…それは少し心配ですね。無理に勧めると余計に反発されることもありますし。" },
    { name: "広報管理室 ★", time: "2026/11/13(金) 10:12:33", body: ">>28 サボテンの棘を見て苛立ちを覚えるのは、まだ心の調和が整っていない兆候でございます。無理に説得せず、静かに見守って差し上げてください。" },
    { name: "名無しの羊", time: "2026/11/15(日) 19:27:08", body: "礼拝室の御神体、久しぶりに拝見したけどあの黒いサングラスがやっぱり独特の存在感あるよね。" },
    { name: "会社員・K", time: "2026/11/16(月) 21:55:30", body: ">>31 あの眼鏡、東京のブランドのやつに似てますよね。お揃いのを買ってる青年部の人もいるとか。" },
    { name: "匿名希望", time: "2026/11/18(水) 18:10:42", body: "本部の特別集会で配られた栞に、可愛いサボテンのスタンプが押してありました。あれって信徒の証ですか？" },
    { name: "渋谷区民", time: "2026/11/18(水) 20:04:11", body: ">>33 そうですよ！あと赤い文字で書かれた短いお札（メモ）を受け取った人は、近々大きな転機が訪れるそうです。" },
    { name: "めぐみ", time: "2026/11/20(金) 22:30:19", body: "最近TikTokでサボテンダンスみたいなの流行ってません？うちの同期の子もバッグにサボテンつけて踊ってて笑ったｗ" },
    { name: "青年部ウォッチャー", time: "2026/11/21(土) 00:48:03", body: ">>35 なんか教団の巫女さんの絵も緑だから、そういうのに影響されてるのかと思ってました。" },
    { name: "メキシコ好き", time: "2026/11/22(日) 15:19:55", body: "今年の12月23日はアステカの52年周期の『審判の日（再生の儀）』にあたる日なんですよね。大きな祈願があるのかな。" },
    { name: "古参信徒", time: "2026/11/23(月) 23:41:28", body: ">>37 詳しくは機関誌にも載らないですが、青年部の方々が12月23日に向けて大勢での祈願を準備されているようです。" },
    { name: "通りすがり", time: "2026/11/24(火) 02:11:09", body: "さっき代表のブログの2013年の記事読んだんだけど、急に怖くない？「土へお還しする」って何のこと？" },
    { name: "名無しの羊", time: "2026/11/24(火) 11:03:45", body: ">>39 宗教的な比喩ですよ。心が穏やかになるっていう意味だと思います。" },
    { name: "匿名希望", time: "2026/11/25(水) 21:38:17", body: ">>28の同僚の件、先日青年部のリーダーの方に相談したら「12月23日の集まりにその方も誘ってみては」と言われました。" },
    { name: "渋谷区民", time: "2026/11/26(木) 01:22:50", body: ">>41 へえ、親切ですね！ちなみにその時って席順とか決まってるんですか？" },
    { name: "匿名希望", time: "2026/11/26(木) 19:05:14", body: ">>42 はい、初めての方は落ち着けるように「一番奥の席」に案内する決まりになっているみたいです。" },
    { name: "メキシコ好き", time: "2026/11/27(金) 23:14:02", body: "一番奥の席って、祭壇でいう特等席ですね。そこでテキーラを酌み交わすのかな。" },
    { name: "会社員・K", time: "2026/11/28(土) 10:40:33", body: "12月に入ったら、いよいよ年末ですね。緑のアイテムとサボテンのストラップ忘れないようにしないと。" },
    { name: "都内在住・M子", time: "2026/11/28(土) 22:18:49", body: "私も緑のニット買いました！年末の忘年会もそれで行く予定です〜！" },
    { name: "初心者です", time: "2026/11/29(日) 14:55:21", body: "ウチワサボテン買ってきました！名前が「ノパル」っていうんですね。かわいい。" },
    { name: "古参信徒", time: "2026/11/29(日) 21:12:07", body: ">>47 大切にしてあげてくださいね。決して疎んだりせず、愛でてあげることが一番です。" },
    { name: "匿名希望", time: "2026/11/30(月) 08:31:40", body: "今日、御神体と同じ黒のサングラスが届きました。これを掛けて年末の会に参加します。" },
    { name: "通りすがり", time: "2026/11/30(月) 22:17:52", body: "setlog（セットログ）にもみんな結構サボテンの写真載せてるよね。今流行ってるのかな？" }
  ];

  function triggerBlackout() {
    document.body.classList.add("blackout-mode");
  }

  function buildListItems(includeTakii) {
    const targets = includeTakii ? [TAKII_ENTRY, ...APOSTATE_ENTRIES_TARGETS] : APOSTATE_ENTRIES_TARGETS;
    const list = [...APOSTATE_ENTRIES_BEFORE, ...targets, ...APOSTATE_ENTRIES_AFTER];
    return list.map((item) => {
      const cls = item.target ? ' class="apostate-target"' : "";
      return `<li${cls}>${item.text}</li>`;
    }).join("");
  }

  function injectBlackoutScreen(includeTakii) {
    let div = document.getElementById("blackout-screen");
    if (!div) {
      div = document.createElement("div");
      div.id = "blackout-screen";
      div.className = "blackout-screen";
      document.body.appendChild(div);
    }
    const itemsHtml = buildListItems(includeTakii);
    div.innerHTML = `
      <h1 class="blackout-title">背 信 者 記 録</h1>
      <p style="font-size: 13px; color: #aa1111; margin: 0 0 10px;">
        教祖の教えに背き、聖樹ノパルを冒涜した者の粛清記録
      </p>
      <div class="apostate-viewport">
        <div class="apostate-scroll-track">
          <ul class="apostate-list">${itemsHtml}</ul>
          <ul class="apostate-list" aria-hidden="true">${itemsHtml}</ul>
        </div>
      </div>
      <div class="blackout-reset">
        <a href="#" id="blackout-reload-next">[ 更新する ]</a>
        &nbsp;&nbsp;
        <a href="#" id="blackout-return">[ 通常のページへ戻る ]</a>
      </div>
    `;

    const reloadNext = document.getElementById("blackout-reload-next");
    if (reloadNext) {
      reloadNext.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.setItem("nopal_via_reload_btn", "1");
        window.location.reload();
      });
    }

    const resetLink = document.getElementById("blackout-return");
    if (resetLink) {
      resetLink.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.setItem(CONSECUTIVE_KEY, "0");
        document.body.classList.remove("blackout-mode");
      });
    }
  }

  function isBrowserReload() {
    try {
      const nav = performance.getEntriesByType("navigation");
      if (nav && nav.length > 0) {
        return nav[0].type === "reload";
      }
    } catch (e) {}
    return false;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatNow() {
    const d = new Date();
    const days = ["日", "月", "火", "水", "木", "金", "土"];
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}(${days[d.getDay()]}) ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function appendPostElement(container, num, post, addDivider) {
    if (addDivider) {
      const hr = document.createElement("hr");
      hr.className = "heisei-hr";
      hr.style.margin = "10px 0";
      container.appendChild(hr);
    }
    const entry = document.createElement("div");
    entry.className = "bbs-entry";
    entry.innerHTML = `
      <div class="bbs-header">${num} ：<span class="bbs-author">${escapeHtml(post.name)}</span>：${escapeHtml(post.time)}</div>
      <p class="bbs-text">${escapeHtml(post.body).replace(/\n/g, "<br>")}</p>
    `;
    container.appendChild(entry);
  }

  function renderAllBbsPosts(container) {
    INITIAL_BBS_POSTS.forEach((post, idx) => {
      appendPostElement(container, idx + 1, post, idx > 0);
    });
    const saved = JSON.parse(localStorage.getItem(BBS_STORAGE_KEY) || "[]");
    saved.forEach((post, idx) => {
      appendPostElement(container, INITIAL_BBS_POSTS.length + idx + 1, post, true);
    });
  }

  function getAutoReply(bodyText) {
    if (/滝井|タッキー|たっきー|文人|あやと|明成|めいせい/.test(bodyText)) {
      return "そのお名前について、これ以上お調べになるのはお控えください。すでに記録は処理済みでございます。";
    }
    if (/ノパる|のぱる|粛清|殺|毒/.test(bodyText)) {
      return "不穏な言葉が検知されました。メキシコ本山の戒律を軽々しく口にすることは禁じられております。";
    }
    if (/テキーラ|酒|タバコ|煙草/.test(bodyText)) {
      return "古式の供物（オフレンダ）にご関心をお寄せいただきありがとうございます。礼拝堂では所定の作法にてお取り扱いしております。";
    }
    if (/緑|みどり|ミドリ|優希|ゆうき/.test(bodyText)) {
      return "緑の品を身につけ、静かな心でお過ごしください。すべては聖樹のお導きのままに。";
    }
    return null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const currentPath = window.location.pathname;
    const lastPath = sessionStorage.getItem(LAST_PATH_KEY);
    const viaButton = sessionStorage.getItem("nopal_via_reload_btn") === "1";
    sessionStorage.removeItem("nopal_via_reload_btn");

    let count = parseInt(sessionStorage.getItem(CONSECUTIVE_KEY) || "0", 10);

    if (lastPath === currentPath && (viaButton || isBrowserReload())) {
      count += 1;
    } else {
      count = 0;
    }

    sessionStorage.setItem(LAST_PATH_KEY, currentPath);
    sessionStorage.setItem(CONSECUTIVE_KEY, String(count));

    const includeTakii = count >= THRESHOLD_STAGE2;
    injectBlackoutScreen(includeTakii);

    if (count >= THRESHOLD_STAGE1) {
      triggerBlackout();
    }

    document.querySelectorAll("[data-reload-trigger]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.setItem("nopal_via_reload_btn", "1");
        window.location.reload();
      });
    });

    const modal = document.getElementById("cult-modal");
    const modalClose = document.getElementById("cult-modal-close");
    if (modal && modalClose) {
      document.querySelectorAll("[data-cult-modal]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          modal.classList.add("open");
        });
      });
      modalClose.addEventListener("click", () => modal.classList.remove("open"));
    }

    // 入信事前アンケート
    const intakeForm = document.getElementById("intake-survey-form");
    const intakeResult = document.getElementById("intake-result");
    if (intakeForm && intakeResult) {
      intakeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const selected = intakeForm.querySelector('input[name="cactus_feeling"]:checked');
        const val = selected ? selected.value : "like";
        intakeResult.style.display = "block";
        if (val === "hate") {
          intakeResult.style.borderColor = "#990000";
          intakeResult.style.backgroundColor = "#fff5f5";
          intakeResult.style.color = "#880000";
          intakeResult.innerHTML =
            "<strong>【受付完了】</strong><br>ご回答ありがとうございます。お住まいの地域および現在の状況を確認いたしました。<strong>近々、青年部の案内人が直接詳細をお伺いに参ります</strong>ので、そのままお待ちください。";
        } else {
          intakeResult.style.borderColor = "#2b5736";
          intakeResult.style.backgroundColor = "#f4f7f2";
          intakeResult.style.color = "#183a21";
          intakeResult.innerHTML =
            "<strong>【受付完了】</strong><br>ご回答ありがとうございます。身の回りの「緑の品」を大切にしながら、穏やかな日々をお過ごしください。";
        }
      });
    }

    // 掲示板
    const bbsContainer = document.getElementById("bbs-posts-list");
    const bbsForm = document.getElementById("bbs-dummy-form");
    if (bbsContainer && bbsForm) {
      renderAllBbsPosts(bbsContainer);

      bbsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("bbs-name-input");
        const bodyInput = document.getElementById("bbs-body-input");
        const name = (nameInput.value || "").trim() || "名無しの迷える羊";
        const body = (bodyInput.value || "").trim();
        if (!body) {
          alert("本文を入力してください。");
          return;
        }

        const saved = JSON.parse(localStorage.getItem(BBS_STORAGE_KEY) || "[]");
        const newPost = { name, body, time: formatNow() };
        saved.push(newPost);
        localStorage.setItem(BBS_STORAGE_KEY, JSON.stringify(saved));

        const num = INITIAL_BBS_POSTS.length + saved.length;
        appendPostElement(bbsContainer, num, newPost, true);

        nameInput.value = "";
        bodyInput.value = "";

        const autoReply = getAutoReply(body);
        if (autoReply) {
          setTimeout(() => {
            const currentSaved = JSON.parse(localStorage.getItem(BBS_STORAGE_KEY) || "[]");
            const replyPost = {
              name: "広報管理室 ★",
              body: `>>${num}\n${autoReply}`,
              time: formatNow()
            };
            currentSaved.push(replyPost);
            localStorage.setItem(BBS_STORAGE_KEY, JSON.stringify(currentSaved));

            const replyNum = INITIAL_BBS_POSTS.length + currentSaved.length;
            appendPostElement(bbsContainer, replyNum, replyPost, true);
          }, 1200);
        }
      });
    }
  });
})();
