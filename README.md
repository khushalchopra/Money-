# Money

A personal money app for iPhone. Money that comes in is split into needs, wants, savings and goals, and Today shows what is safe to spend.

- `engine.js`: all money rules. Test them with `node t/engine.test.js`.
- `app.js`: screens and buttons. `style.css`: how it looks.
- `widget.js`: the iPhone widget. It is pasted into the free app Scriptable. Steps are in Menu, iPhone widget.
- `sw.js`: makes it open without internet. Change the number in `CACHE` when you publish a new version.

Everything is saved only on the phone. Use Menu, Backup to keep a copy. It does not change the earlier app's data.

To install: open the site in Safari, tap Share, then Add to Home Screen.
