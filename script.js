// Portfolio page behaviour: mobile menu, header shadow, back-to-top, reveal-on-scroll, active nav link.
(function () {
    "use strict";

    document.documentElement.classList.add("js");

    document.addEventListener("DOMContentLoaded", function () {
        var header = document.querySelector(".site-header");
        var toggle = document.querySelector(".nav-toggle");
        var links = document.getElementById("nav-links");
        var toTop = document.querySelector(".to-top");
        var year = document.getElementById("year");

        if (year) {
            year.textContent = String(new Date().getFullYear());
        }

        // Mobile menu
        function setMenu(open) {
            toggle.setAttribute("aria-expanded", String(open));
            toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
            links.classList.toggle("open", open);
        }

        toggle.addEventListener("click", function () {
            setMenu(toggle.getAttribute("aria-expanded") !== "true");
        });

        links.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                setMenu(false);
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && links.classList.contains("open")) {
                setMenu(false);
                toggle.focus();
            }
        });

        // Header border and back-to-top button
        function onScroll() {
            var y = window.scrollY;
            header.classList.toggle("scrolled", y > 8);
            toTop.classList.toggle("show", y > 400);
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0 });
            document.querySelector(".brand").focus({ preventScroll: true });
        });

        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Typewriter for the hero role line (text is already in the HTML for screen readers / no JS)
        var typed = document.querySelector(".typed");
        if (typed && !reduceMotion) {
            var full = typed.getAttribute("data-text") || "";
            var i = 0;
            typed.textContent = "";
            (function type() {
                typed.textContent = full.slice(0, ++i);
                if (i < full.length) {
                    setTimeout(type, 45);
                }
            })();
        }

        // Matrix rain background that bends and glitches around the cursor
        var rainCanvas = document.querySelector(".matrix-bg");
        if (rainCanvas && rainCanvas.getContext && !reduceMotion) {
            startMatrixRain(rainCanvas);
        }

        // Reveal on scroll and active nav link
        if (!("IntersectionObserver" in window)) {
            document.querySelectorAll(".reveal").forEach(function (el) {
                el.classList.add("visible");
            });
            return;
        }

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        document.querySelectorAll(".reveal").forEach(function (el) {
            revealObserver.observe(el);
        });

        var navAnchors = links.querySelectorAll('a[href^="#"]');
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    navAnchors.forEach(function (a) {
                        var current = a.getAttribute("href") === "#" + entry.target.id;
                        a.classList.toggle("active", current);
                        if (current) {
                            a.setAttribute("aria-current", "location");
                        } else {
                            a.removeAttribute("aria-current");
                        }
                    });
                }
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        document.querySelectorAll("main section[id]").forEach(function (section) {
            sectionObserver.observe(section);
        });
    });

    function startMatrixRain(canvas) {
        var ctx = canvas.getContext("2d");
        var glyphs = "\u30a2\u30a4\u30a6\u30a8\u30aa\u30ab\u30ad\u30af\u30b1\u30b3\u30b5\u30b7\u30b9\u30bb\u30bd" +
            "\u30bf\u30c1\u30c4\u30c6\u30c8\u30ca\u30cb\u30cc\u30cd\u30ce0123456789<>/{}[]=+*";
        var size = 18;          // column width and glyph size, in CSS pixels
        var radius = 170;       // how far from the cursor the lines bend
        var ratio = 1;
        var width = 0;
        var height = 0;
        var drops = [];
        var mouse = { x: -9999, y: -9999, active: false, energy: 0 };
        var last = 0;

        function randomGlyph() {
            return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
        }

        function resize() {
            ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * ratio);
            canvas.height = Math.floor(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.fillStyle = "#0d1117";
            ctx.fillRect(0, 0, width, height);

            var columns = Math.ceil(width / size);
            drops = [];
            for (var c = 0; c < columns; c++) {
                drops.push({
                    y: Math.random() * -height,
                    speed: 0.45 + Math.random() * 0.55
                });
            }
        }

        // Push a point away from the cursor, like a lens bending the rain around it
        function warp(x, y) {
            if (!mouse.active) {
                return { x: x, y: y, pull: 0 };
            }
            var dx = x - mouse.x;
            var dy = y - mouse.y;
            var dist = Math.sqrt(dx * dx + dy * dy) || 1;
            if (dist >= radius) {
                return { x: x, y: y, pull: 0 };
            }
            var pull = 1 - dist / radius;            // 0 at the edge, 1 at the cursor
            var push = pull * pull * radius * 0.55;   // strongest close to the cursor
            return {
                x: x + (dx / dist) * push,
                y: y + (dy / dist) * push * 0.6,
                pull: pull
            };
        }

        // Glitch: shift a thin horizontal slice of the canvas sideways
        function sliceGlitch() {
            var bandH = 4 + Math.random() * 18;
            var y = mouse.y + (Math.random() - 0.5) * radius * 1.4;
            var shift = (Math.random() - 0.5) * 40 * (0.4 + mouse.energy);
            var sy = Math.max(0, Math.floor(y * ratio));
            var sh = Math.min(canvas.height - sy, Math.floor(bandH * ratio));
            if (sh <= 0) {
                return;
            }
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(canvas, 0, sy, canvas.width, sh, Math.round(shift * ratio), sy, canvas.width, sh);
            ctx.restore();
        }

        function frame(time) {
            requestAnimationFrame(frame);
            if (document.hidden || time - last < 33) {
                return;
            }
            last = time;

            // Fade the previous frame to leave trails (the trails are what make the lines look bent)
            ctx.fillStyle = "rgba(13, 17, 23, 0.11)";
            ctx.fillRect(0, 0, width, height);
            ctx.font = size + "px ui-monospace, Consolas, monospace";
            ctx.textAlign = "center";

            for (var c = 0; c < drops.length; c++) {
                var drop = drops[c];
                var glyph = randomGlyph();
                var pos = warp(c * size + size / 2, drop.y);

                if (pos.pull > 0) {
                    // Jitter and split colours near the cursor for a glitchy look
                    var jitter = Math.random() < 0.35 ? (Math.random() - 0.5) * 10 * pos.pull : 0;
                    var gx = pos.x + jitter;
                    var split = 1 + pos.pull * 3;
                    ctx.fillStyle = "rgba(255, 60, 110, " + (0.55 * pos.pull) + ")";
                    ctx.fillText(glyph, gx - split, pos.y);
                    ctx.fillStyle = "rgba(60, 200, 255, " + (0.55 * pos.pull) + ")";
                    ctx.fillText(glyph, gx + split, pos.y);
                    ctx.fillStyle = pos.pull > 0.5 ? "#d2f8d6" : "#7ee787";
                    ctx.fillText(glyph, gx, pos.y);
                } else {
                    ctx.fillStyle = Math.random() > 0.975 ? "#aff5b4" : "#3fb950";
                    ctx.fillText(glyph, pos.x, pos.y);
                }

                drop.y += drop.speed * size * 0.5;

                if (drop.y > height + size && Math.random() > 0.96) {
                    drop.y = Math.random() * -200;
                    drop.speed = 0.45 + Math.random() * 0.55;
                }
            }

            // Occasional tearing near the cursor; more often while the mouse is moving fast
            if (mouse.active && Math.random() < 0.12 + mouse.energy * 0.5) {
                sliceGlitch();
            }
            mouse.energy *= 0.9;
        }

        window.addEventListener("pointermove", function (event) {
            if (event.pointerType !== "mouse") {
                return;
            }
            if (mouse.active) {
                var moved = Math.abs(event.clientX - mouse.x) + Math.abs(event.clientY - mouse.y);
                mouse.energy = Math.min(1, mouse.energy + moved / 300);
            }
            mouse.x = event.clientX;
            mouse.y = event.clientY;
            mouse.active = true;
        }, { passive: true });

        document.documentElement.addEventListener("mouseleave", function () {
            mouse.active = false;
        });

        var resizeTimer;
        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 150);
        });

        resize();
        requestAnimationFrame(frame);
    }
})();
