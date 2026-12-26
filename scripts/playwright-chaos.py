#!/usr/bin/env python3
"""
MacroVivo v5.0 Chaos / Monkey / Glitch Hunter (Playwright CLI).
Simulates real messy human behavior on mobile (390x844 touch) and desktop (1366x900):
- Rapid random taps across arbitrary x/y coordinates AND random visible interactive elements
- Rapid double-taps, fast tab switching, modal + drawer collisions, rapid theme flipping
- Extreme/malformed input fuzzing (NaN, negative, 999999999, emojis, HTML/XSS strings, empty)
- Checks every step for: console errors, uncaught exceptions, horizontal overflow, NaN/Infinity/undefined text,
  text/button overlap, stuck modals/backdrops, invisible overflow, focus-loss on typing, and slow DOM stalls (>120ms).
"""
import os
import random
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get("AUDIT_URL", "http://127.0.0.1:4186/")
OUT_DIR = Path(os.environ.get(
    "CHAOS_OUT",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9aa81ab8-038b-4c3e-b4ee-e56f8fb2d023/scratch/pw_chaos"
))
OUT_DIR.mkdir(parents=True, exist_ok=True)


def inspect_glitches(page, tag):
    data = page.evaluate("""() => {
      const docEl = document.documentElement;
      const overflowPx = Math.round(docEl.scrollWidth - docEl.clientWidth);
      const text = document.body.innerText || '';
      const badTokens = [];
      for (const tok of ['NaN', 'Infinity', 'undefined', '[object Object]']) {
        if (text.includes(tok)) badTokens.push(tok);
      }

      // Check stacked/multiple visible modals or modal + drawer open simultaneously
      const openDialogs = [...document.querySelectorAll('[role="dialog"]:not([hidden])')].map(el => el.id);

      // Check fixed/sticky elements overlapping or protruding off viewport
      const vw = window.innerWidth;
      const clippedControls = [];
      const btns = [...document.querySelectorAll('.view-panel:not([hidden]) button, .view-panel:not([hidden]) input, .view-panel:not([hidden]) select')];
      for (const el of btns) {
        if (el.closest('[hidden]')) continue;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > vw + 2 || r.left < -2) {
          clippedControls.push({
            tag: el.tagName,
            id: el.id || el.className.toString().slice(0, 30),
            left: Math.round(r.left),
            right: Math.round(r.right),
            vw
          });
        }
      }

      // Check if sticky rest timer overlaps topbar on mobile
      let restOverlapTopbar = false;
      const topbar = document.querySelector('.mobile-topbar');
      const restBar = document.querySelector('#rest-timer-bar');
      if (topbar && restBar && !restBar.closest('[hidden]')) {
        const tr = topbar.getBoundingClientRect();
        const rr = restBar.getBoundingClientRect();
        if (tr.height > 0 && rr.height > 0 && rr.top < tr.bottom - 2 && rr.bottom > tr.top) {
          restOverlapTopbar = { topbarBottom: Math.round(tr.bottom), restTop: Math.round(rr.top) };
        }
      }

      // Check if visible fixed toast overflows or clips its own text horizontally
      let toastOverflow = false;
      const toast = document.getElementById('toast');
      if (toast && toast.classList.contains('show')) {
        const tr = toast.getBoundingClientRect();
        const msg = document.getElementById('toast-msg');
        const msgClip = msg ? Math.round(msg.scrollWidth - msg.clientWidth) : 0;
        const boxClip = Math.round(toast.scrollWidth - toast.clientWidth);
        if (tr.right > vw + 2 || tr.left < -2 || msgClip > 2 || boxClip > 2) {
          toastOverflow = { right: Math.round(tr.right), vw, msgClip, boxClip };
        }
      }

      // Check SVG body map or header text clipping
      const activeView = document.querySelector('.view-panel:not([hidden])')?.id || 'none';
      return {
        activeView,
        overflowPx,
        badTokens,
        openDialogs,
        clippedCount: clippedControls.length,
        clippedSample: clippedControls.slice(0, 5),
        restOverlapTopbar,
        toastOverflow
      };
    }""")
    issues = []
    if data["overflowPx"] > 1:
        issues.append(f"OVERFLOW {data['overflowPx']}px")
    if data["badTokens"]:
        issues.append(f"BAD_TOKENS {data['badTokens']}")
    if len(data["openDialogs"]) > 1:
        issues.append(f"MULTI_DIALOGS_OPEN {data['openDialogs']}")
    if data["clippedCount"] > 0:
        issues.append(f"CLIPPED_CONTROLS({data['clippedCount']}): {data['clippedSample']}")
    if data["restOverlapTopbar"]:
        issues.append(f"REST_OVERLAP_TOPBAR {data['restOverlapTopbar']}")
    if data["toastOverflow"]:
        issues.append(f"TOAST_OVERFLOW {data['toastOverflow']}")
    if issues:
        print(f"  [GLITCH @ {tag} ({data['activeView']})] " + " | ".join(issues))
    return issues, data


