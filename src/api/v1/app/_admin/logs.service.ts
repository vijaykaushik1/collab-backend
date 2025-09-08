import fs from "fs";
import path from "path";
import config from "../../../../config/global.constants";
import moment from "moment";
const { ROLES } = config;

const LOGS_DIR = process.env.LOGS_DIR
    ? path.resolve(process.env.LOGS_DIR)
    : path.resolve(process.cwd(), "logs");


const pad = (n: number) => String(n).padStart(2, "0");

export const logsListService = async (role: any, req: any) => {
    try {
        if (role.role !== ROLES.ADMIN) {
            return { code: 0, message: "You are not authorized to perform this action, Please login as admin." };
        }

        // Validate logs dir
        const exists = await fs.promises.stat(LOGS_DIR).then(s => s.isDirectory()).catch(() => false);
        if (!exists) return { code: 0, message: `Logs directory not found at: ${LOGS_DIR}` };

        // Validate date
        const date: string = moment(req.query.date).format("YYYY-MM-DD");
        if (!(/^\d{4}-\d{2}-\d{2}$/.test(date))) {
            return { code: 0, message: "Invalid or missing 'date'. Expected YYYY-MM-DD." };
        }

        // Build candidate filenames for that date: output-YYYY-MM-DD-HH.log(.gz)
        const candidates: string[] = [];
        for (let h = 0; h < 24; h++) {
            const base = `output-${date}-${pad(h)}`;
            candidates.push(`${base}.log`, `${base}.log.gz`);
        }

        // Check which candidates exist (no directory listing)
        const results = await Promise.allSettled(
            candidates.map(name =>
                fs.promises.access(path.join(LOGS_DIR, name), fs.constants.F_OK).then(() => name)
            )
        );

        const logFiles = results
            .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
            .map(r => r.value);

        // Already ordered by hour (00..23), .log before .log.gz for same hour
        return {
            code: logFiles.length ? 1 : 0,
            message: logFiles.length ? "Logs list found" : "No logs found for this date",
            data: logFiles // filenames only
        };
    } catch (err) {
        console.error("Error reading log files:", err);
        throw err;
    }
};

export const readLogFileService = async (role: any, req: any) => {
    try {
        if (role.role !== ROLES.ADMIN) {
            return {
                code: 0,
                message: "You are not authorized to perform this action, Please login as admin.",
                statusCode: 403
            };
        }

        // Validate logs dir
        const exists = await fs.promises.stat(LOGS_DIR).then(s => s.isDirectory()).catch(() => false);
        if (!exists) {
            return {
                code: 0,
                message: `Logs directory not found at: ${LOGS_DIR}`,
                statusCode: 500
            };
        }

        // Validate filename
        const filename = typeof req.params.filename === "string" ? req.params.filename.trim() : "";
        if (!filename || !/^output-\d{4}-\d{2}-\d{2}-\d{2}\.log(\.gz)?$/.test(filename)) {
            return {
                code: 0,
                message: "Invalid filename. Expected format: output-YYYY-MM-DD-HH.log or output-YYYY-MM-DD-HH.log.gz",
                statusCode: 400
            };
        }

        // Security check: prevent path traversal
        const safePath = path.join(LOGS_DIR, path.basename(filename));
        if (!safePath.startsWith(LOGS_DIR)) {
            return {
                code: 0,
                message: "Invalid file path",
                statusCode: 400
            };
        }

        // Check if file exists
        const fileExists = await fs.promises.access(safePath, fs.constants.F_OK)
            .then(() => true)
            .catch(() => false);

        if (!fileExists) {
            return {
                code: 0,
                message: "Log file not found",
                statusCode: 404
            };
        }

        // Read file content
        let content: string;
        if (filename.endsWith('.gz')) {
            // For compressed files, you might want to decompress first
            // This would require additional libraries like 'zlib'
            return {
                code: 0,
                message: "Compressed files not supported for content reading. Use stream service instead.",
                statusCode: 400
            };
        } else {
            // Read plain text file
            content = await fs.promises.readFile(safePath, 'utf-8');
        }

        // Parse log entries if they are JSON format
        const lines = content.split('\n').filter(line => line.trim());
        const parsedLogs: any[] = [];
        const rawLines: string[] = [];

        for (const line of lines) {
            try {
                // Try to parse each line as JSON
                const parsed = JSON.parse(line);
                parsedLogs.push(parsed);
            } catch {
                // If not JSON, keep as raw text
                rawLines.push(line);
            }
        }

        return {
            code: 1,
            message: "Log file content retrieved successfully",
            data: {
                filename: filename,
                rawContent: content, // Original raw content
                parsedLogs: parsedLogs, // JSON parsed log entries
                rawLines: rawLines, // Non-JSON lines
                totalLines: lines.length,
                parsedCount: parsedLogs.length,
                rawCount: rawLines.length,
                size: Buffer.byteLength(content, 'utf-8')
            }
        };

    } catch (err) {
        console.error("Error in readLogFileService:", err);
        return {
            code: 0,
            message: "Internal server error",
            statusCode: 500
        };
    }
};
