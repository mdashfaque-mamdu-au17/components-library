import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REGISTRY_PATH = path.join(__dirname, "../src/registry/components");
const PUBLIC_FOLDER = path.join(__dirname, "../public/registry");

async function buildRegistry() {
  try {
    // Ensure the public/registry folder exists
    await fs.mkdir(PUBLIC_FOLDER, { recursive: true });

    // Read all files in the registry components folder
    const files = await fs.readdir(REGISTRY_PATH);

    for (const file of files) {
      if (!file.endsWith(".tsx") && !file.endsWith(".ts")) continue;

      const name = file.replace(/\.tsx?$/, "");
      const filePath = path.join(REGISTRY_PATH, file);
      const content = await fs.readFile(filePath, "utf-8");

      // Basic Registry Item Schema
      // We can expand this later to parse dependencies automatically
      const registryItem = {
        name: name,
        type: "registry:component",
        files: [
          {
            name: file,
            content: content,
          },
        ],
        // Default empty arrays, we will populate these manually or via AST parsing later
        dependencies: [], 
        registryDependencies: [],
      };

      const outputPath = path.join(PUBLIC_FOLDER, `${name}.json`);
      await fs.writeFile(outputPath, JSON.stringify(registryItem, null, 2));
      console.log(`✅ Built registry item: ${name}.json`);
    }

    console.log("🎉 Registry build complete!");
  } catch (error) {
    console.error("❌ Failed to build registry:", error);
  }
}

buildRegistry();
