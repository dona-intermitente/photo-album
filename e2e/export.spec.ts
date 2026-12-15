import { expect, test } from "@playwright/test";
import {
  addContentPage,
  coverEditorPopover,
  expectPersistedAlbum,
  exportAlbum,
  gotoPlatform,
  openCoverEditor,
  pngFile,
  uploadPhotos,
} from "./helpers";

test.describe("PDF export", () => {
  test("a cover-only album exports a single 16:9 page", async ({ page }) => {
    await gotoPlatform(page);

    const pdf = await exportAlbum(page);

    expect(pdf.fileName).toBe("Nuestro Álbum.pdf");
    expect(pdf.pageCount).toBe(1);
    expect(pdf.width / pdf.height).toBeCloseTo(16 / 9, 2);
  });

  test("a multi-page album exports its sanitized title and one page per album page", async ({
    page,
  }) => {
    await gotoPlatform(page);

    const editor = await openCoverEditor(page);
    await editor.getByLabel("Título", { exact: true }).fill("Mi Álbum");
    await expect(editor.getByLabel("Título", { exact: true })).toHaveValue("Mi Álbum");
    await page.keyboard.press("Escape");
    await expect(coverEditorPopover(page)).toHaveCount(0);

    await addContentPage(page);
    await uploadPhotos(page, 0, [pngFile("foto.png", "#111827")]);

    const album = await expectPersistedAlbum(
      page,
      (snapshot) => snapshot.pages.length === 2 && snapshot.pages[1]?.photos.length === 1,
    );
    expect(album.pages[0]?.cover?.title).toBe("Mi Álbum");

    const pdf = await exportAlbum(page);

    expect(pdf.fileName).toBe("Mi Álbum.pdf");
    expect(pdf.pageCount).toBe(album.pages.length);
    expect(pdf.bytes.byteLength).toBeGreaterThan(10 * 1024);
  });
});
