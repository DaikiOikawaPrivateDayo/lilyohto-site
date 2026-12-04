(function () {
  var S = window.SITE;

  // お知らせ・ライブ・動画・作品・絵は data/*.json から読み込む（管理画面で編集される）
  var FILES = { releases: "releases", news: "news", lives: "lives", videos: "videos", art: "art" };
  var loadFailed = false;
  function loadAll() {
    return Promise.all(Object.keys(FILES).map(function (k) {
      return fetch("data/" + FILES[k] + ".json", { cache: "no-cache" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { S[k] = (j && j.items) || []; })
        .catch(function () { S[k] = []; loadFailed = true; });
    }));
  }
  var img = function (p) { return String(p || "").replace(/^\//, ""); };

  function run() {
  var page = document.body.getAttribute("data-page") || "home";
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var nav = [
    ["home", "index.html", "HOME"],
    ["live", "live.html", "Live"],
    ["news", "news.html", "News"],
    ["discography", "discography.html", "Discography"],
    ["video", "video.html", "Video"],
    ["art", "art.html", "Art"],
    ["about", "about.html", "About"],
    ["contact", "contact.html", "Contact"]
  ];

  // ---- header / footer ----
  var links = nav.map(function (n) {
    return '<li><a href="' + n[1] + '"' + (n[0] === page ? ' aria-current="page"' : "") + ">" + n[2] + "</a></li>";
  }).join("");
  var header = document.getElementById("site-header");
  if (header) header.innerHTML =
    '<div class="bar"><a class="logo" href="index.html"><img src="images/logo-mint.png" alt="' + esc(S.name) + '" width="451" height="98"><small>' + esc(S.en) + '</small></a>' +
    '<button class="menu-btn" aria-expanded="false" aria-controls="gnav">Menu</button></div>' +
    '<nav id="gnav" aria-label="メインメニュー"><ul>' + links + "</ul></nav>";
  var btn = document.querySelector(".menu-btn");
  if (btn) btn.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    btn.setAttribute("aria-expanded", open);
  });

  var snsList = [["x", "X"], ["youtube", "YouTube"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["spotify", "Spotify"], ["apple", "Apple Music"]];
  var snsHtml = snsList.map(function (s) {
    return '<a href="' + S.sns[s[0]] + '" target="_blank" rel="noopener">' + s[1] + "</a>";
  }).join("");
  var footer = document.getElementById("site-footer");
  if (footer) footer.innerHTML =
    '<div class="sns">' + snsHtml + '</div><p>&copy; ' + new Date().getFullYear() + " " + esc(S.name) + " (" + esc(S.en) + ") All rights reserved.</p>";
  var snsBox = document.getElementById("sns-links");
  if (snsBox) snsBox.innerHTML = snsHtml;

  // ---- cover helper ----
  function cover(r) {
    if (r.cover) return '<img src="' + esc(img(r.cover)) + '" alt="' + esc(r.title) + ' ジャケット" loading="lazy">';
    return '<div class="ph" aria-hidden="true"><span>' + esc(r.title) + "</span></div>";
  }
  function card(r) {
    var label = r.type === "album" ? "Album" : "Single";
    return '<a class="card" href="' + esc(r.link) + '" target="_blank" rel="noopener">' +
      '<div class="thumb">' + cover(r) + "</div>" +
      '<div class="meta"><span class="tag">' + label + "</span><b>" + esc(r.title) + "</b>" +
      (r.en ? "<em>" + esc(r.en) + "</em>" : "") + "<time>" + esc(r.date) + "</time></div></a>";
  }

  // ---- home ----
  var latest = document.getElementById("latest");
  if (latest && S.releases[0]) {
    var r = S.releases[0];
    latest.innerHTML = '<div class="thumb">' + cover(r) + '</div><div><span class="tag">Latest Release</span><h2>' + esc(r.title) +
      "</h2><p>" + esc(r.en) + " / " + esc(r.date) + '</p><a class="btn" href="' + esc(r.link) + '" target="_blank" rel="noopener">聴く</a></div>';
  }
  var pick = document.getElementById("pickup");
  if (pick) pick.innerHTML = S.releases.slice(0, 4).map(card).join("");

  var liveHtml = S.lives.length ? S.lives.map(function (l) {
    return '<li><time>' + esc(l.date) + "</time><div><b>" + esc(l.title || l.venue) + "</b><span>" + esc(l.place || "") + " " + esc(l.venue || "") +
      (l.start ? " / OPEN " + esc(l.open || "-") + " START " + esc(l.start) : "") + "</span>" +
      (l.link ? '<a href="' + esc(l.link) + '" target="_blank" rel="noopener">詳細</a>' : "") + "</div></li>";
  }).join("") : '<li class="empty">現在、決まっているライブはありません。決まり次第お知らせします。</li>';
  document.querySelectorAll(".js-lives").forEach(function (el) { el.innerHTML = liveHtml; });

  var newsHtml = function (n) {
    return S.news.slice(0, n || 99).map(function (x) {
      return "<li><time>" + esc(x.date) + '</time><span class="tag">' + esc(x.tag) + "</span><div><b>" + esc(x.title) + "</b>" +
        (x.body ? "<p>" + esc(x.body) + "</p>" : "") + "</div></li>";
    }).join("");
  };
  var nh = document.getElementById("news-home"); if (nh) nh.innerHTML = newsHtml(3);
  var na = document.getElementById("news-all"); if (na) na.innerHTML = newsHtml();

  // ---- discography ----
  var disc = document.getElementById("disc");
  if (disc) {
    var draw = function (f) {
      disc.innerHTML = S.releases.filter(function (r) { return f === "all" || r.type === f; }).map(card).join("");
    };
    draw("all");
    document.querySelectorAll(".filter button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".filter button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        draw(b.getAttribute("data-f"));
      });
    });
  }

  // ---- video ----
  var vid = document.getElementById("videos");
  if (vid) vid.innerHTML = S.videos.length ? S.videos.map(function (v) {
    return '<figure><div class="ratio"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(v.youtubeId) +
      '" title="' + esc(v.title) + '" loading="lazy" allowfullscreen></iframe></div><figcaption>' + esc(v.title) + "</figcaption></figure>";
  }).join("") : '<p class="empty">動画は準備中です。YouTubeチャンネルもぜひ覗いてみてください。</p>';

  // ---- art ----
  var art = document.getElementById("art-grid");
  if (art) {
    if (S.art.length) {
      art.innerHTML = S.art.map(function (a, i) {
        return '<button class="art-item" data-i="' + i + '"><img src="' + esc(img(a.src)) + '" alt="' + esc(a.title || "作品") + '" loading="lazy"></button>';
      }).join("");
      var lb = document.getElementById("lightbox");
      var show = function (i) {
        var a = S.art[i];
        lb.querySelector("img").src = img(a.src);
        lb.querySelector("img").alt = a.title || "";
        lb.querySelector("figcaption").textContent = [a.title, a.year, a.note].filter(Boolean).join(" / ");
        lb.hidden = false; lb.setAttribute("data-i", i);
      };
      art.addEventListener("click", function (e) {
        var b = e.target.closest(".art-item"); if (b) show(+b.getAttribute("data-i"));
      });
      lb.addEventListener("click", function (e) { if (e.target.tagName !== "IMG") lb.hidden = true; });
      document.addEventListener("keydown", function (e) {
        if (lb.hidden) return;
        var i = +lb.getAttribute("data-i");
        if (e.key === "Escape") lb.hidden = true;
        if (e.key === "ArrowRight") show((i + 1) % S.art.length);
        if (e.key === "ArrowLeft") show((i - 1 + S.art.length) % S.art.length);
      });
    } else {
      art.innerHTML = [1, 2, 3, 4, 5, 6].map(function () { return '<div class="art-item ph-art"><span>coming soon</span></div>'; }).join("");
    }
  }
    if (loadFailed && location.protocol === "file:") {
      var n = document.createElement("p");
      n.style.cssText = "position:fixed;bottom:0;left:0;right:0;margin:0;padding:8px 14px;background:#e4572e;color:#fff;font-size:.8rem;z-index:99";
      n.textContent = "※ファイルを直接開くと一部の内容が表示されません。公開後のURL、またはローカルサーバーで開いてください。";
      document.body.appendChild(n);
    }
  }
  loadAll().then(run);
})();
