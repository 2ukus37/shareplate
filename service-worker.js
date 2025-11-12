// service-worker.js

self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(self.clients.claim()); // Become available to all pages
});

// Listen for messages from the main app to trigger notifications
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'NEW_POST_NOTIFICATION') {
    const { title, body } = event.data.payload;
    const notificationOptions = {
      body: body,
      icon: '/vite.svg', // A default icon for the notification
      badge: '/vite.svg',
      tag: 'new-food-post', // Groups notifications to prevent spamming
    };
    
    event.waitUntil(
      self.registration.showNotification(title, notificationOptions)
    );
  }
});

// Handle notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close(); // Close the notification

  // This focuses the app's window if it's already open.
  // If not, it opens a new window to the app's root URL.
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        let client = clientList[0];
        // Try to find a focused client first
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      return clients.openWindow('/');
    })
  );
});
