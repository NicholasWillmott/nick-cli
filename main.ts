import { runCLI } from "./src/core/cli.ts"

// Run CLI
if(import.meta.main){
    await runCLI();
}

