from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
URL = "http://127.0.0.1:8788/"

console_errors = []
page_errors = []
failed_requests = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.on("requestfailed", lambda r: failed_requests.append(f"{r.url}: {r.failure}"))

    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(400)

    # 1. Desktop light Radiografia
    overflow_desktop = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    page.screenshot(path=str(OUT / "desktop_light_radiografia.png"), full_page=True)

    # Click rubric segment
    page.locator("#rubricBar button").nth(2).click()
    assert "selected" in page.locator("#rubricGrid .rubric-card").nth(2).get_attribute("class")

    # Toggle dark mode
    page.click("#themeToggle")
    page.wait_for_timeout(200)
    assert page.evaluate("document.documentElement.getAttribute('data-theme')") == "dark"
    page.screenshot(path=str(OUT / "desktop_dark_radiografia.png"), full_page=False)
    page.click("#themeToggle")
    page.wait_for_timeout(150)

    # 2. Quiz Generator flow
    page.click('[data-tab="quiz"]')
    page.wait_for_timeout(200)
    pool_text = page.locator("#poolBadge").inner_text()
    assert "35" in pool_text, f"Unexpected pool badge: {pool_text}"
    page.click("#btnGenerateQuiz")
    page.wait_for_timeout(250)
    assert page.locator(".q-card").is_visible()
    page.locator(".opt-btn").first.click()
    page.wait_for_timeout(200)
    assert page.locator(".exp-box").is_visible()
    assert not page.locator("#qNextBtn").is_disabled()
    page.screenshot(path=str(OUT / "desktop_quiz.png"), full_page=False)
    page.click("#qNextBtn")
    page.wait_for_timeout(150)

    # 3. Past exams + Mini-Lab
    page.click('[data-tab="examenes"]')
    page.wait_for_timeout(250)
    lab_k = page.locator("#labOutK").inner_text()
    assert "2500.00" in lab_k, f"Expected 2500.00 in labOutK, got: {lab_k}"
    page.screenshot(path=str(OUT / "desktop_examenes_k.png"), full_page=False)

    page.locator("#examSwitch button").nth(1).click()
    page.wait_for_timeout(200)
    lab_l = page.locator("#labOutL").inner_text()
    assert ("TRACCION" in lab_l) or ("COMPRESION" in lab_l), f"Unexpected labOutL: {lab_l}"

    # 4. Topics accordion
    page.click('[data-tab="temas"]')
    page.wait_for_timeout(200)
    page.locator("#toggleAllTopicsBtn").click()
    page.wait_for_timeout(200)
    open_count = page.locator(".topic-card.open").count()
    assert open_count == 6, f"Expected 6 open topics, got {open_count}"

    # 5. Simulacros checkboxes
    page.click('[data-tab="simulacros"]')
    page.wait_for_timeout(200)
    page.locator('[data-sim="0"][data-key="leer"]').check()
    page.locator('[data-sim="0"][data-key="calc"]').check()
    page.wait_for_timeout(150)
    sim_badge = page.locator(".sim-card .chip").first.inner_text()
    assert "10/20" in sim_badge, f"Expected 10/20, got {sim_badge}"

    # 6. Mobile 390x844
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('[data-tab="radiografia"]')
    page.wait_for_timeout(250)
    overflow_mobile = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    page.screenshot(path=str(OUT / "mobile_radiografia.png"), full_page=True)

    page.click('[data-tab="quiz"]')
    page.wait_for_timeout(200)
    overflow_mobile_quiz = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")

    browser.close()

print("=== Playwright QA Report ===")
print(f"Desktop overflow (px): {overflow_desktop}")
print(f"Mobile overflow radiografia (px): {overflow_mobile}")
print(f"Mobile overflow quiz (px): {overflow_mobile_quiz}")
print(f"Console errors: {len(console_errors)} -> {console_errors}")
print(f"Page errors: {len(page_errors)} -> {page_errors}")
print(f"Failed requests: {len(failed_requests)} -> {failed_requests}")
print("Screenshots saved to:", OUT)
