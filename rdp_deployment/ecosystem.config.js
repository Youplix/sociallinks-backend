module.exports = {
  apps: [
    {
      name: 'socialnet-api',
      script: './src/server.js',
      cwd: '../',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
  ],
};
