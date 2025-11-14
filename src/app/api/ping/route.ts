import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import cron from 'node-cron';

const LOG_FILE = path.join(process.cwd(), 'logs', 'ping-logs.json');
const LOGS_DIR = path.dirname(LOG_FILE);

// Ensure logs directory exists
fs.ensureDirSync(LOGS_DIR);

interface PingResult {
  timestamp: string;
  status: 'success' | 'failed';
  responseTime?: number;
  error?: string;
}

async function pingGoogle(): Promise<PingResult> {
  return new Promise((resolve) => {
    const startTime = Date.now();

    exec('ping -c 1 google.com', (error, stdout) => {
      const endTime = Date.now();

      if (error) {
        resolve({
          timestamp: new Date().toISOString(),
          status: 'failed',
          error: error.message,
        });
      } else {
        // Parse response time from ping output
        const timeMatch = stdout.match(/time=(\d+\.?\d*)/);
        const responseTime = timeMatch ? parseFloat(timeMatch[1]) : endTime - startTime;

        resolve({
          timestamp: new Date().toISOString(),
          status: 'success',
          responseTime: Math.round(responseTime),
        });
      }
    });
  });
}

async function logPingResult(result: PingResult): Promise<void> {
  try {
    let logs: PingResult[] = [];

    // Read existing logs
    if (await fs.pathExists(LOG_FILE)) {
      const data = await fs.readJson(LOG_FILE);
      logs = data || [];
    }

    // Add new result
    logs.push(result);

    // Keep only last 24 hours of data
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    logs = logs.filter(log => new Date(log.timestamp) > oneDayAgo);

    // Write back to file
    await fs.writeJson(LOG_FILE, logs, { spaces: 2 });
  } catch (error) {
    console.error('Error logging ping result:', error);
  }
}

// Schedule automatic pings every 30 seconds
cron.schedule('*/30 * * * * *', async () => {
  try {
    console.log('Automatic ping triggered');
    const result = await pingGoogle();
    await logPingResult(result);
    console.log(`Ping result: ${result.status} - ${result.responseTime || 'N/A'}ms`);
  } catch (error) {
    console.error('Error during automatic ping:', error);
  }
});

// Schedule cleanup every day at 00:00
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('Daily log cleanup triggered');
    await fs.writeJson(LOG_FILE, [], { spaces: 2 });
    console.log('Logs cleared successfully');
  } catch (error) {
    console.error('Error during log cleanup:', error);
  }
});

export async function GET() {
  try {
    const result = await pingGoogle();
    await logPingResult(result);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to ping Google', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const result = await pingGoogle();
    await logPingResult(result);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to ping Google', details: (error as Error).message },
      { status: 500 }
    );
  }
}