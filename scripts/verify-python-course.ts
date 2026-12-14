import { Sandbox } from "@vercel/sandbox"
import dotenv from "dotenv"
import { additionsByLevel, targetCounts } from "./python-course/catalog"

dotenv.config({ path: ".env.local", quiet: true })

const verify = [
    "from concurrent.futures import ThreadPoolExecutor",
    "from pathlib import Path",
    "import json, subprocess, sys, tempfile",
    "def verify_lesson(lesson):",
    "    errors = []",
    "    with tempfile.TemporaryDirectory() as folder:",
    "        root = Path(folder)",
    "        (root / 'checks.py').write_text(lesson['checks'], encoding='utf-8')",
    "        for variant in ('reference', 'starter'):",
    "            (root / 'solution.py').write_text(lesson[variant], encoding='utf-8')",
    "            try:",
    "                result = subprocess.run([sys.executable, '-B', 'checks.py'], cwd=root, capture_output=True, text=True, timeout=12)",
    "            except subprocess.TimeoutExpired:",
    "                errors.append(lesson['name'] + ' ' + variant + ': timed out')",
    "                continue",
    "            if variant == 'reference' and result.returncode != 0:",
    "                errors.append(lesson['name'] + ': ' + result.stderr[-1800:])",
    "            if variant == 'starter' and result.returncode == 0:",
    "                errors.append(lesson['name'] + ': the starter passed all checks')",
    "    return errors",
    "lessons = json.loads(Path('curriculum.json').read_text(encoding='utf-8'))",
    "with ThreadPoolExecutor(max_workers=2) as pool:",
    "    errors = [error for failures in pool.map(verify_lesson, lessons) for error in failures]",
    "for error in errors:",
    "    print(error)",
    "if errors:",
    "    sys.exit(1)",
    "print(f'Passed: {len(lessons)} reference solutions and {len(lessons)} starter rejections.')",
].join("\n")

async function run() {
    const snapshotId = process.env.PYTHON_RUNNER_SNAPSHOT_ID?.trim()
    if (!snapshotId) throw new Error("PYTHON_RUNNER_SNAPSHOT_ID is required")

    const lessons = additionsByLevel.flatMap((group, level) => group.map(lesson => ({
        name: level + ": " + lesson.title[2],
        checks: lesson.checks,
        starter: lesson.starter,
        reference: lesson.reference,
    })))
    if (lessons.some(lesson => !lesson.reference)) throw new Error("An added lesson is missing its reference solution")
    const existingLessonCount = 14
    if (lessons.length + existingLessonCount !== targetCounts.reduce((total, size) => total + size, 0)) {
        throw new Error("The Python expansion does not match the target catalog size")
    }

    const sandbox = await Sandbox.create({
        source: { type: "snapshot", snapshotId },
        timeout: 240_000,
        networkPolicy: "deny-all",
        persistent: false,
    })
    try {
        await sandbox.writeFiles([
            { path: "verify_lessons.py", content: Buffer.from(verify) },
            { path: "curriculum.json", content: Buffer.from(JSON.stringify(lessons)) },
        ])
        const result = await sandbox.runCommand("python", ["-u", "verify_lessons.py"])
        console.log(await result.stdout())
        if (result.exitCode !== 0) throw new Error((await result.stderr()) || "Python lesson validation failed")
    } finally {
        await sandbox.stop()
    }
}

run().catch(error => {
    console.error(error)
    process.exitCode = 1
})
