import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.mytuljabhavani.app',
    appName: 'myTuljabhavani',
    webDir: 'out',
    server: {
        url: 'https://mytuljabhavani.com', // Replace with your actual Hostinger URL
        cleartext: true
    }
};

export default config;
