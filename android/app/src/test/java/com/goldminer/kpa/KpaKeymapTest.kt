package com.goldminer.kpa

import android.view.KeyEvent
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class KpaKeymapTest {
    @Test fun dpadMapsToDirections() {
        assertEquals("up", KpaKeymap.actionFor(KeyEvent.KEYCODE_DPAD_UP))
        assertEquals("down", KpaKeymap.actionFor(KeyEvent.KEYCODE_DPAD_DOWN))
        assertEquals("left", KpaKeymap.actionFor(KeyEvent.KEYCODE_DPAD_LEFT))
        assertEquals("right", KpaKeymap.actionFor(KeyEvent.KEYCODE_DPAD_RIGHT))
    }

    @Test fun faceButtonsAndSystemButtons() {
        assertEquals("confirm", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_A))
        assertEquals("cancel", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_B))
        assertEquals("x", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_X))
        assertEquals("y", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_Y))
        assertEquals("start", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_START))
        assertEquals("select", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_SELECT))
        assertEquals("l1", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_L1))
        assertEquals("r1", KpaKeymap.actionFor(KeyEvent.KEYCODE_BUTTON_R1))
        assertEquals("sysback", KpaKeymap.actionFor(KeyEvent.KEYCODE_BACK))
    }

    @Test fun volumeAndUnknownAreNotSwallowed() {
        assertNull(KpaKeymap.actionFor(KeyEvent.KEYCODE_VOLUME_UP))
        assertNull(KpaKeymap.actionFor(KeyEvent.KEYCODE_VOLUME_DOWN))
        assertNull(KpaKeymap.actionFor(99999))
    }
}
