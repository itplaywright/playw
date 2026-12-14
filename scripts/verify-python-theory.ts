import assert from "node:assert/strict"
import { Sandbox } from "@vercel/sandbox"
import dotenv from "dotenv"
import { originalCurriculum, theoryCurriculum, theoryUnits } from "./python-course/theory"

dotenv.config({ path: ".env.local", quiet: true })

const verify = [
    "from concurrent.futures import ThreadPoolExecutor",
    "from pathlib import Path",
    "import json, subprocess, sys, tempfile",
    "def run_example(example):",
    "    with tempfile.TemporaryDirectory() as folder:",
    "        script = Path(folder) / 'example.py'",
    "        script.write_text(example['source'], encoding='utf-8')",
    "        try:",
    "            completed = subprocess.run([sys.executable, '-B', str(script)], cwd=folder, capture_output=True, text=True, timeout=12)",
    "        except subprocess.TimeoutExpired:",
    "            return example['lesson'] + ': timed out'",
    "        if completed.returncode:",
    "            return example['lesson'] + '\\n' + completed.stderr",
    "        return None",
    "examples = json.loads(Path('examples.json').read_text(encoding='utf-8'))",
    "with ThreadPoolExecutor(max_workers=2) as pool:",
    "    failures = [error for error in pool.map(run_example, examples) if error]",
    "if failures:",
    "    print('\\n'.join(failures))",
    "    sys.exit(1)",
    "print(f'{len(examples)} working examples passed.')",
].join("\n")

async function run() {
    const original = originalCurriculum().flatMap(module => module.lessons)
    const updated = theoryCurriculum().flatMap(module => module.lessons)
    assert.equal(updated.length, 153)
    for (const [index, lesson] of updated.entries()) {
        assert.equal(lesson.starter, original[index].starter)
        assert.equal(lesson.checks, original[index].checks)
        assert.deepEqual(lesson.title, original[index].title)
        assert.ok(lesson.description.every(description => description.length > 900 && !/\n    pass\n/.test(description)))
    }
    console.log("Verified theory and preserved the tasks and graders for all 153 lessons.")

    const snapshotId = process.env.PYTHON_RUNNER_SNAPSHOT_ID?.trim()
    if (!snapshotId) throw new Error("PYTHON_RUNNER_SNAPSHOT_ID is required")
    const sandbox = await Sandbox.create({
        source: { type: "snapshot", snapshotId },
        timeout: 120_000,
        networkPolicy: "deny-all",
        persistent: false,
    })
    try {
        await sandbox.writeFiles([
            { path: "verify_theory.py", content: Buffer.from(verify) },
            { path: "examples.json", content: Buffer.from(JSON.stringify(theoryUnits.map(unit => ({
                lesson: unit.exercises[0],
                source: unit.example,
            })))) },
        ])
        const result = await sandbox.runCommand("python", ["-u", "verify_theory.py"])
        console.log(await result.stdout())
        if (result.exitCode !== 0) throw new Error((await result.stderr()) || "Some theory examples failed")
    } finally {
        await sandbox.stop()
    }
}

run().catch(error => {
    console.error(error)
    process.exitCode = 1
})
