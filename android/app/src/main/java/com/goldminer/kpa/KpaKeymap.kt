package com.goldminer.kpa

import android.view.KeyEvent

/**
 * KPA / Android gamepad key code -> semantic game action.
 * Keep this table tiny and testable: real-device remaps only need to change here.
 */
object KpaKeymap {
    fun actionFor(keyCode: Int): String? = when (keyCode) {
        KeyEvent.KEYCODE_DPAD_UP -> "up"
        KeyEvent.KEYCODE_DPAD_DOWN -> "down"
        KeyEvent.KEYCODE_DPAD_LEFT -> "left"
        KeyEvent.KEYCODE_DPAD_RIGHT -> "right"

        KeyEvent.KEYCODE_BUTTON_A,
        KeyEvent.KEYCODE_DPAD_CENTER,
        KeyEvent.KEYCODE_ENTER,
        KeyEvent.KEYCODE_SPACE -> "confirm"

        KeyEvent.KEYCODE_BUTTON_B -> "cancel"
        KeyEvent.KEYCODE_BUTTON_X -> "x"
        KeyEvent.KEYCODE_BUTTON_Y -> "y"

        KeyEvent.KEYCODE_BUTTON_START -> "start"
        KeyEvent.KEYCODE_BUTTON_SELECT -> "select"

        KeyEvent.KEYCODE_BUTTON_L1,
        KeyEvent.KEYCODE_BUTTON_L2 -> "l1"

        KeyEvent.KEYCODE_BUTTON_R1,
        KeyEvent.KEYCODE_BUTTON_R2 -> "r1"

        KeyEvent.KEYCODE_BACK,
        KeyEvent.KEYCODE_ESCAPE -> "sysback"

        else -> null
    }
}
