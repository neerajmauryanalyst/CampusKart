import { test, expect } from "@playwright/test";
test("seller publishes, buyer saves and contacts, seller closes", async ({
  page,
  browser,
}) => {
  const run = Date.now();
  async function join(p, name) {
    await p.goto("/");
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.getByText(/New to CampusKart/).click();
    await p.getByLabel("Full name").fill(name);
    await p.getByLabel("College email").fill(name + run + "@example.org");
    await p.getByLabel("Password").fill("Only for testing!");
    await p
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await expect(p.getByLabel("Account", { exact: true })).toBeVisible();
  }
  await join(page, "Seller");
  await page.getByText("Sell", { exact: true }).click();
  const item = "Calculus " + run;
  await page.getByLabel("Item title").fill(item);
  await page.getByLabel("Price").fill("500");
  await page.getByLabel("Campus pickup").fill("Library");
  await page.getByLabel("Photo").setInputFiles("public/1.jpg");
  await page.getByText("Draft with Gemini").click();
  await expect(page.getByText(/Template/)).toBeVisible();
  await page.getByText("Publish listing").click();
  await expect(page.getByText(item)).toBeVisible();
  const buyer = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await join(buyer, "Buyer");
  await buyer.getByLabel("Search listings").fill(item);
  await buyer.getByLabel("Save " + item).click();
  await expect(buyer.getByLabel("Unsave " + item)).toBeVisible();
  await buyer.reload();
  await buyer.getByLabel("Saved items").click();
  await buyer.getByText(item).click();
  await buyer
    .getByPlaceholder("Is this still available?")
    .fill("Meet at noon?");
  await buyer.getByText("Message seller").click();
  await expect(buyer.getByText("Meet at noon?")).toBeVisible();
  await page.getByLabel("Messages", { exact: true }).click();
  await expect(page.getByText("Meet at noon?")).toBeVisible();
  await page.getByText(item, { exact: false }).click();
  await page.getByText("Mark as sold").click();
  await expect(page.getByText("sold", { exact: true }).first()).toBeVisible();
  await buyer.close();
});
