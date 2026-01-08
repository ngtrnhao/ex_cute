const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const executeCode = (code, language) => {
  return new Promise((resolve, reject) => {
    const jobId = uuidv4();
    const filename = `${jobId}.${language}`;
    const filepath = path.join(__dirname, "../temp", filename);

    //Write code to the temp file
    fs.writeFileSync(filepath, code);
    console.log(`[${jobId}] File created: ${filepath}`);

    const childProcess = spawn(`${language}-interpreter`, [filepath]);

    let output = "";
    let errorOutput = "";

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
        console.log(`[${jobId} Temporary file deleted]`);
      } catch (error) {
        console.error(
          `$[jobId] Error deleting temporary file: ${error.message}`
        );
      }
      if (code !== 0) {
        reject(new Error(errorOutput || "Unknown error occurred"));
      } else {
        resolve(output);
      }
    });
  });
};

module.exports = { executeCode };
