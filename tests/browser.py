"""Optional end-to-end checks. Run from the repo with Python and Playwright."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / "docs" / "index.html").as_uri()
expect.set_options(timeout=4000)


def exercise(browser):
    ctx = browser.new_context(offline=True, viewport={"width": 1366, "height": 900})
    page = ctx.new_page()
    page.set_default_timeout(4000)
    errors, requests = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: requests.append(req.url) if req.url.startswith(("http:", "https:")) else None)
    page.on("dialog", lambda dialog: dialog.accept())
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    # Capture clipboard writes without touching a developer's real clipboard.
    page.add_init_script("""
      Object.defineProperty(navigator, 'clipboard', {
        value:{ writeText: async value=>{window.testCopy=value} }
      })
    """)
    page.goto(URL + "#en")
    inp = page.locator("#input")
    output = page.locator("#output")
    expect(page.locator("#total")).to_have_text("6 masked")
    expect(page.locator("mark")).to_have_count(6)
    assert page.evaluate("""() => {
      const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);
      return new Set(ids).size === ids.length;
    }""")
    page.click("#example")
    expect(inp).to_have_value((ROOT / "examples" / "rtl.txt").read_text().strip())
    expect(output).to_contain_text("[PHONE_1]")
    page.click("#lang")
    expect(page.locator("html")).to_have_attribute("dir", "rtl")
    page.click("#theme")
    assert page.locator("html").evaluate("e=>e.classList.contains('dark')")
    page.click("#helpBtn")
    expect(page.locator("#helpBox")).to_be_visible()
    page.keyboard.press("Escape")
    # Simulate plain pasting over a demo without including the demo in the result.
    inp.evaluate("""el=>{
      const data = new DataTransfer();
      data.setData('text/plain','demo@example.com ERROR 404');
      el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true}));
    }""")
    expect(output).to_have_text("[EMAIL_1] ERROR 404")
    expect(page.locator("#sample")).to_be_hidden()
    page.click("#lang")
    page.click("#theme")
    raw = "Team.Name user@example.com\n```\n<img src=x onerror=alert(1)>\nTeam.Name"
    inp.fill(raw)
    expect(output).to_contain_text("Team.Name [EMAIL_1]")
    assert output.locator("img").count() == 0
    inp.select_text()
    inp.evaluate("el=>el.setSelectionRange(0,9)")
    page.click("#mask")
    expect(page.locator("#term")).to_have_value("Team.Name")
    page.click("#addTerm")
    expect(output).to_contain_text("[CUSTOM_1]")
    page.click("#customBox .close:last-child")
    masked = raw.replace("Team.Name", "[CUSTOM_1]").replace("user@example.com", "[EMAIL_1]")
    assert output.text_content() == masked
    page.click("#copy")
    assert page.evaluate("window.testCopy") == masked
    page.click("#markdown")
    assert page.evaluate("window.testCopy") == "````text\n" + masked + "\n````\n"
    with TemporaryDirectory() as temp, page.expect_download() as event:
        page.click("#download")
        saved = Path(temp) / event.value.suggested_filename
        event.value.save_as(saved)
        assert saved.read_text() == masked
    page.click("#mask")
    page.click("#terms button")
    page.keyboard.press("Escape")
    expect(output).to_contain_text("Team.Name")
    page.evaluate("() => { navigator.clipboard.writeText = async ()=>{throw Error('denied')} }")
    page.click("#copy")
    expect(page.locator("#manualOutput")).to_have_value(output.text_content())
    page.keyboard.press("Escape")
    page.click("#clear")
    expect(inp).to_have_value("")
    expect(page.locator("#copy")).to_be_disabled()
    expect(page.locator("#manualOutput")).to_have_value("")

    def feed(data):
        page.locator("#file").set_input_files({"name": "sample.txt", "mimeType": "text/plain", "buffer": data})

    feed(b"token=fake")
    expect(output).to_have_text("token=[SECRET_1]")
    for data in [b"\xff\xfe", b"A" * 524289, b"binary\0", b"a\n" * 12001]:
        feed(data)
        expect(page.locator("#error")).to_be_visible()
        for button in ["#copy", "#markdown", "#download"]:
            expect(page.locator(button)).to_be_disabled()
        assert "SECRET_1" not in output.text_content()
    page.evaluate("""() => {
      const dt=new DataTransfer();
      dt.items.add(new File(['192.0.2.8'], 'test.log', {type:'text/plain'}));
      document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,cancelable:true}));
    }""")
    expect(output).to_have_text("[IP_1]")
    page.click("#clear")
    page.click("#example")
    for lang in ("en", "ar"):
        if lang == "ar":
            page.click("#lang")
        for width in [320, 375, 414, 768, 851, 980, 1280, 1440]:
            page.set_viewport_size({"width": width, "height": 800})
            assert page.evaluate("""() =>
              document.documentElement.scrollWidth <= innerWidth &&
              [...document.querySelectorAll('.panelHead,.toolbar')].every(el=>
                el.scrollWidth <= el.clientWidth)
            """), (lang, width)
    assert not requests, requests
    assert not errors, errors
    ctx.close()
    print("Browser checks passed. No HTTP(S) requests observed.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        try:
            exercise(browser)
        finally:
            browser.close()
