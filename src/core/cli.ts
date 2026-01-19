import { parseArgs } from "@std/cli";
import { colors } from "../utils/colors.ts";

export async function runCLI(): Promise<void> {
    const rawArgs = Deno.args;
    const [command, subcommand, ...rest] = rawArgs;

    const args = parseArgs(Deno.args, {
        boolean: ["help", "verbose", "json"],
        string: ["output"],
        alias: {
            h: "help",
            v: "verbose",
            o: "output",
        },
    });

    // Handle help
    if (args.help || !command){
        showHelp();
        Deno.exit(0);
    }

    // Route commands
    switch (command) {
        case "hello":
            await handleHello(subcommand, args);
            break
        case "list":
            await handleList(args);
            break;
        case "game":
            await handleGame(subcommand, rest[0], args);
            break;
        case "count":
            await handleCount(subcommand, args);
            break;
        default:
            console.error(colors.red(`Unknown command: ${command}`));
            showHelp();
            Deno.exit(1);
    }
}

function showHelp(): void {
    console.log(`
Nicks CLI Tool v1.0.0
I cbb creating the help command but I will eventually get claude to make it for me`)
}

async function handleGame(rows: string, cols: string, args: any){
    if(!rows || ! cols){
        console.error("rows and cols is required");
        Deno.exit(1);
    }

    const command = new Deno.Command("deno",{
        args: ["run", "--allow-read", "src/game/game.ts", cols, rows],
        stdin: "inherit",
        stdout: "inherit",
        stderr: "inherit",
    });

    const { code } = await command.output();
    Deno.exit(code);
}

async function handleHello(name: string | undefined, args: any) {
    if (!name) {
        console.error("Error: Name is required");
        console.log("Usage: nick=cli hello <name>");
        Deno.exit(1);
    }

    const greeting = `Hello, ${name}`;

    if (args.json) {
        console.log(JSON.stringify({ message: greeting }));
    } else {
        console.log(greeting);
    }
    
    if (args.verbose) {
        console.log(`Verbose mode: Greeted ${name} at ${new Date().toISOString()}`);
    }
}

async function handleList(args: any) {
    const items = ["item1", "item2", "item3"];
    if (args.json) {
        console.log(JSON.stringify({ items }));
    } else {
        console.log("Items:");
        items.forEach((item, i) => console.log(` ${i + 1}. ${item}`));
    }
}

async function handleCount(countToStr: string, args:any){
    const countTo = parseInt(countToStr);
    for(let i = 0 ; i < countTo; i++){
        console.log(colors.red(String(i+1)));
        await new Promise(resolve => setTimeout(resolve, 100));
    }
}