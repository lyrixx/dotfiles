import Gettext from 'gettext';
import GLib from 'gi://GLib';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

// js/ui/screenshot.js of GNOME Shell: the icon of the source it creates, and
// the title of its notification, before translation
const SCREENSHOT_SOURCE_ICON_NAME = 'screenshooter-symbolic';
const SCREENSHOT_NOTIFICATION_TITLE = 'Screenshot captured';

export default class MuteScreenshotNotificationExtension extends Extension {
    enable() {
        this._destroyIdleIds = new Set();

        // The shell destroys the source with its last notification, and makes
        // a new one at the next capture
        Main.messageTray.connectObject('source-added', (_tray, source) => this._watch(source), this);
        Main.messageTray.getSources().forEach(source => this._watch(source));
    }

    disable() {
        Main.messageTray.disconnectObject(this);
        Main.messageTray.getSources().forEach(source => source.disconnectObject(this));

        this._destroyIdleIds.forEach(id => GLib.source_remove(id));
        this._destroyIdleIds = null;
    }

    _watch(source) {
        if (source.iconName !== SCREENSHOT_SOURCE_ICON_NAME)
            return;

        source.connectObject('notification-added', (_source, notification) => this._mute(notification), this);
    }

    _mute(notification) {
        // The source also carries the screencast notifications, errors
        // included: those stay. The shell translates the title, so translate
        // ours with its catalog.
        if (notification.title !== Gettext.dgettext('gnome-shell', SCREENSHOT_NOTIFICATION_TITLE))
            return;

        // The tray shows no banner for an acknowledged notification
        notification.acknowledged = true;

        // Destroyed later, not here: Source.addNotification() still uses the
        // notification and the source after this signal, and destroying the
        // last notification disposes of both
        const id = GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
            this._destroyIdleIds.delete(id);
            notification.destroy();

            return GLib.SOURCE_REMOVE;
        });
        this._destroyIdleIds.add(id);
    }
}
