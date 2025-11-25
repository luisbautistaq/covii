# **App Name**: COVI - Copiloto Virtual

## Core Features:

- User Authentication: Enable users to register and log in using Firebase Authentication with email and password, showing errors clearly during the authentication process.
- Facial Monitoring: Monitor the user's face using the device's front camera to detect frequent blinking or microsleeps, employing ML Kit (Face Detection) or adapting MediaPipe/OpenCV for real-time analysis.
- Alert System: Provide visual (screen display) and auditory (vibration or sound) alerts to the driver when fatigue is detected based on facial monitoring data.
- Emergency Button: Implement an emergency button that sends the user's exact GPS location to a predefined emergency contact via WhatsApp, ensuring it functions offline using the last known location.
- Event History: Maintain a history of fatigue events, logging the date, time, and duration of each instance, and storing this data in Firebase Firestore while also enabling local storage for offline access and synchronization upon reconnection.
- Offline Mode: Allow complete usage of the application without an internet connection, automatically synchronizing data with Firebase Firestore when the connection is restored.
- Rest Recommendations: Based on frequent fatigue alerts, provide a tool that suggests taking a break and recommends nearby safe resting locations such as parking spots or gas stations.
- Battery Saving Mode: Optimize resource usage during long drives by reducing the frequency of face detection, limiting GPS usage, and minimizing constant alerts to conserve battery.

## Style Guidelines:

- Primary color: Dark blue (#1A237E) to convey a sense of trust, safety, and alertness, reminiscent of monitoring systems. This color reflects the app's core purpose of preventing accidents due to drowsiness.
- Background color: Very light gray (#F5F5F5), providing a neutral and non-distracting backdrop to keep the user focused on the content.
- Accent color: Vivid yellow (#FFEB3B) for highlighting critical alerts and interactive elements, grabbing the driver's attention effectively.
- Body and headline font: 'Inter', a grotesque-style sans-serif providing a modern and neutral look for readability and clarity.
- Use clear and universally recognizable icons to represent different app functions (e.g., drowsiness detection, emergency contact, rest stop suggestions) for ease of use, even at a quick glance.
- Maintain a clean and intuitive layout with a focus on key information, using a card-based design for fatigue events and clear separation between sections to minimize cognitive load.
- Implement subtle animations to indicate status changes and provide feedback, such as a pulsating effect on the drowsiness alert or a smooth transition when the app switches to battery-saving mode.