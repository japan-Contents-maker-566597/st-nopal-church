// 宗教法人 聖ノパル教会 共通スクリプト
// 1. 「更新」を10回連続で押した（または同一ページを10回連続リロードした）場合のみブラックアウト
// 2. 実際に書き込める掲示板（localStorage保存 + 特定ワード自動反応）

(function () {
  const CONSECUTIVE_KEY = "nopal_consecutive_reloads";
  const LAST_PATH_KEY = "nopal_last_path";
  const BBS_STORAGE_KEY = "nopal_bbs_posts_v1";
  const THRESHOLD = 10;

  const APOSTATE_ENTRIES = [
    { text: "2026/12/23 滝井祐樹　ご神体を侮辱したため粛清", target: true },
    { text: "2026/10/14 佐々木 翔太　聖樹の鉢を故意に破損したため粛清" },
    { text: "2026/08/03 中村 美咲　教典の持ち出しを図ったため粛清" },
    { text: "2026/05/19 小林 健二　集会の内容を外部へ漏洩したため粛清" },
    { text: "2026/02/11 渡辺 裕子　緑の証を捨てて離反したため粛清" },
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
    { text: "2022/11/03 森 康平　教団への疑念を周囲に吹聴したため粛清" },
    { text: "2022/06/27 池田 沙織　緑の戒律を破り続けたため粛清" },
    { text: "2021/10/19 橋本 徹　礼拝堂での祈りを拒絶したため粛清" },
    { text: "2021/03/12 石川 智子　ご神体を侮辱したため粛清" }
  ];

  function triggerBlackout() {
    document.body.classList.add("blackout-mode");
  }

  function buildListItems() {
    return APOSTATE_ENTRIES.map((item) => {
      const cls = item.target ? ' class="apostate-target"' : "";
      return `<li${cls}>${item.text}</li>`;
    }).join("");
  }

  function injectBlackoutScreen() {
    if (document.getElementById("blackout-screen")) return;
    const itemsHtml = buildListItems();
    const div = document.createElement("div");
    div.id = "blackout-screen";
    div.className = "blackout-screen";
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
        <a href="#" id="blackout-return">[ 通常のページへ戻る ]</a>
      </div>
    `;
    document.body.appendChild(div);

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

  function renderUserPosts(container) {
    const saved = JSON.parse(localStorage.getItem(BBS_STORAGE_KEY) || "[]");
    saved.forEach((post, idx) => {
      const num = 6 + idx;
      const hr = document.createElement("hr");
      hr.className = "heisei-hr";
      hr.style.margin = "10px 0";

      const entry = document.createElement("div");
      entry.className = "bbs-entry";
      entry.innerHTML = `
        <div class="bbs-header">${num} ：<span class="bbs-author">${escapeHtml(post.name)}</span>：${escapeHtml(post.time)}</div>
        <p class="bbs-text">${escapeHtml(post.body).replace(/\n/g, "<br>")}</p>
      `;
      container.appendChild(hr);
      container.appendChild(entry);
    });
  }

  function getAutoReply(bodyText) {
    if (/滝井|タッキー|たっきー/.test(bodyText)) {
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
    injectBlackoutScreen();

    // 通常のページ遷移ではカウントを0にリセットする。
    // 「更新」ボタン押下、または同一ページでの連続リロード時のみカウントを増やす。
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

    if (count >= THRESHOLD) {
      triggerBlackout();
    }

    // ページ内の [更新] / [掲示板を更新する] リンク
    document.querySelectorAll("[data-reload-trigger]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.setItem("nopal_via_reload_btn", "1");
        window.location.reload();
      });
    });

    // お問い合わせモーダル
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

    // 実際に書き込める掲示板
    const bbsContainer = document.getElementById("bbs-posts-list");
    const bbsForm = document.getElementById("bbs-dummy-form");
    if (bbsContainer && bbsForm) {
      renderUserPosts(bbsContainer);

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

        const num = 5 + saved.length;
        const hr = document.createElement("hr");
        hr.className = "heisei-hr";
        hr.style.margin = "10px 0";
        const entry = document.createElement("div");
        entry.className = "bbs-entry";
        entry.innerHTML = `
          <div class="bbs-header">${num} ：<span class="bbs-author">${escapeHtml(newPost.name)}</span>：${escapeHtml(newPost.time)}</div>
          <p class="bbs-text">${escapeHtml(newPost.body).replace(/\n/g, "<br>")}</p>
        `;
        bbsContainer.appendChild(hr);
        bbsContainer.appendChild(entry);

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

            const replyNum = 5 + currentSaved.length;
            const rHr = document.createElement("hr");
            rHr.className = "heisei-hr";
            rHr.style.margin = "10px 0";
            const rEntry = document.createElement("div");
            rEntry.className = "bbs-entry";
            rEntry.innerHTML = `
              <div class="bbs-header">${replyNum} ：<span class="bbs-author">${escapeHtml(replyPost.name)}</span>：${escapeHtml(replyPost.time)}</div>
              <p class="bbs-text">${escapeHtml(replyPost.body).replace(/\n/g, "<br>")}</p>
            `;
            bbsContainer.appendChild(rHr);
            bbsContainer.appendChild(rEntry);
          }, 1200);
        }
      });
    }
  });
})();