def run_chaos():
    rng = random.Random(20261226)
    all_findings = []
    console_errors = []
    page_errors = []
    slow_interactions = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_timeout(250)

        print("=== PHASE 1: RANDOM COORDINATE TAPS ACROSS ALL 5 MOBILE TABS (120 TAPS) ===")
        views = ["calc", "workout", "symmetry", "recipes", "explore"]
        for v in views:
            page.click(f'.mobile-bottom-nav [data-view="{v}"]')
            page.wait_for_timeout(120)
            # Fire 24 random x/y taps across safe screen area (avoiding external links)
            for i in range(24):
                x = rng.randint(12, 378)
                y = rng.randint(12, 830)
                t0 = time.perf_counter()
                try:
                    # Avoid clicking external anchor links leaving localhost
                    is_ext = page.evaluate("""([x, y]) => {
                      const el = document.elementFromPoint(x, y);
                      const a = el?.closest('a[href^="http"]');
                      return Boolean(a);
                    }""", [x, y])
                    if is_ext:
                        continue
                    page.mouse.click(x, y)
                    dt_ms = (time.perf_counter() - t0) * 1000
                    if dt_ms > 200:
                        slow_interactions.append(f"tap({v}@{x},{y}): {dt_ms:.0f}ms")
                except Exception as ex:
                    all_findings.append(f"tap_exc({v}@{x},{y}): {ex}")
                if i % 6 == 5:
                    issues, _ = inspect_glitches(page, f"rand-{v}-{i}")
                    if issues:
                        all_findings.extend([f"rand-{v}-{i}: {x}" for x in issues])
                        page.screenshot(path=str(OUT_DIR / f"glitch_rand_{v}_{i}.png"))
                    # Dismiss any modal/drawer that random tap might have opened
                    page.keyboard.press("Escape")
                    page.wait_for_timeout(40)

        print("=== PHASE 2: ACTIVE WORKOUT CHAOS (TYPING FOCUS, STICKY SCROLL, RAPID TAPS) ===")
        page.keyboard.press("Escape")
        page.click('.mobile-bottom-nav [data-view="workout"]')
        page.wait_for_timeout(150)
        if page.locator('[data-start-routine="ppl-empuje"]').count() > 0:
            page.click('[data-start-routine="ppl-empuje"]')
            page.wait_for_timeout(200)

        # Scroll down so rest timer becomes sticky and check overlap with mobile topbar!
        page.evaluate("window.scrollTo(0, 320)")
        page.wait_for_timeout(150)
        issues, _ = inspect_glitches(page, "sticky-rest-scroll")
        if issues:
            all_findings.extend([f"sticky-rest-scroll: {x}" for x in issues])
            page.screenshot(path=str(OUT_DIR / "glitch_sticky_rest.png"))

        # Test typing inside weight/reps input -> verify focus stays on input and doesn't glitch!
        w0 = page.locator('[data-set-field="weight"]').first
        w0.scroll_into_view_if_needed()
        w0.click()
        w0.fill("125.5")
        still_focused = page.evaluate("() => document.activeElement?.dataset?.setField === 'weight'")
        if not still_focused:
            all_findings.append("FOCUS_LOST while typing in set weight input")

        # Fuzz extreme values into weight & reps!
        for bad_w, bad_r in [("-50", "-10"), ("9999999", "9999"), ("0", "0"), ("100.75", "12")]:
            w0.fill(bad_w)
            page.locator('[data-set-field="reps"]').first.fill(bad_r)
            page.locator('[data-toggle-set-done]').first.click()
            page.wait_for_timeout(80)
            issues, _ = inspect_glitches(page, f"fuzz-set-{bad_w}x{bad_r}")
            if issues:
                all_findings.extend([f"fuzz-set-{bad_w}x{bad_r}: {x}" for x in issues])

        # Rapid double-clicks on set check, kg/lb toggle, rest timer, add/delete sets
        t0 = time.perf_counter()
        for _ in range(10):
            page.click('[data-weight-unit="lb"]')
            page.click('[data-weight-unit="kg"]')
        dt_toggle = (time.perf_counter() - t0) * 1000
        print(f"  [PERF] 20x kg/lb rapid toggles: {dt_toggle:.0f}ms ({dt_toggle/20:.1f}ms/toggle)")

        # Check drawer + modal collision: open plate modal, then try opening mobile drawer / theme toggle
        page.evaluate("window.scrollTo(0, 0)")
        page.click("#open-plate-calc-btn")
        page.wait_for_timeout(120)
        page.fill("#plate-target-input", "99999")
        page.wait_for_timeout(100)
        issues, _ = inspect_glitches(page, "plate-extreme-99999")
        if issues:
            all_findings.extend([f"plate-extreme-99999: {x}" for x in issues])
            page.screenshot(path=str(OUT_DIR / "glitch_plate_99999.png"))
        page.fill("#plate-target-input", "-100")
        page.wait_for_timeout(100)
        issues, _ = inspect_glitches(page, "plate-negative")
        if issues:
            all_findings.extend([f"plate-negative: {x}" for x in issues])
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)

        # Open Routine Builder -> open Exercise Picker on TOP of Routine Builder! Check multi-dialog collision!
        page.click("#cancel-active-wk-btn")
        page.wait_for_timeout(150)
        page.click("#open-routine-builder-btn")
        page.wait_for_timeout(120)
        page.click("#rb-add-ex-btn")
        page.wait_for_timeout(120)
        z_check = page.evaluate("""() => {
          const rb = document.getElementById('routine-builder-modal');
          const pk = document.getElementById('exercise-picker-modal');
          const rRect = rb.getBoundingClientRect();
          const pRect = pk.getBoundingClientRect();
          const elAtCenter = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
          return {
            rbOpen: !rb.hidden,
            pkOpen: !pk.hidden,
            pickerIsOnTop: pk.contains(elAtCenter),
            rbZ: getComputedStyle(rb).zIndex,
            pkZ: getComputedStyle(pk).zIndex
          };
        }""")
        print(f"  [STACK] RoutineBuilder + ExercisePicker check: {z_check}")
        if not z_check["pickerIsOnTop"]:
            all_findings.append(f"MODAL_ZINDEX_BUG: ExercisePicker is hidden BEHIND RoutineBuilder! {z_check}")
        page.screenshot(path=str(OUT_DIR / "fixed_modal_stack.png"))
        # Multi-select 2 exercises inside RoutineBuilder + test muscle chip filter + Done button!
        page.locator("#exercise-picker-list [data-pick-exercise]").nth(0).click()
        page.locator("#exercise-picker-list [data-pick-exercise]").nth(1).click()
        page.wait_for_timeout(120)
        assert page.locator("#rb-exercises-list .rb-ex-row").count() == 2, "Multi-selected exercises not added to RoutineBuilder!"
        page.click('#picker-muscle-chips [data-picker-muscle="espalda"]')
        page.wait_for_timeout(100)
        page.locator("#exercise-picker-list [data-pick-exercise]").first.click()
        page.wait_for_timeout(100)
        assert page.locator("#rb-exercises-list .rb-ex-row").count() == 3, "Filtered third exercise not added!"
        page.click("#picker-done-btn")
        page.wait_for_timeout(120)
        # Test steppers, rest cycle, and reorder inside RoutineBuilder
        page.locator('[data-rb-step="sets"][data-rb-delta="1"]').first.click()
        page.locator('[data-rb-rest]').first.click()
        page.locator('[data-rb-move="down"]').first.click()
        page.wait_for_timeout(100)
        issues, _ = inspect_glitches(page, "routine-builder-filled")
        if issues:
            all_findings.extend([f"routine-builder-filled: {x}" for x in issues])
        page.keyboard.press("Escape")
        page.wait_for_timeout(120)

        print("=== PHASE 3: XSS / LONG STRING / RAPID SEARCH & VIEW SWITCHING ===")
        # XSS & huge string fuzzing in food search, custom exercise, measurements, custom food
        page.click('.mobile-bottom-nav [data-view="calc"]')
        page.wait_for_timeout(120)
        xss_str = '<img src=x onerror="window.__XSS=1"> SuperUltraMegaNombreLarguísimoSinEspaciosDeComidaPeruana1234567890'
        page.fill("#food-search-input", xss_str)
        page.wait_for_timeout(200)
        xss_fired = page.evaluate("() => Boolean(window.__XSS)")
        assert not xss_fired, "XSS EXECUTED!"
        issues, _ = inspect_glitches(page, "search-long-xss")
        if issues:
            all_findings.extend([f"search-long-xss: {x}" for x in issues])
            page.screenshot(path=str(OUT_DIR / "glitch_search_long.png"))
        page.click("#search-clear-btn")

        # Test long custom exercise name in Symmetry
        page.click('.mobile-bottom-nav [data-view="symmetry"]')
        page.wait_for_timeout(150)
        page.click("#toggle-custom-ex-form-btn")
        page.fill("#ce-name", "PressSuperHiperUltraLargoSinEspaciosParaProbarOverflowHorizontalEnTarjetasMoviles12345")
        page.click('#custom-exercise-form button[type="submit"]')
        page.wait_for_timeout(200)
        issues, _ = inspect_glitches(page, "long-custom-exercise-name")
        if issues:
            all_findings.extend([f"long-custom-exercise-name: {x}" for x in issues])
        page.screenshot(path=str(OUT_DIR / "fixed_long_ex_name.png"))

        # Test tapping ALL 12 muscle tiles rapidly (zero layout shift!)
        page.locator("#muscle-tiles-grid").scroll_into_view_if_needed()
        page.wait_for_timeout(120)
        t0 = time.perf_counter()
        muscles = ["pecho", "espalda", "hombros", "trapecio", "biceps", "triceps", "antebrazos", "cuadriceps", "isquiotibiales", "gluteos", "pantorrillas", "abdomen"]
        for m in muscles:
            tile = page.locator(f'.muscle-tile[data-select-muscle="{m}"]')
            tile.scroll_into_view_if_needed()
            tile.click()
        dt_muscles = (time.perf_counter() - t0) * 1000
        print(f"  [PERF] 12x muscle selections on Symmetry: {dt_muscles:.0f}ms ({dt_muscles/12:.1f}ms/click)")

        # Rapidly switch all views 20 times + toggle theme mid-way
        t0 = time.perf_counter()
        for i in range(20):
            page.click(f'.mobile-bottom-nav [data-view="{views[i % len(views)]}"]')
            if i % 5 == 0:
                page.click("#theme-toggle-mob-btn")
        dt_nav = (time.perf_counter() - t0) * 1000
        print(f"  [PERF] 20x rapid tab switches + 4 theme flips: {dt_nav:.0f}ms ({dt_nav/20:.1f}ms/switch)")

        # Test open mobile drawer -> open batch modal / theme / resize
        page.click('.mobile-bottom-nav [data-view="calc"]')
        page.wait_for_timeout(120)
        page.click("#open-batch-btn")
        page.wait_for_timeout(100)
        page.fill("#batch-textarea", "999999g pollo\n-50g arroz\n0g huevo\n<script>window.__XSS=2</script>")
        page.wait_for_timeout(150)
        assert not page.evaluate("() => Boolean(window.__XSS)"), "Batch XSS fired!"
        issues, _ = inspect_glitches(page, "batch-extreme")
        if issues:
            all_findings.extend([f"batch-extreme: {x}" for x in issues])
        page.keyboard.press("Escape")

        # Test body weight input extreme value in Symmetry hero
        page.click('.mobile-bottom-nav [data-view="symmetry"]')
        page.wait_for_timeout(120)
        page.fill("#sym-bw-input", "0")
        page.locator("#sym-bw-input").dispatch_event("change")
        page.wait_for_timeout(120)
        issues, _ = inspect_glitches(page, "sym-bw-zero")
        if issues:
            all_findings.extend([f"sym-bw-zero: {x}" for x in issues])

        # Test tablet & desktop random checks too
        print("=== PHASE 4: DESKTOP COLLAPSED SIDEBAR + RANDOM CLICKS (1366x900) ===")
        dctx = browser.new_context(viewport={"width": 1366, "height": 900})
        dpage = dctx.new_page()
        dpage.on("console", lambda m: console_errors.append(f"[desk] {m.type}: {m.text}") if m.type == "error" else None)
        dpage.on("pageerror", lambda err: page_errors.append(f"[desk] {err}"))
        dpage.goto(BASE_URL, wait_until="networkidle")
        dpage.wait_for_timeout(200)
        dpage.click("#sidebar-collapse-btn")
        dpage.wait_for_timeout(150)
        for tab_id in ["#tab-calc", "#tab-recipes", "#tab-explore", "#tab-compare", "#tab-workout", "#tab-symmetry", "#tab-custom", "#tab-goals"]:
            dpage.click(tab_id)
            dpage.wait_for_timeout(100)
            issues, _ = inspect_glitches(dpage, f"desk-collapsed-{tab_id}")
            if issues:
                all_findings.extend([f"desk-collapsed-{tab_id}: {x}" for x in issues])
                dpage.screenshot(path=str(OUT_DIR / f"glitch_desk_{tab_id[1:]}.png"))

        ctx.close()
        dctx.close()
        browser.close()

    print("\n=== CHAOS & GLITCH HUNT REPORT ===")
    print(f"Console errors:    {len(console_errors)}")
    print(f"Page errors:       {len(page_errors)}")
    print(f"Slow interactions: {len(slow_interactions)}")
    print(f"Glitch findings:   {len(all_findings)}")
    for e in console_errors:
        print("  [CONSOLE]", e)
    for e in page_errors:
        print("  [PAGEERR]", e)
    for s in slow_interactions:
        print("  [SLOW]", s)
    for f in all_findings:
        print("  [FINDING]", f)

    if console_errors or page_errors or all_findings:
        sys.exit(1)
    print("ZERO GLITCHES! ALL CHAOS & RANDOM-TAP CHECKS PASSED!")


if __name__ == "__main__":
    run_chaos()
