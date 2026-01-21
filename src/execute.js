const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { getLanguageConfig } = require("./config");

const executeCode = (code, language) => {
  return new Promise((resolve, reject) => {
    let finished = false;
    const safeResolve = (value) => { 
      if (finished) return; 
      resolve(value);
    }
    const safeReject = (err) => { 
      if (finished) return; 
      finished = true; 
      reject(err);
    }
    const langConfig = getLanguageConfig(language);
    const jobId = uuidv4();
    const tempDir = process.env.EXECUTE_TEMP_DIR || path.join(__dirname, "../temp");
    fs.mkdirSync(tempDir, {recursive: true});
    const filename = `${jobId}.${langConfig.extension}`;
    const filepath = path.join(tempDir, filename);

    fs.writeFileSync(filepath, code);
    console.log(`[${jobId}] File created: ${filepath}`);

    const commandArgs = [...langConfig.args, filepath];
    const childProcess = spawn(langConfig.command, commandArgs);

    let output = "";
    let errorOutput = "";
    let timeoutId = null;

    if (timeoutId) clearTimeout(timeoutId);

    childProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    childProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    childProcess.on("close", (code) => {
      console.log(`[${jobId}] Process exited with code ${code}`);

      try {
        fs.unlinkSync(filepath);
        console.log(`[${jobId}] Temporary file deleted`);
      } catch (error) {
        console.error(
          `[${jobId}] Error deleting temporary file: ${error.message}`
        );
      }

      if (code !== 0) {
        safeReject(new Error(errorOutput || "Unknown error occurred"));
      } else {
        safeResolve(output);
      }
    });

    if (langConfig.timeout) {
      timeoutId = setTimeout(() => {
        if (finished) return;
        if(!childProcess.killed) childProcess.kill();
        safeReject(new Error(`Execution timeout after ${langConfig.timeout}ms`))
      }, langConfig.timeout);
    }
  });
};

module.exports = { executeCode };
