import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.internlink.app',
  appName: 'InternLink',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    // url: 'https://internlink-app.com', // TODO: Update this with your production URL
    // cleartext: true, // Allow cleartext traffic for development if needed
  },
};

export default config;
