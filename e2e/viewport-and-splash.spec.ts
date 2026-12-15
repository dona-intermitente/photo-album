import { expect, test } from "@playwright/test";
import { SPLASH_LABELS, pageItem, waitForPlatform } from "./helpers";

const GITHUB_URL = "https://github.com/dona-intermitente";
const BEHANCE_URL = "https://www.behance.net/sindidaconceicao";

test.describe("viewport gate and splash", () => {
  test("blocks below 768px, recovers on resize without reload, blocks again", async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 900 });
    await page.goto("/");

    await expect(page.getByText("Lo sentimos mucho", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Esta web requiere una pantalla más grande para funcionar correctamente.", {
        exact: true,
      }),
    ).toBeVisible();

    const repository = page.getByRole("link", { name: "Repositorio", exact: true });
    await expect(repository).toHaveAttribute("href", GITHUB_URL);
    await expect(repository).toHaveAttribute("target", "_blank");

    const moreProjects = page.getByRole("link", { name: "Más proyectos", exact: true });
    await expect(moreProjects).toHaveAttribute("href", BEHANCE_URL);
    await expect(moreProjects).toHaveAttribute("target", "_blank");

    // The splash must never run while the viewport is too small.
    await expect(page.getByText(SPLASH_LABELS[0], { exact: true })).toHaveCount(0);

    // Growing the window recovers in place (no reload) and restarts the splash.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.getByText(SPLASH_LABELS[0], { exact: true })).toBeVisible();
    await waitForPlatform(page);
    await expect(page.getByText("Lo sentimos mucho", { exact: true })).toHaveCount(0);

    // Shrinking again blocks the platform immediately.
    await page.setViewportSize({ width: 700, height: 900 });
    await expect(page.getByText("Lo sentimos mucho", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Capas y páginas", exact: true })).toHaveCount(0);
  });

  test("splash plays the three labels in order and then activates the platform", async ({
    page,
  }) => {
    await page.goto("/");

    const [first, second, third] = SPLASH_LABELS;

    await expect(page.getByText(first, { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(second, { exact: true })).toBeVisible();
    await expect(page.getByText(first, { exact: true })).toHaveCount(0);
    await expect(page.getByText(third, { exact: true })).toBeVisible();
    await expect(page.getByText(second, { exact: true })).toHaveCount(0);

    await waitForPlatform(page);

    await expect(page.getByText(third, { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Capas y páginas", exact: true })).toBeEnabled();
    await expect(pageItem(page, 0).getByRole("heading", { level: 1 })).toBeVisible();
  });
});
