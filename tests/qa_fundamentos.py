from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
FILE_URL = Path(__file__).resolve().parent.parent / "public" / "index.html"
URL = FILE_URL.as_uri()

console_errors = []
page_errors = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))

    page.goto(URL, wait_until="load")
    page.wait_for_timeout(300)

    # Open Fundamentos tab
    page.click('[data-tab="fundamentos"]')
    page.wait_for_timeout(250)
    overflow_desk = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")

    # Click lesson 02 and mark understood
    page.locator("#lessonRail .lesson-pill").nth(1).click()
    page.wait_for_timeout(150)
    page.click("#btnToggleLessonDone")
    page.wait_for_timeout(150)
    assert "1 / 6" in page.locator("#lessonProgressBadge").inner_text()

    # Screenshot desktop Fundamentos
    page.screenshot(path=str(OUT / "desktop_fundamentos.png"), full_page=False)

    # Test fill-in-the-blank interactive check
    page.locator("#inp-FB1").fill('"r"')
    page.locator('[data-fb-check="FB1"]').click()
    page.wait_for_timeout(150)
    assert "1 / 8" in page.locator("#fbProgressBadge").inner_text()
    page.locator("#inp-FB4").scroll_into_view_if_needed()
    page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / "desktop_fillblanks.png"), full_page=False)

    # Test mobile 390x844 on Fundamentos
    page.set_viewport_size({"width": 390, "height": 844})
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(250)
    overflow_mob = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    page.screenshot(path=str(OUT / "mobile_fundamentos.png"), full_page=False)

    # Check fixed hero orphan 'c' on mobile
    page.click('[data-tab="radiografia"]')
    page.wait_for_timeout(200)
    overflow_mob_rad = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")

    browser.close()

print("=== Fundamentos Playwright QA ===")
print(f"Desktop overflow: {overflow_desk} px")
print(f"Mobile overflow (fundamentos): {overflow_mob} px")
print(f"Mobile overflow (radiografia): {overflow_mob_rad} px")
print(f"Console errors: {len(console_errors)} -> {console_errors}")
print(f"Page errors: {len(page_errors)} -> {page_errors}")
