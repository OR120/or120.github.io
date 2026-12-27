/* Mx浏览器官网 交互脚本 */
(function () {
  "use strict";

  /* ---- 导航栏滚动状态 ---- */
  var navbar = document.getElementById("navbar");
  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- 移动端菜单 ---- */
  var toggle = document.getElementById("menuToggle");
  var links = document.getElementById("navLinks");
  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
  });
  // 点击菜单项后自动收起
  links.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      links.classList.remove("open");
      toggle.classList.remove("open");
    });
  });

  /* ---- 滚动进场动画 ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---- 数字滚动动画 ---- */
  var statObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        statObserver.unobserve(entry.target);
        var el = entry.target;
        var target = parseInt(el.dataset.target, 10) || 0;
        var duration = 1400;
        var start = null;
        function step(ts) {
          if (!start) start = ts;
          var progress = Math.min((ts - start) / duration, 1);
          // easeOutCubic
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll(".stat-num").forEach(function (el) {
    statObserver.observe(el);
  });

  /* ---- 动态获取 Gitee 最新版本与 APK 直链 ----
     源码同款更新源：UpdateChecker.GITEE_REPO = "OR120/mx-browser"
     Gitee API v5 允许跨域（Access-Control-Allow-Origin: *），
     失败时按钮退化为跳转 Releases 页。 */
  var GITEE_RELEASES = "https://gitee.com/OR120/mx-browser/releases";
  var btnApk = document.getElementById("dlApk");
  var elVersion = document.getElementById("latestVersion");
  if (btnApk && fetch) {
    fetch("https://gitee.com/api/v5/repos/OR120/mx-browser/releases/latest", {
      cache: "no-store"
    })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (data) {
        var assets = (data && data.assets) || [];
        var apk = null;
        for (var i = 0; i < assets.length; i++) {
          if (/\.apk$/i.test(assets[i].name || "")) { apk = assets[i]; break; }
        }
        if (apk && apk.browser_download_url) {
          btnApk.href = apk.browser_download_url;
          btnApk.setAttribute("download", apk.name || "");
        }
        if (data.tag_name) {
          var ver = "v" + String(data.tag_name).replace(/^v/i, "");
          if (elVersion) elVersion.textContent = ver;
          document.querySelectorAll(".js-version-latest").forEach(function (el) {
            el.textContent = String(data.tag_name).replace(/^v/i, "");
          });
        }
      })
      .catch(function () {
        if (btnApk) btnApk.href = GITEE_RELEASES;
      });
  }

  /* ---- 占位链接提示（数据未接好前给用户反馈） ---- */
  document.querySelectorAll("[data-placeholder]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var original = a.innerHTML;
      a.innerHTML = "待发布 · 敬请期待";
      setTimeout(function () {
        a.innerHTML = original;
      }, 1400);
    });
  });
})();
