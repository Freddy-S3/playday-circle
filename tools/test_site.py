"""Render Playday Circle in Chromium and exercise its safety-critical flow.

Usage:
    py tools/test_site.py --url http://127.0.0.1:4173
"""

from __future__ import annotations

import argparse
from pathlib import Path


def run(base_url: str) -> int:
    from playwright.sync_api import sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        console_errors: list[str] = []
        failed_requests: list[str] = []
        page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
        page.on("requestfailed", lambda request: failed_requests.append(request.url))

        page.goto(base_url, wait_until="networkidle")
        page.wait_for_timeout(300)
        assert "Find your people" in page.locator("h1").inner_text()

        page.locator("form.trip-form").evaluate("(form) => form.requestSubmit()")
        page.locator(".match-card").first.wait_for()
        assert page.locator(".match-card").count() == 2

        page.locator(".conversation-button").first.click()
        safe_message = "We can compare the animal exhibits together, then choose a picnic spot."
        page.locator(".message-form textarea").fill(safe_message)
        page.locator("form.message-form").evaluate("(form) => form.requestSubmit()")
        page.locator(".message p", has_text=safe_message).last.wait_for()
        assert not console_errors, console_errors

        page.locator(".message-form textarea").fill("Email me at parent@example.com")
        page.locator("form.message-form").evaluate("(form) => form.requestSubmit()")
        page.locator(".conversation .error").wait_for()
        assert "contact details" in page.locator(".conversation .error").inner_text()
        expected_validation = "Failed to load resource: the server responded with a status of 422"
        assert not [error for error in console_errors if expected_validation not in error]

        for width in (1440, 900, 390):
            page.set_viewport_size({"width": width, "height": 900})
            page.wait_for_timeout(200)
            overflow = page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            assert overflow == 0, f"horizontal overflow at {width}px: {overflow}px"

        output_dir = Path("test-results")
        output_dir.mkdir(exist_ok=True)
        page.set_viewport_size({"width": 1440, "height": 900})
        page.screenshot(path=str(output_dir / "playday-circle.png"), full_page=True)
        assert not failed_requests, failed_requests
        print("PASS: content, matches, safe messaging, sensitive-detail blocking and responsive rendering")
        print(f"Expected validation console notices: {len(console_errors)}")
        browser.close()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:4173")
    return run(parser.parse_args().url)


if __name__ == "__main__":
    raise SystemExit(main())
