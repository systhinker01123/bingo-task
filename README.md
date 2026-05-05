# Bingo Task

A small kid-friendly task bingo web app with 2 by 2, 3 by 3, 4 by 4, and 5 by 5 layouts.

## Open the App

Open `index.html` in a browser, or use the local website address below.

For the most reliable everyday use, open it from a local web address instead of a `file:///` address.

## Use It Every Day

- Edit the task list, then choose **Save Tasks**.
- Click task squares during the day as they are finished.
- The app saves tasks, layout, and bingo history in the browser.
- Each new day starts with unchecked squares, but the task list and graph stay saved.
- Use **Reset** only when you want to clear today's checked squares yourself.

## Use It on a Phone at Home

1. Keep the computer and phone on the same Wi-Fi.
2. On the computer, double-click `start-bingo-task.bat`.
3. Keep that black command window open while using the app.
4. On the computer, open this website:
   `http://localhost:8000`
5. Find the computer's Wi-Fi IPv4 address with:
   `ipconfig`
6. On the phone, open:
   `http://COMPUTER_IP:8000`

Example: if the computer IP is `192.168.1.25`, open `http://192.168.1.25:8000` on the phone.

Phone and computer progress are saved separately because each browser has its own storage.

If the starter file does not work, open PowerShell in this folder and run:
`node server.js`

## Share It With Someone Else

Bingo Task is a static web app. To share it, upload these files to any static website host:

- `index.html`
- `styles.css`
- `app.js`
- `manifest.webmanifest`
- `service-worker.js`
- `icon.svg`

After it is uploaded, send your friend the website link. She can open it in a laptop or iPad browser. On iPad, she can use Safari's **Add to Home Screen** option to make it feel like an app.

Each person's tasks, layout, and bingo history are saved only in their own browser. Your data will not be shared with your friend's device.

If you do not have hosting yet, you can send the project folder to a laptop user and they can open `index.html`, but iPad works best from a real website link.

## How It Works

- Click a square when a task is finished.
- Complete a row, column, or diagonal to make a bingo.
- Use the layout picker to switch between 2 by 2, 3 by 3, 4 by 4, and 5 by 5.
- Check the daily graph to see how many bingos were made each day.
- Check the Task List section to see how many tasks are on the board.
- Use **Reset** to clear today's checked tasks and today's bingo count.
- Edit the task list, then choose **Save Tasks** to update the board.
- The board is saved in the browser on the same device.
