from pathlib import Path
from playwright.sync_api import sync_playwright

FILE_URL = Path(__file__).resolve().parent.parent / "public" / "index.html"
OUT = Path(__file__).resolve().parent / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)

console_errors = []
page_errors = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.goto(FILE_URL.as_uri(), wait_until="load")
    page.wait_for_timeout(250)

    # 1. Verify highlightC now actually highlights string literals (.tok-str)
    page.click('[data-tab="examenes"]')
    page.wait_for_timeout(200)
    tok_str_count = page.locator("#examView .tok-str").count()
    assert tok_str_count >= 2, f"Expected .tok-str tokens in CB415-K code, got {tok_str_count}"

    # 2. Verify formatRichText preserves "4 * 3 * 2 * 1" without <em>
    page.click('[data-tab="quiz"]')
    page.select_option("#fTopic", "recursividad")
    page.select_option("#fCount", "all")
    page.click("#btnGenerateQuiz")
    page.wait_for_timeout(200)
    # Answer RE5 if visible; simpler check: ensure no accidental <em> inside .opt-btn
    em_in_opts = page.locator(".opt-btn em").count()
    assert em_in_opts == 0, f"Unexpected <em> inside quiz options: {em_in_opts}"

    # 3. Verify fill-in-the-blank case sensitivity, wrongHints & Ver respuesta
    page.click('[data-tab="fundamentos"]')
    page.wait_for_timeout(200)
    # FB2: lowercase null must be rejected
    page.locator("#inp-FB2").fill("null")
    page.locator('[data-fb-check="FB2"]').click()
    page.wait_for_timeout(120)
    assert "0 / 8" in page.locator("#fbProgressBadge").inner_text(), "lowercase null should NOT count as solved"
    assert "mayúsculas" in page.locator("#msg-FB2").inner_text().lower()

    # FB1: bare r triggers specific double-quote hint
    page.locator("#inp-FB1").fill("r")
    page.locator('[data-fb-check="FB1"]').click()
    page.wait_for_timeout(120)
    assert "comillas dobles" in page.locator("#msg-FB1").inner_text().lower()

    # FB1: Ver respuesta does NOT inflate counter
    page.locator('[data-fb-show="FB1"]').click()
    page.wait_for_timeout(120)
    assert "0 / 8" in page.locator("#fbProgressBadge").inner_text(), "Ver respuesta should NOT count as solved"

    # FB1: valid "r" + Comprobar DOES count
    page.locator('[data-fb-check="FB1"]').click()
    page.wait_for_timeout(120)
    assert "1 / 8" in page.locator("#fbProgressBadge").inner_text()

    # 4. Mobile overflow check
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(200)
    mob_ov = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")

    # 5. Desktop screenshot showing fixed syntax-highlighted strings in Fundamentos
    page.set_viewport_size({"width": 1440, "height": 900})
    page.click('[data-tab="examenes"]')
    page.wait_for_timeout(200)
    page.screenshot(path=str(OUT / "desktop_fixed_highlight.png"), full_page=False)

    # 6. Verify Simulacros sample input/output visible
    page.click('[data-tab="simulacros"]')
    page.wait_for_timeout(150)
    assert "ejemplo de entrada" in page.locator("#panel-simulacros").inner_text().lower()

    browser.close()

print("=== EGM Regression QA ===")
print(f"String literal tokens (.tok-str): {tok_str_count}")
print(f"Mobile overflow (px): {mob_ov}")
print(f"Console errors: {len(console_errors)} -> {console_errors}")
print(f"Page errors: {len(page_errors)} -> {page_errors}")
