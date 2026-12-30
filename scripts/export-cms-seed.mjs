import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const root = process.cwd();
const tempDir = await mkdtemp(path.join(os.tmpdir(), "adwmi-cms-seed-"));

try {
  for (const name of ["site-config", "cms-bootstrap"]) {
    const source = await readFile(path.join(root, "src/lib", `${name}.ts`), "utf8");
    const output = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
      fileName: `${name}.ts`,
    }).outputText.replaceAll("@/lib/site-config", "./site-config.mjs");
    await writeFile(path.join(tempDir, `${name}.mjs`), output, "utf8");
  }

  const siteConfigModule = await import(pathToFileURL(path.join(tempDir, "site-config.mjs")).href);
  const cms = await import(pathToFileURL(path.join(tempDir, "cms-bootstrap.mjs")).href);
  const siteConfig = siteConfigModule.siteConfig;

  const bundle = {
    settings: {
      description: siteConfig.description,
      timezoneLabel: siteConfig.timezoneLabel,
    },
    contentBlocks: cms.cmsContentSeeds,
    contentItems: cms.cmsItemSeeds,
    mediaLinks: cms.cmsMediaLinkSeeds,
    navigationGroups: cms.cmsNavGroupSeeds,
    navigationItems: cms.cmsNavItemSeeds,
    labelFallbacks: cms.cmsLabelFallbacks,
  };

  const target = path.join(root, "src/lib/cms-seed-data.json");
  await writeFile(target, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");
  console.log(`Wrote ${path.relative(root, target)}`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
