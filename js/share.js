/* =========================================================
   シェア機能
   ========================================================= */

(() => {

    const SHARE_URL = "https://b1bunksu.github.io/";

    const SHARE_TITLE = "びぶのホームページ";

    const SHARE_TEXT =
        "自作ゲームや趣味の活動を紹介しています！";

    const nativeButton =
        document.getElementById("share-native");

    const xButton =
        document.getElementById("share-x");

    const copyButton =
        document.getElementById("share-copy");

    const copyLabel =
        document.getElementById("share-copy-label");

    const status =
        document.getElementById("share-status");

    let resetTimer;

    /* =====================================================
       URLコピー
       ===================================================== */

    async function copyUrl() {

        try {

            await navigator.clipboard.writeText(SHARE_URL);

            copyLabel.textContent = "コピーしました！";

            copyButton.classList.add("copied");

            status.textContent = "URLをコピーしました。";

            clearTimeout(resetTimer);

            resetTimer = setTimeout(() => {

                copyLabel.textContent = "URLをコピー";

                copyButton.classList.remove("copied");

                status.textContent = "";

            }, 2000);

        } catch (error) {

            window.prompt(
                "以下のURLをコピーしてください。",
                SHARE_URL
            );

        }

    }

    /* =====================================================
       端末標準の共有機能
       ===================================================== */

    nativeButton?.addEventListener("click", async () => {

        if (navigator.share) {

            try {

                await navigator.share({

                    title: SHARE_TITLE,
                    text: SHARE_TEXT,
                    url: SHARE_URL

                });

            } catch (error) {

                if (error.name !== "AbortError") {

                    await copyUrl();

                }

            }

        } else {

            await copyUrl();

        }

    });

    /* =====================================================
       Xでシェア
       ===================================================== */

    xButton?.addEventListener("click", () => {

        const url = new URL(
            "https://twitter.com/intent/tweet"
        );

        url.searchParams.set(
            "text",
            SHARE_TITLE + "\n" + SHARE_TEXT
        );

        url.searchParams.set("url", SHARE_URL);

        window.open(
            url.toString(),
            "_blank",
            "noopener,noreferrer"
        );

    });

    /* =====================================================
       コピーボタン
       ===================================================== */

    copyButton?.addEventListener("click", copyUrl);

})();