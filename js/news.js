/* =========================================================
   更新履歴
   ========================================================= */

(() => {

    const NEWS_URL = "/data/news.json";

    const DISPLAY_LIMIT = 5;
    const NEW_DAYS = 7;

    const CATEGORIES = {
        WEBSITE: "ホームページ",
        RIKEI: "理系検定",
        NON_GENRE: "ノンジャンル検定",
        YOUTUBE: "YouTube",
        OTHER: "その他"
    };

    let allNews = [];
    let selectedCategory = "ALL";

    /* =====================================================
       JSON読み込み
       ===================================================== */

    async function loadNews() {

        const container =
            document.getElementById("news-list");

        if (!container) return;

        try {

            const response = await fetch(NEWS_URL, {
                cache: "no-cache"
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid news JSON");
            }

            allNews = data.filter(item =>
                item &&
                typeof item.date === "string" &&
                typeof item.title === "string" &&
                Number.isFinite(Date.parse(item.date))
            );

            // 更新日が新しい順
            allNews.sort((a, b) => {

                const dateDiff =
                    Date.parse(b.date) - Date.parse(a.date);

                if (dateDiff !== 0) {
                    return dateDiff;
                }

                return Number(b.id) - Number(a.id);

            });

            setupFilter();
            updateNews();

        } catch (error) {

            console.error("News:", error);

            showMessage(
                container,
                "更新履歴を取得できませんでした。"
            );

        }

    }

    /* =====================================================
       カテゴリーフィルター
       ===================================================== */

    function setupFilter() {

        const filter =
            document.getElementById("news-filter");

        if (!filter) return;

        const buttons =
            filter.querySelectorAll(".news-filter-button");

        buttons.forEach(button => {

            button.addEventListener("click", () => {

                selectedCategory =
                    button.dataset.category;

                buttons.forEach(item => {

                    const active = item === button;

                    item.classList.toggle(
                        "active",
                        active
                    );

                    item.setAttribute(
                        "aria-pressed",
                        String(active)
                    );

                });

                updateNews();

            });

        });

    }

    /* =====================================================
       表示内容の更新
       ===================================================== */

    function updateNews() {

        const container =
            document.getElementById("news-list");

        if (!container) return;

        // カテゴリーで絞り込み
        const filteredNews =
            selectedCategory === "ALL"
                ? allNews
                : allNews.filter(item =>
                    getCategory(item.category)
                    === selectedCategory
                );

        // トップページでは最新5件
        const limit =
            container.dataset.limit === "all"
                ? filteredNews.length
                : DISPLAY_LIMIT;

        const displayNews =
            filteredNews.slice(0, limit);

        renderNews(container, displayNews);

        // 件数表示
        const count =
            document.getElementById("news-count");

        if (count) {

            count.textContent =
                `${filteredNews.length} 件の更新履歴`;

        }

    }

    /* =====================================================
       更新履歴の描画
       ===================================================== */

    function renderNews(container, news) {

        container.replaceChildren();

        if (news.length === 0) {

            showMessage(
                container,
                "該当する更新履歴はありません。"
            );

            return;

        }

        news.forEach(item => {

            const article =
                document.createElement("article");

            article.className = "news-item";

            // 日付・カテゴリー
            const meta =
                document.createElement("div");

            meta.className = "news-meta";

            // 更新日
            const date =
                document.createElement("time");

            date.className = "news-date";
            date.dateTime = item.date;
            date.textContent =
                item.date.replace(/-/g, ".");

            // カテゴリー
            const category =
                document.createElement("span");

            category.className = "news-category";

            category.dataset.category =
                getCategory(item.category);

            category.textContent =
                CATEGORIES[category.dataset.category];

            meta.append(date, category);

            // NEWマーク
            if (isNew(item.date)) {

                const badge =
                    document.createElement("span");

                badge.className = "news-new";
                badge.textContent = "NEW";

                meta.append(badge);

            }

            article.append(meta);

            // タイトル
            const title =
                document.createElement("h3");

            title.className = "news-title";
            title.textContent = item.title;

            article.append(title);

            // 詳細説明
            if (
                typeof item.description === "string" &&
                item.description.trim()
            ) {

                const description =
                    document.createElement("p");

                description.className =
                    "news-description";

                description.textContent =
                    item.description;

                article.append(description);

            }

            // 関連ページへのリンク
            if (
                typeof item.url === "string" &&
                item.url.trim()
            ) {

                try {

                    const url = new URL(
                        item.url,
                        window.location.origin
                    );

                    if (
                        ["http:", "https:"]
                            .includes(url.protocol)
                    ) {

                        const link =
                            document.createElement("a");

                        link.className = "news-link";
                        link.href = url.href;

                        link.textContent =
                            "関連ページを見る →";

                        article.append(link);

                    }

                } catch (error) {

                    console.warn(
                        "Invalid news URL:",
                        item.url
                    );

                }

            }

            container.append(article);

        });

    }

    /* =====================================================
       カテゴリー取得
       ===================================================== */

    function getCategory(category) {

        return Object.hasOwn(CATEGORIES, category)
            ? category
            : "OTHER";

    }

    /* =====================================================
       NEW判定（日本時間）
       ===================================================== */

    function isNew(dateString) {

        const todayString =
            new Intl.DateTimeFormat("sv-SE", {

                timeZone: "Asia/Tokyo",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"

            }).format(new Date());

        const today = Date.parse(todayString);
        const published = Date.parse(dateString);

        const days =
            (today - published) / 86400000;

        return days >= 0 && days < NEW_DAYS;

    }

    /* =====================================================
       メッセージ表示
       ===================================================== */

    function showMessage(container, message) {

        const status =
            document.createElement("p");

        status.className = "news-status";
        status.textContent = message;

        container.replaceChildren(status);

    }

    loadNews();

})();