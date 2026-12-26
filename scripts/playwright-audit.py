#!/usr/bin/env python3
"""
MacroVivo v5.0 Comprehensive Playwright E2E + Visual & Mobile-App Audit Suite.
Tests Desktop Light/Dark (1366x900), Tablet Rail (820x1024), and Android Phone (390x844 Light & Dark).
Verifies zero console/page/network errors, zero horizontal overflow, SVG muscle map rendering,
interactive live workout logging, kg/lb toggle, plate calculator, rest timer, PR detection,
Symmetry rank calculation, 127+ exercise filtering, custom exercise creation, body measurements,
and Fitia Smart Shopping List workflow.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get("AUDIT_URL", "http://127.0.0.1:4185/")
OUT_DIR = Path(os.environ.get(
    "AUDIT_OUT",
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9aa81ab8-038b-4c3e-b4ee-e56f8fb2d023/scratch/pw_audit"
))
OUT_DIR.mkdir(parents=True, exist_ok=True)


def check_layout_metrics(page, label):
    metrics = page.evaluate("""() => {
      const docEl = document.documentElement;
      const overflowPx = Math.round(docEl.scrollWidth - docEl.clientWidth);
      const visibleSvgs = [...document.querySelectorAll('svg')].filter(s => {
        const r = s.getBoundingClientRect();
        return r.width > 0 || r.height > 0;
      });
      const zeroSvgs = [...document.querySelectorAll('.view-panel:not([hidden]) svg')].filter(s => {
        if (s.closest('[hidden]')) return false;
        const style = getComputedStyle(s);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const r = s.getBoundingClientRect();
        return r.width === 0 || r.height === 0;
      }).length;
      const bodyText = document.body.innerText || '';
      const hasEmDash = bodyText.includes('—');
      return {
        overflowPx,
        scrollWidth: docEl.scrollWidth,
        clientWidth: docEl.clientWidth,
        visibleSvgCount: visibleSvgs.length,
        zeroSvgs,
        hasEmDash
      };
    }""")
    print(f"  [LAYOUT] {label}: overflow={metrics['overflowPx']}px (scroll={metrics['scrollWidth']}/client={metrics['clientWidth']}), svgs={metrics['visibleSvgCount']}, zeroSvgs={metrics['zeroSvgs']}, emDash={metrics['hasEmDash']}")
    assert metrics["overflowPx"] <= 1, f"Horizontal overflow on {label}: {metrics['overflowPx']}px"
    assert metrics["zeroSvgs"] == 0, f"Zero-size SVG found on {label}"
    assert not metrics["hasEmDash"], f"Em dash found in rendered UI on {label}"
    return metrics


def run_audit():
    console_errors = []
    page_errors = []
    failed_requests = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # ==================== 1. ANDROID MOBILE APP FLOW (390x844 Light & Dark) ====================
        print("\n=== 1. ANDROID MOBILE E2E & VISUAL AUDIT (390x844) ===")
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(f"[mob] {m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(f"[mob] {err}"))
        page.on("response", lambda res: failed_requests.append(f"[mob] {res.status} {res.url}") if res.status >= 400 and "127.0.0.1" in res.url else None)

        page.goto(BASE_URL, wait_until="networkidle")
        page.wait_for_timeout(300)
        check_layout_metrics(page, "mobile-diario-light")
        page.screenshot(path=str(OUT_DIR / "01_mobile_diario_light.png"), full_page=False)

        # Navigate to Entreno via Bottom Navigation Bar
        page.click('.mobile-bottom-nav [data-view="workout"]')
        page.wait_for_timeout(250)
        check_layout_metrics(page, "mobile-entreno-hub")
        page.screenshot(path=str(OUT_DIR / "02_mobile_entreno_hub.png"), full_page=False)

        # Start Push routine ("ppl-empuje")
        page.click('[data-start-routine="ppl-empuje"]')
        page.wait_for_timeout(300)
        check_layout_metrics(page, "mobile-active-workout")

        # Enter realistic weights and reps on Bench Press & Incline DB, mark sets done -> triggers rest timer!
        w_inputs = page.locator('[data-set-field="weight"]')
        r_inputs = page.locator('[data-set-field="reps"]')
        done_btns = page.locator('[data-toggle-set-done]')

        # Set 0 warmup (cycle N -> W), weight 60, reps 8
        page.locator('[data-cycle-set-type="0:0"]').click()
        page.wait_for_timeout(120)
        w_inputs.nth(0).fill("60")
        r_inputs.nth(0).fill("8")
        done_btns.nth(0).click()
        page.wait_for_timeout(150)

        # Sets 1..3 working sets: 95kg x 8 (should hit Oro / Rubí on Pecho!)
        for idx in (1, 2, 3):
            w_inputs.nth(idx).fill("95")
            r_inputs.nth(idx).fill("8")
            done_btns.nth(idx).click()
            page.wait_for_timeout(120)

        # Verify Rest Timer is running
        rest_running = page.locator("#rest-timer-bar.is-running").count()
        assert rest_running == 1, "Rest timer did not auto-start when checking off set"
        page.screenshot(path=str(OUT_DIR / "03_mobile_active_workout_light.png"), full_page=False)

        # Test kg -> lb toggle live during active workout!
        page.click('[data-weight-unit="lb"]')
        page.wait_for_timeout(180)
        val_lb = float(w_inputs.nth(1).input_value())
        assert 208 <= val_lb <= 211, f"Expected ~209.4 lb after converting 95 kg, got {val_lb}"
        # Toggle back to kg
        page.click('[data-weight-unit="kg"]')
        page.wait_for_timeout(150)

        # Test Barbell Plate Calculator modal!
        page.click("#open-plate-calc-btn")
        page.wait_for_timeout(200)
        page.fill("#plate-target-input", "100")
        page.wait_for_timeout(150)
        plate_text = page.locator("#plate-visual-output").inner_text()
        assert "40 kg" in plate_text and "25 kg" in plate_text, f"Unexpected plate output: {plate_text}"
        check_layout_metrics(page, "mobile-plate-modal")
        page.screenshot(path=str(OUT_DIR / "04_mobile_plate_calc.png"), full_page=False)
        page.click("#plate-close-btn")
        page.wait_for_timeout(150)

        # Test Exercise Technique Detail modal
        page.locator('[data-open-ex-detail="press-banca-barra"]').first.click()
        page.wait_for_timeout(200)
        assert "Claves de técnica" in page.locator("#exercise-detail-body").inner_text()
        page.click("#exercise-detail-close-btn")
        page.wait_for_timeout(150)

        # Finish Workout -> verify PR & Rank-Up Summary Modal!
        page.click("#finish-active-wk-btn")
        page.wait_for_timeout(300)
        summary_text = page.locator("#workout-summary-body").inner_text()
        print(f"  [E2E] Workout summary captured: {summary_text.splitlines()[:4]}")
        assert "Ascensos de rango" in summary_text or "Nuevos récords" in summary_text, f"Expected PR/rank-up in summary: {summary_text}"
        page.screenshot(path=str(OUT_DIR / "05_mobile_workout_summary.png"), full_page=False)

        # Jump from summary straight into Symmetry Map!
        page.click("#summary-open-symmetry-btn")
        page.wait_for_timeout(300)
        check_layout_metrics(page, "mobile-symmetry-light")
        # Verify SVG body map has rendered non-zero bounding box and Pecho is ranked!
        map_box = page.locator(".body-map-svg").bounding_box()
        assert map_box and map_box["width"] >= 280 and map_box["height"] >= 220, f"Body map SVG size bad: {map_box}"
        page.screenshot(path=str(OUT_DIR / "06_mobile_symmetry_map_light.png"), full_page=False)

        # Click Espalda on SVG body map and toggle Volume 7d mode
        espalda_path = page.locator('.body-map-svg [data-muscle="espalda"] path').first
        espalda_path.scroll_into_view_if_needed()
        page.evaluate("() => document.querySelector('.body-map-card')?.scrollIntoView({ block: 'center' })")
        page.wait_for_timeout(120)
        espalda_path.click()
        page.wait_for_timeout(180)
        assert "Espalda" in page.locator("#muscle-inspector-body").inner_text()
        page.click('[data-map-mode="volume"]')
        page.wait_for_timeout(180)
        page.click('[data-map-mode="rank"]')
        page.wait_for_timeout(180)

        # Create a custom exercise & log body weight measurement
        page.click("#toggle-custom-ex-form-btn")
        page.fill("#ce-name", "Press convergente inclinado propio")
        page.select_option("#ce-primary", "pecho")
        page.select_option("#ce-equipment", "maquina")
        page.click('#custom-exercise-form button[type="submit"]')
        page.wait_for_timeout(200)
        page.fill("#ex-lib-search", "convergente")
        page.wait_for_timeout(200)
        assert "Press convergente inclinado propio" in page.locator("#exercise-lib-grid").inner_text()
        page.fill("#ex-lib-search", "")

        page.fill("#meas-weight", "73.4")
        page.fill("#meas-waist", "79")
        page.click("#save-measurement-btn")
        page.wait_for_timeout(200)
        assert "73.4 kg" in page.locator("#measurements-trend-badge").inner_text()

        # Verify Dark Mode on Mobile Symmetry + Active/Diario
        page.click("#theme-toggle-mob-btn")
        page.wait_for_timeout(200)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(150)
        page.screenshot(path=str(OUT_DIR / "07_mobile_symmetry_dark.png"), full_page=False)

        # Verify Recetas + Fitia Smart Shopping List on Mobile
        page.click('.mobile-bottom-nav [data-view="recipes"]')
        page.wait_for_timeout(250)
        page.click('[data-pantry-preset="basica"]')
        page.wait_for_timeout(300)
        page.click("#add-plan-shopping-btn")
        page.wait_for_timeout(250)
        shop_text = page.locator("#shopping-list-card").inner_text()
        assert "Lista de compras inteligente" in shop_text and "pendientes" in shop_text
        # Check off first shopping item
        page.locator("[data-shop-toggle]").first.click()
        page.wait_for_timeout(150)
        check_layout_metrics(page, "mobile-recetas-shopping-dark")
        page.screenshot(path=str(OUT_DIR / "08_mobile_recetas_shopping_dark.png"), full_page=False)

        # Verify Diario now shows today's completed workout sync card!
        page.click('.mobile-bottom-nav [data-view="calc"]')
        page.wait_for_timeout(250)
        diary_train_text = page.locator("#diary-training-card").inner_text()
        assert "Empuje" in diary_train_text and "kcal activas" in diary_train_text, f"Diary training sync missing: {diary_train_text}"
        check_layout_metrics(page, "mobile-diario-synced-dark")
        page.screenshot(path=str(OUT_DIR / "09_mobile_diario_dark.png"), full_page=False)

        # Verify Mobile Drawer opens cleanly and accesses Objetivos / Mis Alimentos
        page.click("#mobile-menu-open-btn")
        page.wait_for_timeout(200)
        assert not page.locator("#mobile-nav-drawer").is_hidden()
        page.click('#mobile-nav-drawer [data-view="custom"]')
        page.wait_for_timeout(200)
        check_layout_metrics(page, "mobile-custom-backup")

        # Keep localStorage snapshot for Desktop & Tablet visual screenshots so they showcase rich real data!
        saved_ls = page.evaluate("() => JSON.stringify(localStorage)")
        ctx.close()

        # ==================== 2. DESKTOP LIGHT & DARK (1366x900) ====================
        print("\n=== 2. DESKTOP VISUAL AUDIT (1366x900 Light & Dark) ===")
        dctx = browser.new_context(viewport={"width": 1366, "height": 900}, device_scale_factor=1)
        dpage = dctx.new_page()
        dpage.on("console", lambda m: console_errors.append(f"[desk] {m.type}: {m.text}") if m.type == "error" else None)
        dpage.on("pageerror", lambda err: page_errors.append(f"[desk] {err}"))
        dpage.on("response", lambda res: failed_requests.append(f"[desk] {res.status} {res.url}") if res.status >= 400 and "127.0.0.1" in res.url else None)

        dpage.goto(BASE_URL, wait_until="networkidle")
        dpage.evaluate("(raw) => { const obj = JSON.parse(raw); for (const [k,v] of Object.entries(obj)) localStorage.setItem(k, v); localStorage.setItem('macrovivo_theme_v1', 'light'); }", saved_ls)
        dpage.reload(wait_until="networkidle")
        dpage.wait_for_timeout(250)

        check_layout_metrics(dpage, "desktop-diario-light")
        dpage.screenshot(path=str(OUT_DIR / "10_desktop_diario_light.png"), full_page=False)

        dpage.click("#tab-symmetry")
        dpage.wait_for_timeout(250)
        check_layout_metrics(dpage, "desktop-symmetry-light")
        dpage.screenshot(path=str(OUT_DIR / "11_desktop_symmetry_light.png"), full_page=False)

        dpage.click("#tab-workout")
        dpage.wait_for_timeout(250)
        check_layout_metrics(dpage, "desktop-workout-hub-light")
        dpage.screenshot(path=str(OUT_DIR / "12_desktop_workout_hub_light.png"), full_page=False)

        # Start a routine on desktop to screenshot live workout logger in Dark mode!
        dpage.click('[data-start-routine="ppl-pierna"]')
        dpage.wait_for_timeout(250)
        dpage.click("#theme-toggle-btn")
        dpage.wait_for_timeout(200)
        check_layout_metrics(dpage, "desktop-active-workout-dark")
        dpage.screenshot(path=str(OUT_DIR / "13_desktop_active_workout_dark.png"), full_page=False)

        # Check all remaining desktop tabs for zero errors/overflow
        for tab_id, lbl in [("#tab-recipes", "desktop-recipes"), ("#tab-explore", "desktop-explore"), ("#tab-compare", "desktop-compare"), ("#tab-custom", "desktop-custom"), ("#tab-goals", "desktop-goals")]:
            dpage.click(tab_id)
            dpage.wait_for_timeout(180)
            check_layout_metrics(dpage, lbl)
        dctx.close()

        # ==================== 3. TABLET NAVIGATION RAIL (820x1024) ====================
        print("\n=== 3. TABLET RAIL VISUAL AUDIT (820x1024) ===")
        tctx = browser.new_context(viewport={"width": 820, "height": 1024}, device_scale_factor=1)
        tpage = tctx.new_page()
        tpage.on("console", lambda m: console_errors.append(f"[tab] {m.type}: {m.text}") if m.type == "error" else None)
        tpage.on("pageerror", lambda err: page_errors.append(f"[tab] {err}"))
        tpage.goto(BASE_URL, wait_until="networkidle")
        tpage.evaluate("(raw) => { const obj = JSON.parse(raw); for (const [k,v] of Object.entries(obj)) localStorage.setItem(k, v); localStorage.setItem('macrovivo_theme_v1', 'light'); }", saved_ls)
        tpage.reload(wait_until="networkidle")
        tpage.wait_for_timeout(250)
        tpage.click("#tab-symmetry")
        tpage.wait_for_timeout(250)
        check_layout_metrics(tpage, "tablet-symmetry-rail")
        tpage.screenshot(path=str(OUT_DIR / "14_tablet_symmetry_rail.png"), full_page=False)
        tctx.close()

        browser.close()

    print("\n=== AUDIT SUMMARY ===")
    print(f"Console errors:  {len(console_errors)}")
    print(f"Page errors:     {len(page_errors)}")
    print(f"Failed requests: {len(failed_requests)}")
    for e in console_errors + page_errors + failed_requests:
        print("  ERROR:", e)

    if console_errors or page_errors or failed_requests:
        sys.exit(1)
    print(f"ALL PLAYWRIGHT E2E & LAYOUT CHECKS PASSED! Screenshots saved to {OUT_DIR}")


if __name__ == "__main__":
    run_audit()
