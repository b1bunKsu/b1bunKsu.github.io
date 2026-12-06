/* =========================================================
   アクセスカウンター
   ========================================================= */

(() => {

    const API_URL =
        "https://b1bun-access-counter-api.b1bunksu.workers.dev/";

    const VISITOR_KEY = "b1bun_visitor_id";

    const DIGITS = 6;

    /* =====================================================
       訪問者IDの取得・生成
       ===================================================== */

    function getVisitorId() {

        let visitorId = localStorage.getItem(VISITOR_KEY);

        if (!visitorId) {

            visitorId = crypto.randomUUID();

            localStorage.setItem(
                VISITOR_KEY,
                visitorId
            );

        }

        return visitorId;

    }

    /* =====================================================
       アクセス数の取得・加算
       ===================================================== */

    async function loadCounter() {

        const container =
            document.getElementById("access-counter");

        if (!container) return;

        try {

            let visitorId = null;

            try {

                visitorId = getVisitorId();

            } catch (error) {

                console.warn(
                    "訪問者IDを保存できませんでした。",
                    error
                );

            }

            // トップページのみアクセス数を加算
            // その他のページでは現在の数値を取得
            const isHome =
                window.location.pathname === "/" ||
                window.location.pathname === "/index.html";

            // 本番環境以外では加算しない
            const isProduction =
                window.location.origin ===
                "https://b1bunksu.github.io";

            const shouldCount =
                isHome && isProduction && visitorId;

            let response;

            if (shouldCount) {

                response = await fetch(API_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        visitorId
                    }),

                    cache: "no-store"

                });

            } else {

                response = await fetch(API_URL, {

                    method: "GET",
                    cache: "no-store"

                });

            }

            if (!response.ok) {

                throw new Error(
                    `HTTP ${response.status}`
                );

            }

            const data = await response.json();

            if (
                !data.success ||
                !Number.isSafeInteger(data.count) ||
                data.count < 0
            ) {

                throw new Error("Invalid counter response");

            }

            renderCounter(container, data.count);

        } catch (error) {

            console.error("Access counter:", error);

            renderCounter(container, null);

        }

    }

    /* =====================================================
       カウンターの描画
       ===================================================== */

    function renderCounter(container, count) {

        const value = count === null
            ? "-".repeat(DIGITS)
            : String(count).padStart(DIGITS, "0");

        container.replaceChildren();

        for (const character of value) {

            const digit = document.createElement("span");

            digit.className = "counter-digit";
            digit.textContent = character;

            digit.setAttribute("aria-hidden", "true");

            container.append(digit);

        }

        container.setAttribute(
            "aria-label",
            count === null
                ? "アクセス数を取得できませんでした"
                : `累計アクセス数 ${count.toLocaleString("ja-JP")} 回`
        );

    }

    loadCounter();

})();