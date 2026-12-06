const YOUTUBE_API =
    "https://b1bun-youtube-api.b1bunksu.workers.dev/";

const YOUTUBE_CHANNEL =
    "https://www.youtube.com/@b1bunKsu";

async function loadYouTubeVideos() {

    const container =
        document.getElementById("youtube-videos");

    if (!container) return;

    try {

        const response = await fetch(YOUTUBE_API);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.videos)) {
            throw new Error("Invalid response");
        }

        container.replaceChildren();

        if (data.videos.length === 0) {

            showYouTubeMessage(
                container,
                "表示できる動画がありません。"
            );

            return;
        }

        data.videos.slice(0, 3).forEach(video => {

            if (!/^[A-Za-z0-9_-]{11}$/.test(video.id)) {
                return;
            }

            const card = document.createElement("article");
            card.className = "youtube-video-card";

            // サムネイル領域
            const player = document.createElement("div");
            player.className = "youtube-player";

            const button = document.createElement("button");
            button.className = "youtube-thumbnail";
            button.type = "button";

            button.setAttribute(
                "aria-label",
                `${video.title}を再生`
            );

            const image = document.createElement("img");

            image.src =
                `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

            image.alt = "";
            image.loading = "lazy";

            const play = document.createElement("span");
            play.className = "youtube-play";

            button.append(image, play);
            player.append(button);

            // クリックした動画だけ読み込む
            button.addEventListener("click", () => {

                const iframe =
                    document.createElement("iframe");

                iframe.src =
                    `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`;

                iframe.title = video.title;

                iframe.allow =
                    "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";

                iframe.allowFullscreen = true;

                player.replaceChildren(iframe);

            });

            // 動画タイトル
            const title = document.createElement("a");

            title.className = "youtube-video-title";
            title.textContent = video.title;

            title.href =
                `https://www.youtube.com/watch?v=${video.id}`;

            title.target = "_blank";
            title.rel = "noopener noreferrer";

            // 投稿日
            const date = document.createElement("time");

            date.className = "youtube-video-date";
            date.dateTime = video.published;

            date.textContent = new Date(
                video.published
            ).toLocaleDateString("ja-JP", {
                timeZone: "Asia/Tokyo"
            });

            card.append(player, title, date);
            container.append(card);

        });

    } catch (error) {

        console.error("YouTube:", error);

        showYouTubeMessage(
            container,
            "動画情報を取得できませんでした。"
        );

    }
}

function showYouTubeMessage(container, message) {

    container.replaceChildren();

    const status = document.createElement("p");
    status.className = "youtube-status";
    status.textContent = message + " ";

    const link = document.createElement("a");
    link.href = YOUTUBE_CHANNEL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "YouTubeで見る ↗";

    status.append(link);
    container.append(status);
}

loadYouTubeVideos();