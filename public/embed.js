/* Answerly embeddable widget loader.
 * Install:
 *   <script src="https://YOUR-APP/embed.js" data-bot-id="BOT_ID" async></script>
 */
(function () {
    var script = document.currentScript;
    if (!script) return;
    var botId = script.getAttribute("data-bot-id");
    if (!botId) {
        console.warn("[answerly] missing data-bot-id");
        return;
    }
    var origin = new URL(script.src).origin;
    var open = false;

    // Launcher button
    var button = document.createElement("button");
    button.setAttribute("aria-label", "Open support chat");
    button.style.cssText =
        "position:fixed;bottom:20px;right:20px;width:56px;height:56px;border-radius:50%;" +
        "border:none;cursor:pointer;z-index:2147483646;background:#FF6B5E;color:#0B1220;" +
        "font-size:24px;line-height:1;box-shadow:0 8px 24px rgba(0,0,0,.35);" +
        "transition:transform .15s ease;display:flex;align-items:center;justify-content:center;";
    button.innerHTML = "&#128172;";
    button.onmouseenter = function () {
        button.style.transform = "scale(1.06)";
    };
    button.onmouseleave = function () {
        button.style.transform = "scale(1)";
    };

    // Chat iframe
    var frame = document.createElement("iframe");
    frame.src = origin + "/widget/" + encodeURIComponent(botId);
    frame.title = "Support chat";
    frame.style.cssText =
        "position:fixed;bottom:90px;right:20px;width:380px;max-width:calc(100vw - 32px);" +
        "height:560px;max-height:calc(100vh - 120px);border:1px solid #243044;border-radius:16px;" +
        "z-index:2147483647;box-shadow:0 16px 48px rgba(0,0,0,.45);background:#111A2C;" +
        "opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .2s ease,transform .2s ease;";

    function toggle() {
        open = !open;
        if (open) {
            frame.style.opacity = "1";
            frame.style.pointerEvents = "auto";
            frame.style.transform = "translateY(0)";
            button.innerHTML = "&#10005;";
        } else {
            frame.style.opacity = "0";
            frame.style.pointerEvents = "none";
            frame.style.transform = "translateY(8px)";
            button.innerHTML = "&#128172;";
        }
    }

    button.addEventListener("click", toggle);

    function mount() {
        document.body.appendChild(frame);
        document.body.appendChild(button);
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mount);
    } else {
        mount();
    }
})();
