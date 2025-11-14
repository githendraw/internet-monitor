# Internet Monitor - Ping Monitoring Application

A professional Next.js application that monitors internet connectivity by pinging Google every minute, storing logs, and providing real-time visualization with charts.

## Features

- **Real-time Monitoring**: Pings Google every minute to check internet connectivity
- **Professional UI**: Clean, modern, and responsive design with Tailwind CSS
- **Data Visualization**: Interactive charts showing response time trends using Recharts
- **Log Management**: Automatic logging with daily cleanup at 00:00
- **Statistics**: Displays average response time, uptime percentage, and total pings
- **PM2 Support**: Production-ready with PM2 configuration
- **Auto-refresh**: Automatically updates data every minute

## Quick Start

### Development Mode

```bash
# Install dependencies
npm install

# Run development server (port 3003)
npm run dev
```

Open [http://localhost:3003](http://localhost:3003) in your browser.

### Production with PM2

```bash
# Build the application
npm run build

# Start with PM2 (named 'ping', port 3003)
npm run pm2:start

# PM2 Management Commands
npm run pm2:stop      # Stop the application
npm run pm2:restart   # Restart the application
npm run pm2:delete    # Remove from PM2
npm run pm2:logs      # View logs
```

## Configuration

### Port Configuration
- Development: `http://localhost:3003`
- Production: Configured for port 3003 in PM2 ecosystem config

### Log Storage
- Logs stored in: `./logs/ping-logs.json`
- Automatic cleanup: Daily at 00:00 (midnight)
- Log retention: Last 24 hours of data

### API Endpoints

- `GET/POST /api/ping` - Manually trigger a ping test
- `GET /api/logs` - Retrieve all ping logs

## Features Overview

### Dashboard Components

1. **Status Header**
   - Real-time connection status indicator
   - Manual ping button
   - Last checked timestamp

2. **Statistics Cards**
   - Average Response Time
   - Uptime Percentage (24h)
   - Total Ping Count

3. **Response Time Chart**
   - Interactive line chart
   - Shows last 50 ping results
   - Real-time updates

4. **Detailed Logs Table**
   - Timestamp, Status, Response Time
   - Color-coded status indicators
   - Hover effects for better UX

### Technical Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Scheduling**: node-cron
- **File Operations**: fs-extra
- **Process Management**: PM2
- **TypeScript**: Full TypeScript support

## PM2 Configuration

The application includes a `ecosystem.config.js` file with:
- App name: `ping`
- Port: 3003
- Auto-restart enabled
- Memory limit: 1GB
- Log files in `./logs/` directory
- Environment-specific configurations

## Development

### Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── ping/     # Ping API endpoint
│   │   └── logs/     # Logs API endpoint
│   ├── globals.css   # Global styles
│   ├── layout.tsx    # App layout
│   └── page.tsx      # Main dashboard
├── components/       # Reusable components
└── types/           # TypeScript type definitions
```

### Adding Features

The application is built with extensibility in mind:
- Modular API endpoints
- Reusable chart components
- TypeScript for type safety
- Environment-based configuration

## Monitoring

The application provides comprehensive monitoring:
- Connection status in real-time
- Response time trends
- Historical data (24 hours)
- Automatic data cleanup
- Performance metrics

## Production Deployment

1. **Install PM2 globally** (if not installed):
   ```bash
   npm install -g pm2
   ```

2. **Build and start**:
   ```bash
   npm run build
   npm run pm2:start
   ```

3. **Monitor with PM2**:
   ```bash
   pm2 list          # Show all processes
   pm2 monit         # Real-time monitoring
   pm2 logs ping     # View application logs
   ```

## Troubleshooting

### Common Issues

1. **Port already in use**:
   - Check if port 3003 is available
   - Stop other processes using the port

2. **Permission errors**:
   - Ensure write permissions for `./logs/` directory
   - Run with appropriate user permissions

3. **PM2 not starting**:
   - Check if PM2 is installed globally
   - Verify ecosystem.config.js syntax

### Logs and Debugging

- Application logs: `./logs/combined.log`
- Error logs: `./logs/err.log`
- Output logs: `./logs/out.log`
- Ping data: `./logs/ping-logs.json`

## License

This project is open-source and available under the [MIT License](LICENSE).